import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Phone, Lock, Eye, EyeOff, Bike, ArrowLeft } from 'lucide-react'
import { useAuth } from '../App'
import './Auth.css'

function Login() {
    const navigate = useNavigate()
    const { login, apiCall } = useAuth()

    const [phone, setPhone] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            // Format phone number
            let formattedPhone = phone.trim()
            if (formattedPhone.startsWith('0')) {
                formattedPhone = '+213' + formattedPhone.slice(1)
            } else if (!formattedPhone.startsWith('+213')) {
                formattedPhone = '+213' + formattedPhone
            }

            const data = await apiCall('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ phone: formattedPhone, password })
            })

            login(data.user, data.token)
            navigate('/')
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-container">
            {/* Background decoration */}
            <div className="auth-bg-circle auth-bg-circle-1" />
            <div className="auth-bg-circle auth-bg-circle-2" />

            {/* Header */}
            <div className="auth-header animate-slide-up">
                <div className="auth-logo">
                    <div className="auth-logo-icon">
                        <Bike size={36} strokeWidth={2} />
                    </div>
                </div>
                <h1 className="auth-title">مرحباً بك</h1>
                <p className="auth-subtitle">سجل دخولك للمتابعة</p>
            </div>

            {/* Form */}
            <form className="auth-form animate-slide-up delay-1" onSubmit={handleSubmit}>
                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <div className="neu-input-wrapper">
                    <Phone className="neu-input-icon" size={20} />
                    <input
                        type="tel"
                        className="neu-input has-icon"
                        placeholder="رقم الهاتف (مثال: 0551234567)"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        dir="ltr"
                        required
                    />
                </div>

                <div className="neu-input-wrapper">
                    <Lock className="neu-input-icon" size={20} />
                    <input
                        type={showPassword ? 'text' : 'password'}
                        className="neu-input has-icon"
                        placeholder="كلمة المرور"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowPassword(!showPassword)}
                    >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                </div>

                <button
                    type="submit"
                    className="neu-btn neu-btn-accent auth-submit"
                    disabled={loading}
                >
                    {loading ? (
                        <span className="btn-loading" />
                    ) : (
                        <>
                            <span>تسجيل الدخول</span>
                            <ArrowLeft size={20} />
                        </>
                    )}
                </button>
            </form>

            {/* Footer */}
            <div className="auth-footer animate-slide-up delay-2">
                <p>ليس لديك حساب؟</p>
                <Link to="/register" className="auth-link">إنشاء حساب جديد</Link>
            </div>
        </div>
    )
}

export default Login
