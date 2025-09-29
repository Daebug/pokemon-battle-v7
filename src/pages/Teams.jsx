import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Trash2, Edit, User, Sword, Check, X, ChevronDown, ChevronUp } from 'lucide-react'
import { useTeams } from '../contexts/TeamsContext'

const Teams = () => {
  const { 
    teams, 
    loading, 
    error, 
    fetchTeams, 
    createTeam, 
    updateTeam, 
    deleteTeam, 
    removePokemonFromTeam 
  } = useTeams()
  
  const [showCreateTeamModal, setShowCreateTeamModal] = useState(false)
  const [newTeamName, setNewTeamName] = useState('')
  const [editingTeam, setEditingTeam] = useState(null)
  const [expandedTeam, setExpandedTeam] = useState(null)
  
  useEffect(() => {
    fetchTeams()
  }, [fetchTeams])
  
  // Handle team creation
  const handleCreateTeam = async () => {
    if (newTeamName.trim()) {
      await createTeam(newTeamName)
      setNewTeamName('')
      setShowCreateTeamModal(false)
    }
  }
  
  // Handle team update
  const handleUpdateTeam = async () => {
    if (editingTeam && editingTeam.name.trim()) {
      await updateTeam(editingTeam.id, { name: editingTeam.name })
      setEditingTeam(null)
    }
  }
  
  // Toggle team expansion
  const toggleTeamExpansion = (teamId) => {
    setExpandedTeam(expandedTeam === teamId ? null : teamId)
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
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-20 pb-8"
    >
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white flex items-center">
            <User size={24} className="text-[#de9c29] mr-3" />
            Pokémon Teams
          </h1>
          
          <button
            onClick={() => setShowCreateTeamModal(true)}
            className="bg-[#004aad] text-white px-4 py-2 rounded-md flex items-center hover:bg-[#003a8a] transition-colors"
          >
            <Plus size={18} className="mr-1" /> New Team
          </button>
        </div>
        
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
            {/* Teams list */}
            {teams.length > 0 ? (
              <div className="space-y-6 mb-8">
                <AnimatePresence>
                  {teams.map((team) => (
                    <motion.div
                      key={team.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.2 }}
                      className="bg-gray-800 rounded-lg overflow-hidden pixel-borders"
                    >
                      {/* Team header */}
                      <div className="p-4 bg-gray-800 border-b border-gray-700 flex justify-between items-center">
                        {/* Team name */}
                        {editingTeam && editingTeam.id === team.id ? (
                          <div className="flex items-center">
                            <input
                              type="text"
                              value={editingTeam.name}
                              onChange={(e) => setEditingTeam({ ...editingTeam, name: e.target.value })}
                              className="bg-gray-700 border border-gray-600 rounded-md py-1 px-2 text-white focus:ring-[#de9c29] focus:border-[#de9c29]"
                              autoFocus
                            />
                            <button
                              onClick={handleUpdateTeam}
                              className="ml-2 p-1 rounded-full bg-green-500 text-white"
                            >
                              <Check size={16} />
                            </button>
                            <button
                              onClick={() => setEditingTeam(null)}
                              className="ml-1 p-1 rounded-full bg-red-500 text-white"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center">
                            <h2 className="text-xl font-bold text-white">
                              {team.name}
                            </h2>
                            <span className="ml-2 text-gray-400 text-sm">
                              ({team.pokemons.length}/6)
                            </span>
                          </div>
                        )}
                        
                        {/* Team actions */}
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => setEditingTeam(team)}
                            className="p-2 rounded-full bg-gray-700 text-white hover:bg-gray-600 transition-colors"
                            aria-label="Edit team name"
                          >
                            <Edit size={16} />
                          </button>
                          
                          <button
                            onClick={() => deleteTeam(team.id)}
                            className="p-2 rounded-full bg-gray-700 text-white hover:bg-red-500 transition-colors"
                            aria-label="Delete team"
                          >
                            <Trash2 size={16} />
                          </button>
                          
                          <Link
                            to={`/team-battle?team=${team.id}`}
                            className="p-2 rounded-full bg-[#de9c29] text-white hover:bg-[#c48a23] transition-colors"
                            aria-label="Battle with this team"
                          >
                            <Sword size={16} />
                          </Link>
                          
                          <button
                            onClick={() => toggleTeamExpansion(team.id)}
                            className="p-2 rounded-full bg-gray-700 text-white hover:bg-gray-600 transition-colors"
                            aria-label={expandedTeam === team.id ? "Collapse team" : "Expand team"}
                          >
                            {expandedTeam === team.id ? (
                              <ChevronUp size={16} />
                            ) : (
                              <ChevronDown size={16} />
                            )}
                          </button>
                        </div>
                      </div>
                      
                      {/* Team Pokemon preview */}
                      <div className="p-4 bg-gray-800">
                        {team.pokemons.length > 0 ? (
                          <div className="flex overflow-x-auto pb-2 space-x-2">
                            {team.pokemons.map((pokemon, index) => (
                              <div 
                                key={`${pokemon.id}-${index}`}
                                className="flex-shrink-0 w-16 h-16 relative"
                              >
                                <div 
                                  className={`absolute inset-0 rounded-full ${
                                    pokemon.details?.types?.[0]?.type?.name 
                                      ? typeColors[pokemon.details.types[0].type.name] 
                                      : 'bg-gray-600'
                                  } opacity-20`}
                                ></div>
                                <img
                                  src={pokemon.details?.sprites?.front_default || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
                                  alt={pokemon.nickname}
                                  className="w-full h-full object-contain"
                                />
                                <div className="absolute -top-1 -right-1 bg-gray-800 rounded-full px-1 text-xs text-white border border-gray-700">
                                  {pokemon.level}
                                </div>
                              </div>
                            ))}
                            
                            {team.pokemons.length < 6 && (
                              <Link
                                to={`/pokedex?team=${team.id}`}
                                className="flex-shrink-0 w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center hover:bg-gray-600 transition-colors"
                              >
                                <Plus size={24} className="text-gray-400" />
                              </Link>
                            )}
                          </div>
                        ) : (
                          <div className="text-center py-4">
                            <p className="text-gray-400 mb-2">No Pokémon in this team yet</p>
                            <Link 
                              to="/pokedex" 
                              className="bg-[#de9c29] text-white px-4 py-1 rounded-md inline-block text-sm"
                            >
                              Add Pokémon
                            </Link>
                          </div>
                        )}
                      </div>
                      
                      {/* Expanded team view */}
                      <AnimatePresence>
                        {expandedTeam === team.id && team.pokemons.length > 0 && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="bg-gray-900 overflow-hidden"
                          >
                            <div className="p-4">
                              <h3 className="text-lg font-semibold text-white mb-4">Team Details</h3>
                              
                              <div className="space-y-4">
                                {team.pokemons.map((pokemon, index) => (
                                  <div 
                                    key={`${pokemon.id}-${index}-detail`}
                                    className="bg-gray-800 rounded-lg p-3 flex items-center"
                                  >
                                    <div className="flex-shrink-0 mr-3">
                                      <div className="w-12 h-12 relative">
                                        <img
                                          src={pokemon.details?.sprites?.front_default || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
                                          alt={pokemon.nickname}
                                          className="w-full h-full object-contain"
                                        />
                                      </div>
                                    </div>
                                    
                                    <div className="flex-grow">
                                      <div className="flex justify-between items-center">
                                        <div>
                                          <h4 className="font-semibold text-white capitalize">
                                            {pokemon.nickname || pokemon.details?.name || `Pokemon #${pokemon.id}`}
                                          </h4>
                                          <div className="flex items-center text-sm">
                                            <span className="text-gray-400">Lv. {pokemon.level}</span>
                                            {pokemon.details?.types && (
                                              <div className="flex ml-2">
                                                {pokemon.details.types.map(typeInfo => (
                                                  <span 
                                                    key={typeInfo.type.name}
                                                    className={`${typeColors[typeInfo.type.name]} px-1 rounded text-xs text-white capitalize mr-1`}
                                                  >
                                                    {typeInfo.type.name}
                                                  </span>
                                                ))}
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                        
                                        <div className="flex">
                                          <button
                                            onClick={() => removePokemonFromTeam(team.id, index)}
                                            className="p-1 rounded-full bg-gray-700 text-white hover:bg-red-500 transition-colors"
                                            aria-label="Remove from team"
                                          >
                                            <Trash2 size={14} />
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="text-center py-12 bg-gray-800 rounded-lg pixel-borders">
                <div className="mx-auto w-16 h-16 mb-4 relative">
                  <User className="w-full h-full text-gray-700" />
                </div>
                <h3 className="text-xl text-gray-300 mb-2">No teams yet</h3>
                <p className="text-gray-500 mb-6">
                  Create a team to start adding Pokémon
                </p>
                <button 
                  onClick={() => setShowCreateTeamModal(true)}
                  className="bg-[#de9c29] text-white px-6 py-2 rounded-md inline-block hover:bg-[#c48a23] transition-colors"
                >
                  Create Your First Team
                </button>
              </div>
            )}
          </>
        )}
        
        {/* Call to action */}
        {teams.length > 0 && (
          <div className="mt-8 bg-gradient-to-r from-[#004aad] to-[#de9c29] rounded-lg p-6 text-white">
            <div className="md:flex md:items-center md:justify-between">
              <div className="md:w-2/3">
                <h2 className="text-xl font-bold mb-2">Ready to test your team?</h2>
                <p className="text-white/80 mb-4 md:mb-0">
                  Challenge AI opponents with your custom team in a team battle!
                </p>
              </div>
              <div>
                <Link 
                  to="/team-battle"
                  className="bg-white text-[#004aad] font-medium py-2 px-4 rounded-md hover:bg-gray-100 transition-colors shadow-lg text-center flex items-center justify-center"
                >
                  <Sword size={16} className="mr-2" />
                  Start Team Battle
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Create Team Modal */}
      {showCreateTeamModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 px-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-gray-800 rounded-lg p-6 max-w-md w-full pixel-borders"
          >
            <h3 className="text-xl font-bold text-white mb-4">Create New Team</h3>
            
            <div className="mb-4">
              <label htmlFor="team-name" className="block text-sm font-medium text-gray-400 mb-1">
                Team Name
              </label>
              <input
                type="text"
                id="team-name"
                className="block w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-4 text-white focus:ring-[#de9c29] focus:border-[#de9c29]"
                placeholder="Enter team name..."
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                autoFocus
              />
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setNewTeamName('')
                  setShowCreateTeamModal(false)
                }}
                className="bg-gray-700 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateTeam}
                disabled={!newTeamName.trim()}
                className={`px-4 py-2 rounded-md ${
                  newTeamName.trim() 
                    ? 'bg-[#de9c29] text-white hover:bg-[#c48a23]' 
                    : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                } transition-colors`}
              >
                Create Team
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  )
}

export default Teams