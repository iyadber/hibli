import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    Package,
    Clock,
    CheckCircle,
    XCircle,
    Truck,
    ShoppingBag,
    Sparkles,
    RefreshCw,
    MapPin,
    Navigation
} from 'lucide-react'
import { useAuth } from '../App'
import './Orders.css'

const serviceIcons = {
    groceries: ShoppingBag,
    package: Package,
    custom: Sparkles
}

const serviceNames = {
    groceries: 'المصروف',
    package: 'توصيل طرد',
    custom: 'طلب خاص'
}

const statusInfo = {
    pending: { label: 'قيد الانتظار', icon: Clock, color: 'pending', canTrack: false },
    accepted: { label: 'تم القبول', icon: Truck, color: 'accepted', canTrack: true },
    picked_up: { label: 'تم الاستلام', icon: Package, color: 'accepted', canTrack: true },
    delivered: { label: 'تم التوصيل', icon: CheckCircle, color: 'delivered', canTrack: false },
    cancelled: { label: 'ملغي', icon: XCircle, color: 'cancelled', canTrack: false }
}

function Orders() {
    const navigate = useNavigate()
    const { apiCall } = useAuth()
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)

    const fetchOrders = async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true)
        else setLoading(true)

        try {
            const data = await apiCall('/orders')
            setOrders(data.orders || [])
        } catch (err) {
            console.error('Error fetching orders:', err)
        } finally {
            setLoading(false)
            setRefreshing(false)
        }
    }

    useEffect(() => {
        fetchOrders()
    }, [])

    const formatDate = (dateStr) => {
        const date = new Date(dateStr)
        return new Intl.DateTimeFormat('ar-DZ', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date)
    }

    const handleTrack = (orderId) => {
        navigate(`/track/${orderId}`)
    }

    return (
        <div className="page-container orders-page">
            {/* Header */}
            <header className="orders-header animate-slide-up">
                <div>
                    <h1 className="page-title">طلباتي</h1>
                    <p className="page-subtitle">{orders.length} طلب</p>
                </div>
                <button
                    className={`neu-btn neu-btn-icon neu-btn-icon-sm ${refreshing ? 'spinning' : ''}`}
                    onClick={() => fetchOrders(true)}
                    disabled={refreshing}
                >
                    <RefreshCw size={18} />
                </button>
            </header>

            {/* Orders List */}
            {loading ? (
                <div className="orders-loading">
                    <div className="neu-spinner" />
                </div>
            ) : orders.length === 0 ? (
                <div className="orders-empty neu-card-inset animate-slide-up">
                    <Package size={48} className="empty-icon" />
                    <h3>لا توجد طلبات</h3>
                    <p>لم تقم بأي طلب بعد</p>
                </div>
            ) : (
                <div className="orders-list">
                    {orders.map((order, index) => {
                        const ServiceIcon = serviceIcons[order.serviceType] || Package
                        const status = statusInfo[order.status] || statusInfo.pending
                        const StatusIcon = status.icon

                        return (
                            <div
                                key={order.id}
                                className="order-card neu-card animate-slide-up"
                                style={{ animationDelay: `${index * 0.1}s` }}
                            >
                                <div className="order-card-header">
                                    <div className={`order-service-icon ${order.serviceType}`}>
                                        <ServiceIcon size={18} />
                                    </div>
                                    <div className="order-info">
                                        <h3>{serviceNames[order.serviceType]}</h3>
                                        <span className="order-date">{formatDate(order.createdAt)}</span>
                                    </div>
                                    <div className={`neu-badge ${status.color}`}>
                                        <StatusIcon size={12} />
                                        <span>{status.label}</span>
                                    </div>
                                </div>

                                {order.description && (
                                    <p className="order-description">{order.description}</p>
                                )}

                                <div className="order-footer">
                                    <div className="order-locations">
                                        {order.pickup?.address && (
                                            <span className="location pickup">
                                                من: {order.pickup.address}
                                            </span>
                                        )}
                                        {order.dropoff?.address && (
                                            <span className="location dropoff">
                                                إلى: {order.dropoff.address}
                                            </span>
                                        )}
                                    </div>
                                    <div className="order-price">
                                        {order.price} دج
                                    </div>
                                </div>

                                {/* Track Button */}
                                <button
                                    className="track-btn neu-btn"
                                    onClick={() => handleTrack(order.id)}
                                >
                                    <Navigation size={16} />
                                    <span>تتبع الطلب</span>
                                    <MapPin size={16} />
                                </button>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default Orders
