import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet'
import { ArrowRight, Phone, MessageCircle, Navigation, Package } from 'lucide-react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useAuth } from '../App'
import './OrderTracking.css'

// Custom motorcycle icon
const motorcycleIcon = L.divIcon({
    className: 'motorcycle-marker',
    html: `<div class="motorcycle-icon">🏍️</div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
})

// Pickup marker (green)
const pickupIcon = L.divIcon({
    className: 'custom-marker',
    html: `<div class="marker-pin pickup-pin"><span>📍</span></div>`,
    iconSize: [30, 40],
    iconAnchor: [15, 40],
})

// Dropoff marker (orange)
const dropoffIcon = L.divIcon({
    className: 'custom-marker',
    html: `<div class="marker-pin dropoff-pin"><span>🏁</span></div>`,
    iconSize: [30, 40],
    iconAnchor: [15, 40],
})

// Status info
const statusInfo = {
    pending: { label: 'قيد الانتظار', progress: 0 },
    accepted: { label: 'السائق في الطريق للاستلام', progress: 25 },
    picked_up: { label: 'تم الاستلام - في طريقه إليك', progress: 60 },
    delivered: { label: 'تم التوصيل', progress: 100 },
    cancelled: { label: 'ملغي', progress: 0 }
}

// Component to smoothly follow the driver
function MapFollower({ position }) {
    const map = useMap()

    useEffect(() => {
        if (position) {
            map.panTo(position, { animate: true, duration: 0.3 })
        }
    }, [position, map])

    return null
}

// Fetch route from OSRM (Open Source Routing Machine)
async function getRoute(start, end) {
    try {
        const url = `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`

        const response = await fetch(url)
        const data = await response.json()

        if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
            const coordinates = data.routes[0].geometry.coordinates.map(coord => [coord[1], coord[0]])
            const distance = data.routes[0].distance
            const duration = data.routes[0].duration

            return { coordinates, distance, duration }
        }

        return { coordinates: [start, end], distance: 0, duration: 0 }
    } catch (error) {
        console.error('Routing error:', error)
        return { coordinates: [start, end], distance: 0, duration: 0 }
    }
}

function OrderTracking() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { apiCall } = useAuth()

    const [order, setOrder] = useState(null)
    const [loading, setLoading] = useState(true)
    const [routeLoading, setRouteLoading] = useState(true)

    // Use refs for animation state to avoid re-render issues
    const [driverPosition, setDriverPosition] = useState(null)
    const [traveledPath, setTraveledPath] = useState([])
    const [remainingPath, setRemainingPath] = useState([])
    const [simulationPhase, setSimulationPhase] = useState('to_pickup')
    const [routeInfo, setRouteInfo] = useState({ distance: 0, duration: 0, remaining: 0 })

    // Store routes
    const toPickupRouteRef = useRef([])
    const toDropoffRouteRef = useRef([])
    const currentIndexRef = useRef(0)
    const animationRef = useRef(null)

    // Fetch order and calculate routes
    useEffect(() => {
        const fetchOrderAndRoutes = async () => {
            try {
                const data = await apiCall(`/orders/${id}`)
                setOrder(data)

                if (data.pickup && data.dropoff) {
                    const pickup = [data.pickup.lat, data.pickup.lng]
                    const dropoff = [data.dropoff.lat, data.dropoff.lng]

                    const driverStart = [
                        pickup[0] - 0.012 + Math.random() * 0.008,
                        pickup[1] - 0.012 + Math.random() * 0.008
                    ]

                    setRouteLoading(true)

                    const [toPickup, toDropoff] = await Promise.all([
                        getRoute(driverStart, pickup),
                        getRoute(pickup, dropoff)
                    ])

                    toPickupRouteRef.current = toPickup.coordinates
                    toDropoffRouteRef.current = toDropoff.coordinates

                    const totalDistance = (toPickup.distance + toDropoff.distance) / 1000
                    const totalDuration = Math.round((toPickup.duration + toDropoff.duration) / 60)

                    setRouteInfo({ distance: totalDistance, duration: totalDuration, remaining: totalDistance })

                    // Initialize positions
                    setDriverPosition(driverStart)
                    setTraveledPath([driverStart])
                    setRemainingPath(toPickup.coordinates)

                    setRouteLoading(false)
                }
            } catch (err) {
                console.error('Error fetching order:', err)
            } finally {
                setLoading(false)
            }
        }

        fetchOrderAndRoutes()

        return () => {
            if (animationRef.current) {
                clearInterval(animationRef.current)
            }
        }
    }, [id])

    // Start animation when route is ready
    useEffect(() => {
        if (routeLoading || simulationPhase === 'delivered') return

        const currentRoute = simulationPhase === 'to_pickup'
            ? toPickupRouteRef.current
            : toDropoffRouteRef.current

        if (!currentRoute.length) return

        const animate = () => {
            const idx = currentIndexRef.current
            const route = simulationPhase === 'to_pickup'
                ? toPickupRouteRef.current
                : toDropoffRouteRef.current

            if (idx >= route.length - 1) {
                // Reached destination
                clearInterval(animationRef.current)

                if (simulationPhase === 'to_pickup') {
                    // Transition to dropoff phase
                    setTimeout(() => {
                        currentIndexRef.current = 0
                        setSimulationPhase('to_dropoff')

                        const dropoffRoute = toDropoffRouteRef.current
                        if (dropoffRoute.length > 0) {
                            setDriverPosition(dropoffRoute[0])
                            setTraveledPath([dropoffRoute[0]])
                            setRemainingPath(dropoffRoute)
                        }
                    }, 1500)
                } else {
                    setSimulationPhase('delivered')
                    setRemainingPath([])
                }
                return
            }

            const nextIdx = idx + 1
            currentIndexRef.current = nextIdx

            const newPosition = route[nextIdx]
            const traveled = route.slice(0, nextIdx + 1)
            const remaining = route.slice(nextIdx)

            // Calculate remaining distance
            const totalPoints = toPickupRouteRef.current.length + toDropoffRouteRef.current.length
            const donePoints = simulationPhase === 'to_dropoff'
                ? toPickupRouteRef.current.length + nextIdx
                : nextIdx
            const remainingDist = routeInfo.distance * (1 - donePoints / totalPoints)

            // Batch state updates
            setDriverPosition(newPosition)
            setTraveledPath(traveled)
            setRemainingPath(remaining)
            setRouteInfo(prev => ({ ...prev, remaining: remainingDist }))
        }

        // Calculate animation speed
        const routeLength = currentRoute.length
        const speed = Math.max(80, Math.min(300, 6000 / routeLength))

        animationRef.current = setInterval(animate, speed)

        return () => {
            if (animationRef.current) {
                clearInterval(animationRef.current)
            }
        }
    }, [routeLoading, simulationPhase])

    if (loading) {
        return (
            <div className="tracking-loading">
                <div className="neu-spinner" />
                <p>جاري تحميل التتبع...</p>
            </div>
        )
    }

    if (!order) {
        return (
            <div className="tracking-error">
                <p>لم يتم العثور على الطلب</p>
                <button className="neu-btn" onClick={() => navigate('/orders')}>
                    العودة للطلبات
                </button>
            </div>
        )
    }

    const pickup = order.pickup ? [order.pickup.lat, order.pickup.lng] : [35.6971, -0.6308]
    const dropoff = order.dropoff ? [order.dropoff.lat, order.dropoff.lng] : [35.7050, -0.6200]

    const currentStatus = simulationPhase === 'delivered'
        ? statusInfo.delivered
        : simulationPhase === 'to_dropoff'
            ? statusInfo.picked_up
            : statusInfo.accepted

    // Calculate progress
    const totalPoints = toPickupRouteRef.current.length + toDropoffRouteRef.current.length
    const currentPhaseRoute = simulationPhase === 'to_pickup' ? toPickupRouteRef.current : toDropoffRouteRef.current
    const donePoints = simulationPhase === 'to_dropoff'
        ? toPickupRouteRef.current.length + currentIndexRef.current
        : currentIndexRef.current
    const progress = simulationPhase === 'delivered' ? 100 : Math.min(99, (donePoints / Math.max(1, totalPoints)) * 100)

    return (
        <div className="tracking-page">
            {/* Header */}
            <header className="tracking-header">
                <button
                    className="back-btn neu-btn neu-btn-icon neu-btn-icon-sm"
                    onClick={() => navigate('/orders')}
                >
                    <ArrowRight size={18} />
                </button>
                <h1>تتبع الطلب</h1>
                <div className="order-id">#{id.slice(0, 8)}</div>
            </header>

            {/* Route Info Bar */}
            {!routeLoading && routeInfo.distance > 0 && (
                <div className="route-info-bar">
                    <div className="route-stat">
                        <span className="route-stat-value">{routeInfo.distance.toFixed(1)} كم</span>
                        <span className="route-stat-label">المسافة الكلية</span>
                    </div>
                    <div className="route-stat">
                        <span className="route-stat-value">~{routeInfo.duration} د</span>
                        <span className="route-stat-label">الوقت المتوقع</span>
                    </div>
                    <div className="route-stat">
                        <span className="route-stat-value">{routeInfo.remaining.toFixed(1)} كم</span>
                        <span className="route-stat-label">المتبقي</span>
                    </div>
                </div>
            )}

            {/* Map */}
            <div className="tracking-map-container">
                {routeLoading && (
                    <div className="route-loading-overlay">
                        <div className="neu-spinner" />
                        <p>جاري حساب أفضل مسار...</p>
                    </div>
                )}

                <MapContainer
                    center={driverPosition || pickup}
                    zoom={15}
                    className="tracking-map"
                    zoomControl={false}
                >
                    <TileLayer
                        attribution='&copy; OpenStreetMap'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {/* Follow driver smoothly */}
                    {driverPosition && <MapFollower position={driverPosition} />}

                    {/* Remaining path (gray dashed) */}
                    {remainingPath.length > 1 && (
                        <Polyline
                            key={`remaining-${remainingPath.length}`}
                            positions={remainingPath}
                            pathOptions={{
                                color: '#94a3b8',
                                weight: 4,
                                opacity: 0.7,
                                dashArray: '10, 8'
                            }}
                        />
                    )}

                    {/* Future dropoff route (when still going to pickup) */}
                    {simulationPhase === 'to_pickup' && toDropoffRouteRef.current.length > 1 && (
                        <Polyline
                            positions={toDropoffRouteRef.current}
                            pathOptions={{
                                color: '#cbd5e1',
                                weight: 3,
                                opacity: 0.4,
                                dashArray: '6, 6'
                            }}
                        />
                    )}

                    {/* Traveled path (colored) */}
                    {traveledPath.length > 1 && (
                        <Polyline
                            key={`traveled-${traveledPath.length}-${simulationPhase}`}
                            positions={traveledPath}
                            pathOptions={{
                                color: simulationPhase === 'to_pickup' ? '#22c55e' : '#6366f1',
                                weight: 5,
                                opacity: 0.9,
                                lineCap: 'round',
                                lineJoin: 'round'
                            }}
                        />
                    )}

                    {/* Completed pickup route (when in dropoff phase) */}
                    {simulationPhase !== 'to_pickup' && toPickupRouteRef.current.length > 1 && (
                        <Polyline
                            positions={toPickupRouteRef.current}
                            pathOptions={{
                                color: '#22c55e',
                                weight: 4,
                                opacity: 0.5
                            }}
                        />
                    )}

                    {/* Pickup marker */}
                    <Marker position={pickup} icon={pickupIcon} />

                    {/* Dropoff marker */}
                    <Marker position={dropoff} icon={dropoffIcon} />

                    {/* Driver marker */}
                    {driverPosition && simulationPhase !== 'delivered' && (
                        <Marker
                            position={driverPosition}
                            icon={motorcycleIcon}
                        />
                    )}
                </MapContainer>

                {/* Legend */}
                <div className="map-legend">
                    <span className="legend-item">
                        <span className="legend-dot pickup"></span> الاستلام
                    </span>
                    <span className="legend-item">
                        <span className="legend-dot dropoff"></span> التوصيل
                    </span>
                    <span className="legend-item">
                        <span className="legend-dot driver"></span> السائق
                    </span>
                </div>
            </div>

            {/* Status Card */}
            <div className="tracking-status-card neu-card">
                {/* Progress bar */}
                <div className="progress-container">
                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    <div className="progress-steps">
                        <div className={`progress-step ${progress >= 0 ? 'active' : ''}`}>
                            <Package size={16} />
                            <span>طلب جديد</span>
                        </div>
                        <div className={`progress-step ${progress >= 50 ? 'active' : ''}`}>
                            <Navigation size={16} />
                            <span>تم الاستلام</span>
                        </div>
                        <div className={`progress-step ${progress >= 100 ? 'active' : ''}`}>
                            <span>🏁</span>
                            <span>تم التوصيل</span>
                        </div>
                    </div>
                </div>

                {/* Current status */}
                <div className="current-status">
                    <div className={`status-indicator ${simulationPhase}`}>
                        {simulationPhase === 'delivered' ? '✓' : '🏍️'}
                    </div>
                    <div className="status-info">
                        <h3>{currentStatus.label}</h3>
                        <p>
                            {simulationPhase === 'to_pickup' && 'السائق في طريقه لاستلام طلبك'}
                            {simulationPhase === 'to_dropoff' && 'طلبك في الطريق إليك'}
                            {simulationPhase === 'delivered' && 'شكراً لاستخدام توصيل وهران!'}
                        </p>
                    </div>
                </div>

                {/* Driver info */}
                {simulationPhase !== 'delivered' && (
                    <div className="driver-info">
                        <div className="driver-avatar">
                            <span>👨‍✈️</span>
                        </div>
                        <div className="driver-details">
                            <h4>كريم السائق</h4>
                            <p>⭐ 4.8 • Honda Wave</p>
                        </div>
                        <div className="driver-actions">
                            <button className="neu-btn neu-btn-icon neu-btn-icon-sm">
                                <Phone size={16} />
                            </button>
                            <button className="neu-btn neu-btn-icon neu-btn-icon-sm">
                                <MessageCircle size={16} />
                            </button>
                        </div>
                    </div>
                )}

                {/* Order details */}
                <div className="order-details">
                    <div className="detail-row">
                        <span className="detail-label">📍 من</span>
                        <span className="detail-value">{order.pickup?.address || 'وهران'}</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">🏁 إلى</span>
                        <span className="detail-value">{order.dropoff?.address || 'وهران'}</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">💰 السعر</span>
                        <span className="detail-value price">{order.price} دج</span>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default OrderTracking
