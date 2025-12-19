import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Phone, Lock, Eye, EyeOff, Bike, ArrowLeft, User } from 'lucide-react'
import { useAuth } from '../App'
import './Auth.css'

function Register() {
    const navigate = useNavigate()
    const { login, apiCall } = useAuth()

    const [fullName, setFullName] = useState('')
    const [phone, setPhone] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        // Validation
        if (password !== confirmPassword) {
            setError('كلمتا المرور غير متطابقتين')
            return
        }

        if (password.length < 6) {
            setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل')
            return
        }

        setLoading(true)

        try {
            // Format phone number
            let formattedPhone = phone.trim()
            if (formattedPhone.startsWith('0')) {
                formattedPhone = '+213' + formattedPhone.slice(1)
            } else if (!formattedPhone.startsWith('+213')) {
                formattedPhone = '+213' + formattedPhone
            }

            const data = await apiCall('/auth/register', {
                method: 'POST',
                body: JSON.stringify({
                    fullName,
                    phone: formattedPhone,
                    password,
                    role: 'customer'
                })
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
                <h1 className="auth-title">حساب جديد</h1>
                <p className="auth-subtitle">أنشئ حسابك للبدء</p>
            </div>

            {/* Form */}
            <form className="auth-form animate-slide-up delay-1" onSubmit={handleSubmit}>
                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <div className="neu-input-wrapper">
                    <User className="neu-input-icon" size={20} />
                    <input
                        type="text"
                        className="neu-input has-icon"
                        placeholder="الاسم الكامل"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                    />
                </div>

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

                <div className="neu-input-wrapper">
                    <Lock className="neu-input-icon" size={20} />
                    <input
                        type={showPassword ? 'text' : 'password'}
                        className="neu-input has-icon"
                        placeholder="تأكيد كلمة المرور"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                    />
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
                            <span>إنشاء الحساب</span>
                            <ArrowLeft size={20} />
                        </>
                    )}
                </button>
            </form>

            {/* Footer */}
            <div className="auth-footer animate-slide-up delay-2">
                <p>لديك حساب بالفعل؟</p>
                <Link to="/login" className="auth-link">تسجيل الدخول</Link>
            </div>
        </div>
    )
}

export default Register
