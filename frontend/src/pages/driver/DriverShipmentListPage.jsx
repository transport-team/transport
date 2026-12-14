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
    <section className="grid gap-4">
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
        <div className="-mx-4 grid gap-2">
          <div role="group" aria-label="신청 가능 여부" className="flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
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
          <div className="flex gap-2 px-4">
            <select
              aria-label="요청 차종"
              value={vehicleTypeFilter}
              onChange={(e) => setVehicleTypeFilter(e.target.value)}
              className={APP_FILTER_CLASS}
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
                className={`${APP_FILTER_CLASS} ${pickupDateFilter ? '' : '[&::-webkit-datetime-edit]:text-transparent'}`}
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
          {vehicleTypeError && <p className="px-4 text-xs text-red-600">차종 목록을 불러오지 못했습니다.</p>}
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
        <div className="grid gap-4">

          {filteredShipments.map((shipment) => (
            <Link
              key={shipment.shipmentId}
              to={`/driver/shipments/${shipment.shipmentId}`}
              className={`relative block w-full cursor-pointer overflow-hidden rounded-xl border p-5 text-inherit no-underline shadow-sm transition-shadow hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-green-200 ${shipment.alreadyApplied
                ? 'border-green-200 bg-green-50'
                : shipment.canApply
                  ? 'border-gray-200 bg-white'
                  : 'border-gray-300 bg-gray-100'
                }`}
            >
              {/* 신청 불가 카드에 회색 반투명 막 표시 */}
              {!shipment.canApply && !shipment.alreadyApplied && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 rounded-xl bg-gray-300/35"
                />
              )}

              {/* 이미 신청한 카드에는 연한 초록색 막 표시 */}
              {shipment.alreadyApplied && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 rounded-xl bg-green-200/30"
                />
              )}

              <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-center">

                {/* 왼쪽: 화물명 및 운송 경로 */}
                <div className="min-w-0">
                  <div className="mb-3 flex flex-wrap items-center gap-3">
                    <h2 className="text-lg font-bold text-gray-900">
                      {shipment.cargoName}
                    </h2>

                    <span
                      className={`relative z-20 rounded-full px-3 py-1 text-xs font-semibold ${shipment.alreadyApplied
                        ? 'bg-green-200 text-green-800'
                        : shipment.canApply
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-300 text-gray-700'
                        }`}
                    >
                      {shipment.alreadyApplied ? '이미 신청함' : shipment.canApply ? '배차 신청 가능' : '배차 신청 불가'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 rounded-lg bg-white/70 p-3">
                    <div className="min-w-0 flex-1">
                      <p className="mb-1 text-xs text-gray-500">출발지</p>
                      <p className="text-sm font-semibold text-gray-900">
                        {shipment.originAddress}
                      </p>
                    </div>

                    <span className="text-lg font-bold text-blue-500">→</span>

                    <div className="min-w-0 flex-1">
                      <p className="mb-1 text-xs text-gray-500">도착지</p>
                      <p className="text-sm font-semibold text-gray-900">
                        {shipment.destAddress}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 오른쪽: 운송 정보 및 운임 */}
                <div className="grid grid-cols-2 gap-3 text-sm lg:border-l lg:border-gray-300 lg:pl-5">
                  <div>
                    <p className="text-xs text-gray-500">화물 무게</p>
                    <p className="font-semibold text-gray-800">
                      {shipment.cargoWeightKg}kg
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">요청 차종</p>
                    <p className="font-semibold text-gray-800">
                      {vehicleTypeNames[shipment.vehicleTypeId] || '-'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">상차 예정일</p>
                    <p className="font-semibold text-gray-800">
                      {formatDateTime(shipment.pickupAt)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">예상 운임</p>
                    <p className="text-lg font-bold text-blue-600">
                      {shipment.fare.toLocaleString('ko-KR')}원
                    </p>
                  </div>
                </div>
              </div>

              {/* 배차 신청 불가 사유 */}
              {!shipment.alreadyApplied && shipment.blockReasons?.length > 0 && (
                <div className="relative z-20 mt-4 space-y-1">
                  {shipment.blockReasons.map((reason, index) => (
                    <p key={index} className="text-sm font-bold text-red-600">
                      ⛔ {reason}
                    </p>
                  ))}
                </div>
              )}

              {/* 주의사항 */}
              {shipment.warningMessages?.length > 0 && (
                <div className="relative z-20 mt-2 space-y-1">
                  {shipment.warningMessages.map((message, index) => (
                    <p key={index} className="text-sm font-bold text-amber-700">
                      ⚠️ {message}
                    </p>
                  ))}
                </div>
              )}

            </Link>
          ))}

        </div>
      )}
    </section>
  )
}

export default DriverShipmentListPage
