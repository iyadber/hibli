import { useNavigate, useLocation } from 'react-router-dom'
import { Home, ClipboardList, User, PlusCircle } from 'lucide-react'
import './Navigation.css'

function Navigation({ active }) {
    const navigate = useNavigate()
    const location = useLocation()

    const navItems = [
        { id: 'home', label: 'الرئيسية', icon: Home, path: '/' },
        { id: 'orders', label: 'طلباتي', icon: ClipboardList, path: '/orders' },
        { id: 'profile', label: 'حسابي', icon: User, path: '/profile' },
    ]

    return (
        <nav className="neu-navbar">
            {navItems.map((item) => (
                <button
                    key={item.id}
                    className={`neu-nav-item ${active === item.id || location.pathname === item.path ? 'active' : ''}`}
                    onClick={() => navigate(item.path)}
                >
                    <item.icon size={22} />
                    <span>{item.label}</span>
                </button>
            ))}


        </nav>
    )
}

export default Navigation
