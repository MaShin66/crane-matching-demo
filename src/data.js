export const regions = ['서울', '경기', '인천', '강원', '충북', '충남', '대전', '세종', '전북', '전남', '광주', '경북', '경남', '대구', '울산', '부산', '제주']
export const equipment = {
  '이동식 크레인': [25, 50, 70, 100, 130, 200, 250, 300],
  '카고 크레인': [3, 5, 11, 18, 25],
  '타워 크레인': [8, 12, 16, 20, 25],
  '크롤러 크레인': [50, 80, 100, 150, 250, 300],
}
export const matchStatuses = { requested: '신청', connected: '연결 완료', completed: '작업 완료' }
export const approvalStatuses = { draft: '인증 준비', pending: '승인 대기', approved: '인증 완료', rejected: '반려' }
export const subscription = '무료 이용 중'
export const storageKey = 'lifton-crane-demo-v2'

const seedProfiles = [
  { name: '김○○', regions: ['서울', '경기', '인천'], equipment: [{ type: '이동식 크레인', tonnage: 50 }, { type: '이동식 크레인', tonnage: 100 }], experience: 18, license: '기중기운전기능사', bio: '도심 건설 현장과 철골 양중 작업을 주로 합니다. 작업 전 진입로와 장비 설치 공간을 함께 확인합니다.' },
  { name: '박○○', regions: ['부산', '울산', '경남'], equipment: [{ type: '카고 크레인', tonnage: 11 }, { type: '카고 크레인', tonnage: 25 }], experience: 12, license: '이동식크레인 조종 교육 이수', bio: '자재 하역과 공장 설비 반입 경험이 많습니다. 현장 조건에 따라 장비 배치와 동선을 협의합니다.' },
  { name: '이○○', regions: ['대전', '세종', '충남'], equipment: [{ type: '타워 크레인', tonnage: 12 }, { type: '타워 크레인', tonnage: 20 }], experience: 9, license: '타워크레인운전기능사', bio: '공동주택과 물류센터 타워크레인 현장에서 작업합니다. 무전 신호와 작업 순서를 미리 맞춥니다.' },
]
const familyNames = ['최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신', '권', '황', '안', '송', '전', '홍', '고', '문', '양']
const bios = [
  '현장 진입로와 아웃트리거 설치 위치를 미리 확인하고 작업합니다.',
  '자재 상하차와 구조물 설치 경험이 있습니다. 작업 위치와 반경을 먼저 협의합니다.',
  '현장 신호수와 무전 채널, 작업 시간을 사전에 맞춰 진행합니다.',
  '설비 이동과 중량물 양중을 담당해 왔습니다. 작업 전 인양 계획을 확인합니다.',
]

const certificateSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 405"><rect width="600" height="405" rx="16" fill="#f6f8f5"/><rect x="25" y="25" width="550" height="355" rx="10" fill="white" stroke="#93ab9d"/><g fill="#173c30" text-anchor="middle" font-family="sans-serif"><text x="300" y="104" font-size="30" font-weight="700">사업자등록증 확인용 예시</text><text x="300" y="150" font-size="17">리프트온 제안용 가상 서류</text><text x="300" y="326" font-size="20" fill="#527461">데모 견본</text></g><path d="M145 200h310m-310 25h250m-250 25h278" stroke="#d4dfd7" stroke-width="7" stroke-linecap="round"/></svg>'
const certificate = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(certificateSvg)

function dateAfter(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return inputDate(date)
}

export function createSeed() {
  const types = Object.keys(equipment)
  const drivers = Array.from({ length: 40 }, (_, index) => {
    const type = types[index % types.length]
    const region = regions[(index - 3 + regions.length) % regions.length]
    const profile = seedProfiles[index] ?? {
      name: familyNames[(index - 3) % familyNames.length] + '○○',
      regions: [region],
      equipment: [{ type, tonnage: equipment[type][Math.floor(index / types.length) % equipment[type].length] }],
      experience: 3 + (index * 7) % 23,
      license: type === '타워 크레인' ? '타워크레인운전기능사' : '기중기운전기능사',
      bio: bios[Math.floor(index / types.length) % bios.length],
    }
    return { ...profile, id: 'driver-' + (index + 1), phone: '0100000' + (1234 + index), subscription }
  })
  const employers = [
    ['employer-1', '솔마루 양중 데모', 'approved', '0000000011', '4321'],
    ['employer-2', '푸른빔 현장 데모', 'pending', '0000000022', '4322'],
    ['employer-3', '새벽고리 구조물 데모', 'approved', '0000000033', '4323'],
  ].map(([id, name, approval, businessNumber, tail]) => ({
    id, name, approval, businessNumber, certificate, certificateName: '가상 사업자등록증.svg',
    phone: '0100000' + tail, taxStatus: '계속사업자', subscription,
  }))
  const createdAt = new Date().toISOString()
  const matches = [
    ['match-1', 'employer-1', 'driver-1', 'requested', '경기', '이동식 크레인', 50, '철골 자재 양중입니다. 오전 8시 예정입니다.', 5],
    ['match-2', 'employer-1', 'driver-2', 'connected', '부산', '카고 크레인', 11, '공장 설비 반입 현장입니다.', 7],
    ['match-3', 'employer-3', 'driver-3', 'completed', '세종', '타워 크레인', 12, '자재 인양 작업을 완료했습니다.', -2],
  ].map(([id, employerId, driverId, status, region, type, tonnage, memo, days]) => ({
    id, employerId, driverId, status, region, type, tonnage, memo, date: dateAfter(days), createdAt,
    sms: status === 'requested' ? null : { at: createdAt, recipients: ['기사', '사업주'] },
  }))
  return { drivers, employers, matches, driverId: null, employerId: 'employer-1' }
}

export function readData(fallback) {
  try {
    const stored = localStorage.getItem(storageKey)
    if (stored) {
      const parsed = JSON.parse(stored)
      if ([parsed?.drivers, parsed?.employers, parsed?.matches].every(Array.isArray)) return parsed
    }
  } catch {
    // A browser with unavailable storage can still show the seeded screens.
  }
  return fallback ?? createSeed()
}

export const digits = (value) => value.replace(/\D/g, '')
export const isMobile = (value) => /^010\d{8}$/.test(digits(value))
export const phoneText = (phone) => phone ? phone.replace(/^(\d{3})(\d{4})(\d{4})$/, '$1-$2-$3') : '—'
export const privatePhone = (phone) => phone ? '010-****-' + phone.slice(-4) : '—'
export const businessText = (number) => number ? number.replace(/^(\d{3})(\d{2})(\d{5})$/, '$1-$2-$3') : '—'
export const taxLookup = (number) => ({ 8: '휴업', 9: '폐업' })[number.at(-1)] || '계속사업자'
export const inputDate = (date = new Date()) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, '0')).join('-')
export const workDate = (value) => value ? value.split('-').map(Number).join('. ') + '.' : '—'
export const timestamp = (value) => value ? new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Seoul' }).format(new Date(value)) : '—'
export const changeRow = (rows, id, update) => rows.map((row) => row.id === id ? { ...row, ...update } : row)
export const displayName = (value) => value.trim().slice(0, 1) + '○○'
export const hasConnection = (matches, employerId, driverId) => matches.some((match) => match.employerId === employerId && match.driverId === driverId && match.status !== 'requested')
export const equipmentText = (profile) => Object.entries(groupEquipment(profile.equipment))
  .map(([type, items]) => type + ' ' + items.map(({ tonnage }) => tonnage + 't').join('·'))

function groupEquipment(items) {
  return items.reduce((groups, item) => {
    (groups[item.type] ??= []).push(item)
    return groups
  }, {})
}

export async function compactImage(file) {
  if (!/^image\/(jpeg|png|webp|gif|avif|heic|heif)$/.test(file.type)) {
    throw new Error('JPG, PNG 또는 WebP 형식의 사진을 선택해 주세요.')
  }
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    for (const maxSize of [960, 720, 540, 400]) {
      const scale = Math.min(1, maxSize / Math.max(image.width, image.height))
      canvas.width = Math.max(1, Math.round(image.width * scale))
      canvas.height = Math.max(1, Math.round(image.height * scale))
      const context = canvas.getContext('2d')
      context.fillStyle = '#ffffff'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      const data = canvas.toDataURL('image/jpeg', 0.76)
      if (data.length <= 175_000) return data
    }
    throw new Error('사진이 너무 큽니다. 가까이에서 찍은 선명한 사진을 선택해 주세요.')
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function downloadMembers(drivers, employers) {
  const rows = [
    ['구분', '이름', '연락처', '지역 또는 사업자 상태', '구독 상태'],
    ...drivers.map((driver) => ['기사', driver.name, privatePhone(driver.phone), driver.regions.join('·'), driver.subscription]),
    ...employers.map((employer) => ['사업주', employer.name, privatePhone(employer.phone), approvalStatuses[employer.approval], employer.subscription]),
  ]
  const csv = rows.map((row) => row.map((value) => {
    const safe = /^[\s]*[=+@-]|^[\t\r\n]/.test(value) ? "'" + value : value
    return '"' + safe.replaceAll('"', '""') + '"'
  }).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = '리프트온-회원.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
