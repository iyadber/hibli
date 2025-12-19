import { useEffect, useState } from 'react'
import { Bike } from 'lucide-react'
import './SplashScreen.css'

function SplashScreen() {
    const [animationStage, setAnimationStage] = useState(0)

    useEffect(() => {
        const timers = [
            setTimeout(() => setAnimationStage(1), 300),
            setTimeout(() => setAnimationStage(2), 800),
            setTimeout(() => setAnimationStage(3), 1500),
        ]
        return () => timers.forEach(clearTimeout)
    }, [])

    return (
        <div className="splash-container">
            {/* Background circles */}
            <div className={`splash-circle splash-circle-1 ${animationStage >= 1 ? 'visible' : ''}`} />
            <div className={`splash-circle splash-circle-2 ${animationStage >= 1 ? 'visible' : ''}`} />
            <div className={`splash-circle splash-circle-3 ${animationStage >= 2 ? 'visible' : ''}`} />

            {/* Logo */}
            <div className={`splash-logo ${animationStage >= 1 ? 'visible' : ''}`}>
                <div className="splash-logo-icon">
                    <Bike size={48} strokeWidth={2} />
                </div>
            </div>

            {/* Text */}
            <div className={`splash-text ${animationStage >= 2 ? 'visible' : ''}`}>
                <h1 className="splash-title">توصيل وهران</h1>
                <p className="splash-subtitle">خدمة التوصيل بالدراجة النارية</p>
            </div>

            {/* Loading indicator */}
            <div className={`splash-loading ${animationStage >= 3 ? 'visible' : ''}`}>
                <div className="splash-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        </div>
    )
}

export default SplashScreen
