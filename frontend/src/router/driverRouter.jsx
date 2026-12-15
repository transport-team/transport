import { lazy, Suspense } from 'react'
import { isApp } from '../util/appUtil'

const Loading = <div className="p-8 text-gray-500">불러오는 중...</div>


const DriverHome = lazy(() => import('../pages/driver/DriverHomePage'))
const MyPage = lazy(() => import('../pages/MyPage'))
const Inquiry = lazy(() => import('../pages/InquiryPage'))
const VehicleRegistration = lazy(() => import('../pages/driver/VehicleRegistrationPage'))
const DriverShipmentList = lazy(() => import('../pages/driver/DriverShipmentListPage'))
const DriverShipmentDetail = lazy(() => import('../pages/driver/DriverShipmentDetailPage'))
const DriverVehicleManage = lazy(() => import('../pages/driver/DriverVehicleManagePage'))
const DriverDispatchProcess = lazy(() => import('../pages/driver/DriverDispatchProcessPage'))
const DriverMyDispatch = lazy(() => import('../pages/driver/DriverMyDispatchPage'))
const DriverDispatchHistoryDetail = lazy(() => import('../pages/driver/DriverDispatchHistoryDetailPage'))
const DriverSettlement = lazy(() => import('../pages/driver/DriverSettlementPage'))
const DriverReviews = lazy(() => import('../pages/driver/DriverReviewsPage'))

// 기사 화면 경로 (/driver/...) — 공통 파일: 화면을 추가할 때 PR로 경로를 더한다
const driverRouter = () => [
  { path: '', element: <Suspense fallback={Loading}><DriverHome /></Suspense> },
  { path: 'me', element: <Suspense fallback={Loading}><MyPage /></Suspense> },
  { path: 'inquiries', element: <Suspense fallback={Loading}><Inquiry /></Suspense> },
  { path: 'vehicles/register', element: <Suspense fallback={Loading}><VehicleRegistration /></Suspense> },
  { path: 'vehicles', element: <Suspense fallback={Loading}><DriverVehicleManage /></Suspense> },
  { path: 'shipments', element: <Suspense fallback={Loading}><DriverShipmentList /></Suspense> },
  { path: 'shipments/:shipmentId', element: <Suspense fallback={Loading}><DriverShipmentDetail /></Suspense> },
  // 배정된 배송 처리 (상태 변경 · 사진) — 지원용 상세(shipments/:shipmentId)와 다른 화면 (#72)
  { path: 'dispatches/:shipmentId', element: <Suspense fallback={Loading}><DriverDispatchProcess /></Suspense> },
  { path: 'dispatches', element: <Suspense fallback={Loading}><DriverMyDispatch /></Suspense> },
  { path: 'dispatches/history/:applicationId', element: <Suspense fallback={Loading}><DriverDispatchHistoryDetail /></Suspense> },
  { path: 'settlements', element: <Suspense fallback={Loading}><DriverSettlement /></Suspense> },
  ...(isApp ? [{ path: 'reviews', element: <Suspense fallback={Loading}><DriverReviews /></Suspense> }] : []),
]

export default driverRouter
