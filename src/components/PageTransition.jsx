import { useLocation } from 'react-router-dom'
import { useRef, useLayoutEffect, createContext, useContext } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './PageTransition.css'

// Context to share navigation direction
const NavigationContext = createContext({ direction: 0 })

export function useNavigationDirection() {
    return useContext(NavigationContext)
}

// Page order based on navigation menu position (Profile=Left, Orders=Center, Home=Right)
const PAGE_ORDER = {
    '/profile': 0,    // Profile (Left)
    '/orders': 1,     // Orders (Center)
    '/': 2,           // Home (Right)
}

// Get the order index for a given path
function getPageOrder(pathname) {
    if (PAGE_ORDER[pathname] !== undefined) {
        return PAGE_ORDER[pathname]
    }
    for (const [path, order] of Object.entries(PAGE_ORDER)) {
        if (pathname.startsWith(path)) {
            return order
        }
    }
    return 0
}

// Animation variants for page transitions
// Push effect: new page pushes old page out in the opposite direction
const pageVariants = {
    initial: (direction) => ({
        x: direction > 0 ? '100%' : direction < 0 ? '-100%' : 0,
        opacity: direction === 0 ? 1 : 0,
    }),
    animate: {
        x: 0,
        opacity: 1,
    },
    exit: (direction) => ({
        x: direction > 0 ? '-100%' : direction < 0 ? '100%' : 0,
        opacity: direction === 0 ? 1 : 0,
    }),
}

const pageTransition = {
    type: 'tween',
    ease: 'easeInOut',
    duration: 0.3,
}

function PageTransition({ children }) {
    const location = useLocation()
    const currentPath = location.pathname

    const prevPathRef = useRef(currentPath)

    // Calculate direction based on current and previous path
    let direction = 0
    if (prevPathRef.current !== currentPath) {
        const prevOrder = getPageOrder(prevPathRef.current)
        const currentOrder = getPageOrder(currentPath)
        direction = currentOrder > prevOrder ? 1 : -1
    }

    // Update the ref after rendering
    useLayoutEffect(() => {
        prevPathRef.current = currentPath
    }, [currentPath])

    return (
        <NavigationContext.Provider value={{ direction }}>
            <div className="page-transition-wrapper">
                <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                    <motion.div
                        key={currentPath}
                        className="page-transition"
                        custom={direction}
                        variants={pageVariants}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        transition={pageTransition}
                    >
                        {children}
                    </motion.div>
                </AnimatePresence>
            </div>
        </NavigationContext.Provider>
    )
}

export default PageTransition
