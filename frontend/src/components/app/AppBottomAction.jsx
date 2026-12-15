import { createPortal } from 'react-dom'
import { isApp } from '../../util/appUtil'

// 화면의 주요 버튼 자리 (배차 신청 · 다음 단계 처리 등)
// - 앱(JIMGO 기사): 화면 아래에 고정해서 스크롤해도 늘 엄지 닿는 곳에 있다
//   페이지 맨 끝(body)에 붙여서, 버튼이 카드 안에 있어도 카드 모양은 그대로이고
//   마지막 내용이 버튼에 가리지 않게 같은 높이의 빈칸도 맨 끝에 둔다
// - 웹: 지금 자리에 그대로 (감싸기만 하고 모양은 바꾸지 않는다)
const AppBottomAction = ({ children }) => {
  if (!isApp) return children

  return createPortal(
    <>
      <div aria-hidden="true" className="h-20" />
      <div className="app-fixed-action fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md">
        <div className="mx-auto max-w-3xl">{children}</div>
      </div>
    </>,
    document.body,
  )
}

export default AppBottomAction
