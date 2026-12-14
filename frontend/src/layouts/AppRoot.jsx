import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { useEffect, useRef } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { isApp } from '../util/appUtil'
import { HOME_PATH, isTabPath, normalizePath, parentPathOf } from './appNavigation'

// 앱을 끄는 화면: 기사 홈 · 로그인 · 기사 전용 안내(고객 · 관리자 화면 주소)
const isExitPath = (path) => [HOME_PATH, '/login', '/'].includes(path) || path.startsWith('/customer') || path.startsWith('/admin')

// 모든 화면을 감싸는 최상위 (router/root.jsx). 웹에서는 화면만 그린다
// 앱(JIMGO 기사)에서는 휴대폰 뒤로 버튼을 안드로이드 앱처럼: 안쪽 화면 → 이전 화면, 다른 탭 → 홈 탭, 홈 · 로그인 → 앱 끄기
const AppRoot = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const onBackRef = useRef(null)

  // 리스너는 한 번만 붙이고, 누를 때마다 지금 화면 기준으로 판단한다
  useEffect(() => {
    onBackRef.current = () => {
      const path = normalizePath(location.pathname)
      if (isExitPath(path)) {
        App.exitApp()
      } else if (isTabPath(path)) {
        navigate(HOME_PATH, { replace: true })
      } else if (location.key !== 'default') {
        navigate(-1)
      } else {
        navigate(parentPathOf(path), { replace: true })
      }
    }
  })

  useEffect(() => {
    if (!isApp || !Capacitor.isNativePlatform()) return undefined
    const handle = App.addListener('backButton', () => onBackRef.current?.())
    return () => {
      handle.then((listener) => listener.remove())
    }
  }, [])

  return <Outlet />
}

export default AppRoot
