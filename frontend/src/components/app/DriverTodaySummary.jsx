import { Link } from 'react-router-dom'
import StatusBadge from '../common/StatusBadge'
import { formatDateTime } from '../../util/formatUtil'

// 앱(JIMGO 기사) 기사 홈 맨 위: 오늘 현황 숫자 3개 + 지금 처리할 운송 한 건
// 웹 기사 홈의 큰 메뉴 카드(운송 요청 목록 · 내 배차 관리)는 앱에서는 아래 탭과 겹쳐서 이것으로 바꾼다
// 데이터는 기사 홈(DriverHomePage)이 이미 불러온 목록을 그대로 받는다 — API를 더 부르지 않는다

// 지금 처리할 운송 고르기: 운송 중 → 도착 → 상차 완료 → 배차 완료 → 수령 확인 대기 순, 같으면 상차 예정이 빠른 것
const STATUS_ORDER = ['IN_TRANSIT', 'ARRIVED', 'PICKED_UP', 'ASSIGNED', 'DELIVERED']
const orderOf = (status) => {
  const index = STATUS_ORDER.indexOf(status)
  return index === -1 ? STATUS_ORDER.length : index
}

const pickCurrent = (dispatches) => [...dispatches].sort((a, b) => (
  orderOf(a.status) - orderOf(b.status) || String(a.pickupAt ?? '').localeCompare(String(b.pickupAt ?? ''))
))[0]

const thisMonthKey = () => {
  const today = new Date()
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
}

const CountLink = ({ to, label, count, loading, accent }) => (
  <Link to={to} className="grid justify-items-center gap-0.5 py-1">
    <span className={`text-[22px] leading-7 font-extrabold ${accent}`}>{loading ? '–' : count}</span>
    <span className="text-xs font-medium text-slate-500">{label}</span>
  </Link>
)

const DriverTodaySummary = ({ pendingShipments, assignedDispatches, completedShipments, loading }) => {
  const monthKey = thisMonthKey()
  const completedThisMonth = completedShipments.filter((item) => item.completedAt?.startsWith(monthKey)).length
  const current = pickCurrent(assignedDispatches)
  const others = assignedDispatches.length - 1

  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-3 divide-x divide-slate-100 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
        <CountLink to="/driver/dispatches?tab=pending" label="신청 대기" count={pendingShipments.length} loading={loading} accent="text-emerald-600" />
        <CountLink to="/driver/dispatches?tab=assigned" label="진행 중" count={assignedDispatches.length} loading={loading} accent="text-primary" />
        <CountLink to="/driver/settlements" label="이번 달 완료" count={completedThisMonth} loading={loading} accent="text-purple-600" />
      </div>

      {!loading && current && (
        <div className="grid gap-2 rounded-2xl border border-blue-100 bg-white p-3 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-primary">지금 처리할 운송</p>
            <StatusBadge status={current.status} size="sm" />
          </div>
          <h2 className="text-base leading-snug font-bold text-slate-900">{current.cargoName}</h2>
          <div className="grid gap-1 rounded-xl bg-slate-50 p-3 text-sm">
            <p className="flex gap-2"><span className="shrink-0 text-slate-500">출발</span><span className="min-w-0 font-medium text-slate-800">{current.originAddress}</span></p>
            <p className="flex gap-2"><span className="shrink-0 text-slate-500">도착</span><span className="min-w-0 font-medium text-slate-800">{current.destAddress}</span></p>
            <p className="flex gap-2"><span className="shrink-0 text-slate-500">상차</span><span className="font-medium text-slate-800">{formatDateTime(current.pickupAt, '정보 없음')}</span></p>
          </div>
          <Link
            to={`/driver/dispatches/${current.shipmentId}`}
            className="flex min-h-[38px] items-center justify-center rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-white"
          >
            배송 처리하기
          </Link>
          {others > 0 && (
            <Link to="/driver/dispatches?tab=assigned" className="text-center text-sm font-medium text-slate-500">
              진행 중인 운송 {others}건 더 보기 ›
            </Link>
          )}
        </div>
      )}

      {!loading && !current && (
        <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
          <p className="text-[15px] font-semibold text-slate-800">지금 진행 중인 운송이 없어요</p>
          <p className="text-sm text-slate-500">운송 요청에 지원하고 고객의 선택을 기다려 보세요.</p>
          <Link to="/driver/shipments" className="flex min-h-11 items-center justify-center rounded-xl bg-primary px-3 py-2 text-sm font-bold text-white">
            운송 요청 보러 가기
          </Link>
        </div>
      )}
    </div>
  )
}

export default DriverTodaySummary
