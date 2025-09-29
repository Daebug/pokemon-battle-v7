import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, Search } from 'lucide-react'

const NotFound = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-20 pb-8 min-h-screen flex items-center"
    >
      <div className="container mx-auto px-4 text-center">
        <div className="mb-8">
          <div className="relative inline-block">
            <div className="w-32 h-32 bg-[#de9c29] rounded-full mx-auto mb-4 pixel-bounce"></div>
            <span className="absolute inset-0 flex items-center justify-center text-6xl font-bold text-gray-800">
              ?
            </span>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">404</h1>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-400 mb-6">Page Not Found</h2>
          
          <p className="text-gray-300 mb-2 max-w-lg mx-auto">
            The page you are looking for doesn't exist or has been moved to another URL.
          </p>
          <p className="text-gray-500 mb-8 max-w-lg mx-auto">
            It seems this wild page fled! Maybe it's hiding in the tall grass.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link
            to="/"
            className="bg-[#004aad] text-white py-3 px-6 rounded-lg hover:bg-[#003a8a] transition-colors shadow-lg flex items-center justify-center"
          >
            <Home size={18} className="mr-2" />
            Back to Home
          </Link>
          
          <Link
            to="/pokedex"
            className="bg-[#de9c29] text-white py-3 px-6 rounded-lg hover:bg-[#c48a23] transition-colors shadow-lg flex items-center justify-center"
          >
            <Search size={18} className="mr-2" />
            Search Pokédex
          </Link>
        </div>
        
        <div className="mt-16 pixel-borders inline-block p-4 bg-gray-800 rounded-lg">
          <div className="text-white text-lg font-pixel">Wild 404 appeared!</div>
          <div className="text-gray-400 mt-2">A wild 404 fled!</div>
        </div>
      </div>
    </motion.div>
  )
}

export default NotFound