import { cloneElement, useEffect, useId, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ChevronDown, ChevronRight, Clock3, HardHat, LockKeyhole, MapPin, X } from 'lucide-react'
import { equipment, equipmentText, matchStatuses, regions, workDate } from './data'

export function PageHeading({ title, description, back, action }) {
  return <header className="page-heading">
    <div>
      {back && <Link className="back-link" to={back.to}><ArrowLeft size={17} /> {back.label}</Link>}
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
    {action}
  </header>
}

export function Badge({ children, tone = 'green' }) {
  return <span className={'badge badge-' + tone}>{children}</span>
}

export function Notice({ icon: Icon, tone = '', children }) {
  return <div className={'notice ' + tone}>{Icon && <Icon size={20} aria-hidden="true" />}<div>{children}</div></div>
}

export function Empty({ icon: Icon = LockKeyhole, title, children, action }) {
  return <div className="panel empty">
    <span className="tile-icon"><Icon size={25} aria-hidden="true" /></span>
    <h2>{title}</h2>
    {children && <p>{children}</p>}
    {action}
  </div>
}

export function Field({ label, hint, children }) {
  const id = useId()
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    {cloneElement(children, { id, 'aria-describedby': hint ? id + '-hint' : undefined })}
    {hint && <small id={id + '-hint'}>{hint}</small>}
  </div>
}

export function Select({ children, ...props }) {
  return <span className="select-wrap"><select {...props}>{children}</select><ChevronDown size={17} aria-hidden="true" /></span>
}

export function RegionOptions() {
  return regions.map((region) => <option key={region}>{region}</option>)
}

export function EquipmentOptions() {
  return Object.keys(equipment).map((type) => <option key={type}>{type}</option>)
}

export function TonOptions({ type }) {
  const options = type ? equipment[type] : [...new Set(Object.values(equipment).flat())].sort((a, b) => a - b)
  return options.map((tonnage) => <option key={tonnage} value={tonnage}>{tonnage}t</option>)
}

export function ErrorText({ children }) {
  return children && <p className="error-text" role="alert">{children}</p>
}

export function Avatar({ name, index = 0 }) {
  return <span className={'avatar avatar-' + (index % 3)} aria-hidden="true">{name[0]}</span>
}

export function DriverCard({ driver, index }) {
  return <Link className="driver-card" to={'/employer/drivers/' + driver.id} aria-label={driver.name + ' 기사 프로필'}>
    <div className="driver-top">
      <Avatar name={driver.name} index={index} />
      <div><h3>{driver.name} 기사</h3><span className="driver-exp"><Clock3 size={14} /> 경력 {driver.experience}년</span></div>
      <ChevronRight className="card-arrow" size={19} aria-hidden="true" />
    </div>
    <div className="driver-tags">{equipmentText(driver).map((label) => <span className="tag" key={label}>{label}</span>)}</div>
    <div className="driver-location"><MapPin size={16} aria-hidden="true" /> {driver.regions.join(' · ')}</div>
  </Link>
}

export function MatchStatus({ status }) {
  return <Badge tone={{ requested: 'amber', connected: 'green', completed: 'neutral' }[status]}>{matchStatuses[status]}</Badge>
}

export function WorkSummary({ match }) {
  return <div className="work-summary">
    <span><Clock3 size={16} /> {workDate(match.date)}</span>
    <span><MapPin size={16} /> {match.region}</span>
    <span><HardHat size={16} /> {match.type} {match.tonnage}t</span>
  </div>
}

export function Modal({ title, children, onClose }) {
  const reference = useRef()
  const titleId = useId()
  useEffect(() => {
    const dialog = reference.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog className="modal" ref={reference} aria-labelledby={titleId} onCancel={(event) => { event.preventDefault(); onClose() }}>
    <div className="modal-head"><h2 id={titleId}>{title}</h2><button className="icon-button" type="button" aria-label="닫기" onClick={onClose}><X size={22} /></button></div>
    {children}
  </dialog>
}
