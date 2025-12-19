import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
    ArrowRight,
    MapPin,
    FileText,
    Send,
    ShoppingBag,
    Package,
    Sparkles,
    Check
} from 'lucide-react'
import { useAuth } from '../App'
import LocationPicker from '../components/LocationPicker'
import './NewOrder.css'

const serviceInfo = {
    groceries: {
        title: 'المصروف',
        description: 'أخبرنا ماذا تحتاج وسنوصله لك',
        icon: ShoppingBag,
        gradient: 'orange',
        placeholder: 'مثال: 2 كيلو طماطم، 1 كيلو بطاطا، خبز...'
    },
    package: {
        title: 'توصيل طرد',
        description: 'أرسل أو استلم طرداً',
        icon: Package,
        gradient: 'primary',
        placeholder: 'صف الطرد: الحجم، نوع المحتوى...'
    },
    custom: {
        title: 'طلب خاص',
        description: 'أي شيء آخر تحتاجه',
        icon: Sparkles,
        gradient: 'pink',
        placeholder: 'اشرح طلبك بالتفصيل...'
    }
}

function NewOrder() {
    const navigate = useNavigate()
    const { type } = useParams()
    const { apiCall } = useAuth()

    const service = serviceInfo[type] || serviceInfo.groceries
    const ServiceIcon = service.icon

    const [step, setStep] = useState(1)
    const [description, setDescription] = useState('')
    const [pickupLocation, setPickupLocation] = useState(null)
    const [pickupAddress, setPickupAddress] = useState('')
    const [dropoffLocation, setDropoffLocation] = useState(null)
    const [dropoffAddress, setDropoffAddress] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)

    const handleSubmit = async () => {
        setError('')

        if (!pickupLocation) {
            setError('يرجى تحديد موقع الاستلام')
            return
        }

        setLoading(true)

        try {
            await apiCall('/orders', {
                method: 'POST',
                body: JSON.stringify({
                    serviceType: type,
                    description,
                    pickup: {
                        lat: pickupLocation.lat,
                        lng: pickupLocation.lng,
                        address: pickupAddress || 'وهران'
                    },
                    dropoff: dropoffLocation ? {
                        lat: dropoffLocation.lat,
                        lng: dropoffLocation.lng,
                        address: dropoffAddress || 'وهران'
                    } : {
                        lat: pickupLocation.lat + 0.01,
                        lng: pickupLocation.lng + 0.01,
                        address: dropoffAddress || 'وهران'
                    }
                })
            })

            setSuccess(true)
            setTimeout(() => {
                navigate('/orders')
            }, 2000)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    if (success) {
        return (
            <div className="new-order-success">
                <div className="success-icon animate-slide-up">
                    <div className="success-circle">
                        <Check size={40} strokeWidth={3} />
                    </div>
                </div>
                <h2 className="animate-slide-up delay-1">تم إنشاء الطلب!</h2>
                <p className="animate-slide-up delay-2">سيتم التواصل معك قريباً</p>
            </div>
        )
    }

    return (
        <div className="page-container new-order-page">
            {/* Header */}
            <header className="order-header animate-slide-up">
                <button
                    className="back-btn neu-btn neu-btn-icon neu-btn-icon-sm"
                    onClick={() => step > 1 ? setStep(step - 1) : navigate(-1)}
                >
                    <ArrowRight size={18} />
                </button>
                <div className="order-header-info">
                    <h1>{service.title}</h1>
                    <div className="order-steps">
                        <span className={step >= 1 ? 'active' : ''}>1</span>
                        <span className={step >= 2 ? 'active' : ''}>2</span>
                        <span className={step >= 3 ? 'active' : ''}>3</span>
                    </div>
                </div>
                <div className={`order-type-icon ${service.gradient}`}>
                    <ServiceIcon size={20} />
                </div>
            </header>

            {error && (
                <div className="auth-error animate-fade-in">
                    {error}
                </div>
            )}

            {/* Step 1: Description */}
            {step === 1 && (
                <div className="order-step animate-slide-up">
                    <div className="step-header">
                        <FileText size={20} className="step-icon" />
                        <div>
                            <h2>وصف الطلب</h2>
                            <p>{service.description}</p>
                        </div>
                    </div>

                    <div className="step-content">
                        <textarea
                            className="neu-input order-textarea"
                            placeholder={service.placeholder}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={5}
                        />
                    </div>

                    <button
                        className="neu-btn neu-btn-accent order-next-btn"
                        onClick={() => setStep(2)}
                        disabled={!description.trim()}
                    >
                        <span>التالي</span>
                    </button>
                </div>
            )}

            {/* Step 2: Pickup Location */}
            {step === 2 && (
                <div className="order-step animate-slide-up">
                    <div className="step-header">
                        <MapPin size={20} className="step-icon pickup" />
                        <div>
                            <h2>موقع الاستلام</h2>
                            <p>من أين نستلم الطلب؟</p>
                        </div>
                    </div>

                    <div className="step-content">
                        <LocationPicker
                            type="pickup"
                            value={pickupLocation}
                            onChange={setPickupLocation}
                            onAddressChange={setPickupAddress}
                        />
                    </div>

                    <button
                        className="neu-btn neu-btn-accent order-next-btn"
                        onClick={() => setStep(3)}
                        disabled={!pickupLocation}
                    >
                        <span>التالي</span>
                    </button>
                </div>
            )}

            {/* Step 3: Dropoff Location */}
            {step === 3 && (
                <div className="order-step animate-slide-up">
                    <div className="step-header">
                        <MapPin size={20} className="step-icon dropoff" />
                        <div>
                            <h2>موقع التوصيل</h2>
                            <p>أين نوصل الطلب؟</p>
                        </div>
                    </div>

                    <div className="step-content">
                        <LocationPicker
                            type="dropoff"
                            value={dropoffLocation}
                            onChange={setDropoffLocation}
                            onAddressChange={setDropoffAddress}
                        />
                    </div>

                    {/* Order Summary */}
                    <div className="order-summary neu-card">
                        <h3>ملخص الطلب</h3>
                        <div className="summary-row">
                            <span>نوع الخدمة</span>
                            <span>{service.title}</span>
                        </div>
                        {pickupAddress && (
                            <div className="summary-row">
                                <span>من</span>
                                <span className="address-preview">{pickupAddress}</span>
                            </div>
                        )}
                        {dropoffAddress && (
                            <div className="summary-row">
                                <span>إلى</span>
                                <span className="address-preview">{dropoffAddress}</span>
                            </div>
                        )}
                        <div className="summary-row">
                            <span>السعر المتوقع</span>
                            <span className="price">150 - 300 دج</span>
                        </div>
                    </div>

                    <button
                        className="neu-btn neu-btn-accent order-next-btn"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? (
                            <span className="btn-loading" />
                        ) : (
                            <>
                                <Send size={18} />
                                <span>إرسال الطلب</span>
                            </>
                        )}
                    </button>
                </div>
            )}
        </div>
    )
}

export default NewOrder
