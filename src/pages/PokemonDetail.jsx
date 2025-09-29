import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { usePokemon } from '../contexts/PokemonContext'
import { useFavorites } from '../contexts/FavoritesContext'
import { useTeams } from '../contexts/TeamsContext'
import { Heart, ChevronLeft, Sword, Shield, Zap, Sparkles, Plus, Star, GitBranch } from 'lucide-react'

const PokemonDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { fetchPokemonDetail } = usePokemon()
  const { addFavorite, removeFavorite, isFavorite } = useFavorites()
  const { teams, addPokemonToTeam } = useTeams()
  
  const [pokemon, setPokemon] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('stats')
  const [showShiny, setShowShiny] = useState(false)
  const [showAddToTeamModal, setShowAddToTeamModal] = useState(false)
  const [addingToTeam, setAddingToTeam] = useState(false)
  const [teamActionResult, setTeamActionResult] = useState(null)
  
  useEffect(() => {
    const getPokemonDetails = async () => {
      try {
        setLoading(true)
        const data = await fetchPokemonDetail(id)
        setPokemon(data)
      } catch (err) {
        setError('Failed to load Pokémon details. Please try again.')
        console.error('Error fetching Pokémon details:', err)
      } finally {
        setLoading(false)
      }
    }
    
    getPokemonDetails()
  }, [id, fetchPokemonDetail])
  
  // Handle favorite toggle
  const handleFavoriteToggle = () => {
    if (!pokemon) return
    
    if (isFavorite(pokemon.id)) {
      removeFavorite(pokemon.id)
    } else {
      addFavorite(pokemon)
    }
  }
  
  // Handle adding to team
  const handleAddToTeam = async (teamId) => {
    if (!pokemon) return
    
    setAddingToTeam(true)
    setTeamActionResult(null)
    
    try {
      await addPokemonToTeam(teamId, pokemon)
      setTeamActionResult({ success: true, message: `${pokemon.name} was added to the team!` })
      
      // Close modal after a short delay
      setTimeout(() => {
        setShowAddToTeamModal(false)
        setTeamActionResult(null)
      }, 1500)
    } catch (err) {
      setTeamActionResult({ success: false, message: 'Failed to add Pokémon to team.' })
    } finally {
      setAddingToTeam(false)
    }
  }
  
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
  
  // Format the Pokémon ID with leading zeros
  const formattedId = pokemon ? String(pokemon.id).padStart(3, '0') : '000'
  
  // Get primary type of the Pokémon
  const primaryType = pokemon?.types?.[0]?.type?.name || 'normal'
  
  // Render evolution chain
  const renderEvolutionChain = () => {
    if (!pokemon?.evolutionChain) return null
    
    const { chain } = pokemon.evolutionChain
    const evolutions = []
    
    // Process the first Pokémon in the chain
    evolutions.push({
      name: chain.species.name,
      id: getIdFromUrl(chain.species.url)
    })
    
    // Process subsequent evolutions recursively
    let currentEvolution = chain.evolves_to
    while (currentEvolution.length > 0) {
      const evolution = currentEvolution[0]
      evolutions.push({
        name: evolution.species.name,
        id: getIdFromUrl(evolution.species.url),
        minLevel: evolution.evolution_details[0]?.min_level,
        trigger: evolution.evolution_details[0]?.trigger?.name
      })
      currentEvolution = evolution.evolves_to
    }
    
    return (
      <div className="flex flex-wrap justify-center mt-4 gap-6">
        {evolutions.map((evo, index) => (
          <div key={evo.id} className="flex flex-col items-center">
            {index > 0 && (
              <div className="flex items-center mb-2">
                <GitBranch size={16} className="text-gray-400 mr-1" />
                <span className="text-xs text-gray-400">
                  {evo.minLevel ? `Level ${evo.minLevel}` : evo.trigger || 'Evolution'}
                </span>
              </div>
            )}
            <Link to={`/pokemon/${evo.id}`} className="block">
              <div className={`${evo.id == pokemon.id ? 'ring-2 ring-[#de9c29]' : ''} w-16 h-16 md:w-24 md:h-24 bg-gray-700 rounded-full p-2 overflow-hidden`}>
                <img 
                  src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${evo.id}.png`}
                  alt={evo.name}
                  className="w-full h-full object-contain"
                />
              </div>
              <p className="text-center text-xs mt-1 capitalize text-white">
                {evo.name}
              </p>
            </Link>
          </div>
        ))}
      </div>
    )
  }
  
  // Helper function to get ID from URL
  const getIdFromUrl = (url) => {
    const parts = url.split('/')
    return parts[parts.length - 2]
  }
  
  // If loading, show loading spinner
  if (loading) {
    return (
      <div className="pt-20 pb-8 flex justify-center items-center min-h-screen">
        <div className="w-12 h-12 bg-[#de9c29] rounded-full pixel-bounce"></div>
      </div>
    )
  }
  
  // If error, show error message
  if (error || !pokemon) {
    return (
      <div className="pt-20 pb-8 container mx-auto px-4">
        <div className="bg-red-500/20 border border-red-500 rounded-md p-4 mb-6 text-white">
          {error || 'Failed to load Pokémon details.'}
        </div>
        <button 
          onClick={() => navigate('/pokedex')}
          className="bg-[#004aad] text-white px-4 py-2 rounded-md flex items-center"
        >
          <ChevronLeft size={16} className="mr-1" /> Back to Pokédex
        </button>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-20 pb-8"
    >
      <div className="container mx-auto px-4">
        {/* Back button */}
        <div className="mb-6">
          <button 
            onClick={() => navigate(-1)}
            className="bg-gray-800 text-white px-4 py-2 rounded-md flex items-center hover:bg-gray-700 transition-colors"
          >
            <ChevronLeft size={16} className="mr-1" /> Back
          </button>
        </div>
        
        {/* Pokémon header */}
        <div className={`${typeColors[primaryType]} rounded-t-lg p-1`}>
          <div className="bg-gray-800 rounded-t-lg p-6 flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-4 md:mb-0">
              <div className="bg-gray-700 px-3 py-1 rounded-full text-white text-sm mr-4">
                #{formattedId}
              </div>
              <h1 className="text-3xl font-bold text-white capitalize">
                {pokemon.name}
              </h1>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={handleFavoriteToggle}
                className={`p-2 rounded-full ${isFavorite(pokemon.id) ? 'bg-red-500' : 'bg-gray-700'} text-white`}
                aria-label={isFavorite(pokemon.id) ? 'Remove from favorites' : 'Add to favorites'}
              >
                <Heart size={20} fill={isFavorite(pokemon.id) ? 'white' : 'none'} />
              </button>
              
              <button
                onClick={() => setShowAddToTeamModal(true)}
                className="p-2 rounded-full bg-[#de9c29] text-white"
                aria-label="Add to team"
              >
                <Plus size={20} />
              </button>
              
              <Link
                to={`/battle?pokemon=${pokemon.id}`}
                className="p-2 rounded-full bg-[#004aad] text-white"
                aria-label="Battle with this Pokémon"
              >
                <Sword size={20} />
              </Link>
            </div>
          </div>
        </div>
        
        {/* Pokémon content */}
        <div className="bg-gray-800 rounded-b-lg overflow-hidden pixel-borders">
          {/* Pokémon image and type */}
          <div className="relative">
            <div className={`absolute inset-0 ${typeColors[primaryType]} opacity-20`}></div>
            
            <div className="p-6 flex flex-col md:flex-row">
              {/* Image container */}
              <div className="mb-6 md:mb-0 md:w-1/3 flex justify-center">
                <div className="relative">
                  <motion.img
                    key={showShiny ? 'shiny' : 'normal'}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    src={showShiny 
                      ? (pokemon.sprites?.other?.['official-artwork']?.front_shiny || pokemon.sprites?.front_shiny)
                      : (pokemon.sprites?.other?.['official-artwork']?.front_default || pokemon.sprites?.front_default)
                    }
                    alt={pokemon.name}
                    className="w-64 h-64 object-contain z-10"
                  />
                  
                  {/* Shiny toggle */}
                  <button
                    onClick={() => setShowShiny(!showShiny)}
                    className={`absolute top-0 right-0 p-2 rounded-full ${showShiny ? 'bg-[#de9c29]' : 'bg-gray-700'} text-white`}
                    aria-label={showShiny ? 'Show normal form' : 'Show shiny form'}
                  >
                    <Sparkles size={16} />
                  </button>
                </div>
              </div>
              
              {/* Info container */}
              <div className="md:w-2/3 md:pl-6">
                {/* Type badges */}
                <div className="flex space-x-2 mb-4">
                  {pokemon.types.map(typeInfo => (
                    <span 
                      key={typeInfo.type.name}
                      className={`${typeColors[typeInfo.type.name]} px-3 py-1 rounded text-sm text-white capitalize`}
                    >
                      {typeInfo.type.name}
                    </span>
                  ))}
                </div>
                
                {/* Basic info */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <h3 className="text-sm text-gray-400 mb-1">Height</h3>
                    <p className="text-white">{pokemon.height / 10} m</p>
                  </div>
                  <div>
                    <h3 className="text-sm text-gray-400 mb-1">Weight</h3>
                    <p className="text-white">{pokemon.weight / 10} kg</p>
                  </div>
                  <div>
                    <h3 className="text-sm text-gray-400 mb-1">Base Experience</h3>
                    <p className="text-white">{pokemon.base_experience || 'N/A'}</p>
                  </div>
                  <div>
                    <h3 className="text-sm text-gray-400 mb-1">Abilities</h3>
                    <p className="text-white capitalize">
                      {pokemon.abilities.map(ability => ability.ability.name).join(', ')}
                    </p>
                  </div>
                </div>
                
                {/* Tabs navigation */}
                <div className="border-b border-gray-700 mb-4">
                  <nav className="flex space-x-6">
                    <button
                      onClick={() => setActiveTab('stats')}
                      className={`py-2 px-1 ${activeTab === 'stats' ? 'text-[#de9c29] border-b-2 border-[#de9c29]' : 'text-gray-400'}`}
                    >
                      Stats
                    </button>
                    <button
                      onClick={() => setActiveTab('moves')}
                      className={`py-2 px-1 ${activeTab === 'moves' ? 'text-[#de9c29] border-b-2 border-[#de9c29]' : 'text-gray-400'}`}
                    >
                      Moves
                    </button>
                    <button
                      onClick={() => setActiveTab('evolution')}
                      className={`py-2 px-1 ${activeTab === 'evolution' ? 'text-[#de9c29] border-b-2 border-[#de9c29]' : 'text-gray-400'}`}
                    >
                      Evolution
                    </button>
                  </nav>
                </div>
                
                {/* Tab content */}
                <AnimatePresence mode="wait">
                  {activeTab === 'stats' && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      key="stats-tab"
                    >
                      <div className="space-y-3">
                        {pokemon.stats.map(stat => (
                          <div key={stat.stat.name}>
                            <div className="flex justify-between mb-1">
                              <span className="text-sm text-gray-400 capitalize">
                                {stat.stat.name.replace('-', ' ')}
                              </span>
                              <span className="text-sm text-white">{stat.base_stat}</span>
                            </div>
                            <div className="w-full bg-gray-700 rounded-full h-2">
                              <div 
                                className={`${typeColors[primaryType]} h-2 rounded-full`}
                                style={{ width: `${Math.min(100, (stat.base_stat / 255) * 100)}%` }}
                              ></div>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      {/* Stat icons */}
                      <div className="grid grid-cols-3 gap-3 mt-6">
                        <div className="bg-gray-700 p-3 rounded-lg text-center">
                          <Sword className="w-6 h-6 mx-auto text-[#de9c29] mb-1" />
                          <p className="text-xs text-gray-400">Attack</p>
                          <p className="text-sm text-white">
                            {pokemon.stats.find(stat => stat.stat.name === 'attack')?.base_stat || 0}
                          </p>
                        </div>
                        <div className="bg-gray-700 p-3 rounded-lg text-center">
                          <Shield className="w-6 h-6 mx-auto text-[#004aad] mb-1" />
                          <p className="text-xs text-gray-400">Defense</p>
                          <p className="text-sm text-white">
                            {pokemon.stats.find(stat => stat.stat.name === 'defense')?.base_stat || 0}
                          </p>
                        </div>
                        <div className="bg-gray-700 p-3 rounded-lg text-center">
                          <Zap className="w-6 h-6 mx-auto text-[#de9c29] mb-1" />
                          <p className="text-xs text-gray-400">Speed</p>
                          <p className="text-sm text-white">
                            {pokemon.stats.find(stat => stat.stat.name === 'speed')?.base_stat || 0}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                  
                  {activeTab === 'moves' && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      key="moves-tab"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {pokemon.moves.slice(0, 8).map((moveInfo) => (
                          <div key={moveInfo.move.name} className="bg-gray-700 p-3 rounded-lg">
                            <h4 className="text-white capitalize mb-1">{moveInfo.move.name.replace('-', ' ')}</h4>
                            <p className="text-xs text-gray-400">
                              {moveInfo.version_group_details[0]?.level_learned_at 
                                ? `Learned at level ${moveInfo.version_group_details[0].level_learned_at}` 
                                : 'TM/HM or special'}
                            </p>
                          </div>
                        ))}
                      </div>
                      {pokemon.moves.length > 8 && (
                        <p className="text-gray-400 text-sm mt-4 text-center">
                          Showing 8 out of {pokemon.moves.length} moves
                        </p>
                      )}
                    </motion.div>
                  )}
                  
                  {activeTab === 'evolution' && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      key="evolution-tab"
                      className="pb-4"
                    >
                      {renderEvolutionChain()}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
        
        {/* Battle call to action */}
        <div className="mt-8 bg-gradient-to-r from-[#004aad] to-[#de9c29] rounded-lg p-6 text-white">
          <div className="md:flex md:items-center md:justify-between">
            <div className="md:w-2/3">
              <h2 className="text-xl font-bold mb-2">Ready to battle with {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}?</h2>
              <p className="text-white/80 mb-4 md:mb-0">
                Test your skills in a 1v1 battle or add {pokemon.name} to your team!
              </p>
            </div>
            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
              <Link 
                to={`/battle?pokemon=${pokemon.id}`}
                className="bg-white text-[#004aad] font-medium py-2 px-4 rounded-md hover:bg-gray-100 transition-colors shadow-lg text-center flex items-center justify-center"
              >
                <Sword size={16} className="mr-2" />
                Battle Now
              </Link>
              <button 
                onClick={() => setShowAddToTeamModal(true)}
                className="bg-gray-900 text-white font-medium py-2 px-4 rounded-md hover:bg-gray-800 transition-colors shadow-lg text-center flex items-center justify-center"
              >
                <Plus size={16} className="mr-2" />
                Add to Team
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Add to Team Modal */}
      {showAddToTeamModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 px-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-gray-800 rounded-lg p-6 max-w-md w-full pixel-borders"
          >
            <h3 className="text-xl font-bold text-white mb-4">Add to Team</h3>
            
            {/* Result message */}
            {teamActionResult && (
              <div className={`mb-4 p-3 rounded-md ${
                teamActionResult.success ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
              }`}>
                {teamActionResult.message}
              </div>
            )}
            
            {teams.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-gray-400 mb-4">You don't have any teams yet.</p>
                <Link 
                  to="/teams" 
                  className="bg-[#de9c29] text-white px-4 py-2 rounded-md inline-block"
                  onClick={() => setShowAddToTeamModal(false)}
                >
                  Create a Team
                </Link>
              </div>
            ) : (
              <div className="max-h-60 overflow-y-auto mb-4">
                {teams.map((team) => (
                  <button
                    key={team.id}
                    onClick={() => handleAddToTeam(team.id)}
                    disabled={addingToTeam || team.pokemons.length >= 6}
                    className={`w-full text-left p-3 rounded-md ${
                      team.pokemons.length >= 6
                        ? 'bg-gray-700/50 cursor-not-allowed'
                        : 'hover:bg-gray-700'
                    } mb-2 flex justify-between items-center`}
                  >
                    <span className={`${team.pokemons.length >= 6 ? 'text-gray-500' : 'text-white'}`}>
                      {team.name}
                    </span>
                    <span className={`text-sm ${team.pokemons.length >= 6 ? 'text-red-400' : 'text-gray-400'}`}>
                      {team.pokemons.length}/6 {team.pokemons.length >= 6 && '(Full)'}
                    </span>
                  </button>
                ))}
              </div>
            )}
            
            <div className="flex justify-end mt-4">
              <button
                onClick={() => {
                  setShowAddToTeamModal(false)
                  setTeamActionResult(null)
                }}
                className="bg-gray-700 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition-colors"
                disabled={addingToTeam}
              >
                {addingToTeam ? 'Adding...' : 'Cancel'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  )
}

export default PokemonDetail