import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'

// 앱(Capacitor 안드로이드 'JIMGO 기사')으로 열었는지 — 앱일 때만 앱 화면(아래 탭 · 기사 전용)을 쓰고 웹 화면은 그대로 둔다
// - 앱은 User-Agent가 JimgoDriverApp/…로 시작한다 (frontend/capacitor.config.js)
// - PC 브라우저에서 앱 화면을 보려면 주소 뒤에 ?app=1 (이 탭에서 유지), 끄려면 ?app=0
const APP_MODE_KEY = 'jimgo-app-mode'

const detectApp = () => {
  const param = new URLSearchParams(window.location.search).get('app')
  if (param === '1') sessionStorage.setItem(APP_MODE_KEY, '1')
  if (param === '0') sessionStorage.removeItem(APP_MODE_KEY)
  return Capacitor.isNativePlatform()
    || navigator.userAgent.startsWith('JimgoDriverApp/')
    || sessionStorage.getItem(APP_MODE_KEY) === '1'
}

export const isApp = detectApp()

// 앱이면 한 번 켠다 (main.jsx)
// - <html class="is-app">: layouts/appMode.css가 이 클래스에서만 적용된다
// - 상태바 글자 · 아이콘을 어둡게: 상태바 뒤가 흰색이라서 (android styles.xml, 휴대폰이 다크 모드여도)
// 화면은 상태바 · 아래 버튼 영역을 피해서 그려진다(Capacitor 기본). 레이아웃의 env(safe-area-inset-*)는 그때 0이고,
// 나중에 화면을 상태바 뒤까지 넓히면(index.html에 viewport-fit=cover) 그 값만큼 비켜 간다
export const applyAppMode = () => {
  if (!isApp) return
  document.documentElement.classList.add('is-app')
  if (Capacitor.isNativePlatform()) SystemBars.setStyle({ style: SystemBarsStyle.Light }).catch(() => {})
}
