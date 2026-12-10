import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, BadgeCheck, Building2, Camera, ClipboardList, FileCheck2, HardHat, LockKeyhole, MapPin, Phone, Search, ShieldCheck, SlidersHorizontal, UsersRound } from 'lucide-react'
import crane from './crane.svg'
import {
  approvalStatuses, businessText, changeRow, compactImage, digits, equipmentText, hasConnection,
  inputDate, isMobile, phoneText, privatePhone, subscription, taxLookup,
} from './data'
import { Avatar, Badge, DriverCard, Empty, EquipmentOptions, ErrorText, Field, MatchStatus, Notice, PageHeading, RegionOptions, Select, TonOptions, WorkSummary } from './ui'

function Locked({ employer }) {
  return <Empty title={employer?.approval === 'pending' ? '사업자 승인 후 이용할 수 있어요' : '사업자 인증이 필요해요'}
    action={<Link className="button primary" to="/employer/verification">사업자 인증으로 이동</Link>}>
    관리자가 사업자등록증을 확인하면 기사 검색과 매칭 신청을 이용할 수 있습니다.
  </Empty>
}

export function EmployerHome({ data, employer, save }) {
  const approved = employer?.approval === 'approved'
  const regionCount = new Set(data.drivers.flatMap((driver) => driver.regions)).size
  return <>
    <section className="hero">
      <img className="hero-art" src={crane} alt="" />
      <div className="hero-copy">
        <span className="hero-tag"><HardHat size={17} /> 크레인 기사 매칭</span>
        <h1>현장에 맞는<br />크레인 기사를 찾으세요</h1>
        <p>지역, 장비, 경력으로 찾아보고<br className="mobile-break" /> 필요한 날짜에 매칭을 신청하세요.</p>
        <Link className="button hero-button" to={approved ? '/employer/drivers' : '/employer/verification'}>
          {approved ? '기사 찾기' : '사업자 인증하기'} <ArrowRight size={19} />
        </Link>
      </div>
    </section>
    <div className="metrics">
      <div><span className="metric-icon"><UsersRound size={21} /></span><span>등록 기사<strong>{data.drivers.length}<small>명</small></strong></span></div>
      <div><span className="metric-icon"><MapPin size={21} /></span><span>활동 지역<strong>{regionCount}<small>곳</small></strong></span></div>
      <div><span className="metric-icon"><ShieldCheck size={21} /></span><span>사업자 인증<strong className="metric-status">{employer ? approvalStatuses[employer.approval] : '가입 전'}</strong></span></div>
    </div>
    {approved ? <section className="home-drivers">
      <div className="section-heading"><div><h2>등록 기사 둘러보기</h2><p>기사님이 다룰 수 있는 장비와 활동 지역을 확인하세요.</p></div><Link className="text-link" to="/employer/drivers">전체 기사 <ArrowRight size={17} /></Link></div>
      <div className="driver-grid">{data.drivers.slice(0, 3).map((driver, index) => <DriverCard key={driver.id} driver={driver} index={index} />)}</div>
      <div className="home-trust"><ShieldCheck size={18} /><p>기사 연락처는 관리자가 매칭을 연결한 사업주에게만 공개됩니다.</p><Link to="/privacy">개인정보처리방침</Link></div>
    </section> : <Locked employer={employer} />}
    <section className="demo-accounts panel">
      <div className="section-heading"><div><h2>데모 사업주 계정</h2><p>승인 전후 화면을 계정을 바꿔 둘러보세요.</p></div><Link className="button secondary" to="/employer/signup">새 사업주 가입</Link></div>
      <div className="account-list">
        {data.employers.map((item) => <button type="button" className={'account-option ' + (item.id === employer?.id ? 'selected' : '')} key={item.id}
          aria-pressed={item.id === employer?.id} onClick={() => save((current) => ({ ...current, employerId: item.id }), item.name + ' 계정으로 전환했습니다.')}>
          <Building2 size={19} /><span>{item.name}</span><Badge tone={item.approval === 'approved' ? 'green' : 'amber'}>{approvalStatuses[item.approval]}</Badge>
        </button>)}
      </div>
    </section>
  </>
}

export function EmployerSignup({ save }) {
  const [error, setError] = useState('')
  const navigate = useNavigate()
  function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (!form.get('name').trim()) return setError('업체 이름을 입력해 주세요.')
    if (!isMobile(form.get('phone'))) return setError('010으로 시작하는 휴대폰 번호 11자리를 입력해 주세요.')
    const employer = {
      id: crypto.randomUUID(), name: form.get('name').trim(), phone: digits(form.get('phone')),
      approval: 'draft', subscription,
    }
    if (save((current) => ({ ...current, employers: [...current.employers, employer], employerId: employer.id }), '사업주 가입을 완료했습니다.')) {
      navigate('/employer/verification')
    }
  }
  return <>
    <PageHeading title="사업주 가입" description="가상의 업체 정보로 가입한 뒤 사업자를 인증해 주세요." back={{ to: '/employer', label: '사업주 홈' }} />
    <form className="panel form-panel" onSubmit={submit}>
      <Field label="업체 이름"><input name="name" required maxLength={40} placeholder="예) 온하중 현장 데모" /></Field>
      <Field label="담당자 휴대폰 번호"><input name="phone" required type="tel" inputMode="tel" maxLength={13} placeholder="010-0000-5678" /></Field>
      <ErrorText>{error}</ErrorText>
      <button className="button primary" type="submit">가입하고 사업자 인증하기</button>
    </form>
  </>
}

export function EmployerVerification({ employer, save }) {
  const [number, setNumber] = useState(employer?.businessNumber ?? '')
  const [tax, setTax] = useState(employer?.taxStatus ?? '')
  const [photo, setPhoto] = useState(employer?.certificate ?? '')
  const [photoName, setPhotoName] = useState(employer?.certificateName ?? '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  if (!employer) return <Navigate to="/employer/signup" replace />
  const readOnly = ['pending', 'approved'].includes(employer.approval)

  async function upload(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    setLoading(true)
    setError('')
    try {
      setPhoto(await compactImage(file))
      setPhotoName(file.name)
    } catch (caught) {
      setError(caught instanceof DOMException ? '사진을 열 수 없습니다. JPG 또는 PNG로 다시 올려 주세요.' : caught.message)
    } finally {
      setLoading(false)
    }
  }

  function lookup() {
    if (number.length !== 10) return setError('사업자등록번호 숫자 10자리를 입력해 주세요.')
    setError('')
    setTax(taxLookup(number))
  }

  function submit(event) {
    event.preventDefault()
    if (!tax) return setError('사업자 상태 조회를 먼저 해 주세요.')
    if (tax !== '계속사업자') return setError('계속사업자만 관리자 승인을 요청할 수 있습니다.')
    if (!photo) return setError('사업자등록증 사진을 올려 주세요.')
    save((current) => {
      const target = current.employers.find((item) => item.id === employer.id)
      if (!['draft', 'rejected'].includes(target?.approval)) return current
      return { ...current, employers: changeRow(current.employers, employer.id, {
        businessNumber: number, taxStatus: tax, certificate: photo, certificateName: photoName,
        approval: 'pending', reviewedAt: null, rejection: '', submittedAt: new Date().toISOString(),
      }) }
    }, '관리자에게 승인 요청을 보냈습니다.')
  }

  return <>
    <PageHeading title="사업자 인증" description={employer.name + '의 사업자 상태와 등록증을 확인합니다.'} back={{ to: '/employer', label: '사업주 홈' }} />
    {employer.approval === 'pending' && <Notice icon={LockKeyhole} tone="notice-amber"><strong>관리자 승인 대기</strong><p>승인이 완료되면 기사 목록이 열립니다. 상단에서 관리자 화면으로 전환해 승인 과정을 볼 수 있습니다.</p></Notice>}
    {employer.approval === 'approved' && <Notice icon={BadgeCheck}><strong>사업자 인증 완료</strong><p>기사 검색과 매칭 신청을 이용할 수 있습니다. <Link to="/employer/drivers">기사 찾기</Link></p></Notice>}
    {employer.approval === 'rejected' && <Notice icon={FileCheck2} tone="notice-amber"><strong>인증 반려</strong><p>{employer.rejection} 내용을 확인한 뒤 다시 신청할 수 있습니다.</p></Notice>}
    <form className="panel form-panel" onSubmit={submit}>
      <Field label="사업자등록번호">
        <input required inputMode="numeric" placeholder="숫자 10자리" value={readOnly ? businessText(number) : number}
          readOnly={readOnly} onChange={(event) => { setNumber(digits(event.target.value).slice(0, 10)); setTax(''); setError('') }} />
      </Field>
      {!readOnly && <button className="button secondary" type="button" onClick={lookup}><Search size={18} /> 국세청 사업자 상태 조회</button>}
      <p className="helper">데모 조회는 번호 끝자리 8이면 휴업, 9면 폐업, 그 외에는 계속사업자로 표시됩니다. 실서비스는 공공데이터 API를 연동합니다.</p>
      {tax && <Notice icon={FileCheck2} tone={tax !== '계속사업자' ? 'notice-amber' : ''}><strong>조회 결과 · {tax}</strong></Notice>}
      {readOnly ? <div className="field"><span>사업자등록증 사진</span><img className="certificate" src={photo} alt="제출한 사업자등록증" /></div> :
        <div className="field"><span>사업자등록증 사진</span>
          {photo && <img className="certificate" src={photo} alt="사업자등록증 미리보기" />}
          <label className="upload">
            <Camera size={23} aria-hidden="true" /><span>{loading ? '사진을 준비하고 있습니다' : photo ? '사진 바꾸기' : '사진 선택하기'}</span>
            <input type="file" aria-label="사업자등록증 사진" accept="image/*" disabled={loading} onChange={upload} />
          </label>
          <small>{photoName || '가상 등록증 사진을 사용해 주세요. 용량을 줄여 이 브라우저에 저장합니다.'}</small>
        </div>}
      <ErrorText>{error}</ErrorText>
      {!readOnly && <button className="button primary" type="submit" disabled={loading}>관리자에게 승인 요청</button>}
    </form>
  </>
}

const initialFilters = { region: '', type: '', tonnage: '', experience: '' }

export function DriverSearch({ data, employer }) {
  const [filters, setFilters] = useState(initialFilters)
  const [limit, setLimit] = useState(12)
  function filter(key, value) {
    setFilters({ ...filters, [key]: value, ...(key === 'type' ? { tonnage: '' } : {}) })
    setLimit(12)
  }
  const results = data.drivers.filter((driver) => (
    (!filters.region || driver.regions.includes(filters.region)) &&
    (!filters.experience || driver.experience >= Number(filters.experience)) &&
    driver.equipment.some(({ type, tonnage }) => (!filters.type || type === filters.type) && (!filters.tonnage || tonnage === Number(filters.tonnage)))
  ))
  return <>
    <PageHeading title="기사 찾기" description="현장 조건에 맞는 크레인 기사를 검색하세요." />
    {employer?.approval !== 'approved' ? <Locked employer={employer} /> : <>
      <section className="panel filter-panel" aria-label="기사 검색 조건">
        <div className="filter-title"><SlidersHorizontal size={20} /><h2>검색 조건</h2><button className="text-link" onClick={() => { setFilters(initialFilters); setLimit(12) }}>조건 초기화</button></div>
        <div className="filter-grid">
          <Field label="활동 지역"><Select value={filters.region} onChange={(event) => filter('region', event.target.value)}><option value="">전국</option><RegionOptions /></Select></Field>
          <Field label="장비 종류"><Select value={filters.type} onChange={(event) => filter('type', event.target.value)}><option value="">모든 장비</option><EquipmentOptions /></Select></Field>
          <Field label="톤수"><Select value={filters.tonnage} onChange={(event) => filter('tonnage', event.target.value)}><option value="">모든 톤수</option><TonOptions type={filters.type} /></Select></Field>
          <Field label="경력"><Select value={filters.experience} onChange={(event) => filter('experience', event.target.value)}><option value="">전체 경력</option>{[3, 5, 10, 15, 20].map((year) => <option key={year} value={year}>{year}년 이상</option>)}</Select></Field>
        </div>
      </section>
      <h2 className="result-title" aria-live="polite">검색 결과 <strong>{results.length}명</strong></h2>
      {results.length ? <div className="driver-grid">{results.slice(0, limit).map((driver, index) => <DriverCard key={driver.id} driver={driver} index={index} />)}</div> :
        <Empty icon={Search} title="조건에 맞는 기사가 없어요">지역이나 장비 조건을 바꿔 보세요.</Empty>}
      {limit < results.length && <button className="button secondary more-button" onClick={() => setLimit(limit + 12)}>기사 더 보기</button>}
    </>}
  </>
}

export function DriverDetail({ data, employer }) {
  const { id } = useParams()
  if (employer?.approval !== 'approved') return <><PageHeading title="기사 프로필" /><Locked employer={employer} /></>
  const driver = data.drivers.find((item) => item.id === id)
  if (!driver) return <Empty title="기사 정보를 찾을 수 없어요" action={<Link className="button secondary" to="/employer/drivers">기사 목록</Link>} />
  const connected = hasConnection(data.matches, employer.id, driver.id)
  return <>
    <PageHeading title="기사 프로필" back={{ to: '/employer/drivers', label: '기사 목록' }} />
    <section className="panel detail-panel">
      <div className="profile-title"><Avatar name={driver.name} /><div><h2>{driver.name} 기사</h2><p>크레인 작업 경력 {driver.experience}년</p></div></div>
      <dl className="fact-list">
        <div><dt>보유 면허</dt><dd>{driver.license}</dd></div>
        <div><dt>장비와 톤수</dt><dd className="driver-tags">{equipmentText(driver).map((item) => <span key={item} className="tag">{item}</span>)}</dd></div>
        <div><dt>활동 지역</dt><dd>{driver.regions.join(' · ')}</dd></div>
        <div><dt>자기소개</dt><dd className="preserve-lines">{driver.bio || '자기소개를 등록하면 여기에 표시됩니다.'}</dd></div>
        <div><dt>연락처</dt><dd>{connected ? phoneText(driver.phone) : privatePhone(driver.phone)}</dd></div>
      </dl>
      <Notice icon={connected ? Phone : LockKeyhole}>{connected ? '관리자가 매칭을 연결해 연락처를 확인할 수 있습니다.' : '매칭 연결 후 기사 연락처를 확인할 수 있습니다.'}</Notice>
      <Link className="button primary detail-action" to={'/employer/drivers/' + driver.id + '/request'}>매칭 신청하기 <ArrowRight size={18} /></Link>
    </section>
  </>
}

export function MatchRequest({ data, employer, save }) {
  const { id } = useParams()
  const driver = data.drivers.find((item) => item.id === id)
  const [type, setType] = useState(driver?.equipment[0]?.type ?? '')
  const [tonnage, setTonnage] = useState(driver?.equipment[0]?.tonnage ?? '')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  if (employer?.approval !== 'approved') return <><PageHeading title="매칭 신청" /><Locked employer={employer} /></>
  if (!driver) return <Navigate to="/employer/drivers" replace />
  const types = [...new Set(driver.equipment.map((item) => item.type))]
  const tonnages = driver.equipment.filter((item) => item.type === type).map((item) => item.tonnage)

  function submit(event) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    if (values.get('date') < inputDate()) return setError('오늘 이후의 작업 날짜를 선택해 주세요.')
    const match = {
      id: crypto.randomUUID(), driverId: driver.id, employerId: employer.id, type, tonnage: Number(tonnage),
      date: values.get('date'), region: values.get('region'), memo: values.get('memo').trim(),
      status: 'requested', createdAt: new Date().toISOString(), sms: null,
    }
    if (save((current) => {
      const approved = current.employers.some((item) => item.id === employer.id && item.approval === 'approved')
      if (!approved) return current
      return { ...current, matches: [match, ...current.matches] }
    }, '매칭 신청을 접수했습니다.')) navigate('/employer/matches')
  }
  return <>
    <PageHeading title="매칭 신청" description={driver.name + ' 기사님에게 요청할 작업 정보를 입력하세요.'} back={{ to: '/employer/drivers/' + driver.id, label: '기사 프로필' }} />
    <form className="panel form-panel" onSubmit={submit}>
      <div className="form-grid">
        <Field label="작업 날짜"><input name="date" type="date" min={inputDate()} required /></Field>
        <Field label="현장 지역"><Select name="region" defaultValue="" required><option value="" disabled>지역을 선택하세요</option>{driver.regions.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <Field label="필요한 장비"><Select value={type} onChange={(event) => { setType(event.target.value); setTonnage(driver.equipment.find((item) => item.type === event.target.value).tonnage) }}>{types.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <Field label="필요한 톤수"><Select value={tonnage} onChange={(event) => setTonnage(event.target.value)}>{tonnages.map((item) => <option key={item} value={item}>{item}t</option>)}</Select></Field>
      </div>
      <Field label="현장 메모 (선택)"><textarea name="memo" maxLength={400} rows={4} placeholder="작업 내용, 도착 시간, 진입로 등" /></Field>
      <Notice icon={LockKeyhole}>관리자가 기사를 연결하면 연락처 확인과 문자 안내가 진행됩니다.</Notice>
      <ErrorText>{error}</ErrorText>
      <button className="button primary" type="submit">매칭 신청 접수</button>
    </form>
  </>
}

export function EmployerMatches({ data, employer }) {
  const matches = data.matches.filter((match) => match.employerId === employer?.id)
  return <>
    <PageHeading title="매칭 내역" description="신청한 작업의 진행 상태와 연결된 기사 연락처를 확인하세요." />
    {employer?.approval !== 'approved' ? <Locked employer={employer} /> : matches.length ? <div className="stack">
      {matches.map((match) => {
        const driver = data.drivers.find((item) => item.id === match.driverId)
        return <article className="panel list-card" key={match.id}>
          <div className="list-head"><h2><Link to={'/employer/drivers/' + driver.id}>{driver.name} 기사</Link></h2><MatchStatus status={match.status} /></div>
          <WorkSummary match={match} />
          {match.memo && <p className="preserve-lines">{match.memo}</p>}
          <div className="match-contact"><Phone size={17} /><span>기사 연락처</span><strong>{match.status === 'requested' ? privatePhone(driver.phone) : phoneText(driver.phone)}</strong></div>
        </article>
      })}
    </div> : <Empty icon={ClipboardList} title="신청한 매칭이 없어요" action={<Link className="button primary" to="/employer/drivers">기사 찾기</Link>}>기사 프로필에서 필요한 작업의 매칭을 신청해 보세요.</Empty>}
  </>
}
