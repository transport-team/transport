import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  getAvailableShipments,
  getMyAssignedDispatches,
  getMyDispatchHistory,
} from '../../api/dispatchApi'
import StatusBadge from '../../components/common/StatusBadge'
import { shipmentStatusBadge, shipmentStatusLabel } from '../../util/shipmentStatusUtil'
import { formatDateTime } from '../../util/formatUtil'
import { isApp } from '../../util/appUtil'

// 기사: 내가 신청한 운송 요청 및 배차 내역 관리
const DriverMyDispatchPage = () => {
  // 현재 선택한 탭을 URL에 저장
  const [searchParams, setSearchParams] = useSearchParams()

  const tabParam = searchParams.get('tab')
  const activeTab = ['pending', 'assigned', 'history'].includes(tabParam)
    ? tabParam
    : 'pending'
  const [appliedShipments, setAppliedShipments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // 배차 확정 목록
  const [assignedDispatches, setAssignedDispatches] = useState([])
  const [assignedLoading, setAssignedLoading] = useState(false)
  const [assignedError, setAssignedError] = useState('')

  // 지난 배차 신청 및 배송 내역
  const [dispatchHistory, setDispatchHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyError, setHistoryError] = useState('')

  // 현재 API에서 조회 가능한 신청 대기 목록
  useEffect(() => {
    const loadMyApplications = async () => {
      try {
        const data = await getAvailableShipments()

        // 로그인한 기사가 이미 신청한 REQUESTED 요청만 표시
        const myApplications = data.filter(
          (shipment) => shipment.alreadyApplied === true
        )

        setAppliedShipments(myApplications)
      } catch (err) {
        console.error('내 배차 신청 목록 조회 실패:', err)
        setError('배차 신청 목록을 불러오지 못했습니다.')
      } finally {
        setLoading(false)
      }
    }

    loadMyApplications()
  }, [])

  // 기사: 본인의 지난 배차 내역 조회
  useEffect(() => {
    if (activeTab !== 'history') return

    let isActive = true

    const loadDispatchHistory = async () => {
      setHistoryLoading(true)
      setHistoryError('')

      try {
        const data = await getMyDispatchHistory()

        if (isActive) {
          setDispatchHistory(data)
        }
      } catch (err) {
        console.error('지난 배차 내역 조회 실패:', err)

        if (isActive) {
          setHistoryError('지난 배차 내역을 불러오지 못했습니다.')
        }
      } finally {
        if (isActive) {
          setHistoryLoading(false)
        }
      }
    }

    loadDispatchHistory()

    return () => {
      isActive = false
    }
  }, [activeTab])

  // 기사: 본인의 배차 확정 목록 조회
  useEffect(() => {
    if (activeTab !== 'assigned') return

    let isActive = true

    const loadAssignedDispatches = async () => {
      setAssignedLoading(true)
      setAssignedError('')

      try {
        const data = await getMyAssignedDispatches()

        if (isActive) {
          setAssignedDispatches(data)
        }
      } catch (err) {
        console.error('배차 확정 목록 조회 실패:', err)

        if (isActive) {
          setAssignedError('배차 확정 목록을 불러오지 못했습니다.')
        }
      } finally {
        if (isActive) {
          setAssignedLoading(false)
        }
      }
    }

    loadAssignedDispatches()

    return () => {
      isActive = false
    }
  }, [activeTab])

  const tabs = [
    { id: 'pending', label: '신청 대기' },
    { id: 'assigned', label: '배차 확정' },
    { id: 'history', label: '지난 내역' },
  ]

  // 지난 내역의 신청 상태 이름 · 배지 색 (선정된 신청은 배송 상태라 공통 표 util/shipmentStatusUtil.js를 쓴다)
  const applicationStatusNames = {
    WITHDRAWN: '신청 취소',
    REJECTED: '신청 거절',
    NOT_SELECTED: '미선정',
  }

  const applicationStatusColors = {
    WITHDRAWN: 'border-gray-200 bg-gray-100 text-gray-600',
    REJECTED: 'border-red-200 bg-red-50 text-red-700',
    NOT_SELECTED: 'border-gray-200 bg-gray-100 text-gray-600',
  }

  return (
    <section className="grid min-w-0 gap-5">
      {/* 기사 홈으로 돌아가기 — 앱(JIMGO 기사)은 아래 탭이 같은 역할 */}
      {!isApp && (
        <Link
          to="/driver"
          className="w-fit text-sm text-gray-500 hover:text-blue-600"
        >
          ← 기사 홈으로
        </Link>
      )}

      {/* 페이지 제목 — 웹에서만 (앱은 아래 탭이 화면 이름을 알려 준다) */}
      {!isApp && (
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            내 배차 관리
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            내가 신청한 운송 요청과 배차 현황을 확인할 수 있습니다.
          </p>
        </div>
      )}

      {/* 배차 상태별 탭 */}
      <div className="grid min-w-0 grid-cols-3 gap-2 rounded-xl bg-gray-100 p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSearchParams({ tab: tab.id })}
            className={`rounded-lg px-2 py-3 text-sm font-semibold transition ${activeTab === tab.id
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-500 hover:text-gray-800'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 신청 대기 목록 */}
      {activeTab === 'pending' && (
        <div className="grid min-w-0 gap-4">
          {loading ? (
            <p className="text-gray-500">불러오는 중...</p>
          ) : error ? (
            <p className="rounded-xl bg-red-50 p-5 text-red-600">
              {error}
            </p>
          ) : appliedShipments.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm">
              <p className="text-gray-500">
                현재 신청 대기 중인 운송 요청이 없습니다.
              </p>
              <Link
                to="/driver/shipments"
                className="mt-3 inline-block text-sm font-semibold text-blue-600"
              >
                운송 요청 찾아보기 →
              </Link>
            </div>
          ) : (
            appliedShipments.map((shipment) => (
              <Link
                key={shipment.shipmentId}
                to={`/driver/shipments/${shipment.shipmentId}?from=my-dispatches`}
                className="block min-h-11 min-w-0 w-full rounded-xl border border-green-100 bg-white p-3.5 text-inherit no-underline shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">
                    신청 대기 중
                  </span>
                  <span className="max-w-full truncate text-[11px] text-gray-500">
                    상차 {formatDateTime(shipment.pickupAt, '정보 없음')}
                  </span>
                </div>
                <div className="mt-2 flex min-w-0 items-center gap-2 text-xs text-gray-700">
                  <span className="min-w-0 flex-1 truncate">{shipment.originAddress}</span>
                  <span className="shrink-0 text-gray-400" aria-hidden="true">→</span>
                  <span className="min-w-0 flex-1 truncate text-right">{shipment.destAddress}</span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-3 border-t border-gray-100 pt-2">
                  <h2 className="min-w-0 truncate text-sm font-semibold text-gray-900">
                    {shipment.cargoName}
                  </h2>
                  <span className="shrink-0 text-sm font-bold text-blue-700">
                    {Number(shipment.fare || 0).toLocaleString('ko-KR')}원
                  </span>
                </div>
              </Link>
            ))

          )}
        </div>
      )}


      {/* 배차 확정 목록 */}
      {activeTab === 'assigned' && (
        <div className="grid min-w-0 gap-4">
          {assignedLoading ? (
            <p className="text-gray-500">불러오는 중...</p>
          ) : assignedError ? (
            <p className="rounded-xl bg-red-50 p-5 text-red-600">
              {assignedError}
            </p>
          ) : assignedDispatches.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm">
              <p className="text-gray-500">
                현재 배차 확정된 운송 요청이 없습니다.
              </p>
            </div>
          ) : (

            assignedDispatches.map((dispatch) => (
              <Link
                key={dispatch.dispatchId}
                to={`/driver/dispatches/${dispatch.shipmentId}`}
                className="block min-h-11 min-w-0 w-full rounded-xl border border-gray-200 bg-white p-3.5 text-inherit no-underline shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                  <span className="[&_.rounded-full]:px-2 [&_.rounded-full]:py-0.5">
                    <StatusBadge status={dispatch.status} size="sm" />
                  </span>
                  <span className="max-w-full truncate text-[11px] text-gray-500">
                    상차 {formatDateTime(dispatch.pickupAt, '정보 없음')}
                  </span>
                </div>
                <div className="mt-2 flex min-w-0 items-center gap-2 text-xs text-gray-700">
                  <span className="min-w-0 flex-1 truncate">{dispatch.originAddress}</span>
                  <span className="shrink-0 text-gray-400" aria-hidden="true">→</span>
                  <span className="min-w-0 flex-1 truncate text-right">{dispatch.destAddress}</span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-3 border-t border-gray-100 pt-2">
                  <h2 className="min-w-0 truncate text-sm font-semibold text-gray-900">
                    {dispatch.cargoName}
                  </h2>
                  <span className="shrink-0 text-sm font-bold text-blue-700">
                    {Number(dispatch.fare || 0).toLocaleString('ko-KR')}원
                  </span>
                </div>
              </Link>
            ))

          )}
        </div>
      )}


      {/* 지난 배차 신청 및 배송 내역 */}
      {activeTab === 'history' && (
        <div className="grid min-w-0 gap-4">
          {historyLoading ? (
            <p className="text-gray-500">불러오는 중...</p>
          ) : historyError ? (
            <p className="rounded-xl bg-red-50 p-5 text-red-600">
              {historyError}
            </p>
          ) : dispatchHistory.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm">
              <p className="text-gray-500">
                지난 배차 내역이 없습니다.
              </p>
            </div>
          ) : (
            dispatchHistory.map((history) => {
              const status = history.applicationStatus === 'SELECTED'
                ? history.shipmentStatus
                : history.applicationStatus

              return (
                <Link
                  key={history.applicationId}
                  to={`/driver/dispatches/history/${history.applicationId}`}
                  className="block min-h-11 min-w-0 rounded-xl border border-gray-200 bg-white p-3.5 text-inherit no-underline shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-xs font-bold ${applicationStatusColors[status] ?? shipmentStatusBadge(status)}`}
                    >
                      {applicationStatusNames[status] ?? shipmentStatusLabel(status)}
                    </span>
                    <span className="max-w-full truncate text-[11px] text-gray-500">
                      {formatDateTime(
                        history.applicationStatus === 'SELECTED' && history.shipmentStatus === 'COMPLETED'
                          ? history.completedAt
                          : history.updatedAt,
                        '정보 없음',
                      )}
                    </span>
                  </div>
                  <div className="mt-2 flex min-w-0 items-center gap-2 text-xs text-gray-700">
                    <span className="min-w-0 flex-1 truncate">{history.originAddress}</span>
                    <span className="shrink-0 text-gray-400" aria-hidden="true">→</span>
                    <span className="min-w-0 flex-1 truncate text-right">{history.destAddress}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-3 border-t border-gray-100 pt-2">
                    <h2 className="min-w-0 truncate text-sm font-semibold text-gray-900">
                      {history.cargoName}
                    </h2>
                    <span className="shrink-0 text-sm font-bold text-blue-700">
                      {Number(history.fare || 0).toLocaleString('ko-KR')}원
                    </span>
                  </div>
                </Link>
              )
            })
          )}
        </div>
      )}

    </section>
  )
}

export default DriverMyDispatchPage
