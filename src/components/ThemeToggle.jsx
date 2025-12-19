import { Sun, Moon } from 'lucide-react'
import { useTheme } from '../contexts/ThemeContext'
import './ThemeToggle.css'

function ThemeToggle() {
    const { isDarkMode, toggleTheme } = useTheme()

    return (
        <button
            className={`theme-toggle-btn ${isDarkMode ? 'dark' : 'light'}`}
            onClick={toggleTheme}
            aria-label={isDarkMode ? 'تفعيل الوضع النهاري' : 'تفعيل الوضع الليلي'}
        >
            <div className="toggle-track">
                <div className="toggle-thumb">
                    {isDarkMode ? (
                        <Moon size={14} />
                    ) : (
                        <Sun size={14} />
                    )}
                </div>
                <div className="toggle-icons">
                    <Sun size={12} className="sun-icon" />
                    <Moon size={12} className="moon-icon" />
                </div>
            </div>
        </button>
    )
}

export default ThemeToggle
