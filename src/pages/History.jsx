import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useBattleHistory } from '../contexts/BattleHistoryContext'
import { Clock, Trophy, Trash2, Sword, Users, ChevronDown, ChevronUp, Info, AlertTriangle, ArrowUpDown } from 'lucide-react'

const History = () => {
  const { history, loading, error, fetchBattleHistory, clearBattleHistory, deleteBattle } = useBattleHistory()
  const [expandedBattle, setExpandedBattle] = useState(null)
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [battleToDelete, setBattleToDelete] = useState(null)
  const [sortBy, setSortBy] = useState('date')
  const [sortOrder, setSortOrder] = useState('desc')
  
  useEffect(() => {
    fetchBattleHistory()
  }, [fetchBattleHistory])
  
  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
  
  // Toggle battle details
  const toggleBattleDetails = (battleId) => {
    setExpandedBattle(expandedBattle === battleId ? null : battleId)
  }

  // Handle battle deletion
  const handleDeleteBattle = async (battleId) => {
    await deleteBattle(battleId)
    setBattleToDelete(null)
  }

  // Handle sort change
  const handleSortChange = (newSortBy) => {
    if (newSortBy === sortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(newSortBy)
      setSortOrder('desc')
    }
  }
  
  // Sort battles
  const sortedBattles = [...history].sort((a, b) => {
    const order = sortOrder === 'asc' ? 1 : -1
    
    switch (sortBy) {
      case 'date':
        return order * (new Date(a.date) - new Date(b.date))
      case 'type':
        return order * (a.type.localeCompare(b.type))
      case 'result':
        return order * (a.winner.localeCompare(b.winner))
      case 'time':
        return order * ((a.duration || 0) - (b.duration || 0))
      default:
        return 0
    }
  })
  
  // Format duration
  const formatDuration = (seconds) => {
    if (!seconds) return 'N/A'
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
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
  
  // Handle confirm clear history
  const handleClearHistory = () => {
    clearBattleHistory()
    setShowClearConfirm(false)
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
            <Clock size={28} className="text-[#de9c29] mr-3" />
            Battle History
          </h1>
          
          {history.length > 0 && (
            <button
              onClick={() => setShowClearConfirm(true)}
              className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition-colors flex items-center"
            >
              <Trash2 size={16} className="mr-2" />
              Clear History
            </button>
          )}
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
            {/* Sort controls */}
            {history.length > 0 && (
              <div className="bg-gray-800 rounded-lg p-4 mb-6 pixel-borders">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-white">Sort Battles</h2>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleSortChange('date')}
                      className={`px-3 py-1.5 rounded-md flex items-center ${
                        sortBy === 'date' 
                          ? 'bg-[#004aad] text-white' 
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      <ArrowUpDown size={14} className="mr-1" />
                      Date
                      {sortBy === 'date' && (
                        <span className="ml-1 text-xs">
                          {sortOrder === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </button>
                    
                    <button
                      onClick={() => handleSortChange('type')}
                      className={`px-3 py-1.5 rounded-md flex items-center ${
                        sortBy === 'type' 
                          ? 'bg-[#004aad] text-white' 
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      <ArrowUpDown size={14} className="mr-1" />
                      Type
                      {sortBy === 'type' && (
                        <span className="ml-1 text-xs">
                          {sortOrder === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </button>
                    
                    <button
                      onClick={() => handleSortChange('result')}
                      className={`px-3 py-1.5 rounded-md flex items-center ${
                        sortBy === 'result' 
                          ? 'bg-[#004aad] text-white' 
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      <ArrowUpDown size={14} className="mr-1" />
                      Result
                      {sortBy === 'result' && (
                        <span className="ml-1 text-xs">
                          {sortOrder === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </button>

                    <button
                      onClick={() => handleSortChange('time')}
                      className={`px-3 py-1.5 rounded-md flex items-center ${
                        sortBy === 'time' 
                          ? 'bg-[#004aad] text-white' 
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      <ArrowUpDown size={14} className="mr-1" />
                      Duration
                      {sortBy === 'time' && (
                        <span className="ml-1 text-xs">
                          {sortOrder === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            {/* Battle history list */}
            {history.length > 0 ? (
              <div className="space-y-6 mb-8">
                <AnimatePresence>
                  {sortedBattles.map((battle) => (
                    <motion.div
                      key={battle.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.2 }}
                      className="bg-gray-800 rounded-lg overflow-hidden pixel-borders"
                    >
                      {/* Battle header */}
                      <div className="p-4 bg-gray-800 border-b border-gray-700">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${
                              battle.winner === 'player' ? 'bg-green-500' : 'bg-red-500'
                            }`}>
                              <Trophy size={16} className="text-white" />
                            </div>
                            
                            <div>
                              <h2 className="font-bold text-white">
                                {battle.type === '1v1' ? '1v1 Battle' : 'Team Battle'}
                              </h2>
                              <p className="text-sm text-gray-400">
                                {formatDate(battle.date)}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-3">
                            <span className={`text-sm ${
                              battle.winner === 'player' ? 'text-green-500' : 'text-red-500'
                            }`}>
                              {battle.winner === 'player' ? 'Victory' : 'Defeat'}
                            </span>
                            
                            <button
                              onClick={() => setBattleToDelete(battle.id)}
                              className="p-2 rounded-full bg-gray-700 text-white hover:bg-red-500 transition-colors"
                              title="Delete battle"
                            >
                              <Trash2 size={16} />
                            </button>
                            
                            <button
                              onClick={() => toggleBattleDetails(battle.id)}
                              className="p-2 rounded-full bg-gray-700 text-white hover:bg-gray-600 transition-colors"
                            >
                              {expandedBattle === battle.id ? (
                                <ChevronUp size={16} />
                              ) : (
                                <ChevronDown size={16} />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                      
                      {/* Battle summary */}
                      <div className="p-4 bg-gray-700">
                        {battle.type === '1v1' ? (
                          // 1v1 battle summary
                          <div className="flex justify-between items-center">
                            <div className="flex items-center">
                              <div className="w-12 h-12 relative">
                                <img
                                  src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${battle.player.pokemon.id}.png`}
                                  alt={battle.player.pokemon.name}
                                  className="w-full h-full object-contain"
                                />
                              </div>
                              <div className="ml-2">
                                <p className="text-white capitalize">{battle.player.pokemon.name}</p>
                                <p className="text-xs text-gray-400">
                                  Lv. {battle.player.pokemon.level}
                                </p>
                              </div>
                            </div>
                            
                            <div className="text-gray-500">VS</div>
                            
                            <div className="flex items-center">
                              <div className="mr-2 text-right">
                                <p className="text-white capitalize">{battle.opponent.pokemon.name}</p>
                                <p className="text-xs text-gray-400">
                                  Lv. {battle.opponent.pokemon.level}
                                </p>
                              </div>
                              <div className="w-12 h-12 relative">
                                <img
                                  src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${battle.opponent.pokemon.id}.png`}
                                  alt={battle.opponent.pokemon.name}
                                  className="w-full h-full object-contain"
                                />
                              </div>
                            </div>
                          </div>
                        ) : (
                          // Team battle summary
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="text-white font-medium">{battle.playerTeam.name}</p>
                              <div className="flex mt-2">
                                {battle.playerTeam.pokemons.slice(0, 3).map((pokemon, idx) => (
                                  <div key={idx} className="w-8 h-8 -ml-1 first:ml-0">
                                    <img
                                      src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
                                      alt={pokemon.name}
                                      className="w-full h-full object-contain"
                                    />
                                  </div>
                                ))}
                                {battle.playerTeam.pokemons.length > 3 && (
                                  <div className="w-8 h-8 flex items-center justify-center text-xs text-gray-400">
                                    +{battle.playerTeam.pokemons.length - 3}
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            <div className="text-gray-500">VS</div>
                            
                            <div>
                              <p className="text-white font-medium text-right">{battle.opponentTeam.name}</p>
                              <div className="flex justify-end mt-2">
                                {battle.opponentTeam.pokemons.slice(0, 3).map((pokemon, idx) => (
                                  <div key={idx} className="w-8 h-8 -ml-1 first:ml-0">
                                    <img
                                      src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
                                      alt={pokemon.name}
                                      className="w-full h-full object-contain"
                                    />
                                  </div>
                                ))}
                                {battle.opponentTeam.pokemons.length > 3 && (
                                  <div className="w-8 h-8 flex items-center justify-center text-xs text-gray-400">
                                    +{battle.opponentTeam.pokemons.length - 3}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* Expanded battle details */}
                      <AnimatePresence>
                        {expandedBattle === battle.id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="bg-gray-900 overflow-hidden"
                          >
                            <div className="p-4">
                              <h3 className="text-lg font-semibold text-white mb-4">Battle Details</h3>
                              
                              {battle.type === '1v1' ? (
                                // 1v1 battle details
                                <div className="space-y-4">
                                  {/* Pokemon details */}
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Player Pokemon */}
                                    <div className="bg-gray-800 rounded-lg p-4">
                                      <h4 className="text-white font-medium mb-3">Your Pokemon</h4>
                                      <div className="flex items-center mb-3">
                                        <div className="w-16 h-16 mr-4">
                                          <img
                                            src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${battle.player.pokemon.id}.png`}
                                            alt={battle.player.pokemon.name}
                                            className="w-full h-full object-contain"
                                          />
                                        </div>
                                        <div>
                                          <p className="text-white capitalize font-medium">
                                            {battle.player.pokemon.name}
                                          </p>
                                          <p className="text-gray-400 text-sm">
                                            Level {battle.player.pokemon.level}
                                          </p>
                                        </div>
                                      </div>
                                      
                                      <div>
                                        <div className="text-sm text-gray-400 mb-1">HP at end of battle</div>
                                        <div className="w-full bg-gray-700 rounded-full h-2 mb-1">
                                          <div 
                                            className={`${battle.player.remainingHP > 0 ? 'bg-green-500' : 'bg-red-500'} h-2 rounded-full`}
                                            style={{ width: `${(battle.player.remainingHP / battle.player.startingHP) * 100}%` }}
                                          ></div>
                                        </div>
                                        <div className="text-xs text-gray-400">
                                          {battle.player.remainingHP} / {battle.player.startingHP}
                                        </div>
                                      </div>
                                    </div>
                                    
                                    {/* Opponent Pokemon */}
                                    <div className="bg-gray-800 rounded-lg p-4">
                                      <h4 className="text-white font-medium mb-3">Opponent's Pokemon</h4>
                                      <div className="flex items-center mb-3">
                                        <div className="w-16 h-16 mr-4">
                                          <img
                                            src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${battle.opponent.pokemon.id}.png`}
                                            alt={battle.opponent.pokemon.name}
                                            className="w-full h-full object-contain"
                                          />
                                        </div>
                                        <div>
                                          <p className="text-white capitalize font-medium">
                                            {battle.opponent.pokemon.name}
                                          </p>
                                          <p className="text-gray-400 text-sm">
                                            Level {battle.opponent.pokemon.level}
                                          </p>
                                        </div>
                                      </div>
                                      
                                      <div>
                                        <div className="text-sm text-gray-400 mb-1">HP at end of battle</div>
                                        <div className="w-full bg-gray-700 rounded-full h-2 mb-1">
                                          <div 
                                            className={`${battle.opponent.remainingHP > 0 ? 'bg-green-500' : 'bg-red-500'} h-2 rounded-full`}
                                            style={{ width: `${(battle.opponent.remainingHP / battle.opponent.startingHP) * 100}%` }}
                                          ></div>
                                        </div>
                                        <div className="text-xs text-gray-400">
                                          {battle.opponent.remainingHP} / {battle.opponent.startingHP}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                  
                                  {/* Battle settings */}
                                  <div className="bg-gray-800 rounded-lg p-3">
                                    <h4 className="text-white font-medium mb-2">Battle Settings</h4>
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <p className="text-sm text-gray-400">Difficulty</p>
                                        <p className="text-white capitalize">{battle.difficulty}</p>
                                      </div>
                                      <div>
                                        <p className="text-sm text-gray-400">Result</p>
                                        <p className={`${battle.winner === 'player' ? 'text-green-500' : 'text-red-500'} font-medium`}>
                                          {battle.winner === 'player' ? 'Victory' : 'Defeat'}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-sm text-gray-400">Duration</p>
                                        <p className="text-white">{formatDuration(battle.duration)}</p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                // Team battle details
                                <div className="space-y-4">
                                  {/* Team details */}
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Player team details */}
                                    <div className="bg-gray-800 rounded-lg p-3">
                                      <h4 className="text-white font-medium mb-2">{battle.playerTeam.name}</h4>
                                      <div className="grid grid-cols-3 gap-2 mb-2">
                                        {battle.playerTeam.pokemons.map((pokemon, idx) => (
                                          <div key={idx} className="bg-gray-700 rounded p-1 text-center">
                                            <div className="w-10 h-10 mx-auto">
                                              <img
                                                src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
                                                alt={pokemon.name}
                                                className="w-full h-full object-contain"
                                              />
                                            </div>
                                            <p className="text-white text-xs capitalize truncate">
                                              {pokemon.name}
                                            </p>
                                            <p className="text-gray-400 text-xs">
                                              Lv. {pokemon.level}
                                            </p>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                    
                                    {/* Opponent team details */}
                                    <div className="bg-gray-800 rounded-lg p-3">
                                      <h4 className="text-white font-medium mb-2">{battle.opponentTeam.name}</h4>
                                      <div className="grid grid-cols-3 gap-2 mb-2">
                                        {battle.opponentTeam.pokemons.map((pokemon, idx) => (
                                          <div key={idx} className="bg-gray-700 rounded p-1 text-center">
                                            <div className="w-10 h-10 mx-auto">
                                              <img
                                                src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
                                                alt={pokemon.name}
                                                className="w-full h-full object-contain"
                                              />
                                            </div>
                                            <p className="text-white text-xs capitalize truncate">
                                              {pokemon.name}
                                            </p>
                                            <p className="text-gray-400 text-xs">
                                              Lv. {pokemon.level}
                                            </p>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                  
                                  {/* Matchups */}
                                  {battle.matchups && (
                                    <div className="bg-gray-800 rounded-lg p-3">
                                      <h4 className="text-white font-medium mb-2">Matchups</h4>
                                      <div className="space-y-2">
                                        {battle.matchups.map((matchup, idx) => (
                                          <div key={idx} className="flex justify-between bg-gray-700 rounded-lg p-2">
                                            <div className={`${matchup.winner === 'team1' ? 'text-green-500' : 'text-gray-400'} capitalize`}>
                                              {matchup.team1Pokemon}
                                            </div>
                                            <div className="text-gray-500">vs</div>
                                            <div className={`${matchup.winner === 'team2' ? 'text-green-500' : 'text-gray-400'} capitalize`}>
                                              {matchup.team2Pokemon}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                  
                                  {/* Battle settings */}
                                  <div className="bg-gray-800 rounded-lg p-3">
                                    <h4 className="text-white font-medium mb-2">Battle Settings</h4>
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <p className="text-sm text-gray-400">Difficulty</p>
                                        <p className="text-white capitalize">{battle.difficulty}</p>
                                      </div>
                                      <div>
                                        <p className="text-sm text-gray-400">Result</p>
                                        <p className={`${battle.winner === 'player' ? 'text-green-500' : 'text-red-500'} font-medium`}>
                                          {battle.winner === 'player' ? 'Victory' : 'Defeat'}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-sm text-gray-400">Duration</p>
                                        <p className="text-white">{formatDuration(battle.duration)}</p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )}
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
                  <Clock className="w-full h-full text-gray-700" />
                </div>
                <h3 className="text-xl text-gray-300 mb-2">No battle history yet</h3>
                <p className="text-gray-500 mb-6">
                  Your battle history will appear here after you've completed some battles.
                </p>
                <div className="flex justify-center space-x-4">
                  <Link 
                    to="/battle" 
                    className="bg-[#004aad] text-white px-4 py-2 rounded-md inline-flex items-center hover:bg-[#003a8a] transition-colors"
                  >
                    <Sword size={16} className="mr-1" /> 1v1 Battle
                  </Link>
                  <Link 
                    to="/team-battle" 
                    className="bg-[#de9c29] text-white px-4 py-2 rounded-md inline-flex items-center hover:bg-[#c48a23] transition-colors"
                  >
                    <Users size={16} className="mr-1" /> Team Battle
                  </Link>
                </div>
              </div>
            )}
          </>
        )}
        
        {/* Stats summary */}
        {history.length > 0 && (
          <div className="bg-gray-800 rounded-lg p-6 pixel-borders mb-8">
            <h2 className="text-xl font-bold text-white mb-4">Battle Statistics</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-700 rounded-lg p-4 text-center">
                <p className="text-gray-400 mb-1">Total Battles</p>
                <p className="text-3xl text-white font-bold">{history.length}</p>
              </div>
              
              <div className="bg-gray-700 rounded-lg p-4 text-center">
                <p className="text-gray-400 mb-1">Victories</p>
                <p className="text-3xl text-green-500 font-bold">
                  {history.filter(battle => battle.winner === 'player').length}
                </p>
              </div>
              
              <div className="bg-gray-700 rounded-lg p-4 text-center">
                <p className="text-gray-400 mb-1">Defeats</p>
                <p className="text-3xl text-red-500 font-bold">
                  {history.filter(battle => battle.winner === 'opponent').length}
                </p>
              </div>
              
              <div className="bg-gray-700 rounded-lg p-4 text-center">
                <p className="text-gray-400 mb-1">Win Rate</p>
                <p className="text-3xl text-[#de9c29] font-bold">
                  {history.length > 0
                    ? `${Math.round((history.filter(battle => battle.winner === 'player').length / history.length) * 100)}%`
                    : '0%'
                  }
                </p>
              </div>
            </div>
          </div>
        )}
        
        {/* Call to action */}
        <div className="bg-gradient-to-r from-[#004aad] to-[#de9c29] rounded-lg p-6 text-white">
          <div className="md:flex md:items-center md:justify-between">
            <div className="md:w-2/3">
              <h2 className="text-xl font-bold mb-2">Ready for more battles?</h2>
              <p className="text-white/80 mb-4 md:mb-0">
                Challenge new opponents in 1v1 or team battles and improve your record!
              </p>
            </div>
            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
              <Link 
                to="/battle" 
                className="bg-white text-[#004aad] font-medium py-2 px-4 rounded-md hover:bg-gray-100 transition-colors shadow-lg text-center flex items-center justify-center"
              >
                <Sword size={16} className="mr-2" />
                1v1 Battle
              </Link>
              <Link 
                to="/team-battle" 
                className="bg-gray-900 text-white font-medium py-2 px-4 rounded-md hover:bg-gray-800 transition-colors shadow-lg text-center flex items-center justify-center"
              >
                <Users size={16} className="mr-2" />
                Team Battle
              </Link>
            </div>
          </div>
        </div>
      </div>
      
      {/* Clear history confirmation modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 px-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-gray-800 rounded-lg p-6 max-w-md w-full pixel-borders"
          >
            <div className="mb-2 flex items-center text-yellow-500">
              <Info size={20} className="mr-2" />
              <h3 className="text-xl font-bold">Clear Battle History</h3>
            </div>
            
            <p className="text-gray-300 mb-6">
              Are you sure you want to clear all battle history? This action cannot be undone.
            </p>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="bg-gray-700 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleClearHistory}
                className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition-colors"
              >
                Clear History
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Delete battle confirmation modal */}
      {battleToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 px-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-gray-800 rounded-lg p-6 max-w-md w-full pixel-borders"
          >
            <div className="mb-2 flex items-center text-red-500">
              <AlertTriangle size={20} className="mr-2" />
              <h3 className="text-xl font-bold">Delete Battle</h3>
            </div>
            
            <p className="text-gray-300 mb-6">
              Are you sure you want to delete this battle from your history? This action cannot be undone.
            </p>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setBattleToDelete(null)}
                className="bg-gray-700 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteBattle(battleToDelete)}
                className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition-colors"
              >
                Delete Battle
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  )
}

export default History