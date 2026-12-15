import { Link, useLocation, useNavigate } from 'react-router-dom'
import jimgoLogo from '../assets/jimgo-logo.webp'

// 앱 위쪽 바 (앱 전용 레이아웃 DriverAppLayout · BasicLayout에서 쓴다)
// - backTo가 없으면 왼쪽에 로고, 있으면 '← 뒤로' (돌아갈 기록이 없으면 backTo로 — 알림 · 주소로 바로 들어온 경우)
// - 상태바 높이(env(safe-area-inset-top))만큼 내려서 그린다 — 앱은 상태바 뒤까지 화면을 쓴다 (util/appUtil.js)
// right: 오른쪽에 둘 것 (알림 종 등)
const AppTopBar = ({ backTo, right }) => {
  const navigate = useNavigate()
  const location = useLocation()

  // 앱을 켜고 처음 연 화면은 key가 'default' — 그때는 뒤로 갈 기록이 없다
  const goBack = () => (location.key !== 'default' ? navigate(-1) : navigate(backTo, { replace: true }))

  return (
    <header className="app-top-bar sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-12 max-w-3xl items-center gap-2 px-3">
        {backTo ? (
          <button
            type="button"
            onClick={goBack}
            className="-ml-1 inline-flex h-10 items-center gap-0.5 rounded-full pr-3 pl-1 text-[15px] font-semibold text-slate-800"
          >
            <svg aria-hidden="true" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 5l-7 7 7 7" />
            </svg>
            뒤로
          </button>
        ) : (
          <Link to="/driver" aria-label="JIMGO 짐고 홈으로" className="inline-flex min-h-11 items-center rounded-lg pl-1">
            <img src={jimgoLogo} alt="JIMGO 짐고" className="block h-6 w-auto" />
          </Link>
        )}
        <div className="ml-auto flex items-center">{right}</div>
      </div>
    </header>
  )
}

export default AppTopBar
