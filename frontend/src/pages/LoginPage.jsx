import { useState } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom'
import jimgoLogo from '../assets/jimgo-logo.webp'
import useCustomLogin from '../hooks/useCustomLogin'
import BasicLayout from '../layouts/BasicLayout'
import { isApp } from '../util/appUtil'
import { ROLE_HOME } from '../util/roleUtil'

// 시드 계정 (data.sql, 비밀번호 1234) — 개발 서버에서만 안내
const SEED_ACCOUNTS = ['customer@transport.test', 'driver@transport.test', 'admin@transport.test']

// 가입 직후 안내 (SignupPage가 router state로 { signupRole, email }을 넘긴다)
const SIGNUP_NOTICE = {
  CUSTOMER: '가입이 끝났어요. 로그인해 주세요.',
  DRIVER: '가입 신청이 접수됐어요. 관리자 승인 후 로그인할 수 있어요.',
}

// 웹 · 앱(JIMGO 기사) 화면 모양 — 로그인 처리는 같다
const UI = isApp
  ? {
    title: 'text-xl leading-snug font-extrabold text-slate-900',
    notice: 'rounded-xl p-3.5 text-sm',
    label: 'grid gap-1.5 text-sm',
    input: 'h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-base focus:border-primary focus:bg-white focus:outline-none',
    button: 'mt-2 min-h-12 rounded-2xl bg-primary text-[15px] font-bold text-white disabled:opacity-60',
  }
  : {
    title: 'text-2xl font-bold',
    notice: 'rounded p-3 text-sm',
    label: 'grid gap-1 text-sm',
    input: 'rounded border border-gray-300 bg-white px-3 py-2 focus:border-blue-600 focus:outline-none',
    button: 'rounded bg-blue-700 py-2.5 font-medium text-white hover:bg-blue-800 disabled:opacity-60',
  }

// 앱의 로그인은 첫 화면이라 웹 헤더 없이 화면 전체를 쓴다 (상태바 · 제스처 바만큼 비켜서)
const AppLoginScreen = ({ children }) => (
  <div className="app-compact-content min-h-screen bg-white px-5 pt-[calc(env(safe-area-inset-top)+2rem)] pb-[calc(env(safe-area-inset-bottom)+2rem)]">
    <div className="mx-auto grid max-w-sm gap-6">
      <img src={jimgoLogo} alt="JIMGO 짐고" className="h-9 w-auto justify-self-start" />
      {children}
    </div>
  </div>
)

// 로그인: 성공하면 역할별 첫 화면으로 (보호된 화면에서 왔으면 그 화면으로)
const LoginPage = () => {
  const location = useLocation()
  const [loginParam, setLoginParam] = useState({ email: location.state?.email ?? '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [searchParams] = useSearchParams()
  const { loginState, isLogin, doLogin } = useCustomLogin()
  const signupNotice = SIGNUP_NOTICE[location.state?.signupRole]

  if (isLogin) {
    const home = ROLE_HOME[loginState.role] ?? '/'
    const redirect = searchParams.get('redirect')
    // 내 역할 화면 안의 주소로만 돌려보낸다 (다른 역할 화면 · 바깥 주소 X)
    return <Navigate to={redirect?.startsWith(home) ? redirect : home} replace />
  }

  const handleChange = (e) => setLoginParam({ ...loginParam, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await doLogin(loginParam)  // 성공하면 로그인 상태가 바뀌어 위의 Navigate로 이동
    } catch (err) {
      setError(err.message ?? '로그인하지 못했어요.')
      setSubmitting(false)
    }
  }

  const Screen = isApp ? AppLoginScreen : BasicLayout

  return (
    <Screen>
      <div className={isApp ? 'grid gap-6' : 'mx-auto grid max-w-sm gap-6'}>
        {isApp ? (
          <div className="grid gap-2">
            <h1 className={UI.title}>기사님, 반가워요!</h1>
            <p className="text-[15px] text-slate-500">승인된 기사 계정으로 로그인해 주세요.</p>
          </div>
        ) : (
          <h1 className={UI.title}>로그인</h1>
        )}
        {signupNotice && <p className={`${UI.notice} bg-emerald-50 text-emerald-800`}>{signupNotice}</p>}
        {searchParams.get('expired') && (
          <p className={`${UI.notice} bg-amber-50 text-amber-800`}>로그인 시간이 끝났어요. 다시 로그인해 주세요.</p>
        )}
        <form onSubmit={handleSubmit} className="grid gap-4">
          <label htmlFor="login-email" className={UI.label}>
            <span className="font-medium">이메일</span>
            <input
              id="login-email" name="email" type="email" autoComplete="username" required
              value={loginParam.email} onChange={handleChange}
              className={UI.input}
            />
          </label>
          <label htmlFor="login-password" className={UI.label}>
            <span className="font-medium">비밀번호</span>
            <input
              id="login-password" name="password" type="password" autoComplete="current-password" required
              value={loginParam.password} onChange={handleChange}
              className={UI.input}
            />
          </label>
          {error && <p role="alert" className={`${UI.notice} bg-red-50 text-red-800`}>{error}</p>}
          <button type="submit" disabled={submitting} className={UI.button}>
            {submitting ? '로그인 중...' : '로그인'}
          </button>
        </form>
        <p className={isApp ? 'text-center text-sm text-slate-500' : 'text-sm text-gray-600'}>
          {isApp ? '처음이신가요?' : '아직 회원이 아닌가요?'}{' '}
          <Link to="/signup" className="font-medium text-blue-700 hover:underline">{isApp ? '기사 회원가입' : '회원가입'}</Link>
        </p>
        {import.meta.env.DEV && (
          <p className="text-xs text-gray-500">개발용 시드 계정 (비밀번호 1234): {SEED_ACCOUNTS.join(' · ')}</p>
        )}
      </div>
    </Screen>
  )
}

export default LoginPage
