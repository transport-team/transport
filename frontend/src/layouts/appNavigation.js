// 앱(JIMGO 기사) 화면 이동 규칙 — 아래 탭(DriverAppLayout), 위쪽 '← 뒤로'(AppTopBar), 휴대폰 뒤로 버튼(AppRoot)이 같이 쓴다

// 아래 탭 (탭 화면에서만 보인다)
export const TABS = [
  { label: '홈', to: '/driver', icon: 'home' },
  { label: '운송 요청', to: '/driver/shipments', icon: 'box' },
  { label: '내 배차', to: '/driver/dispatches', icon: 'truck' },
  { label: '실적', to: '/driver/settlements', icon: 'chart' },
  { label: '내 정보', to: '/driver/me', icon: 'user' },
]

export const HOME_PATH = '/driver'

// 끝의 / 를 떼서 비교한다 (/driver/ → /driver)
export const normalizePath = (pathname) => pathname.replace(/\/+$/, '') || '/'

export const isTabPath = (path) => TABS.some((tab) => tab.to === path)

// 안쪽 화면에서 돌아갈 기록이 없을 때(알림 · 주소로 바로 들어옴) 갈 화면
// 앞에서부터 처음 맞는 것을 쓴다 (긴 경로를 위에)
const PARENTS = [
  ['/driver/shipments/', '/driver/shipments'],
  ['/driver/dispatches/history/', '/driver/dispatches?tab=history'],
  ['/driver/dispatches/', '/driver/dispatches?tab=assigned'],
  ['/driver/vehicles/register', '/driver/vehicles'],
  ['/driver/vehicles', '/driver/me'],
  ['/driver/inquiries', '/driver/me'],
  ['/driver/reviews', '/driver/me'],
]

export const parentPathOf = (path) => PARENTS.find(([prefix]) => path.startsWith(prefix))?.[1] ?? HOME_PATH
