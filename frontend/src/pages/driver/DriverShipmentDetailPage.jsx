import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { getAvailableShipments, applyDispatch, cancelDispatch } from '../../api/dispatchApi'
import { getMyVehicles } from '../../api/vehicleApi'
import { DriverRouteCard, DriverCargoCard, DriverMemoCard } from '../../components/driver/DriverDetailCards'
import AppBottomAction from '../../components/app/AppBottomAction'
import ConfirmModal from '../../components/common/ConfirmModal'
import useConfirm from '../../hooks/useConfirm'
import useVehicleTypeNames from '../../hooks/useVehicleTypeNames'
import { isApp } from '../../util/appUtil'

// 기사: 운송 요청 상세 페이지
const DriverShipmentDetailPage = () => {
    const { shipmentId } = useParams()
    const { confirm, confirmProps } = useConfirm()
    const [searchParams] = useSearchParams()

    // 어느 목록에서 상세 페이지로 들어왔는지 확인
    const fromMyDispatches = searchParams.get('from') === 'my-dispatches'

    const backPath = fromMyDispatches
        ? '/driver/dispatches?tab=pending'
        : '/driver/shipments'
    const [shipment, setShipment] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // 기사 본인 차량 목록 및 선택한 차량
    const [myVehicles, setMyVehicles] = useState([])
    const [selectedVehicleId, setSelectedVehicleId] = useState('')
    const [vehiclesLoading, setVehiclesLoading] = useState(true)
    const [vehicleError, setVehicleError] = useState('')
    const [vehicleDropdownOpen, setVehicleDropdownOpen] = useState(false)
    const vehicleDropdownRef = useRef(null)

    // 배차 신청 처리 상태
    const [applying, setApplying] = useState(false)
    const [applyError, setApplyError] = useState('')
    const [applySuccess, setApplySuccess] = useState(false)

    // 배차 신청 취소 처리 상태
    const [cancelling, setCancelling] = useState(false)
    const [cancelError, setCancelError] = useState('')
    const [cancelSuccess, setCancelSuccess] = useState(false)

    // 차종 이름은 차종 목록 API에서 (관리자가 바꾼 이름 그대로, 11-26)
    const vehicleTypeNames = useVehicleTypeNames()

    useEffect(() => {
        const loadShipment = async () => {
            try {
                // 현재는 목록 API에서 해당 운송 요청을 찾아 사용
                const data = await getAvailableShipments()
                const selected = data.find(
                    (item) => String(item.shipmentId) === shipmentId
                )

                setShipment(selected || null)
            } catch (err) {
                console.error('운송 요청 상세 조회 실패:', err)
                setError('운송 요청 정보를 불러오지 못했습니다.')
            } finally {
                setLoading(false)
            }
        }

        loadShipment()
    }, [shipmentId])

    // 로그인한 기사 본인 차량 목록 조회
    useEffect(() => {
        const loadMyVehicles = async () => {
            try {
                const data = await getMyVehicles()
                setMyVehicles(data)
            } catch (err) {
                console.error('내 차량 목록 조회 실패:', err)
                setVehicleError('차량 목록을 불러오지 못했습니다.')
            } finally {
                setVehiclesLoading(false)
            }
        }

        loadMyVehicles()
    }, [])

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (!vehicleDropdownRef.current?.contains(event.target)) {
                setVehicleDropdownOpen(false)
            }
        }

        document.addEventListener('pointerdown', handleOutsideClick)
        return () => document.removeEventListener('pointerdown', handleOutsideClick)
    }, [])

    // 요청 차종과 일치하고 운행 가능한 차량만 선택
    const availableVehicles = shipment
        ? myVehicles.filter(
            (vehicle) =>
                vehicle.vehicleTypeId === shipment.vehicleTypeId &&
                vehicle.status === 'AVAILABLE'
        )
        : []

    const selectedVehicle = myVehicles.find(
        (vehicle) => String(vehicle.vehicleId) === String(selectedVehicleId)
    )

    // 기사 배차 신청
    const handleApplyDispatch = async () => {
        if (!shipment?.canApply || !selectedVehicleId || applying || applySuccess) {
            return
        }

        setApplying(true)
        setApplyError('')

        try {
            await applyDispatch(Number(shipmentId), Number(selectedVehicleId))
            setApplySuccess(true)
            setShipment((prev) => prev ? { ...prev, alreadyApplied: true, canApply: false } : prev)
        } catch (err) {
            console.error('배차 신청 실패:', err)
            setApplyError(
                err.response?.data?.message || '배차 신청 중 오류가 발생했습니다.'
            )
        } finally {
            setApplying(false)
        }
    }

    // 기사 배차 신청 취소
    const handleCancelDispatch = async () => {
        if (!shipment?.alreadyApplied || cancelling) {
            return
        }

        const confirmed = await confirm({
            title: '배차 신청 취소',
            message: '배차 신청을 취소하시겠습니까?\n배차 확정 전까지만 취소할 수 있습니다.',
            confirmLabel: '신청 취소',
            cancelLabel: '닫기',
            danger: true,
        })

        if (!confirmed) return

        setCancelling(true)
        setCancelError('')

        try {
            await cancelDispatch(Number(shipmentId))

            setApplySuccess(false)
            setCancelSuccess(true)

            // 취소 성공 후 이전 신청 상태 해제
            setShipment((prev) => prev ? {
                ...prev,
                alreadyApplied: false,
                canApply: false,
                blockReasons: prev.blockReasons?.filter(
                    (reason) => reason !== '이미 배차 신청한 운송 요청입니다.'
                ) || [],
            } : prev)

            // 서버에서 신청 가능 여부를 다시 계산해 가져오기
            try {
                const data = await getAvailableShipments()
                const updated = data.find(
                    (item) => String(item.shipmentId) === String(shipmentId)
                )

                if (updated) {
                    setShipment(updated)
                }
            } catch (refreshError) {
                console.error('신청 취소 후 목록 갱신 실패:', refreshError)
            }

        } catch (err) {
            console.error('배차 신청 취소 실패:', err)
            setCancelError(
                err.response?.data?.message || '배차 신청 취소 중 오류가 발생했습니다.'
            )
        } finally {
            setCancelling(false)
        }
    }

    return (
        <section className="mx-auto min-h-screen w-full max-w-6xl space-y-4 pb-24">
            {/* 목록으로 돌아가기 — 앱(JIMGO 기사)은 위쪽 바의 '← 뒤로'가 같은 역할 */}
            {!isApp && (
                <Link
                    to={backPath}
                    className="inline-block text-sm font-semibold text-blue-700 hover:text-blue-800"
                >
                    {fromMyDispatches ? '← 신청 대기 목록으로' : '← 운송 요청 목록으로'}
                </Link>
            )}

            <div>
                <h1 className="text-lg font-bold text-gray-900">운송 요청 상세</h1>
                {!isApp && (
                    <p className="mt-1 text-sm text-gray-500">
                        운송 정보와 배차 신청 가능 여부를 확인할 수 있습니다.
                    </p>
                )}
            </div>

            {loading ? (
                <p className="text-gray-500">불러오는 중...</p>
            ) : error ? (
                <p className="text-red-500">{error}</p>
            ) : !shipment ? (
                <p className="rounded-2xl bg-white p-6 text-gray-500 shadow-sm">
                    현재 확인할 수 없는 운송 요청입니다.
                </p>
            ) : (
                <div className="space-y-4">

                    {/* 화물명 및 신청 가능 여부 */}
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm">
                        <div>
                            <p className="text-sm font-bold text-gray-800">
                                배송 #{shipment.shipmentId}
                            </p>
                        </div>

                        <span
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${shipment.alreadyApplied
                                ? 'border border-blue-200 bg-blue-50 text-blue-700'
                                : shipment.canApply
                                    ? 'border border-blue-200 bg-blue-50 text-blue-700'
                                    : 'border border-gray-200 bg-gray-100 text-gray-600'
                                }`}
                        >
                            {shipment.alreadyApplied ? '이미 신청함' : shipment.canApply ? '배차 신청 가능' : '배차 신청 불가'}
                        </span>
                    </div>

                    {/* 운송 경로 */}
                    <DriverRouteCard
                        originAddress={shipment.originAddress}
                        destAddress={shipment.destAddress}
                        pickupAt={shipment.pickupAt}
                        durationMin={shipment.durationMin}
                        distanceKm={shipment.distanceKm}
                    />

                    {/* 운송 상세 정보 */}
                    {/* 예상 운임 */}
                    <DriverCargoCard
                        cargoName={shipment.cargoName}
                        cargoWeightKg={shipment.cargoWeightKg}
                        vehicleTypeLabel={vehicleTypeNames[shipment.vehicleTypeId] || '-'}
                        fare={shipment.fare}
                    />

                    {/* 고객 요청사항 */}
                    <DriverMemoCard memo={shipment.memo} />

                    {/* 배차 신청 불가 사유 */}
                    {!shipment.alreadyApplied && shipment.blockReasons?.length > 0 && (
                        <div className="space-y-2 rounded-2xl border border-red-100 bg-red-50 p-4">
                            {shipment.blockReasons.map((reason, index) => (
                                <p key={index} className="text-sm font-semibold text-red-700">
                                    ⛔ {reason}
                                </p>
                            ))}
                        </div>
                    )}

                    {/* 주의사항 */}
                    {shipment.warningMessages?.length > 0 && (
                        <div className="space-y-2 rounded-2xl border border-amber-100 bg-amber-50 p-4">
                            {shipment.warningMessages.map((message, index) => (
                                <p key={index} className="text-sm font-medium text-amber-800">
                                    ⚠️ {message}
                                </p>
                            ))}
                        </div>
                    )}

                    {/* 배차 신청 버튼 */}
                    <div className="rounded-2xl bg-white p-5 shadow-sm">
                        {/* 신청 취소 완료 안내 */}
                        {cancelSuccess && (
                            <div className="mt-6 rounded-xl border border-green-100 bg-green-50 p-4 text-center text-sm font-semibold text-green-800">
                                배차 신청이 취소되었습니다.
                            </div>
                        )}

                        {shipment.alreadyApplied ? (
                            <div className="mt-6 space-y-3">

                                {/* 이미 신청한 요청 안내 */}
                                <div className="rounded-xl border border-green-100 bg-green-50 p-4 text-center text-sm font-semibold text-green-800">
                                    {applySuccess
                                        ? '배차 신청이 완료되었습니다. 고객의 선택을 기다려 주세요.'
                                        : '이미 신청한 운송 요청입니다. 고객의 선택을 기다려 주세요.'}
                                </div>

                                {/* 배차 신청 취소 버튼 */}
                                <button
                                    type="button"
                                    onClick={handleCancelDispatch}
                                    disabled={cancelling}
                                    className="w-full rounded-xl border border-red-200 bg-white px-6 py-3.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {cancelling ? '취소 처리 중...' : '배차 신청 취소'}
                                </button>

                                {/* 배차 신청 취소 실패 */}
                                {cancelError && (
                                    <p className="text-center text-sm font-semibold text-red-600">
                                        {cancelError}
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div className="border-t border-gray-100 pt-5">
                                {/* 배차에 사용할 차량 선택 */}
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    배차에 사용할 내 차량
                                </label>

                                <div
                                    ref={vehicleDropdownRef}
                                    className="relative mb-4"
                                    onKeyDown={(event) => {
                                        if (event.key === 'Escape') setVehicleDropdownOpen(false)
                                    }}
                                    onBlur={(event) => {
                                        if (!event.currentTarget.contains(event.relatedTarget)) {
                                            setVehicleDropdownOpen(false)
                                        }
                                    }}
                                >
                                    <button
                                        type="button"
                                        aria-expanded={vehicleDropdownOpen}
                                        aria-controls="driver-vehicle-options"
                                        disabled={vehiclesLoading || myVehicles.length === 0}
                                        onClick={() => setVehicleDropdownOpen((prev) => !prev)}
                                        className="flex h-12 w-full items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-4 text-left text-sm text-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        <span className="truncate">
                                            {vehiclesLoading
                                                ? '차량 불러오는 중...'
                                                : selectedVehicle
                                                    ? `${selectedVehicle.plateNo} · ${vehicleTypeNames[selectedVehicle.vehicleTypeId] || '-'}`
                                                    : '차량을 선택해 주세요'}
                                        </span>
                                        <span aria-hidden="true" className="ml-3 text-xs text-gray-500">▼</span>
                                    </button>

                                    {vehicleDropdownOpen && (
                                        <div
                                            id="driver-vehicle-options"
                                            role="group"
                                            aria-label="보유 차량 목록"
                                            className="absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-xl border border-gray-200 bg-white py-1 shadow-lg"
                                        >
                                            {myVehicles.map((vehicle) => {
                                                const isTypeMismatch = Number(vehicle.vehicleTypeId) !== Number(shipment.vehicleTypeId)
                                                const isMaintenance = vehicle.status === 'MAINTENANCE'
                                                const isAvailable = vehicle.status === 'AVAILABLE'
                                                const cannotSelect = !isAvailable || isTypeMismatch

                                                return (
                                                    <button
                                                        type="button"
                                                        key={vehicle.vehicleId}
                                                        disabled={cannotSelect}
                                                        onClick={() => {
                                                            setSelectedVehicleId(String(vehicle.vehicleId))
                                                            setVehicleDropdownOpen(false)
                                                        }}
                                                        className="flex w-full flex-wrap items-center gap-x-2 gap-y-1 px-4 py-3 text-left text-sm enabled:hover:bg-gray-50 disabled:cursor-not-allowed"
                                                    >
                                                        <span className={cannotSelect ? 'text-gray-500' : 'text-gray-800'}>
                                                            {cannotSelect ? '🚫 ' : ''}{vehicle.plateNo} · {vehicleTypeNames[vehicle.vehicleTypeId] || '-'}
                                                        </span>
                                                        {isTypeMismatch && (
                                                            <span className="font-medium text-red-600">차종 불일치</span>
                                                        )}
                                                        {isMaintenance && (
                                                            <span className="font-medium text-red-600">정비중</span>
                                                        )}
                                                        {!isAvailable && !isMaintenance && (
                                                            <span className="font-medium text-red-600">운행 불가</span>
                                                        )}
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    )}
                                </div>

                                {vehicleError && (
                                    <p className="mb-3 text-sm text-red-600">
                                        {vehicleError}
                                    </p>
                                )}

                                {shipment.canApply &&
                                    !vehiclesLoading &&
                                    !vehicleError &&
                                    availableVehicles.length === 0 && (
                                        <p className="mb-3 text-sm text-red-600">
                                            이 운송 요청에 사용할 수 있는 차량이 없습니다.
                                        </p>
                                    )}

                                {/* 배차 신청 — 앱(JIMGO 기사)은 화면 아래에 고정 */}
                                <AppBottomAction>
                                    {/* 앱: 버튼 바로 위 한 줄 — 신청 실패 이유, 버튼이 회색인 이유 */}
                                    {isApp && (applyError || !shipment.canApply || !selectedVehicleId) && (
                                        <p className={`mb-2 text-center text-sm font-semibold ${applyError ? 'text-red-600' : 'text-slate-500'}`}>
                                            {applyError || (!shipment.canApply
                                                ? '지금은 신청할 수 없는 운송 요청이에요.'
                                                : '위에서 배차에 사용할 차량을 먼저 골라 주세요.')}
                                        </p>
                                    )}
                                    <button
                                        type="button"
                                        onClick={handleApplyDispatch}
                                        disabled={!shipment.canApply || !selectedVehicleId || applying || applySuccess}
                                        className={`w-full rounded-xl px-6 py-3.5 text-base font-bold transition ${shipment.canApply && selectedVehicleId && !applying && !applySuccess
                                            ? 'cursor-pointer bg-blue-600 text-white hover:bg-blue-700'
                                            : 'cursor-not-allowed bg-gray-200 text-gray-400'
                                            }`}
                                    >
                                        {applying ? '신청 처리 중...' : applySuccess ? '신청 완료' : '배차 신청'}
                                    </button>
                                </AppBottomAction>

                                {/* 배차 신청 성공 */}
                                {applySuccess && (
                                    <p className="mt-3 text-center text-sm font-semibold text-green-700">
                                        배차 신청이 완료되었습니다. 고객의 선택을 기다려 주세요.
                                    </p>
                                )}

                                {/* 배차 신청 실패 (앱은 아래 고정 버튼 위에 보여 준다) */}
                                {applyError && !isApp && (
                                    <p className="mt-3 text-center text-sm font-semibold text-red-600">
                                        {applyError}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>

                </div>
            )}

            <ConfirmModal {...confirmProps} />
        </section>
    )
}

export default DriverShipmentDetailPage
