import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Info, Plus, Sword } from 'lucide-react'
import { useFavorites } from '../../contexts/FavoritesContext'

const PokemonCard = ({ pokemon, showActions = true, showStats = false, teamAction = null }) => {
  const [isHovered, setIsHovered] = useState(false)
  const { addFavorite, removeFavorite, isFavorite } = useFavorites()
  const navigate = useNavigate()
  const isFav = isFavorite(pokemon.id)

  // Type colors for backgrounds
  const typeColors = {
    normal: 'bg-gray-400',
    fire: 'bg-red-500',
    water: 'bg-blue-500',
    electric: 'bg-yellow-400',
    grass: 'bg-green-500',
    ice: 'bg-blue-200',
    fighting: 'bg-red-700',
    poison: 'bg-purple-500',
    ground: 'bg-yellow-600',
    flying: 'bg-indigo-300',
    psychic: 'bg-pink-500',
    bug: 'bg-green-400',
    rock: 'bg-yellow-700',
    ghost: 'bg-purple-700',
    dragon: 'bg-indigo-600',
    dark: 'bg-gray-700',
    steel: 'bg-gray-500',
    fairy: 'bg-pink-300'
  }

  // Get primary type of the Pokemon
  const primaryType = pokemon.types?.[0]?.type?.name || 'normal'
  const secondaryType = pokemon.types?.[1]?.type?.name

  // Handle favorite toggle
  const handleFavoriteToggle = (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (isFav) {
      removeFavorite(pokemon.id)
    } else {
      addFavorite(pokemon)
    }
  }

  // Handle add to team
  const handleTeamAction = (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (teamAction) {
      teamAction(pokemon)
    }
  }

  // Handle navigation to Pokemon details
  const handleDetailsClick = (e) => {
    e.preventDefault()
    e.stopPropagation()
    navigate(`/pokemon/${pokemon.id}`)
  }

  // Handle navigation to battle
  const handleBattleClick = (e) => {
    e.preventDefault()
    e.stopPropagation()
    navigate(`/battle?pokemon=${pokemon.id}`)
  }

  return (
    <motion.div
      whileHover={{
        y: -5,
        transition: { duration: 0.2 }
      }}
      className={`${typeColors[primaryType]} rounded-lg overflow-hidden shadow-lg relative cursor-pointer`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleDetailsClick}
    >
      {/* Card interior with pixelated border */}
      <div className="bg-gray-800 m-1 rounded pixel-borders h-full">
        {/* Pokemon image */}
        <div className="relative pt-4 px-4 flex justify-center">
          {/* Pokemon number badge */}
          <div className="absolute top-2 left-2 bg-gray-900/70 text-white text-xs px-2 py-1 rounded-full">
            #{String(pokemon.id).padStart(3, '0')}
          </div>
          
          <img
            src={pokemon.sprites?.other?.['official-artwork']?.front_default || pokemon.sprites?.front_default}
            alt={pokemon.name}
            className="w-32 h-32 object-contain z-10"
          />
          
          {/* Background type indicator */}
          <div className="absolute inset-0 opacity-20 rounded-t-lg">
            <div className={`w-full h-full ${typeColors[primaryType]}`}></div>
          </div>
        </div>

        {/* Pokemon info */}
        <div className="p-4">
          <h3 className="text-lg font-bold text-white capitalize mb-2">
            {pokemon.nickname || pokemon.name}
          </h3>
          
          {/* Type badges */}
          <div className="flex space-x-2 mb-3">
            <span className={`${typeColors[primaryType]} px-2 py-1 rounded text-xs text-white capitalize`}>
              {primaryType}
            </span>
            {secondaryType && (
              <span className={`${typeColors[secondaryType]} px-2 py-1 rounded text-xs text-white capitalize`}>
                {secondaryType}
              </span>
            )}
          </div>
          
          {/* Level badge if available */}
          {pokemon.level && (
            <div className="mb-3">
              <span className="bg-[#004aad] px-2 py-1 rounded text-xs text-white">
                Lv. {pokemon.level}
              </span>
            </div>
          )}
          
          {/* Stats preview if enabled */}
          {showStats && (
            <div className="grid grid-cols-3 gap-1 mb-3">
              <div className="text-center">
                <div className="text-xs text-gray-400">HP</div>
                <div className="text-sm text-white">
                  {pokemon.stats?.find(stat => stat.stat.name === 'hp')?.base_stat || '??'}
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs text-gray-400">ATK</div>
                <div className="text-sm text-white">
                  {pokemon.stats?.find(stat => stat.stat.name === 'attack')?.base_stat || '??'}
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs text-gray-400">DEF</div>
                <div className="text-sm text-white">
                  {pokemon.stats?.find(stat => stat.stat.name === 'defense')?.base_stat || '??'}
                </div>
              </div>
            </div>
          )}
          
          {/* Action buttons */}
          {showActions && (
            <div className="flex justify-between mt-3">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={handleFavoriteToggle}
                className={`p-2 rounded-full ${isFav ? 'bg-red-500' : 'bg-gray-700'} text-white z-10`}
              >
                <Heart size={16} fill={isFav ? 'white' : 'none'} />
              </motion.button>
              
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={handleDetailsClick}
                className="p-2 rounded-full bg-[#004aad] text-white z-10"
              >
                <Info size={16} />
              </motion.button>
              
              {teamAction && (
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={handleTeamAction}
                  className="p-2 rounded-full bg-[#de9c29] text-white z-10"
                >
                  <Plus size={16} />
                </motion.button>
              )}
              
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={handleBattleClick}
                className="p-2 rounded-full bg-gray-700 text-white z-10"
              >
                <Sword size={16} />
              </motion.button>
            </div>
          )}
        </div>
      </div>

      {/* Hover effect - pixelated border glow */}
      {isHovered && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 z-0 rounded-lg"
          style={{
            boxShadow: `0 0 0 2px #${primaryType === 'water' || primaryType === 'ice' ? '004aad' : 'de9c29'}`
          }}
        />
      )}
    </motion.div>
  )
}

export default PokemonCard