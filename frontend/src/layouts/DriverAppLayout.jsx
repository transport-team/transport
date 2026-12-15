import { useLayoutEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import NotificationBell from '../components/common/NotificationBell'
import AppTopBar from './AppTopBar'
import { isTabPath, normalizePath, parentPathOf, TABS } from './appNavigation'

// 앱(JIMGO 기사) 전용 기사 레이아웃 — 웹은 DriverLayout의 웹 헤더를 그대로 쓴다
// 위: 앱 바(탭 화면은 로고, 안쪽 화면은 ← 뒤로) + 알림 종 / 아래: 탭 5개 (탭 · 돌아갈 화면은 appNavigation.js)
// 아래 탭은 탭 화면에서만 보이고, 상세 · 처리 · 등록 같은 안쪽 화면은 탭을 숨겨 화면을 넓게 쓴다

const ICON_PATHS = {
  home: (
    <>
      <path d="M3.5 10.5 12 4l8.5 6.5" />
      <path d="M5.5 9v11h4.5v-5.5h4V20h4.5V9" />
    </>
  ),
  box: (
    <>
      <path d="M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4z" />
      <path d="M3.5 7.5 12 11.5l8.5-4M12 11.5v9" />
    </>
  ),
  truck: (
    <>
      <path d="M2.5 6h11v10h-11zM13.5 9.5h4l3 3.5v3h-7" />
      <circle cx="6.5" cy="17.5" r="1.7" fill="currentColor" />
      <circle cx="17" cy="17.5" r="1.7" fill="currentColor" />
    </>
  ),
  chart: <path d="M4 20h16M7 16v-4M12 16V7M17 16v-6.5" />,
  user: (
    <>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
    </>
  ),
}

const TabIcon = ({ name, active }) => (
  <svg aria-hidden="true" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.3 : 1.8} strokeLinecap="round" strokeLinejoin="round">
    {ICON_PATHS[name]}
  </svg>
)

const DriverAppLayout = () => {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const path = normalizePath(pathname)
  const isTabPage = isTabPath(path)
  const mainRef = useRef(null)

  // 화면이 바뀌면 맨 위부터 (앱처럼) — 같은 화면 안의 탭 · 필터(?tab=)는 그대로
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    mainRef.current?.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className={`${isTabPage ? 'driver-app-tab-shell' : 'min-h-screen'} bg-slate-50`}>
      <AppTopBar
        backTo={isTabPage ? null : parentPathOf(path)}
        right={<NotificationBell onNavigate={(shipmentId) => navigate(`/driver/dispatches/${shipmentId}`)} />}
      />

      <main
        ref={mainRef}
        className={`app-compact-content mx-auto w-full min-w-0 max-w-3xl px-4 pt-3 ${isTabPage
          ? 'driver-app-tab-content pb-3'
          : 'pb-[calc(1.5rem+env(safe-area-inset-bottom))]'}`}
      >
        <Outlet />
      </main>

      {isTabPage && (
        <nav
          aria-label="기사 메뉴"
          className="driver-app-tab-nav z-40 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]"
        >
          <ul className="mx-auto grid max-w-3xl grid-cols-5">
            {TABS.map((tab) => (
              <li key={tab.to}>
                <NavLink
                  to={tab.to}
                  end
                  className={({ isActive }) => `flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] ${isActive
                    ? 'font-bold text-primary'
                    : 'font-medium text-slate-500'}`}
                >
                  {({ isActive }) => (
                    <>
                      <span className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors ${isActive ? 'bg-primary-light' : ''}`}>
                        <TabIcon name={tab.icon} active={isActive} />
                      </span>
                      {tab.label}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  )
}

export default DriverAppLayout
