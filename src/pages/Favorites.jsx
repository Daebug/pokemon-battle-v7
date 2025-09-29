import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Sword } from 'lucide-react'
import { useFavorites } from '../contexts/FavoritesContext'
import PokemonCard from '../components/pokedex/PokemonCard'

const Favorites = () => {
  const { favorites, loading, error, fetchFavorites } = useFavorites()
  
  useEffect(() => {
    fetchFavorites()
  }, [fetchFavorites])
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-20 pb-8"
    >
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center">
          <Heart size={24} className="text-red-500 mr-3" fill="currentColor" />
          Favorite Pokémon
        </h1>
        <p className="text-gray-400 mb-8">
          Your collection of favorite Pokémon
        </p>
        
        {/* Error message */}
        {error && (
          <div className="bg-red-500/20 border border-red-500 rounded-md p-4 mb-6 text-white">
            {error}
          </div>
        )}
        
        {/* Loading state */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="w-12 h-12 bg-[#de9c29] rounded-full pixel-bounce"></div>
          </div>
        ) : (
          <>
            {/* Favorites list */}
            {favorites.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8">
                <AnimatePresence>
                  {favorites.map((favorite) => (
                    <motion.div
                      key={favorite.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.2 }}
                    >
                      <PokemonCard pokemon={favorite.details} showStats={true} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="text-center py-12 bg-gray-800 rounded-lg pixel-borders">
                <div className="mx-auto w-16 h-16 mb-4 relative">
                  <Heart className="w-full h-full text-gray-700" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-gray-500 text-2xl font-bold">?</span>
                  </div>
                </div>
                <h3 className="text-xl text-gray-300 mb-2">No favorites yet</h3>
                <p className="text-gray-500 mb-6">
                  You haven't added any Pokémon to your favorites
                </p>
                <Link 
                  to="/pokedex" 
                  className="bg-[#de9c29] text-white px-6 py-2 rounded-md inline-block hover:bg-[#c48a23] transition-colors"
                >
                  Browse Pokédex
                </Link>
              </div>
            )}
          </>
        )}
        
        {/* Call to action */}
        {favorites.length > 0 && (
          <div className="mt-8 bg-gradient-to-r from-[#004aad] to-[#de9c29] rounded-lg p-6 text-white">
            <div className="md:flex md:items-center md:justify-between">
              <div className="md:w-2/3">
                <h2 className="text-xl font-bold mb-2">Ready to battle with your favorites?</h2>
                <p className="text-white/80 mb-4 md:mb-0">
                  Test your favorite Pokémon's strength in battle!
                </p>
              </div>
              <div>
                <Link 
                  to="/battle"
                  className="bg-white text-[#004aad] font-medium py-2 px-4 rounded-md hover:bg-gray-100 transition-colors shadow-lg text-center flex items-center justify-center"
                >
                  <Sword size={16} className="mr-2" />
                  Start a Battle
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default Favorites