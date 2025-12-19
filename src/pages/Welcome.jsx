import { useState, useEffect } from 'react'
import {
    Bike,
    ShoppingBag,
    Package,
    Sparkles,
    MapPin,
    Clock,
    ChevronLeft,
    ArrowLeft
} from 'lucide-react'
import './Welcome.css'

const slides = [
    {
        id: 1,
        icon: Bike,
        title: 'مرحباً بك في توصيل وهران',
        description: 'خدمة التوصيل بالدراجة النارية الأسرع والأكثر موثوقية في وهران',
        gradient: 'primary'
    },
    {
        id: 2,
        icon: ShoppingBag,
        title: 'المصروف اليومي',
        description: 'نوصل لك مشترياتك من السوق والمحلات التجارية مباشرة إلى باب منزلك',
        gradient: 'orange'
    },
    {
        id: 3,
        icon: Package,
        title: 'توصيل الطرود',
        description: 'إرسال واستلام الطرود بسرعة وأمان في جميع أنحاء وهران',
        gradient: 'primary'
    },
    {
        id: 4,
        icon: Sparkles,
        title: 'طلبات خاصة',
        description: 'أي طلب آخر تحتاجه، نحن في خدمتك!',
        gradient: 'pink'
    }
]

function Welcome({ onComplete }) {
    const [currentSlide, setCurrentSlide] = useState(0)
    const [animationClass, setAnimationClass] = useState('slide-in')

    const goToSlide = (index) => {
        if (index === currentSlide) return

        setAnimationClass('slide-out')
        setTimeout(() => {
            setCurrentSlide(index)
            setAnimationClass('slide-in')
        }, 300)
    }

    const handleNext = () => {
        if (currentSlide < slides.length - 1) {
            goToSlide(currentSlide + 1)
        } else {
            handleComplete()
        }
    }

    const handleComplete = () => {
        localStorage.setItem('hasSeenWelcome', 'true')
        onComplete()
    }

    const currentData = slides[currentSlide]
    const IconComponent = currentData.icon

    return (
        <div className="welcome-container">
            {/* Background decorations */}
            <div className="welcome-bg-circle welcome-bg-circle-1" />
            <div className="welcome-bg-circle welcome-bg-circle-2" />
            <div className="welcome-bg-circle welcome-bg-circle-3" />

            {/* Skip button */}
            {currentSlide < slides.length - 1 && (
                <button
                    className="welcome-skip-btn"
                    onClick={handleComplete}
                >
                    تخطي
                </button>
            )}

            {/* Main content */}
            <div className={`welcome-content ${animationClass}`}>
                {/* Icon */}
                <div className={`welcome-icon-wrapper ${currentData.gradient}`}>
                    <div className="welcome-icon-glow" />
                    <div className="welcome-icon">
                        <IconComponent size={64} strokeWidth={1.5} />
                    </div>
                </div>

                {/* Text */}
                <h1 className="welcome-title">{currentData.title}</h1>
                <p className="welcome-description">{currentData.description}</p>

                {/* Feature highlights for first slide */}
                {currentSlide === 0 && (
                    <div className="welcome-features">
                        <div className="welcome-feature">
                            <Clock size={20} />
                            <span>توصيل سريع</span>
                        </div>
                        <div className="welcome-feature">
                            <MapPin size={20} />
                            <span>تغطية كاملة</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Navigation */}
            <div className="welcome-navigation">
                {/* Dots */}
                <div className="welcome-dots">
                    {slides.map((_, index) => (
                        <button
                            key={index}
                            className={`welcome-dot ${index === currentSlide ? 'active' : ''}`}
                            onClick={() => goToSlide(index)}
                        />
                    ))}
                </div>

                {/* Action buttons */}
                <div className="welcome-actions">
                    {currentSlide > 0 && (
                        <button
                            className="welcome-btn welcome-btn-back neu-btn"
                            onClick={() => goToSlide(currentSlide - 1)}
                        >
                            <ChevronLeft size={20} />
                        </button>
                    )}

                    <button
                        className="welcome-btn welcome-btn-next neu-btn neu-btn-accent"
                        onClick={handleNext}
                    >
                        {currentSlide === slides.length - 1 ? (
                            <>
                                <span>ابدأ الآن</span>
                                <ArrowLeft size={20} />
                            </>
                        ) : (
                            <>
                                <span>التالي</span>
                                <ArrowLeft size={20} />
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    )
}

export default Welcome
