import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, Check, ClipboardList, HardHat, MessageSquareText, Plus, ShieldCheck, UserRound, X } from 'lucide-react'
import { changeRow, digits, displayName, equipment, equipmentText, isMobile, privatePhone, regions, subscription, timestamp } from './data'
import { Avatar, Badge, Empty, EquipmentOptions, ErrorText, Field, MatchStatus, Notice, PageHeading, Select, TonOptions, WorkSummary } from './ui'

export function DriverHome({ driver, data, save }) {
  const matches = data.matches.filter((match) => match.driverId === driver?.id && match.status !== 'requested')
  return <>
    <PageHeading title="기사 홈" description="경력과 장비를 등록하고 연결된 작업을 확인하세요." />
    {driver ? <>
      <section className="panel detail-panel">
        <div className="profile-title"><Avatar name={driver.name} /><div><h2>{driver.name} 기사</h2><p>경력 {driver.experience}년 · {driver.regions.join(' · ')}</p></div></div>
        <div className="driver-tags">{equipmentText(driver).map((item) => <span key={item} className="tag">{item}</span>)}</div>
        <div className="button-row"><Link className="button primary" to="/driver/profile">내 프로필 수정</Link><Link className="button secondary" to="/driver/matches">연결 내역 {matches.length}건</Link></div>
      </section>
      {driver.consent && <Notice icon={ShieldCheck}><strong>개인정보 수집·이용 동의 기록</strong>
        <p>필수 동의 {timestamp(driver.consent.requiredAt)}<br />선택 동의 {driver.consent.optionalAt ? timestamp(driver.consent.optionalAt) : '동의 안 함'}</p>
      </Notice>}
    </> : <section className="role-banner">
      <span className="tile-icon"><HardHat size={28} /></span>
      <h2>경력을 등록하고<br />현장과 연결되세요</h2>
      <p>휴대폰을 인증한 뒤 보유 면허와 활동 지역을 등록할 수 있습니다.</p>
      <Link className="button hero-button" to="/driver/join">기사 가입하기 <ArrowRight size={18} /></Link>
    </section>}
    <section className="panel demo-accounts">
      <div className="section-heading"><div><h2>데모 기사 계정</h2><p>가입 과정을 새로 시작하거나 연결 내역이 있는 계정을 체험하세요.</p></div></div>
      <div className="account-list">
        {data.drivers.filter((item) => item.id === 'driver-2' || item.consent).map((item) => (
          <button className={'account-option ' + (item.id === driver?.id ? 'selected' : '')} type="button" key={item.id}
            aria-pressed={item.id === driver?.id} onClick={() => save((current) => ({ ...current, driverId: item.id }), item.name + ' 기사 계정으로 전환했습니다.')}>
            <UserRound size={19} /><span>{item.name} 기사</span><Badge tone="neutral">{item.id === 'driver-2' ? '연결 내역 예시' : '가입한 계정'}</Badge>
          </button>
        ))}
        {driver && <Link className="button secondary" to="/driver/join">새 기사 가입</Link>}
      </div>
    </section>
  </>
}

const steps = ['휴대폰 인증', '개인정보 동의', '경력 등록']

export function DriverJoin({ data, save }) {
  const [step, setStep] = useState(0)
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [required, setRequired] = useState(false)
  const [optional, setOptional] = useState(false)
  const [consent, setConsent] = useState(null)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  function send() {
    if (!isMobile(phone)) return setError('010으로 시작하는 휴대폰 번호 11자리를 입력해 주세요.')
    setSent(true)
    setCode('')
    setError('')
  }

  function verify(event) {
    event.preventDefault()
    if (!sent || code !== '123456') return setError('데모 인증번호 123456을 입력해 주세요.')
    setError('')
    setStep(1)
  }

  function agree(event) {
    event.preventDefault()
    if (!required) return setError('필수 항목에 동의해 주세요.')
    const at = new Date().toISOString()
    setConsent({ requiredAt: at, optionalAt: optional ? at : null })
    setError('')
    setStep(2)
  }

  function register(profile) {
    if (data.drivers.some((driver) => driver.consent && driver.phone === digits(phone))) return '이미 이 번호로 가입한 기사 계정이 있습니다.'
    const driver = { ...profile, id: crypto.randomUUID(), phone: digits(phone), subscription, consent }
    if (save((current) => ({ ...current, driverId: driver.id, drivers: [...current.drivers, driver] }), '기사 가입과 경력 등록을 완료했습니다.')) navigate('/driver')
    return ''
  }

  return <>
    <PageHeading title="기사 가입" description="데모에서는 가상의 이름과 휴대폰 번호를 사용해 주세요." back={{ to: '/driver', label: '기사 홈' }} />
    <ol className="stepper" aria-label="가입 단계">
      {steps.map((label, index) => <li key={label} aria-current={step === index ? 'step' : undefined}><span>{index < step ? <Check size={15} /> : index + 1}</span>{label}</li>)}
    </ol>
    {step === 0 && <form className="panel form-panel" onSubmit={verify}>
      <h2>휴대폰 문자 인증</h2>
      <Field label="휴대폰 번호"><input type="tel" inputMode="tel" required value={phone} maxLength={13} placeholder="010-0000-1234"
        onChange={(event) => { setPhone(event.target.value); setSent(false); setCode(''); setError('') }} /></Field>
      <button className="button secondary" type="button" onClick={send}><MessageSquareText size={19} /> {sent ? '인증번호 다시 받기' : '인증번호 받기'}</button>
      <Notice icon={MessageSquareText}><strong>데모 인증번호 123456</strong><p>문자 발송을 시뮬레이션합니다.</p></Notice>
      {sent && <Field label="인증번호"><input required inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
        onChange={(event) => setCode(digits(event.target.value))} /></Field>}
      <ErrorText>{error}</ErrorText>
      {sent && <button className="button primary" type="submit">인증하고 계속하기</button>}
    </form>}
    {step === 1 && <form className="panel form-panel" onSubmit={agree}>
      <h2>개인정보 수집·이용 동의</h2>
      <div className="agreement">
        <label><input type="checkbox" checked={required} onChange={(event) => setRequired(event.target.checked)} /><span><strong>필수</strong> 가입과 매칭을 위한 개인정보 수집·이용</span></label>
        <details><summary>필수 동의 내용 보기</summary><p>이름, 휴대폰 번호, 면허, 장비, 경력, 지역, 자기소개와 동의 시각을 가입과 매칭 운영에 사용합니다. 보관과 파기 기준은 개인정보처리방침 초안에서 확인할 수 있습니다.</p></details>
      </div>
      <div className="agreement">
        <label><input type="checkbox" checked={optional} onChange={(event) => setOptional(event.target.checked)} /><span><strong>선택</strong> 서비스 소식과 혜택 안내</span></label>
        <details><summary>선택 동의 내용 보기</summary><p>선택 동의 시 휴대폰 번호로 서비스 소식과 혜택을 안내할 수 있습니다. 선택 동의 여부와 관계없이 가입과 매칭을 이용할 수 있습니다.</p></details>
      </div>
      <Link className="text-link" to="/privacy" target="_blank" rel="noreferrer">개인정보처리방침 (새 탭)</Link>
      <ErrorText>{error}</ErrorText>
      <button className="button primary" type="submit">동의하고 경력 등록하기</button>
    </form>}
    {step === 2 && <ProfileForm onSubmit={register} />}
  </>
}

function ProfileForm({ driver, onSubmit }) {
  const [selectedRegions, setRegions] = useState(driver?.regions ?? [])
  const [selectedEquipment, setEquipment] = useState(driver?.equipment ?? [{ type: '', tonnage: '' }])
  const [error, setError] = useState('')
  function editEquipment(index, item) {
    setEquipment(selectedEquipment.map((previous, position) => index === position ? item : previous))
  }
  function submit(event) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    if ((!driver && !values.get('name').trim()) || !values.get('license').trim()) return setError('이름과 보유 면허를 확인해 주세요.')
    if (!selectedRegions.length) return setError('활동 가능 지역을 한 곳 이상 선택해 주세요.')
    const labels = selectedEquipment.map(({ type, tonnage }) => type + '-' + tonnage)
    if (new Set(labels).size !== labels.length) return setError('장비와 톤수가 같은 항목은 한 번만 등록해 주세요.')
    setError(onSubmit({
      name: driver?.name ?? displayName(values.get('name')), license: values.get('license').trim(),
      equipment: selectedEquipment, experience: Number(values.get('experience')),
      regions: selectedRegions, bio: values.get('bio').trim(),
    }) || '')
  }
  return <form className="panel form-panel" onSubmit={submit}>
    <h2>{driver ? '경력 정보' : '경력 등록'}</h2>
    {!driver && <Field label="이름" hint="기사 목록에는 성과 ○○만 표시됩니다."><input name="name" maxLength={30} required placeholder="가상의 이름" /></Field>}
    <div className="form-grid">
      <Field label="보유 면허"><input name="license" maxLength={80} required defaultValue={driver?.license} placeholder="예) 기중기운전기능사" /></Field>
      <Field label="경력 연수"><input name="experience" type="number" min="0" max="70" step="1" inputMode="numeric" required defaultValue={driver?.experience} placeholder="예) 12" /></Field>
    </div>
    <fieldset>
      <legend>다룰 수 있는 장비와 톤수</legend>
      <div className="equipment-rows">
        {selectedEquipment.map(({ type, tonnage }, index) => <div className="equipment-row" key={index}>
          <Select aria-label={'장비 종류 ' + (index + 1)} value={type} required onChange={(event) => editEquipment(index, { type: event.target.value, tonnage: '' })}>
            <option value="" disabled>장비 선택</option><EquipmentOptions />
          </Select>
          <Select aria-label={'톤수 ' + (index + 1)} value={tonnage} required onChange={(event) => editEquipment(index, { type, tonnage: Number(event.target.value) })}>
            <option value="" disabled>톤수 선택</option>{type && <TonOptions type={type} />}
          </Select>
          {selectedEquipment.length > 1 && <button className="icon-button" type="button" aria-label={'장비 ' + (index + 1) + ' 삭제'}
            onClick={() => setEquipment(selectedEquipment.filter((_, position) => position !== index))}><X size={20} /></button>}
        </div>)}
      </div>
      {selectedEquipment.length < Object.values(equipment).flat().length && <button className="button secondary add-button" type="button"
        onClick={() => setEquipment([...selectedEquipment, { type: '', tonnage: '' }])}><Plus size={18} /> 장비 추가</button>}
    </fieldset>
    <fieldset>
      <legend>활동 가능 지역 <small>여러 곳 선택 가능</small></legend>
      <div className="region-chips">{regions.map((region) => <label key={region}><input type="checkbox" checked={selectedRegions.includes(region)}
        onChange={(event) => setRegions(event.target.checked ? [...selectedRegions, region] : selectedRegions.filter((item) => item !== region))} /><span>{region}</span></label>)}</div>
    </fieldset>
    <Field label="자기소개 (선택)"><textarea name="bio" rows={4} maxLength={400} defaultValue={driver?.bio} placeholder="주로 맡는 작업이나 먼저 확인할 현장 조건을 적어 주세요." /></Field>
    <ErrorText>{error}</ErrorText>
    <button className="button primary" type="submit">{driver ? '프로필 저장' : '경력 등록 완료'}</button>
  </form>
}

export function DriverProfile({ driver, save }) {
  const navigate = useNavigate()
  if (!driver) return <Navigate to="/driver/join" replace />
  return <>
    <PageHeading title="내 프로필 수정" description={driver.name + ' 기사 · ' + privatePhone(driver.phone)} back={{ to: '/driver', label: '기사 홈' }} />
    <ProfileForm driver={driver} onSubmit={(profile) => {
      if (save((current) => ({ ...current, drivers: changeRow(current.drivers, driver.id, profile) }), '프로필을 저장했습니다.')) navigate('/driver')
    }} />
  </>
}

export function DriverMatches({ driver, data }) {
  const matches = data.matches.filter((match) => match.driverId === driver?.id && match.status !== 'requested')
  return <>
    <PageHeading title="받은 매칭 연결 내역" description="관리자가 연결한 작업과 문자 안내 기록을 확인할 수 있습니다." />
    {matches.length ? <div className="stack">{matches.map((match) => <article key={match.id} className="panel list-card">
      <div className="list-head"><h2>{data.employers.find((item) => item.id === match.employerId)?.name}</h2><MatchStatus status={match.status} /></div>
      <WorkSummary match={match} />
      {match.memo && <p className="preserve-lines">{match.memo}</p>}
      <Notice icon={MessageSquareText}>연결 문자 안내 (데모) · {timestamp(match.sms?.at)}</Notice>
    </article>)}</div> :
      <Empty icon={ClipboardList} title="받은 매칭 연결이 없어요" action={!driver && <Link className="button primary" to="/driver/join">기사 가입하기</Link>}>
        연결이 완료된 작업이 이곳에 표시됩니다.
      </Empty>}
  </>
}
