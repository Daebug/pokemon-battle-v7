import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import axios from 'axios'
import { Book, Sword, Users, History, ChevronRight } from 'lucide-react'

const Home = () => {
  const [featuredPokemon, setFeaturedPokemon] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchFeaturedPokemon = async () => {
      try {
        // Get 3 random Pokémon IDs between 1 and 151 (Gen 1)
        const randomIds = Array.from({ length: 3 }, () => Math.floor(Math.random() * 151) + 1)
        
        const pokemonPromises = randomIds.map(id => 
          axios.get(`https://pokeapi.co/api/v2/pokemon/${id}`)
        )
        
        const responses = await Promise.all(pokemonPromises)
        setFeaturedPokemon(responses.map(res => res.data))
        setLoading(false)
      } catch (error) {
        console.error('Error fetching featured Pokémon:', error)
        setLoading(false)
      }
    }
    
    fetchFeaturedPokemon()
  }, [])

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

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-20"
    >
      {/* Hero section */}
      <section className="relative h-96 md:h-[500px] overflow-hidden mb-12">
        <div className="absolute inset-0 bg-gradient-to-r from-[#004aad] to-[#de9c29] opacity-80"></div>
        
        {/* Pixelated background pattern */}
        <div className="absolute inset-0 bg-grid-pattern opacity-20"></div>
        
        <div className="relative h-full flex items-center justify-center">
          <div className="text-center px-4">
            <motion.h1 
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="text-4xl md:text-6xl font-bold text-white mb-6"
            >
              PixelMon Battle
            </motion.h1>
            
            <motion.p
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg md:text-xl text-white mb-8 max-w-2xl mx-auto"
            >
              Catch, train, and battle in this retro-styled Pokémon game. Create your dream team and become the ultimate champion!
            </motion.p>
            
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4"
            >
              <Link 
                to="/pokedex" 
                className="bg-white text-[#004aad] font-medium py-3 px-6 rounded-lg hover:bg-gray-100 transition-colors shadow-lg flex items-center justify-center"
              >
                <Book size={18} className="mr-2" />
                Browse Pokédex
              </Link>
              <Link 
                to="/battle" 
                className="bg-[#de9c29] text-white font-medium py-3 px-6 rounded-lg hover:bg-[#c48b24] transition-colors shadow-lg flex items-center justify-center"
              >
                <Sword size={18} className="mr-2" />
                Start Battle
              </Link>
            </motion.div>
          </div>
        </div>
        
        {/* Decorative pokéballs */}
        <motion.div 
          initial={{ rotate: 0 }}
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-16 -left-16 w-32 h-32 md:w-64 md:h-64 rounded-full bg-white opacity-10"
        />
        <motion.div 
          initial={{ rotate: 0 }}
          animate={{ rotate: -360 }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-20 -right-20 w-40 h-40 md:w-80 md:h-80 rounded-full bg-white opacity-10"
        />
      </section>

      {/* Features section */}
      <section className="mb-16">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-8 text-center">
            Game Features
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1 */}
            <motion.div 
              whileHover={{ y: -5 }}
              className="bg-gray-800 p-6 rounded-lg shadow-lg pixel-borders"
            >
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-[#004aad] mb-4">
                <Book size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Pokédex</h3>
              <p className="text-gray-400">
                Browse all Pokémon with detailed information about their stats, moves, and evolutions.
              </p>
              <Link to="/pokedex" className="flex items-center mt-4 text-[#de9c29] hover:underline">
                Explore <ChevronRight size={16} />
              </Link>
            </motion.div>
            
            {/* Feature 2 */}
            <motion.div 
              whileHover={{ y: -5 }}
              className="bg-gray-800 p-6 rounded-lg shadow-lg pixel-borders"
            >
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-[#de9c29] mb-4">
                <Sword size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Battle System</h3>
              <p className="text-gray-400">
                Challenge AI opponents in 1v1 or team battles with realistic battle mechanics.
              </p>
              <Link to="/battle" className="flex items-center mt-4 text-[#de9c29] hover:underline">
                Battle Now <ChevronRight size={16} />
              </Link>
            </motion.div>
            
            {/* Feature 3 */}
            <motion.div 
              whileHover={{ y: -5 }}
              className="bg-gray-800 p-6 rounded-lg shadow-lg pixel-borders"
            >
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-[#004aad] mb-4">
                <Users size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Team Builder</h3>
              <p className="text-gray-400">
                Create multiple teams with up to 6 Pokémon each to use in battles.
              </p>
              <Link to="/teams" className="flex items-center mt-4 text-[#de9c29] hover:underline">
                Build Team <ChevronRight size={16} />
              </Link>
            </motion.div>
            
            {/* Feature 4 */}
            <motion.div 
              whileHover={{ y: -5 }}
              className="bg-gray-800 p-6 rounded-lg shadow-lg pixel-borders"
            >
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-[#de9c29] mb-4">
                <History size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Battle History</h3>
              <p className="text-gray-400">
                Track your battle results and see detailed information about past battles.
              </p>
              <Link to="/history" className="flex items-center mt-4 text-[#de9c29] hover:underline">
                View History <ChevronRight size={16} />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Pokémon */}
      <section className="mb-16">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-8 text-center">
            Featured Pokémon
          </h2>
          
          {loading ? (
            <div className="flex justify-center">
              <div className="w-8 h-8 bg-[#de9c29] rounded-full pixel-bounce"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredPokemon.map(pokemon => (
                <Link to={`/pokemon/${pokemon.id}`} key={pokemon.id}>
                  <motion.div 
                    whileHover={{ y: -5 }}
                    className="bg-gray-800 rounded-lg shadow-lg overflow-hidden pixel-borders"
                  >
                    <div className={`${typeColors[pokemon.types[0].type.name]} h-24 relative`}>
                      <img
                        src={pokemon.sprites.other['official-artwork'].front_default}
                        alt={pokemon.name}
                        className="absolute w-24 h-24 -bottom-8 left-1/2 transform -translate-x-1/2"
                      />
                      <div className="absolute top-2 right-2 bg-gray-900/70 text-white text-xs px-2 py-1 rounded-full">
                        #{String(pokemon.id).padStart(3, '0')}
                      </div>
                    </div>
                    
                    <div className="p-6 pt-10">
                      <h3 className="text-xl font-semibold text-white mb-2 capitalize">
                        {pokemon.name}
                      </h3>
                      
                      <div className="flex space-x-2 mb-3">
                        {pokemon.types.map(typeInfo => (
                          <span 
                            key={typeInfo.type.name}
                            className={`${typeColors[typeInfo.type.name]} px-2 py-1 rounded text-xs text-white capitalize`}
                          >
                            {typeInfo.type.name}
                          </span>
                        ))}
                      </div>
                      
                      <div className="grid grid-cols-3 gap-2 mb-4">
                        <div className="text-center">
                          <div className="text-xs text-gray-400">HP</div>
                          <div className="text-sm text-white">{pokemon.stats[0].base_stat}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-xs text-gray-400">ATK</div>
                          <div className="text-sm text-white">{pokemon.stats[1].base_stat}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-xs text-gray-400">DEF</div>
                          <div className="text-sm text-white">{pokemon.stats[2].base_stat}</div>
                        </div>
                      </div>
                      
                      <div className="flex justify-center">
                        <button className="bg-[#de9c29] text-white py-2 px-4 rounded-md flex items-center">
                          <Sword size={16} className="mr-2" />
                          Battle Now
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Call to action */}
      <section className="mb-16">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-to-r from-[#004aad] to-[#de9c29] rounded-xl p-8 md:p-12 shadow-xl">
            <div className="md:flex md:items-center md:justify-between">
              <div className="md:w-2/3">
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
                  Ready to Start Your Pokémon Journey?
                </h2>
                <p className="text-white/80 mb-6 md:mb-0">
                  Explore the Pokédex, build your dream team, and challenge opponents in epic battles!
                </p>
              </div>
              <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
                <Link 
                  to="/pokedex" 
                  className="bg-white text-[#004aad] font-medium py-3 px-6 rounded-lg hover:bg-gray-100 transition-colors shadow-lg text-center"
                >
                  Explore Pokédex
                </Link>
                <Link 
                  to="/battle" 
                  className="bg-gray-900 text-white font-medium py-3 px-6 rounded-lg hover:bg-gray-800 transition-colors shadow-lg text-center"
                >
                  Start Battling
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  )
}

export default Home