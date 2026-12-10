import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { Building2, ClipboardList, FileCheck2, HardHat, House, RotateCcw, Search, ShieldCheck, UserRound, UsersRound } from 'lucide-react'
import mark from './mark.svg'
import { createSeed, readData, storageKey } from './data'
import { DriverDetail, DriverSearch, EmployerHome, EmployerMatches, EmployerSignup, EmployerVerification, MatchRequest } from './Employer'
import { DriverHome, DriverJoin, DriverMatches, DriverProfile } from './Driver'
import { AdminMatches, AdminMembers, AdminVerification } from './Admin'
import { Notice, PageHeading } from './ui'

const roleMenus = {
  employer: {
    name: '사업주', icon: Building2,
    links: [
      ['', '홈', House], ['/drivers', '기사 찾기', Search], ['/matches', '매칭 내역', ClipboardList], ['/verification', '사업자 인증', FileCheck2],
    ],
  },
  driver: {
    name: '기사', icon: HardHat,
    links: [['', '홈', House], ['/profile', '내 프로필', UserRound], ['/matches', '연결 내역', ClipboardList]],
  },
  admin: {
    name: '관리자', icon: ShieldCheck,
    links: [['', '사업주 인증', FileCheck2], ['/matches', '매칭 관리', ClipboardList], ['/members', '회원 관리', UsersRound]],
  },
}

export function App() {
  const [data, setData] = useState(readData)
  const [toast, setToast] = useState(null)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const role = Object.hasOwn(roleMenus, pathname.split('/')[1]) ? pathname.split('/')[1] : 'employer'
  const employer = data.employers.find((item) => item.id === data.employerId)
  const driver = data.drivers.find((item) => item.id === data.driverId)
  const context = { data, employer, driver, save }

  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  useEffect(() => {
    function sync(event) {
      if (event.key === storageKey || event.key === null) setData(readData())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 4400)
    return () => clearTimeout(timer)
  }, [toast])

  function save(getNext, message) {
    let next
    try {
      const current = readData(data)
      next = getNext(current)
      if (next === current) {
        setData(current)
        setToast({ text: '상태가 바뀌었습니다. 현재 정보를 다시 확인해 주세요.', error: true })
        return false
      }
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      setToast({ text: '브라우저에 저장하지 못했습니다. 저장 공간 또는 브라우저 설정을 확인해 주세요.', error: true })
      return false
    }
    setData(next)
    if (message) setToast({ text: message })
    return true
  }

  function reset() {
    if (!window.confirm('이 브라우저에서 만든 계정, 인증 사진과 매칭 내역을 지우고 가상 데이터를 복원할까요?')) return
    if (save(createSeed, '데모 데이터를 처음 상태로 되돌렸습니다.')) navigate('/employer')
  }

  function menu() {
    return roleMenus[role].links.map(([path, label, Icon]) => <NavLink key={path} to={'/' + role + path} end={!path} title={label}>
      <Icon size={20} aria-hidden="true" /><span>{label}</span>
    </NavLink>)
  }

  return <>
    <a className="skip-link" href="#content">본문 바로가기</a>
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/employer" aria-label="리프트온 사업주 홈"><img src={mark} alt="" /><span>리프트온<small>크레인 기사 매칭</small></span></Link>
        <nav className="role-switch" aria-label="체험 역할">
          {['driver', 'employer', 'admin'].map((item) => {
            const entry = roleMenus[item]
            return <Link key={item} to={'/' + item} aria-current={role === item ? 'true' : undefined}>
              <entry.icon size={18} aria-hidden="true" /><span>{entry.name}</span>
            </Link>
          })}
        </nav>
        <span className="demo-label"><span className="demo-dot" />제안용 데모 · 가상 데이터</span>
      </div>
    </header>
    <div className="shell">
      <aside className="sidebar">
        <p className="sidebar-caption">{roleMenus[role].name} 메뉴</p>
        <nav className="side-nav" aria-label="현재 역할 메뉴">{menu()}</nav>
        <div className="sidebar-bottom">
          {role === 'employer' && employer && <div className="sidebar-account"><Building2 size={20} /><div><span>현재 사업주</span><strong>{employer.name}</strong></div></div>}
          {role === 'driver' && driver && <div className="sidebar-account"><HardHat size={20} /><div><span>현재 기사</span><strong>{driver.name} 기사</strong></div></div>}
          {role === 'admin' && <div className="sidebar-account"><ShieldCheck size={20} /><div><span>관리자 체험</span><strong>실서비스는 별도 주소</strong></div></div>}
          <Link to="/privacy" className="sidebar-text"><ShieldCheck size={16} /> 개인정보처리방침</Link>
          <button type="button" className="sidebar-text" onClick={reset}><RotateCcw size={16} /> 데이터 초기화</button>
        </div>
      </aside>
      <main id="content" className="main-content" tabIndex={-1}>
        <Routes>
          <Route index element={<Navigate to="/employer" replace />} />
          <Route path="/employer" element={<EmployerHome {...context} />} />
          <Route path="/employer/signup" element={<EmployerSignup {...context} />} />
          <Route path="/employer/verification" element={<EmployerVerification key={employer?.id} {...context} />} />
          <Route path="/employer/drivers" element={<DriverSearch {...context} />} />
          <Route path="/employer/drivers/:id" element={<DriverDetail {...context} />} />
          <Route path="/employer/drivers/:id/request" element={<MatchRequest key={pathname} {...context} />} />
          <Route path="/employer/matches" element={<EmployerMatches {...context} />} />
          <Route path="/driver" element={<DriverHome {...context} />} />
          <Route path="/driver/join" element={<DriverJoin {...context} />} />
          <Route path="/driver/profile" element={<DriverProfile {...context} />} />
          <Route path="/driver/matches" element={<DriverMatches {...context} />} />
          <Route path="/admin" element={<AdminVerification {...context} />} />
          <Route path="/admin/matches" element={<AdminMatches {...context} />} />
          <Route path="/admin/members" element={<AdminMembers {...context} />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="*" element={<Navigate to="/employer" replace />} />
        </Routes>
        <footer className="footer">
          <div><strong>리프트온</strong><span>제안용 데모 · 가상 데이터</span></div>
          <div><Link to="/privacy">개인정보처리방침</Link><button type="button" onClick={reset}><RotateCcw size={15} /> 데이터 초기화</button></div>
        </footer>
      </main>
    </div>
    <nav className="bottom-nav" aria-label="현재 역할 모바일 메뉴">{menu()}</nav>
    {toast && <div className={'toast ' + (toast.error ? 'toast-error' : '')} role={toast.error ? 'alert' : 'status'}>{toast.text}</div>}
  </>
}

function Privacy() {
  return <>
    <PageHeading title="개인정보처리방침" description="리프트온 제안용 초안" back={{ to: '/employer', label: '홈으로' }} />
    <Notice icon={ShieldCheck}>데모에서는 가상 정보만 입력해 주세요. 입력값과 사진은 이 브라우저에 저장됩니다.</Notice>
    <article className="panel policy">
      <section><h2>수집 항목과 이용 목적</h2><p>기사 가입에는 휴대폰 번호, 표시 이름, 면허, 장비와 경력, 지역, 자기소개를 사용합니다. 사업자 인증에는 담당자 연락처, 사업자등록번호와 등록증 사진을 사용합니다. 가입, 인증, 매칭 운영과 요청 처리에 필요한 정보입니다. 주민등록번호는 수집하지 않습니다.</p></section>
      <section><h2>동의 기록과 안내 문자</h2><p>필수 동의와 선택 동의의 여부와 동의 시각을 각각 기록합니다. 매칭이 연결되면 양쪽에 작업 안내를 전달합니다. 서비스 소식과 혜택은 선택 동의한 회원에게 안내할 수 있습니다.</p></section>
      <section><h2>연락처와 등록증 보호</h2><p>실서비스에서는 연락처를 서버에서 암호화해 저장하고 기사 목록과 관리자 화면에서 기본 가림 처리할 예정입니다. 매칭이 연결된 사업주에게 해당 기사 연락처를 공개합니다. 등록증은 비공개 저장소에서 인증을 담당하는 관리자만 열람하도록 설계합니다.</p></section>
      <section><h2>보관과 파기</h2><p>실서비스에서는 목적을 달성하거나 회원이 탈퇴하면 개인정보를 파기합니다. 법령에 따라 보관할 항목이 있으면 별도로 제한해 보관한 뒤 기간이 끝나면 파기합니다. 데모 데이터는 하단의 ‘데이터 초기화’나 브라우저 사이트 데이터 삭제로 지울 수 있습니다.</p></section>
      <section><h2>데모에서 사용하는 방식</h2><p>연락처 가림, 문자 인증과 발송, 국세청 조회를 시연합니다. 입력값은 현재 브라우저의 localStorage에 암호화 없이 저장되므로 실제 개인정보나 등록증을 올리지 마세요.</p></section>
    </article>
  </>
}
