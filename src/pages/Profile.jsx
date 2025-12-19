import {
    User,
    Phone,
    LogOut,
    ChevronLeft,
    Shield,
    Bell,
    HelpCircle,
    Star,
    Bike,
    Moon
} from 'lucide-react'
import { useAuth } from '../App'
import { useTheme } from '../contexts/ThemeContext'
import ThemeToggle from '../components/ThemeToggle'
import './Profile.css'

function Profile() {
    const { user, logout } = useAuth()
    const { isDarkMode } = useTheme()

    const menuItems = [
        { icon: Bell, label: 'الإشعارات', badge: '3' },
        { icon: Star, label: 'تقييم الخدمة' },
        { icon: HelpCircle, label: 'المساعدة والدعم' },
        { icon: Shield, label: 'الخصوصية والأمان' },
    ]

    return (
        <div className="page-container profile-page">
            {/* Header */}
            <header className="profile-header animate-slide-up">
                <h1 className="page-title">حسابي</h1>
            </header>

            {/* Profile Card */}
            <div className="profile-card neu-card animate-slide-up delay-1">
                <div className="profile-avatar">
                    <div className="avatar-circle">
                        <User size={40} />
                    </div>
                    <div className="avatar-badge">
                        <Bike size={16} />
                    </div>
                </div>

                <div className="profile-info">
                    <h2>{user?.fullName || 'مستخدم'}</h2>
                    <div className="profile-phone">
                        <Phone size={14} />
                        <span dir="ltr">{user?.phone || '+213...'}</span>
                    </div>
                    <span className="profile-role">
                        {user?.role === 'driver' ? 'سائق' : 'زبون'}
                    </span>
                </div>
            </div>

            {/* Stats */}
            <div className="profile-stats animate-slide-up delay-2">
                <div className="stat-item neu-card-inset">
                    <span className="stat-number">0</span>
                    <span className="stat-label">طلب مكتمل</span>
                </div>
                <div className="stat-item neu-card-inset">
                    <span className="stat-number">0</span>
                    <span className="stat-label">دج مصروف</span>
                </div>
            </div>

            {/* Menu */}
            <div className="profile-menu animate-slide-up delay-3">
                {/* Theme Toggle Item */}
                <div className="menu-item neu-card theme-menu-item">
                    <div className="menu-item-content">
                        <div className="menu-icon">
                            <Moon size={20} />
                        </div>
                        <span>{isDarkMode ? 'الوضع الليلي' : 'الوضع النهاري'}</span>
                    </div>
                    <div className="menu-item-action">
                        <ThemeToggle />
                    </div>
                </div>

                {menuItems.map((item, index) => (
                    <button key={index} className="menu-item neu-card">
                        <div className="menu-item-content">
                            <div className="menu-icon">
                                <item.icon size={20} />
                            </div>
                            <span>{item.label}</span>
                        </div>
                        <div className="menu-item-action">
                            {item.badge && (
                                <span className="menu-badge">{item.badge}</span>
                            )}
                            <ChevronLeft size={18} />
                        </div>
                    </button>
                ))}
            </div>

            {/* Logout Button */}
            <button
                className="logout-btn neu-btn animate-slide-up delay-4"
                onClick={logout}
            >
                <LogOut size={20} />
                <span>تسجيل الخروج</span>
            </button>

            {/* Version */}
            <p className="app-version animate-fade-in delay-4">
                توصيل وهران v1.0.0
            </p>
        </div>
    )
}

export default Profile

