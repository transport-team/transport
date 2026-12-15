import { isApp } from '../util/appUtil'
import AppHeader from './AppHeader'
import AppTopBar from './AppTopBar'

// 공개 화면 레이아웃 (메인 · 로그인 · 회원가입 · 공지사항 · FAQ)
// 앱(JIMGO 기사)에서는 웹 헤더 대신 '← 뒤로'만 있는 앱 바 (앱의 로그인 화면은 이 레이아웃을 쓰지 않는다)
const BasicLayout = ({ children }) => {
  if (isApp) {
    return (
      <div className="min-h-screen bg-white">
        <AppTopBar backTo="/driver" />
        <main className="app-compact-content mx-auto w-full min-w-0 max-w-3xl px-4 pt-3 pb-[calc(2rem+env(safe-area-inset-bottom))]">{children}</main>
      </div>
    )
  }
  return (
    <div className="min-h-screen bg-gray-50">
      <AppHeader />
      <main className="mx-auto w-full min-w-0 max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </div>
  )
}

export default BasicLayout
