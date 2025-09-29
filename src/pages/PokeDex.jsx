import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate, useLocation } from 'react-router-dom'
import { Search, Filter, ChevronLeft, ChevronRight, Sword, Users, Plus, Check, X } from 'lucide-react'
import { usePokemon } from '../contexts/PokemonContext'
import PokemonCard from '../components/pokedex/PokemonCard'

const Pokedex = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const params = new URLSearchParams(location.search)
  
  // Check what we're selecting for
  const selectFor = params.get('selectFor') // 'player', 'opponent', 'opponentTeam', or null
  const playerPokemonId = params.get('player') // Used when selecting opponent
  const teamId = params.get('team') // Preserve team ID between pages
  const existingOpponentPokemonIds = params.getAll('opponentPokemon') // Used when building opponent team
  
  // State for new selections in multi-select mode
  const [selectedPokemonIds, setSelectedPokemonIds] = useState([...existingOpponentPokemonIds])
  
  const { 
    pokemonList, 
    loading, 
    error, 
    pagination, 
    fetchPokemonList, 
    searchPokemon,
    filterPokemonByType 
  } = usePokemon()
  
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState('')
  const [selectionMode, setSelectionMode] = useState(false)
  
  // Pokémon types for filter
  const pokemonTypes = [
    'all', 'normal', 'fire', 'water', 'electric', 'grass', 'ice', 
    'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 
    'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
  ]
  
  // Check if we're in selection mode
  useEffect(() => {
    if (selectFor) {
      setSelectionMode(true)
    } else {
      setSelectionMode(false)
    }
  }, [selectFor])
  
  // Load initial data
  useEffect(() => {
    fetchPokemonList()
  }, [fetchPokemonList])
  
  // Handle search
  const handleSearch = (e) => {
    e.preventDefault()
    if (searchTerm.trim()) {
      searchPokemon(searchTerm.trim())
    } else {
      fetchPokemonList()
    }
  }
  
  // Handle filter by type
  const handleTypeFilter = (type) => {
    setSelectedType(type)
    filterPokemonByType(type)
  }
  
  // Handle pagination
  const handlePagination = (url) => {
    if (url) {
      fetchPokemonList(url)
    }
  }
  
  // Toggle Pokemon selection in multi-select mode
  const togglePokemonSelection = (pokemon) => {
    if (!selectionMode || selectFor !== 'opponentTeam') return
    
    // Check if we've reached the maximum of 6 Pokémon
    if (selectedPokemonIds.length >= 6 && !selectedPokemonIds.includes(String(pokemon.id))) {
      return // Don't add more if already at max
    }
    
    setSelectedPokemonIds(prev => {
      const pokemonIdStr = String(pokemon.id)
      
      // If already selected, remove it
      if (prev.includes(pokemonIdStr)) {
        return prev.filter(id => id !== pokemonIdStr)
      }
      
      // Otherwise add it
      return [...prev, pokemonIdStr]
    })
  }
  
  // Handle Pokemon selection (single selection)
  const handlePokemonSelect = (pokemon) => {
    if (!selectionMode) return
    
    if (selectFor === 'player') {
      // Navigate to battle with selected Pokemon as player
      navigate(`/battle?pokemon=${pokemon.id}`)
    } else if (selectFor === 'opponent') {
      // Navigate to battle with selected Pokemon as opponent
      if (playerPokemonId) {
        // If selecting from normal Battle screen
        navigate(`/battle?pokemon=${playerPokemonId}&opponent=${pokemon.id}`)
      } else if (teamId) {
        // If selecting from Team Battle screen, preserve team ID
        navigate(`/team-battle?team=${teamId}&opponent=${pokemon.id}`)
      } else {
        // Fallback with just opponent
        navigate(`/battle?opponent=${pokemon.id}`)
      }
    }
  }

  // Check if a Pokémon is selected in multi-select mode
  const isPokemonSelected = (pokemonId) => {
    return selectedPokemonIds.includes(String(pokemonId))
  }

  // Confirm multiple selections and return to team battle
  const confirmMultiSelection = () => {
    if (selectFor !== 'opponentTeam') return
    
    const newParams = new URLSearchParams()
    
    // Preserve team parameter if it exists
    if (teamId) {
      newParams.append('team', teamId)
    }
    
    // Add all selected Pokémon IDs
    selectedPokemonIds.forEach(id => {
      newParams.append('opponentPokemon', id)
    })
    
    // Navigate back to team battle with updated parameters
    navigate(`/team-battle?${newParams.toString()}`)
  }
  
  // Remove a Pokémon from selected list
  const removeSelectedPokemon = (pokemonId) => {
    setSelectedPokemonIds(prev => prev.filter(id => id !== String(pokemonId)))
  }
  
  // Clear all selections
  const clearSelections = () => {
    setSelectedPokemonIds([])
  }

  // Go back while preserving team if needed
  const handleGoBack = () => {
    if (selectFor === 'opponent' && teamId) {
      // If selecting opponent for team battle, go back to team battle with team ID
      navigate(`/team-battle?team=${teamId}`)
    } else if (selectFor === 'opponentTeam' && teamId) {
      // Build URL with both team ID and any existing selections
      const newParams = new URLSearchParams()
      newParams.append('team', teamId)
      
      // Add any existing opponent Pokémon
      existingOpponentPokemonIds.forEach(id => {
        newParams.append('opponentPokemon', id)
      })
      
      navigate(`/team-battle?${newParams.toString()}`)
    } else {
      // Regular back navigation
      navigate(-1)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-20 pb-8"
    >
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-white flex items-center">
            <span className="w-6 h-6 bg-[#de9c29] rounded-full mr-3"></span>
            Pokédex
          </h1>
          
          {/* Selection mode indicator */}
          {selectionMode && (
            <div className="bg-[#004aad] text-white px-4 py-2 rounded-md flex items-center">
              {selectFor === 'opponentTeam' ? (
                <>
                  <Users size={16} className="mr-2" />
                  Select opponent team ({selectedPokemonIds.length}/6)
                </>
              ) : (
                <>
                  <Sword size={16} className="mr-2" />
                  Selecting {selectFor === 'player' ? 'your Pokémon' : 'opponent'} for battle
                </>
              )}
            </div>
          )}
          
          {/* Back button */}
          <button
            onClick={handleGoBack}
            className="bg-gray-800 text-white px-3 py-1 rounded-md flex items-center hover:bg-gray-700 transition-colors"
          >
            <ChevronLeft size={16} className="mr-1" /> 
            Back
          </button>
        </div>
        
        {/* Search and Filter */}
        <div className="bg-gray-800 rounded-lg p-4 mb-8 pixel-borders">
          <div className="md:flex md:justify-between md:items-end space-y-4 md:space-y-0">
            {/* Search Form */}
            <form onSubmit={handleSearch} className="md:w-1/2">
              <label htmlFor="search" className="block text-sm font-medium text-gray-400 mb-1">
                Search Pokémon
              </label>
              <div className="relative rounded-md shadow-sm">
                <input
                  type="text"
                  id="search"
                  className="block w-full bg-gray-700 border border-gray-600 rounded-md py-2 pl-4 pr-10 text-white focus:ring-[#de9c29] focus:border-[#de9c29]"
                  placeholder="Enter name or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                  <button type="submit" className="text-gray-400 hover:text-white">
                    <Search size={18} />
                  </button>
                </div>
              </div>
            </form>
            
            {/* Type Filter */}
            <div className="md:w-1/2 md:pl-4">
              <label htmlFor="type-filter" className="block text-sm font-medium text-gray-400 mb-1">
                Filter by Type
              </label>
              <div className="flex flex-wrap gap-2">
                {pokemonTypes.map((type) => (
                  <button
                    key={type}
                    onClick={() => handleTypeFilter(type)}
                    className={`px-3 py-1 rounded-full text-xs capitalize transition-colors ${
                      selectedType === type 
                        ? 'bg-[#de9c29] text-white' 
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {type === 'all' ? 'All Types' : type}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        
        {/* Multi-selection controls and summary (for opponentTeam mode) */}
        {selectFor === 'opponentTeam' && (
          <div className="bg-gray-800 rounded-lg p-4 mb-6 pixel-borders">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-white font-medium">Selected Pokémon ({selectedPokemonIds.length}/6)</h2>
              
              <div className="flex space-x-2">
                {selectedPokemonIds.length > 0 && (
                  <button
                    onClick={clearSelections}
                    className="bg-red-500 text-white px-3 py-1 rounded-md flex items-center text-sm hover:bg-red-600"
                  >
                    <X size={16} className="mr-1" />
                    Clear All
                  </button>
                )}
                
                <button
                  onClick={confirmMultiSelection}
                  className="bg-[#004aad] text-white px-3 py-1 rounded-md flex items-center text-sm hover:bg-[#003a8a]"
                  disabled={selectedPokemonIds.length === 0}
                >
                  <Check size={16} className="mr-1" />
                  Confirm Selection
                </button>
              </div>
            </div>
            
            {selectedPokemonIds.length > 0 ? (
              <div className="flex flex-wrap gap-2 mt-2">
                {selectedPokemonIds.map((id, index) => (
                  <div
                    key={`selected-${id}-${index}`}
                    className="bg-[#004aad] text-white px-3 py-1 rounded-full text-xs flex items-center"
                  >
                    #{id}
                    <button 
                      onClick={() => removeSelectedPokemon(id)}
                      className="ml-1 text-white hover:text-red-300"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-sm text-center py-2">
                Select Pokémon to add to the opponent team
              </p>
            )}
            
            {selectedPokemonIds.length >= 6 && (
              <div className="mt-2 text-center text-yellow-400">
                Maximum team size reached (6 Pokémon)
              </div>
            )}
          </div>
        )}
        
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
            {/* Pokemon Grid */}
            {pokemonList.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8">
                <AnimatePresence>
                  {pokemonList.map((pokemon) => {
                    // Check if Pokemon is already selected in multi-select mode
                    const isSelected = selectFor === 'opponentTeam' && 
                      isPokemonSelected(pokemon.id);
                    
                    // Check if team is full and this pokemon isn't selected
                    const teamIsFull = selectFor === 'opponentTeam' && 
                      selectedPokemonIds.length >= 6 && 
                      !isPokemonSelected(pokemon.id);
                    
                    return (
                      <motion.div
                        key={pokemon.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.2 }}
                        className={`${isSelected ? 'ring-2 ring-[#004aad]' : ''} rounded-lg`}
                      >
                        <div className="relative">
                          <PokemonCard 
                            pokemon={pokemon} 
                            showStats={true} 
                            showActions={!selectionMode}
                          />
                          
                          {/* Selection buttons */}
                          {selectionMode && (
                            <div className="mt-2">
                              {selectFor === 'opponentTeam' ? (
                                // Multi-select toggle button
                                <button
                                  onClick={() => togglePokemonSelection(pokemon)}
                                  disabled={teamIsFull && !isSelected}
                                  className={`w-full p-2 rounded-md text-center flex items-center justify-center ${
                                    isSelected
                                      ? 'bg-green-600 text-white hover:bg-green-700'
                                      : teamIsFull
                                        ? 'bg-gray-600 text-gray-300 cursor-not-allowed'
                                        : 'bg-[#004aad] text-white hover:bg-[#003a8a]'
                                  }`}
                                >
                                  {isSelected ? (
                                    <>
                                      <Check size={16} className="mr-2" />
                                      Selected
                                    </>
                                  ) : teamIsFull ? (
                                    'Team Full (6/6)'
                                  ) : (
                                    <>
                                      <Plus size={16} className="mr-2" />
                                      Add to Selection
                                    </>
                                  )}
                                </button>
                              ) : (
                                // Single Pokémon selection button
                                <button
                                  onClick={() => handlePokemonSelect(pokemon)}
                                  className="w-full bg-[#004aad] text-white p-2 rounded-md text-center hover:bg-[#003a8a]"
                                >
                                  Select this Pokémon
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            ) : (
              <div className="text-center py-12">
                <h3 className="text-xl text-gray-400">No Pokémon found</h3>
                <p className="text-gray-500 mt-2">Try adjusting your search or filter</p>
                <button 
                  onClick={() => {
                    setSearchTerm('')
                    setSelectedType('')
                    fetchPokemonList()
                  }}
                  className="mt-4 bg-[#de9c29] text-white px-4 py-2 rounded-md"
                >
                  Show All Pokémon
                </button>
              </div>
            )}
            
            {/* Pagination */}
            {pagination && (pagination.next || pagination.previous) && (
              <div className="flex justify-center mt-8">
                <div className="flex space-x-2">
                  <button
                    onClick={() => handlePagination(pagination.previous)}
                    disabled={!pagination.previous}
                    className={`flex items-center px-4 py-2 rounded-md ${
                      pagination.previous
                        ? 'bg-[#004aad] text-white hover:bg-[#003a8a]'
                        : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    <ChevronLeft size={16} className="mr-1" /> Previous
                  </button>
                  
                  <button
                    onClick={() => handlePagination(pagination.next)}
                    disabled={!pagination.next}
                    className={`flex items-center px-4 py-2 rounded-md ${
                      pagination.next
                        ? 'bg-[#004aad] text-white hover:bg-[#003a8a]'
                        : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    Next <ChevronRight size={16} className="ml-1" />
                  </button>
                </div>
              </div>
            )}
            
            {/* Fixed bottom confirmation bar for multi-select */}
            {selectFor === 'opponentTeam' && selectedPokemonIds.length > 0 && (
              <div className="fixed bottom-0 left-0 right-0 bg-gray-800 shadow-lg p-4 flex justify-between items-center z-50">
                <div className="text-white">
                  <span className="font-medium">{selectedPokemonIds.length} Pokémon selected</span>
                  <span className="text-gray-400 ml-2">({6 - selectedPokemonIds.length} slots remaining)</span>
                </div>
                <button
                  onClick={confirmMultiSelection}
                  className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
                >
                  Confirm Selection
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </motion.div>
  )
}

export default Pokedex