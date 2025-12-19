import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    ShoppingBag,
    Package,
    Sparkles,
    MapPin,
    Clock,
    Bike,
    ChevronLeft,
    Truck,
    CheckCircle,
    XCircle
} from 'lucide-react'
import { useAuth } from '../App'
import './Home.css'

// Service type icons and names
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

// Status information
const statusInfo = {
    pending: { label: 'قيد الانتظار', icon: Clock, color: 'pending' },
    accepted: { label: 'تم القبول', icon: Truck, color: 'accepted' },
    picked_up: { label: 'تم الاستلام', icon: Package, color: 'accepted' },
    delivered: { label: 'تم التوصيل', icon: CheckCircle, color: 'delivered' },
    cancelled: { label: 'ملغي', icon: XCircle, color: 'cancelled' }
}

function Home() {
    const navigate = useNavigate()
    const { user, apiCall } = useAuth()
    const [recentOrders, setRecentOrders] = useState([])
    const [loadingOrders, setLoadingOrders] = useState(true)

    // Fetch recent orders
    useEffect(() => {
        const fetchRecentOrders = async () => {
            try {
                const data = await apiCall('/orders')
                // Get the 3 most recent orders
                setRecentOrders((data.orders || []).slice(0, 3))
            } catch (err) {
                console.error('Error fetching recent orders:', err)
            } finally {
                setLoadingOrders(false)
            }
        }

        fetchRecentOrders()
    }, [apiCall])

    // Format date for display
    const formatDate = (dateStr) => {
        const date = new Date(dateStr)
        return new Intl.DateTimeFormat('ar-DZ', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date)
    }

    const services = [
        {
            id: 'groceries',
            title: 'المصروف',
            description: 'توصيل مشترياتك من السوق',
            icon: ShoppingBag,
            gradient: 'orange'
        },
        {
            id: 'package',
            title: 'توصيل طرد',
            description: 'إرسال أو استلام طرد',
            icon: Package,
            gradient: 'primary'
        },
        {
            id: 'custom',
            title: 'طلب خاص',
            description: 'أي طلب آخر تحتاجه',
            icon: Sparkles,
            gradient: 'pink'
        }
    ]

    const quickStats = [
        { icon: Clock, label: 'متوسط التوصيل', value: '25 دقيقة' },
        { icon: MapPin, label: 'المنطقة', value: 'وهران' },
    ]

    return (
        <div className="page-container home-page">
            {/* Header */}
            <header className="home-header animate-slide-up">
                <div className="home-greeting">
                    <p className="home-greeting-text">مرحباً</p>
                    <h1 className="home-greeting-name">{user?.fullName || 'زائر'} 👋</h1>
                </div>
                <div className="home-avatar neu-btn neu-btn-icon">
                    <Bike size={24} />
                </div>
            </header>

            {/* Location Card */}
            <div className="home-location-card neu-card animate-slide-up delay-1" style={{ backgroundColor: 'var(--bg-white)' }}>
                <div className="location-content">
                    <div className="location-icon">
                        <MapPin size={24} />
                    </div>
                    <div className="location-info">
                        <span className="location-label">موقعك الحالي</span>
                        <span className="location-address">وهران، الجزائر</span>
                    </div>
                </div>
                <button className="location-change neu-btn neu-btn-icon neu-btn-icon-sm">
                    <ChevronLeft size={20} />
                </button>
            </div>

            {/* Stats */}
            <div className="home-stats animate-slide-up delay-2">
                {quickStats.map((stat, index) => (
                    <div key={index} className="stat-card neu-card-inset">
                        <stat.icon size={20} className="stat-icon" />
                        <span className="stat-value">{stat.value}</span>
                        <span className="stat-label">{stat.label}</span>
                    </div>
                ))}
            </div>

            {/* Services Section */}
            <section className="home-services">
                <h2 className="section-title animate-slide-up delay-2">خدماتنا</h2>

                <div className="services-grid">
                    {services.map((service, index) => (
                        <div
                            key={service.id}
                            className={`neu-service-card ${service.id} animate-slide-up`}
                            style={{ animationDelay: `${0.3 + index * 0.1}s` }}
                            onClick={() => navigate(`/new-order/${service.id}`)}
                        >
                            <div className={`neu-service-icon ${service.gradient}`}>
                                <service.icon size={32} strokeWidth={1.5} />
                            </div>
                            <h3 className="neu-service-title">{service.title}</h3>
                            <p className="neu-service-desc">{service.description}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Recent Orders Preview */}
            <section className="home-recent animate-slide-up delay-4">
                <div className="section-header">
                    <h2 className="section-title">آخر الطلبات</h2>
                    <button
                        className="section-link"
                        onClick={() => navigate('/orders')}
                    >
                        عرض الكل
                    </button>
                </div>

                {loadingOrders ? (
                    <div className="recent-loading">
                        <div className="neu-spinner" style={{ width: 32, height: 32 }} />
                    </div>
                ) : recentOrders.length === 0 ? (
                    <div className="recent-empty neu-card-inset">
                        <Package size={40} className="recent-empty-icon" />
                        <p>لا توجد طلبات سابقة</p>
                        <span>ابدأ بطلب جديد الآن!</span>
                    </div>
                ) : (
                    <div className="recent-orders-list">
                        {recentOrders.map((order) => {
                            const ServiceIcon = serviceIcons[order.serviceType] || Package
                            const status = statusInfo[order.status] || statusInfo.pending
                            const StatusIcon = status.icon

                            return (
                                <div
                                    key={order.id}
                                    className="recent-order-card neu-card"
                                    onClick={() => navigate(`/track/${order.id}`)}
                                >
                                    <div className={`recent-order-icon ${order.serviceType}`}>
                                        <ServiceIcon size={18} />
                                    </div>
                                    <div className="recent-order-info">
                                        <h4>{serviceNames[order.serviceType]}</h4>
                                        <span className="recent-order-date">{formatDate(order.createdAt)}</span>
                                    </div>
                                    <div className={`neu-badge ${status.color}`}>
                                        <StatusIcon size={12} />
                                        <span>{status.label}</span>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </section>
        </div>
    )
}

export default Home
