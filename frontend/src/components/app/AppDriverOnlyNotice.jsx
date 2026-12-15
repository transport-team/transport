import jimgoLogo from '../../assets/jimgo-logo.webp'
import useCustomLogin from '../../hooks/useCustomLogin'
import { ROLE_NAME } from '../../util/roleUtil'

// 앱(JIMGO 기사)은 기사 전용 — 고객 · 관리자로 로그인하면 이 안내를 보여 주고 로그아웃만 할 수 있다 (router/RequireAuth)
// 화면만 막는 것이고, 실제 권한 검사는 서버가 한다
const AppDriverOnlyNotice = () => {
  const { loginState, doLogout } = useCustomLogin()

  return (
    <div className="app-compact-content flex min-h-screen flex-col bg-white px-5 pt-[calc(env(safe-area-inset-top)+2.5rem)] pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
      <img src={jimgoLogo} alt="JIMGO 짐고" className="h-9 w-auto self-start" />
      <h1 className="mt-6 text-xl leading-snug font-extrabold text-slate-900">
        기사 전용 앱이에요
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
        {loginState.name}님은 {ROLE_NAME[loginState.role] ?? '다른 역할'} 계정으로 로그인했어요.
        <br />
        고객 · 관리자 기능은 웹 사이트에서 이용해 주세요.
      </p>
      <button
        type="button"
        onClick={doLogout}
        className="mt-auto min-h-12 w-full rounded-2xl bg-primary text-base font-bold text-white"
      >
        로그아웃하고 기사 계정으로 로그인
      </button>
    </div>
  )
}

export default AppDriverOnlyNotice
