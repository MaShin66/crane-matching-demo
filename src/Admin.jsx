import { useState } from 'react'
import { BadgeCheck, Building2, ClipboardList, Download, Eye, LockKeyhole, MessageSquareText, UsersRound } from 'lucide-react'
import { approvalStatuses, businessText, changeRow, downloadMembers, matchStatuses, privatePhone, timestamp } from './data'
import { Badge, Empty, Field, MatchStatus, Modal, Notice, PageHeading, WorkSummary } from './ui'

export function AdminVerification({ data, save }) {
  const [selectedId, setSelectedId] = useState('')
  const [reason, setReason] = useState('')
  const [filter, setFilter] = useState('pending')
  const selected = data.employers.find((item) => item.id === selectedId)
  const submitted = data.employers.filter((item) => item.approval !== 'draft')
  const results = submitted.filter((item) => filter === 'all' || item.approval === filter)

  function review(approval) {
    if (!selected || (approval === 'rejected' && !reason.trim())) return
    if (approval === 'approved' && selected.taxStatus !== '계속사업자') return
    const update = { approval, reviewedAt: new Date().toISOString(), rejection: approval === 'rejected' ? reason.trim() : '' }
    if (save((current) => {
      if (current.employers.find((item) => item.id === selected.id)?.approval !== 'pending') return current
      return { ...current, employers: changeRow(current.employers, selected.id, update) }
    }, approval === 'approved' ? '사업자 인증을 승인했습니다.' : '사업자 인증을 반려했습니다.')) setSelectedId('')
  }

  return <>
    <PageHeading title="사업주 인증 관리" description="국세청 조회 결과와 등록증을 확인한 뒤 승인 또는 반려하세요." />
    <Notice icon={LockKeyhole}>제안용 관리자 화면입니다. 실서비스 관리자 화면은 별도 주소에서 운영합니다.</Notice>
    <div className="admin-overview">
      {['pending', 'approved', 'rejected'].map((key) => <div className="panel admin-count" key={key}>
        <span>{approvalStatuses[key]}</span><strong>{submitted.filter((item) => item.approval === key).length}<small>건</small></strong>
      </div>)}
    </div>
    <div className="status-tabs" aria-label="인증 상태 필터">
      {[['pending', '승인 대기'], ['approved', '인증 완료'], ['rejected', '반려'], ['all', '전체']].map(([key, label]) =>
        <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>)}
    </div>
    {results.length ? <div className="stack">{results.map((item) => <article className="panel list-card" key={item.id}>
      <div className="list-head"><div className="list-title"><span className="tile-icon"><Building2 size={21} /></span>
        <div><h2>{item.name}</h2><p>{businessText(item.businessNumber)} · {item.taxStatus}</p></div></div>
        <Badge tone={{ pending: 'amber', approved: 'green', rejected: 'red' }[item.approval]}>{approvalStatuses[item.approval]}</Badge>
      </div>
      <button className="button secondary" type="button" onClick={() => { setSelectedId(item.id); setReason('') }}>
        <Eye size={18} /> {item.approval === 'pending' ? '등록증 확인 및 심사' : '등록증 보기'}
      </button>
    </article>)}</div> : <Empty icon={BadgeCheck} title="해당 상태의 인증 건이 없어요" />}
    {selected && <Modal title="사업자등록증 확인" onClose={() => setSelectedId('')}>
      <p className="modal-caption">{selected.name} · {businessText(selected.businessNumber)} · {selected.taxStatus}</p>
      <img className="certificate modal-certificate" src={selected.certificate} alt={selected.name + ' 사업자등록증'} />
      {selected.approval === 'pending' ? <div className="modal-form">
        <Field label="반려 사유 (반려할 때 입력)"><textarea value={reason} maxLength={200} rows={2} onChange={(event) => setReason(event.target.value)} placeholder="예) 가려진 항목이 보이도록 사진을 다시 올려 주세요." /></Field>
        <div className="button-row">
          <button className="button secondary danger" type="button" disabled={!reason.trim()} onClick={() => review('rejected')}>반려</button>
          <button className="button primary" type="button" disabled={selected.taxStatus !== '계속사업자'} onClick={() => review('approved')}>인증 승인</button>
        </div>
      </div> : <p className="modal-caption">{approvalStatuses[selected.approval]} {selected.reviewedAt && '· ' + timestamp(selected.reviewedAt)} {selected.rejection && '· ' + selected.rejection}</p>}
    </Modal>}
  </>
}

export function AdminMatches({ data, save }) {
  const [filter, setFilter] = useState('all')
  const results = data.matches.filter((match) => filter === 'all' || match.status === filter)
  function advance(id, nextStatus) {
    const requiredStatus = nextStatus === 'connected' ? 'requested' : 'connected'
    const update = { status: nextStatus }
    if (nextStatus === 'connected') update.sms = { at: new Date().toISOString(), recipients: ['기사', '사업주'] }
    save((current) => {
      if (current.matches.find((match) => match.id === id)?.status !== requiredStatus) return current
      return { ...current, matches: changeRow(current.matches, id, update) }
    }, nextStatus === 'connected' ? '기사 연결과 문자 안내 기록을 저장했습니다.' : '작업 완료로 변경했습니다.')
  }
  return <>
    <PageHeading title="매칭 신청 관리" description="신청을 기사에게 연결하고 작업 완료까지 관리하세요." />
    <div className="status-tabs" aria-label="매칭 상태 필터">{Object.entries({ all: '전체', ...matchStatuses }).map(([key, label]) =>
      <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>)}</div>
    {results.length ? <div className="stack">{results.map((match) => {
      const driver = data.drivers.find((item) => item.id === match.driverId)
      const employer = data.employers.find((item) => item.id === match.employerId)
      return <article className="panel list-card" key={match.id}>
        <div className="list-head"><div><h2>{employer?.name}</h2><p>요청 기사 · {driver?.name}</p></div><MatchStatus status={match.status} /></div>
        <WorkSummary match={match} />
        {match.memo && <p className="preserve-lines">{match.memo}</p>}
        {match.sms && <Notice icon={MessageSquareText}><strong>{match.sms.recipients.join('·')}에게 문자 안내 발송 (데모)</strong><p>{timestamp(match.sms.at)}</p></Notice>}
        {match.status === 'requested' && <button className="button primary" type="button" onClick={() => advance(match.id, 'connected')}>기사 연결 및 문자 안내</button>}
        {match.status === 'connected' && <button className="button secondary" type="button" onClick={() => advance(match.id, 'completed')}>작업 완료 처리</button>}
      </article>
    })}</div> : <Empty icon={ClipboardList} title="해당 상태의 매칭 신청이 없어요" />}
  </>
}

export function AdminMembers({ data }) {
  const [tab, setTab] = useState('driver')
  const driverTab = tab === 'driver'
  const rows = driverTab ? data.drivers : data.employers
  return <>
    <PageHeading title="회원 관리" description="기사와 사업주 현황, 구독 상태를 확인하세요."
      action={<button className="button secondary" type="button" onClick={() => downloadMembers(data.drivers, data.employers)}><Download size={19} /> 회원 CSV 다운로드</button>} />
    <Notice icon={LockKeyhole}>회원 연락처는 화면과 CSV에서 가려서 표시합니다.</Notice>
    <div className="status-tabs" aria-label="회원 종류">
      <button type="button" aria-pressed={driverTab} onClick={() => setTab('driver')}>기사 {data.drivers.length}명</button>
      <button type="button" aria-pressed={!driverTab} onClick={() => setTab('employer')}>사업주 {data.employers.length}곳</button>
    </div>
    <section className="panel member-panel">
      <div className="member-head" aria-hidden="true"><span>이름</span><span>연락처</span><span>{driverTab ? '활동 지역' : '사업자 인증'}</span><span>구독 상태</span></div>
      <ul className="member-list" aria-label={driverTab ? '기사 회원 목록' : '사업주 회원 목록'}>{rows.map((item) => <li key={item.id}>
        <strong><UsersRound size={16} /> {item.name}</strong>
        <span className="member-phone">{privatePhone(item.phone)}</span>
        <span>{driverTab ? item.regions.join(' · ') : approvalStatuses[item.approval]}</span>
        <Badge tone="neutral">{item.subscription}</Badge>
      </li>)}</ul>
    </section>
  </>
}
