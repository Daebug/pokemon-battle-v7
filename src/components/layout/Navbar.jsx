import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Menu, X, Gamepad2, Book, Heart, Users, Sword, History } from 'lucide-react'

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)

  // Handle scrolling effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    
    window.addEventListener('scroll', handleScroll)
    
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  // Close mobile menu when location changes
  useEffect(() => {
    setIsOpen(false)
  }, [location])

  // Navigation links
  const navLinks = [
    { path: '/', label: 'Home', icon: <Gamepad2 size={18} /> },
    { path: '/pokedex', label: 'Pokédex', icon: <Book size={18} /> },
    { path: '/favorites', label: 'Favorites', icon: <Heart size={18} /> },
    { path: '/teams', label: 'Teams', icon: <Users size={18} /> },
    { path: '/battle', label: 'Battle', icon: <Sword size={18} /> },
    { path: '/history', label: 'History', icon: <History size={18} /> }
  ]

  return (
    <nav 
      className={`fixed w-full z-50 transition-all duration-300 ${
        scrolled 
          ? 'bg-gray-900 shadow-lg py-2' 
          : 'bg-gray-900/80 backdrop-blur-sm py-4'
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <motion.div 
              initial={{ rotate: 0 }}
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, repeatType: 'loop', ease: 'linear' }}
              className="w-8 h-8 bg-[#de9c29] rounded-full mr-2"
            />
            <span className="text-lg md:text-xl font-bold bg-gradient-to-r from-[#004aad] to-[#de9c29] text-transparent bg-clip-text">
              PixelMon
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`group flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === link.path
                    ? 'bg-gray-800 text-[#de9c29]'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-[#de9c29]'
                }`}
              >
                <span className="mr-2">{link.icon}</span>
                <span className="relative">
                  {link.label}
                  {location.pathname === link.path && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#de9c29]"
                    />
                  )}
                </span>
              </Link>
            ))}
          </div>

          {/* Mobile Navigation Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-md text-gray-400 hover:text-white focus:outline-none"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
          className="md:hidden px-4 pt-2 pb-4 space-y-1 sm:px-3 bg-gray-800 shadow-lg"
        >
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`block px-3 py-2 rounded-md text-base font-medium ${
                location.pathname === link.path
                  ? 'bg-gray-700 text-[#de9c29]'
                  : 'text-gray-300 hover:bg-gray-700 hover:text-[#de9c29]'
              } transition-colors flex items-center`}
            >
              <span className="mr-3">{link.icon}</span>
              {link.label}
            </Link>
          ))}
        </motion.div>
      )}
    </nav>
  )
}

export default Navbar