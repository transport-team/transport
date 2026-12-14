// 기사용 안드로이드 앱(Capacitor) 설정 — `npx cap sync android` 때 읽어서 android 폴더에 넣는다
// 앱은 화면을 안에 넣지 않고 server.url(ngrok 주소)을 연다 (docs/decisions.md 2026-12-14)
// ngrok 주소는 공개 저장소에 올리지 않는다 → frontend/.env의 CAP_SERVER_URL에 적는다 (.env.example 참고)
import { existsSync, readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'

const envFile = new URL('./.env', import.meta.url)
const { CAP_SERVER_URL } = existsSync(envFile) ? parseEnv(readFileSync(envFile, 'utf8')) : {}

if (!CAP_SERVER_URL) {
  throw new Error('frontend/.env에 CAP_SERVER_URL(앱이 열 ngrok 주소)을 적어 주세요. 예: CAP_SERVER_URL=https://<ngrok 고정 도메인>')
}

export default {
  appId: 'com.transport.jimgo.driver',
  appName: 'JIMGO 기사',
  webDir: 'dist',
  server: {
    url: CAP_SERVER_URL,
    androidScheme: 'https',
  },
  android: {
    // Mozilla로 시작하지 않는 UA라서 ngrok 무료판 경고 페이지를 건너뛴다. 화면도 이 값으로 앱인지 안다 (src/util/appUtil.js)
    overrideUserAgent: 'JimgoDriverApp/1.0 (Linux; Android) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36',
  },
  plugins: {
    // 흰 상태바 위에 어두운 아이콘
    SystemBars: { style: 'LIGHT' },
  },
}
