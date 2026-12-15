import { useEffect, useState } from 'react'
import { getAvailableShipments } from '../../api/dispatchApi'
import { getVehicleTypes } from '../../api/vehicleApi'
import { Link } from 'react-router-dom'
import { isApp } from '../../util/appUtil'
import { formatDateTime } from '../../util/formatUtil'

// 신청 가능 여부 필터 선택지 (웹은 선택 상자, 앱은 가로 칩)
const AVAILABILITY_OPTIONS = [
  { value: 'all', label: '전체' },
  { value: 'available', label: '신청 가능' },
  { value: 'applied', label: '이미 신청함' },
  { value: 'unavailable', label: '신청 불가' },
]

// 앱 필터 칸 공통 모양 (차종 · 날짜)
const APP_FILTER_CLASS = 'h-10 min-w-0 flex-1 rounded-full border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-primary'

// 기사: 배차 대기 중인 운송 요청 목록 화면
const DriverShipmentListPage = () => {
  const [shipments, setShipments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [availabilityFilter, setAvailabilityFilter] = useState('all')
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState('all')
  const [pickupDateFilter, setPickupDateFilter] = useState('')
  const [vehicleTypes, setVehicleTypes] = useState([])
  const [vehicleTypeError, setVehicleTypeError] = useState(false)

  useEffect(() => {
    const loadShipments = async () => {
      try {
        const data = await getAvailableShipments()
        setShipments(data)
      } catch (err) {
        console.error('운송 요청 목록 조회 실패:', err)
        setError('운송 요청 목록을 불러오지 못했습니다.')
      } finally {
        setLoading(false)
      }
    }

    loadShipments()
  }, [])

  // 등록된 차종 목록 조회
  useEffect(() => {
    let isActive = true

    getVehicleTypes()
      .then((data) => {
        if (!isActive) return
        setVehicleTypes(Array.isArray(data) ? data : [])
      })
      .catch((err) => {
        if (!isActive) return
        console.error('차종 목록 조회 실패:', err)
        setVehicleTypeError(true)
      })

    return () => {
      isActive = false
    }
  }, [])

  // 차종 필터 선택지 (DB에 등록된 활성 차종)
  const activeVehicleTypes = vehicleTypes.filter((type) => type.active)

  // 차종별 이름
  const vehicleTypeNames = Object.fromEntries(
    vehicleTypes.map((type) => [type.id, type.name])
  )

  // 신청 가능 여부에 따라 운송 요청 필터링
  const filteredShipments = shipments.filter((shipment) => {

    // 상차 예정일 필터
    if (pickupDateFilter &&
      shipment.pickupAt?.slice(0, 10) !== pickupDateFilter) {
      return false
    }
    // 선택한 차종과 일치하는 운송 요청만 표시
    if (vehicleTypeFilter !== 'all' &&
      String(shipment.vehicleTypeId) !== vehicleTypeFilter) {
      return false
    }

    if (availabilityFilter === 'available') {
      return shipment.canApply === true && !shipment.alreadyApplied
    }

    if (availabilityFilter === 'applied') {
      return shipment.alreadyApplied === true
    }

    if (availabilityFilter === 'unavailable') {
      return shipment.canApply === false && !shipment.alreadyApplied
    }

    return true
  })

  return (
    <section className="grid min-w-0 gap-4">
      {/* 제목 · 설명은 웹에서만 — 앱(JIMGO 기사)은 아래 탭이 화면 이름을 알려 준다 */}
      {!isApp && (
        <>
          <h1 className="text-xl font-bold">운송 요청 목록</h1>

          <p className="text-sm text-gray-600">
            현재 지원 가능한 운송 요청을 확인할 수 있습니다.
          </p>
        </>
      )}


      {/* 앱(JIMGO 기사) 필터: 신청 가능 여부는 가로로 넘기는 칩, 차종 · 상차일은 한 줄 */}
      {isApp && (
        <div className="grid min-w-0 gap-2">
          <div role="group" aria-label="신청 가능 여부" className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            {AVAILABILITY_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={availabilityFilter === option.value}
                onClick={() => setAvailabilityFilter(option.value)}
                className={`h-9 shrink-0 rounded-full border px-4 text-sm font-semibold ${availabilityFilter === option.value
                  ? 'border-primary bg-primary text-white'
                  : 'border-slate-200 bg-white text-slate-600'}`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <div className="grid min-w-0 grid-cols-2 gap-2">
            <select
              aria-label="요청 차종"
              value={vehicleTypeFilter}
              onChange={(e) => setVehicleTypeFilter(e.target.value)}
              className={`${APP_FILTER_CLASS} w-full`}
            >
              <option value="all">전체 차종</option>
              {activeVehicleTypes.map((type) => (
                <option key={type.id} value={String(type.id)}>{type.name}</option>
              ))}
            </select>
            {/* 휴대폰의 빈 날짜 칸은 아무 글자도 안 보여서, 비었을 때만 안내 글자를 겹쳐 둔다 (누르면 날짜 칸이 받는다) */}
            <label className="relative flex min-w-0 flex-1">
              <input
                type="date"
                aria-label="상차 예정일"
                value={pickupDateFilter}
                onChange={(e) => setPickupDateFilter(e.target.value)}
                className={`${APP_FILTER_CLASS} w-full ${pickupDateFilter ? '' : '[&::-webkit-datetime-edit]:text-transparent'}`}
              />
              {!pickupDateFilter && (
                <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-700">
                  상차일 전체
                </span>
              )}
            </label>
            {pickupDateFilter && (
              <button
                type="button"
                onClick={() => setPickupDateFilter('')}
                aria-label="상차 예정일 지우기"
                className="h-10 shrink-0 rounded-full border border-slate-200 bg-white px-3 text-sm text-slate-500"
              >
                ✕
              </button>
            )}
          </div>
          {vehicleTypeError && <p className="text-xs text-red-600">차종 목록을 불러오지 못했습니다.</p>}
        </div>
      )}

      {/* 운송 요청 필터 */}
      <div className={`grid grid-cols-1 gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100 md:grid-cols-3 ${isApp ? 'hidden' : ''}`}>
        {/* 신청 가능 여부 필터 */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-600">
            신청 가능 여부
          </label>
          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
          >
            {AVAILABILITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>

        {/* 차종 필터 */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-600">
            요청 차종
          </label>
          <select
            value={vehicleTypeFilter}
            onChange={(e) => setVehicleTypeFilter(e.target.value)}
            className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
          >
            <option value="all">전체 차종</option>
            {activeVehicleTypes.map((type) => (
              <option key={type.id} value={String(type.id)}>
                차종 {type.id} ({type.name})
              </option>
            ))}
          </select>
          {vehicleTypeError && (
            <p className="mt-1 text-xs text-red-600">
              차종 목록을 불러오지 못했습니다.
            </p>
          )}
        </div>

        {/* 상차 예정일 필터 */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-600">
            상차 예정일
          </label>
          <input
            type="date"
            value={pickupDateFilter}
            onChange={(e) => setPickupDateFilter(e.target.value)}
            className="h-11 w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>


      {loading ? (
        <p className="text-gray-500">불러오는 중...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : filteredShipments.length === 0 ? (
        <div className="rounded-xl border border-gray-100 bg-white p-6 text-center text-gray-500 shadow-sm">
          선택한 조건에 맞는 운송 요청이 없습니다.
        </div>
      ) : (
        <div className="grid min-w-0 gap-4">

          {filteredShipments.map((shipment) => (
            <Link
              key={shipment.shipmentId}
              to={`/driver/shipments/${shipment.shipmentId}`}
              className={`block min-h-11 min-w-0 w-full rounded-xl border p-3.5 text-inherit no-underline shadow-sm transition-shadow hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-green-200 ${shipment.alreadyApplied
                ? 'border-green-200 bg-green-50'
                : shipment.canApply
                  ? 'border-gray-200 bg-white'
                  : 'border-gray-300 bg-gray-100'
                }`}
            >
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${shipment.alreadyApplied
                    ? 'bg-green-100 text-green-700'
                    : shipment.canApply
                      ? 'bg-blue-50 text-blue-700'
                      : 'bg-gray-200 text-gray-700'
                    }`}
                >
                  {shipment.alreadyApplied ? '이미 신청함' : shipment.canApply ? '신청 가능' : '신청 불가'}
                </span>
                <span className="max-w-full truncate text-[11px] text-gray-500">
                  상차 {formatDateTime(shipment.pickupAt)}
                </span>
              </div>
              <div className="mt-2 flex min-w-0 items-center gap-2 text-xs text-gray-700">
                <span className="min-w-0 flex-1 truncate">{shipment.originAddress}</span>
                <span className="shrink-0 text-gray-400" aria-hidden="true">→</span>
                <span className="min-w-0 flex-1 truncate text-right">{shipment.destAddress}</span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-3 border-t border-gray-100 pt-2">
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold text-gray-900">
                    {shipment.cargoName}
                  </h2>
                  <p className="mt-0.5 truncate text-[11px] text-gray-500">
                    {vehicleTypeNames[shipment.vehicleTypeId] || '차종 미정'}
                    {' · '}
                    {shipment.cargoWeightKg}kg
                  </p>
                </div>
                <span className="shrink-0 text-sm font-bold text-blue-700">
                  {Number(shipment.fare || 0).toLocaleString('ko-KR')}원
                </span>
              </div>
              {!shipment.alreadyApplied && shipment.blockReasons?.length > 0 && (
                <p className="mt-2 truncate text-xs font-semibold text-red-600">
                  신청 불가: {shipment.blockReasons[0]}
                  {shipment.blockReasons.length > 1 && ` 외 ${shipment.blockReasons.length - 1}건`}
                </p>
              )}
              {shipment.warningMessages?.length > 0 && (
                <p className="mt-1 truncate text-xs font-semibold text-amber-700">
                  주의: {shipment.warningMessages[0]}
                  {shipment.warningMessages.length > 1 && ` 외 ${shipment.warningMessages.length - 1}건`}
                </p>
              )}
            </Link>
          ))}

        </div>
      )}
    </section>
  )
}

export default DriverShipmentListPage
