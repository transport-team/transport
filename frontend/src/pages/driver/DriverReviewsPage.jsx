import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { getDriverMyReviews } from '../../api/dispatchApi'

const SORT_OPTIONS = [
    { value: 'newest', label: '최신순' },
    { value: 'oldest', label: '오래된순' },
    { value: 'highest', label: '별점 높은순' },
    { value: 'lowest', label: '별점 낮은순' },
]

const clampRating = (value) => Math.max(0, Math.min(5, Number(value) || 0))
const reviewTime = (review) => Date.parse(review.createdAt) || 0

// 원본 API 배열은 변경하지 않고 화면에 보여 줄 순서만 정렬한다.
const sortReviews = (reviews, order) => [...reviews].sort((a, b) => {
    const newest = reviewTime(b) - reviewTime(a)
    if (order === 'oldest') return -newest
    if (order === 'highest') return clampRating(b.rating) - clampRating(a.rating) || newest
    if (order === 'lowest') return clampRating(a.rating) - clampRating(b.rating) || newest
    return newest
})

// 별 다섯 개는 항상 표시하고, 각 별을 평점에 따라 부분적으로 채운다.
const RatingStars = ({ rating, large = false }) => (
    <span
        role="img"
        aria-label={`별점 ${clampRating(rating).toFixed(1)}점, 5점 만점`}
        className={`inline-flex shrink-0 items-center gap-0.5 leading-none ${large ? 'text-[24px]' : 'text-[14px]'}`}
    >
        {[0, 1, 2, 3, 4].map((index) => (
            <span key={index} aria-hidden="true" className="relative inline-block text-gray-300">
                ★
                <span
                    className="absolute inset-y-0 left-0 overflow-hidden whitespace-nowrap text-amber-500"
                    style={{ width: `${Math.max(0, Math.min(1, clampRating(rating) - index)) * 100}%` }}
                >★</span>
            </span>
        ))}
    </span>
)

// 기사 앱의 내 리뷰 전용 화면. 기존 기사 본인 조회 API를 사용한다.
const DriverReviewsPage = () => {
    const driverName = useSelector((state) => state.loginSlice.name)
    const [summary, setSummary] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [order, setOrder] = useState('newest')
    const [retry, setRetry] = useState(0)

    useEffect(() => {
        let active = true
        getDriverMyReviews()
            .then((data) => { if (active) setSummary(data) })
            .catch((err) => {
                if (active) setError(err.response?.data?.message || '리뷰를 불러오지 못했어요.')
            })
            .finally(() => { if (active) setLoading(false) })
        return () => { active = false }
    }, [retry])

    const reviews = Array.isArray(summary?.reviews) ? summary.reviews : []
    const count = summary?.reviewCount ?? reviews.length
    const average = clampRating(summary?.averageRating)
    const sorted = sortReviews(reviews, order)

    return (
        <section className="grid min-w-0 gap-2.5">
            <h1 className="sr-only">내 리뷰</h1>
            {loading ? (
                <p role="status" className="rounded-lg border border-gray-200 bg-white p-4 text-center text-sm text-gray-500">리뷰를 불러오는 중...</p>
            ) : error ? (
                <div className="rounded-lg border border-gray-200 bg-white p-4 text-center">
                    <p role="alert" className="text-sm text-red-700">{error}</p>
                    <button type="button" onClick={() => { setError(''); setLoading(true); setRetry((value) => value + 1) }} className="mt-2 min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-white">다시 시도</button>
                </div>
            ) : (
                <>
                    <section className="rounded-lg border border-gray-200 bg-white p-4" aria-label="평점 요약">
                        <div className="grid justify-items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-3">
                            <h2 className="text-sm font-medium text-gray-600">{driverName?.trim() ? `${driverName.trim()}님 평균 평점` : '기사님 평균 평점'}</h2>
                            <div className="flex items-baseline gap-1">
                                <strong className="text-[32px] font-extrabold leading-tight tabular-nums text-gray-900">{count > 0 ? average.toFixed(1) : '–'}</strong>
                                <span className="text-sm font-normal text-gray-500">/ 5.0</span>
                            </div>
                            <RatingStars rating={count > 0 ? average : 0} large />
                            <p className="text-xs text-gray-500">총 {count.toLocaleString('ko-KR')}개의 리뷰</p>
                        </div>
                    </section>
                    <section className="rounded-lg border border-gray-200 bg-white p-4">
                        <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-gray-100 pb-1">
                            <h2 className="text-sm font-bold text-gray-900" style={{ fontSize: 14, lineHeight: 1.4 }}>받은 리뷰 <span className="text-primary">{count.toLocaleString('ko-KR')}</span></h2>
                            <label className="flex items-center gap-1.5 text-xs text-gray-500">
                                <span className="sr-only">리뷰 정렬</span>
                                <select value={order} onChange={(event) => setOrder(event.target.value)} className="h-9 min-h-9 rounded-lg border border-gray-200 bg-white px-2 py-0 text-xs font-medium text-gray-700 focus:border-blue-500">
                                    {SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                                </select>
                            </label>
                        </div>
                        {sorted.length === 0 ? (
                            <p className="py-6 text-center text-sm text-gray-500">아직 받은 리뷰가 없어요.</p>
                        ) : (
                            <ul className="divide-y divide-gray-100">
                                {sorted.map((review) => (
                                    <li key={review.id} className="py-3">
                                        <div className="flex min-w-0 items-center gap-2">
                                            <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="3.5" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></svg>
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                                                    <p className="min-w-0 break-words text-sm font-semibold text-gray-900">{review.customerName || '고객'}</p>
                                                    <time className="shrink-0 text-xs font-normal tabular-nums text-gray-500">{review.createdAt?.slice(0, 10)?.replaceAll('-', '.') || '–'}</time>
                                                </div>
                                                <div className="mt-1 flex items-center gap-1.5">
                                                    <RatingStars rating={review.rating} />
                                                    <span className="text-xs font-medium text-gray-700">{clampRating(review.rating).toFixed(1)}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <p className="mt-2 whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 text-sm text-gray-700">{review.content?.trim() || '별점만 남긴 리뷰예요.'}</p>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </>
            )}
        </section>
    )
}

export default DriverReviewsPage
