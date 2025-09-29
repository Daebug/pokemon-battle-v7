import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import { ArrowLeft, Sword, Shield, Zap, RefreshCw, Trophy, ChevronDown, ChevronUp } from 'lucide-react'
import { usePokemon } from '../contexts/PokemonContext'
import { useBattleHistory } from '../contexts/BattleHistoryContext'
import { calculateDamage, getEffectivenessMessage } from '../utils/battleUtils'

const Battle = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const params = new URLSearchParams(location.search)
  const selectedPokemonId = params.get('pokemon')
  const selectedOpponentId = params.get('opponent')
  
  const { fetchPokemonDetail, getPokemonMoves } = usePokemon()
  const { addBattleToHistory } = useBattleHistory()
  
  // Battle state
  const [playerPokemon, setPlayerPokemon] = useState(null)
  const [opponentPokemon, setOpponentPokemon] = useState(null)
  const [playerMoves, setPlayerMoves] = useState([])
  const [opponentMoves, setOpponentMoves] = useState([])
  const [playerHealth, setPlayerHealth] = useState(0)
  const [opponentHealth, setOpponentHealth] = useState(0)
  const [playerMaxHealth, setPlayerMaxHealth] = useState(0)
  const [opponentMaxHealth, setOpponentMaxHealth] = useState(0)
  const [battlePhase, setBattlePhase] = useState('selection') // selection, battle, result
  const [battleLog, setBattleLog] = useState([])
  const [selectedMove, setSelectedMove] = useState(null)
  const [showBattleLog, setShowBattleLog] = useState(false)
  const [difficulty, setDifficulty] = useState('normal')
  const [isPlayerTurn, setIsPlayerTurn] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [battleStartTime, setBattleStartTime] = useState(null)
  
  // Load player Pokemon if ID is provided in URL
  useEffect(() => {
    if (selectedPokemonId && battlePhase === 'selection') {
      loadPokemon(selectedPokemonId, 'player')
    }
  }, [selectedPokemonId, battlePhase])
  
  // Load opponent Pokemon if ID is provided in URL
  useEffect(() => {
    if (selectedOpponentId && battlePhase === 'selection') {
      loadPokemon(selectedOpponentId, 'opponent')
    }
  }, [selectedOpponentId, battlePhase])
  
  // Load Pokemon details
  const loadPokemon = async (pokemonId, side) => {
    try {
      setLoading(true)
      setError(null)
      
      // Fetch Pokemon details
      const pokemon = await fetchPokemonDetail(pokemonId)
      
      // Fetch moves
      const moves = await getPokemonMoves(pokemonId)
      
      // Format moves to ensure they have all required properties
      const formattedMoves = moves.map(move => ({
        name: move.name || move.move?.name || 'tackle',
        power: move.power || move.move?.power || 40,
        pp: move.pp || move.move?.pp || 30,
        type: move.type || move.move?.type || { name: 'normal' },
        damage_class: move.damage_class || move.move?.damage_class || { name: 'physical' }
      })).slice(0, 4); // Limit to 4 moves
      
      // Get HP stat
      const hp = pokemon.stats.find(stat => stat.stat.name === 'hp')?.base_stat || 100
      
      // Apply difficulty modifiers for opponent
      let adjustedHp = hp
      if (side === 'opponent') {
        const difficultyModifiers = {
          easy: 0.8,
          normal: 1.0,
          hard: 1.2
        }
        adjustedHp = Math.floor(hp * difficultyModifiers[difficulty])
      }
      
      // Update state based on side
      if (side === 'player') {
        setPlayerPokemon(pokemon)
        setPlayerMoves(formattedMoves)
        setPlayerHealth(hp)
        setPlayerMaxHealth(hp)
      } else {
        setOpponentPokemon(pokemon)
        setOpponentMoves(formattedMoves)
        setOpponentHealth(adjustedHp)
        setOpponentMaxHealth(adjustedHp)
      }
      
      setLoading(false)
    } catch (err) {
      setError(`Failed to load Pokémon data for ${side}. Please try again.`)
      console.error(`Error loading ${side} Pokémon:`, err)
      setLoading(false)
    }
  }
  
  // Start battle
  const startBattle = () => {
    if (!playerPokemon || !opponentPokemon) return
    
    setBattlePhase('battle')
    setBattleStartTime(Date.now())
    setBattleLog([{
      message: `A wild ${opponentPokemon.name.toUpperCase()} appeared!`,
      type: 'info'
    }, {
      message: `Go, ${playerPokemon.name.toUpperCase()}!`,
      type: 'info'
    }])
    
    // Always set player's turn first
    setIsPlayerTurn(true)
  }
  
  // Handle player move selection
  const handleMoveSelect = (move) => {
    if (!isPlayerTurn || !move) return
    
    setSelectedMove(move)
    executeTurn(move)
  }
  
  // Execute a battle turn
  const executeTurn = (playerMove) => {
    // If it's not player's turn, execute opponent's move
    if (!isPlayerTurn) {
      // Choose a random move for the opponent
      const opponentMove = opponentMoves[Math.floor(Math.random() * opponentMoves.length)]
      
      const opponentAttackResult = calculateDamage(
        opponentPokemon, 
        playerPokemon, 
        opponentMove
      )
      
      const newPlayerHealth = Math.max(0, playerHealth - opponentAttackResult.damage)
      setPlayerHealth(newPlayerHealth)
      
      // Add to battle log
      const opponentEffectivenessMessage = getEffectivenessMessage(opponentAttackResult.typeEffectiveness)
      
      setBattleLog(prev => [...prev, {
        message: `${opponentPokemon.name.toUpperCase()} used ${opponentMove.name.toUpperCase()}!`,
        type: 'opponent-move'
      }])
      
      if (opponentEffectivenessMessage) {
        setBattleLog(prev => [...prev, {
          message: opponentEffectivenessMessage,
          type: 'effectiveness'
        }])
      }
      
      if (opponentAttackResult.critical) {
        setBattleLog(prev => [...prev, {
          message: "A critical hit!",
          type: 'critical'
        }])
      }
      
      // Check if player fainted
      if (newPlayerHealth <= 0) {
        setBattleLog(prev => [...prev, {
          message: `${playerPokemon.name.toUpperCase()} fainted!`,
          type: 'faint'
        }, {
          message: `${opponentPokemon.name.toUpperCase()} wins the battle!`,
          type: 'lose'
        }])
        
        // End battle
        endBattle('opponent')
        return
      }
      
      // Back to player's turn
      setIsPlayerTurn(true)
      return
    }

    // Player's turn
    if (!playerMove) return // Guard against null moves
    
    const playerAttackResult = calculateDamage(
      playerPokemon, 
      opponentPokemon, 
      playerMove
    )
    
    const newOpponentHealth = Math.max(0, opponentHealth - playerAttackResult.damage)
    setOpponentHealth(newOpponentHealth)
    
    // Add to battle log
    const effectivenessMessage = getEffectivenessMessage(playerAttackResult.typeEffectiveness)
    
    setBattleLog(prev => [...prev, {
      message: `${playerPokemon.name.toUpperCase()} used ${playerMove.name.toUpperCase()}!`,
      type: 'player-move'
    }])
    
    if (effectivenessMessage) {
      setBattleLog(prev => [...prev, {
        message: effectivenessMessage,
        type: 'effectiveness'
      }])
    }
    
    if (playerAttackResult.critical) {
      setBattleLog(prev => [...prev, {
        message: "A critical hit!",
        type: 'critical'
      }])
    }
    
    // Check if opponent fainted
    if (newOpponentHealth <= 0) {
      setBattleLog(prev => [...prev, {
        message: `${opponentPokemon.name.toUpperCase()} fainted!`,
        type: 'faint'
      }, {
        message: `${playerPokemon.name.toUpperCase()} wins the battle!`,
        type: 'win'
      }])
      
      // End battle
      endBattle('player')
      return
    }
    
    // Opponent's turn (after a delay)
    setIsPlayerTurn(false)
    
    // Execute opponent's turn immediately
    const opponentMove = opponentMoves[Math.floor(Math.random() * opponentMoves.length)]
    
    const opponentAttackResult = calculateDamage(
      opponentPokemon, 
      playerPokemon, 
      opponentMove
    )
    
    const newPlayerHealth = Math.max(0, playerHealth - opponentAttackResult.damage)
    setPlayerHealth(newPlayerHealth)
    
    // Add to battle log
    const opponentEffectivenessMessage = getEffectivenessMessage(opponentAttackResult.typeEffectiveness)
    
    setBattleLog(prev => [...prev, {
      message: `${opponentPokemon.name.toUpperCase()} used ${opponentMove.name.toUpperCase()}!`,
      type: 'opponent-move'
    }])
    
    if (opponentEffectivenessMessage) {
      setBattleLog(prev => [...prev, {
        message: opponentEffectivenessMessage,
        type: 'effectiveness'
      }])
    }
    
    if (opponentAttackResult.critical) {
      setBattleLog(prev => [...prev, {
        message: "A critical hit!",
        type: 'critical'
      }])
    }
    
    // Check if player fainted
    if (newPlayerHealth <= 0) {
      setBattleLog(prev => [...prev, {
        message: `${playerPokemon.name.toUpperCase()} fainted!`,
        type: 'faint'
      }, {
        message: `${opponentPokemon.name.toUpperCase()} wins the battle!`,
        type: 'lose'
      }])
      
      // End battle
      endBattle('opponent')
      return
    }
    
    // Back to player's turn
    setIsPlayerTurn(true)
  }
  
  // End battle
  const endBattle = async (winner) => {
    setBattlePhase('result')
    
    // Calculate battle duration
    const duration = battleStartTime ? Math.floor((Date.now() - battleStartTime) / 1000) : 0
    
    // Record battle in history
    try {
      await addBattleToHistory({
        type: '1v1',
        player: {
          pokemon: {
            id: playerPokemon.id,
            name: playerPokemon.name,
            level: 50
          },
          startingHP: playerMaxHealth,
          remainingHP: playerHealth
        },
        opponent: {
          pokemon: {
            id: opponentPokemon.id,
            name: opponentPokemon.name,
            level: 50
          },
          startingHP: opponentMaxHealth,
          remainingHP: opponentHealth
        },
        winner,
        difficulty,
        battleLog,
        duration
      })
    } catch (err) {
      console.error('Error recording battle history:', err)
    }
  }
  
  // Generate a random opponent
  const generateRandomOpponent = async () => {
    try {
      // Get a random Pokemon ID between 1 and 898 (National Dex limit)
      const randomId = Math.floor(Math.random() * 898) + 1
      await loadPokemon(randomId, 'opponent')
    } catch (err) {
      setError('Failed to generate random opponent. Please try again.')
      console.error('Error generating random opponent:', err)
    }
  }
  
  // Reset battle
  const resetBattle = () => {
    setBattlePhase('selection')
    setOpponentPokemon(null)
    setOpponentMoves([])
    setOpponentHealth(0)
    setOpponentMaxHealth(0)
    setBattleLog([])
    setSelectedMove(null)
    setShowBattleLog(false)
    setIsPlayerTurn(true)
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
  
  // Health bar color based on remaining HP percentage
  const getHealthColor = (current, max) => {
    const percentage = (current / max) * 100
    if (percentage > 50) return 'bg-green-500'
    if (percentage > 20) return 'bg-yellow-500'
    return 'bg-red-500'
  }
  
  // Render Pokemon selection screen
  const renderSelectionScreen = () => {
    return (
      <div className="px-4">
        <h1 className="text-3xl font-bold text-white mb-6 flex items-center">
          <Sword size={28} className="text-[#de9c29] mr-3" />
          Pokémon Battle
        </h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Player selection */}
          <div className="bg-gray-800 rounded-lg p-6 pixel-borders">
            <h2 className="text-xl font-bold text-white mb-4">Your Pokémon</h2>
            
            {playerPokemon ? (
              <div className="flex items-center">
                <div className="w-24 h-24 mr-4">
                  <img 
                    src={playerPokemon.sprites.other['official-artwork'].front_default || playerPokemon.sprites.front_default}
                    alt={playerPokemon.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-white capitalize mb-1">
                    {playerPokemon.name}
                  </h3>
                  
                  <div className="flex space-x-2 mb-2">
                    {playerPokemon.types.map(typeInfo => (
                      <span 
                        key={typeInfo.type.name}
                        className={`${typeColors[typeInfo.type.name]} px-2 py-1 rounded text-xs text-white capitalize`}
                      >
                        {typeInfo.type.name}
                      </span>
                    ))}
                  </div>
                  
                  <button
                    onClick={() => {
                      setPlayerPokemon(null)
                      navigate('/battle')
                    }}
                    className="text-sm text-[#de9c29] hover:underline"
                  >
                    Change Pokémon
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-400 mb-4">Select your Pokémon</p>
                <button 
                  onClick={() => navigate('/pokedex?selectFor=player')}
                  className="bg-[#004aad] text-white px-4 py-2 rounded-md"
                >
                  Choose from Pokédex
                </button>
              </div>
            )}
          </div>
          
          {/* Opponent selection */}
          <div className="bg-gray-800 rounded-lg p-6 pixel-borders">
            <h2 className="text-xl font-bold text-white mb-4">Opponent</h2>
            
            {opponentPokemon ? (
              <div className="flex items-center">
                <div className="w-24 h-24 mr-4">
                  <img 
                    src={opponentPokemon.sprites.other['official-artwork'].front_default || opponentPokemon.sprites.front_default}
                    alt={opponentPokemon.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-white capitalize mb-1">
                    {opponentPokemon.name}
                  </h3>
                  
                  <div className="flex space-x-2 mb-2">
                    {opponentPokemon.types.map(typeInfo => (
                      <span 
                        key={typeInfo.type.name}
                        className={`${typeColors[typeInfo.type.name]} px-2 py-1 rounded text-xs text-white capitalize`}
                      >
                        {typeInfo.type.name}
                      </span>
                    ))}
                  </div>
                  
                  <button
                    onClick={() => {
                      setOpponentPokemon(null)
                      const url = new URL(window.location.href);
                      url.searchParams.delete('opponent');
                      navigate(url.pathname + url.search);
                    }}
                    className="text-sm text-[#de9c29] hover:underline"
                  >
                    Change Opponent
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center py-4 space-y-4">
                <p className="text-gray-400">Choose your opponent</p>
                
                <div className="flex space-x-4">
                  <button 
                    onClick={generateRandomOpponent}
                    className="bg-[#de9c29] text-white px-4 py-2 rounded-md"
                  >
                    Random Opponent
                  </button>
                  
                  <button 
                    onClick={() => {
                      // Clear any existing selectFor parameter
                      const params = new URLSearchParams(location.search);
                      
                      // Check if we already have a selected player Pokémon
                      const playerParam = params.get('pokemon');
                      
                      // Navigate to the Pokedex for opponent selection
                      if (playerParam) {
                        navigate(`/pokedex?selectFor=opponent&player=${playerParam}`);
                      } else {
                        navigate('/pokedex?selectFor=opponent');
                      }
                    }}
                    className="bg-[#004aad] text-white px-4 py-2 rounded-md"
                  >
                    Select from Pokédex
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* Difficulty selection */}
        <div className="bg-gray-800 rounded-lg p-6 mb-8 pixel-borders">
          <h2 className="text-xl font-bold text-white mb-4">Difficulty</h2>
          
          <div className="flex justify-center space-x-4">
            {['easy', 'normal', 'hard'].map((level) => (
              <button
                key={level}
                onClick={() => setDifficulty(level)}
                className={`py-2 px-6 rounded-md capitalize ${
                  difficulty === level 
                    ? 'bg-[#de9c29] text-white' 
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
        
        {/* Start battle button */}
        <div className="flex justify-center">
          <button
            onClick={startBattle}
            disabled={!playerPokemon || !opponentPokemon}
            className={`py-3 px-8 rounded-md text-lg font-bold ${
              playerPokemon && opponentPokemon
                ? 'bg-[#004aad] text-white hover:bg-[#003a8a]'
                : 'bg-gray-700 text-gray-500 cursor-not-allowed'
            }`}
          >
            Start Battle
          </button>
        </div>
      </div>
    )
  }
  
  // Render battle screen
  const renderBattleScreen = () => {
    if (!playerPokemon || !opponentPokemon) return null
    
    return (
      <div className="px-4">
        <div className="relative mb-8 pt-8 px-4 pb-4 bg-gray-800 rounded-lg pixel-borders overflow-hidden min-h-[400px]">
          {/* Battle background */}
          <div className="absolute inset-0 opacity-10 bg-gradient-to-b from-[#004aad] to-[#de9c29]"></div>
          
          {/* Opponent */}
          <div className="flex justify-between items-center mb-8 relative z-10">
            <div className="flex-1">
              <div className="flex items-center mb-2">
                <h3 className="text-lg font-bold text-white capitalize mr-2">
                  {opponentPokemon.name}
                </h3>
                <span className="text-xs text-gray-400">Lv50</span>
              </div>
              
              <div className="w-full bg-gray-700 rounded-full h-3 mb-1">
                <div 
                  className={`${getHealthColor(opponentHealth, opponentMaxHealth)} h-3 rounded-full transition-all duration-500`}
                  style={{ width: `${Math.max(0, (opponentHealth / opponentMaxHealth) * 100)}%` }}
                ></div>
              </div>
              
              <div className="flex justify-between text-xs">
                <span className="text-gray-300">HP: {opponentHealth}/{opponentMaxHealth}</span>
                <div className="flex space-x-1">
                  {opponentPokemon.types.map(typeInfo => (
                    <span 
                      key={typeInfo.type.name}
                      className={`${typeColors[typeInfo.type.name]} px-1 rounded text-white capitalize`}
                    >
                      {typeInfo.type.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="w-24 h-24 ml-4 relative">
              <img 
                src={opponentPokemon.sprites.front_default || opponentPokemon.sprites.other['official-artwork'].front_default}
                alt={opponentPokemon.name}
                className="w-full h-full object-contain"
              />
              
              {/* Attack animation */}
              {!isPlayerTurn && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: [0, 1.5, 0], opacity: [0, 1, 0] }}
                  transition={{ duration: 0.8 }}
                  className="absolute inset-0 bg-white rounded-full"
                ></motion.div>
              )}
            </div>
          </div>
          
          {/* Player */}
          <div className="flex justify-between items-center relative z-10">
            <div className="w-24 h-24 mr-4 relative">
              <img 
                src={playerPokemon.sprites.back_default || playerPokemon.sprites.other['official-artwork'].front_default}
                alt={playerPokemon.name}
                className="w-full h-full object-contain"
              />
              
              {/* Attack animation */}
              {isPlayerTurn && selectedMove && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: [0, 1.5, 0], opacity: [0, 1, 0] }}
                  transition={{ duration: 0.8 }}
                  className="absolute inset-0 bg-white rounded-full"
                ></motion.div>
              )}
            </div>
            
            <div className="flex-1">
              <div className="flex items-center mb-2">
                <h3 className="text-lg font-bold text-white capitalize mr-2">
                  {playerPokemon.name}
                </h3>
                <span className="text-xs text-gray-400">Lv50</span>
              </div>
              
              <div className="w-full bg-gray-700 rounded-full h-3 mb-1">
                <div 
                  className={`${getHealthColor(playerHealth, playerMaxHealth)} h-3 rounded-full transition-all duration-500`}
                  style={{ width: `${Math.max(0, (playerHealth / playerMaxHealth) * 100)}%` }}
                ></div>
              </div>
              
              <div className="flex justify-between text-xs">
                <span className="text-gray-300">HP: {playerHealth}/{playerMaxHealth}</span>
                <div className="flex space-x-1">
                  {playerPokemon.types.map(typeInfo => (
                    <span 
                      key={typeInfo.type.name}
                      className={`${typeColors[typeInfo.type.name]} px-1 rounded text-white capitalize`}
                    >
                      {typeInfo.type.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Battle log */}
        <div className="mb-4">
          <button
            onClick={() => setShowBattleLog(!showBattleLog)}
            className="w-full bg-gray-800 py-2 px-4 rounded-t-lg flex items-center justify-between"
          >
            <span className="text-white font-medium">Battle Log</span>
            {showBattleLog ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          
          <AnimatePresence>
            {showBattleLog && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="bg-gray-800 rounded-b-lg p-4 max-h-40 overflow-y-auto"
              >
                {battleLog.map((entry, index) => (
                  <div 
                    key={index} 
                    className={`mb-1 text-sm ${
                      entry.type === 'player-move' ? 'text-[#004aad]' :
                      entry.type === 'opponent-move' ? 'text-[#de9c29]' :
                      entry.type === 'effectiveness' ? 'text-green-400' :
                      entry.type === 'critical' ? 'text-yellow-400' :
                      entry.type === 'faint' ? 'text-red-500' :
                      entry.type === 'win' ? 'text-green-500 font-bold' :
                      entry.type === 'lose' ? 'text-red-500 font-bold' :
                      'text-white'
                    }`}
                  >
                    {entry.message}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        {/* Move selection */}
        <div className="grid grid-cols-2 gap-2 mb-6">
          {playerMoves.map((move, index) => (
            <button
              key={index}
              onClick={() => handleMoveSelect(move)}
              disabled={!isPlayerTurn || battlePhase !== 'battle'}
              className={`py-3 px-4 rounded-lg text-white text-left ${
                isPlayerTurn && battlePhase === 'battle'
                  ? `${typeColors[move.type.name] || 'bg-gray-700'} hover:opacity-90`
                  : 'bg-gray-700 opacity-50 cursor-not-allowed'
              }`}
            >
              <div className="flex justify-between items-center">
                <span className="font-medium capitalize">{move.name.replace('-', ' ')}</span>
                <span className="text-xs bg-black/30 px-2 py-1 rounded capitalize">
                  {move.type.name}
                </span>
              </div>
              <div className="flex justify-between text-xs mt-1">
                <span>Power: {move.power || 'N/A'}</span>
                <span>PP: {move.pp || 'N/A'}</span>
              </div>
            </button>
          ))}
        </div>
        
        {/* Battle status and controls */}
        <div className="flex justify-between items-center bg-gray-800 rounded-lg p-4 pixel-borders">
          <div>
            <div className="text-[#de9c29] font-medium">
              {isPlayerTurn ? "Your turn" : "Opponent's turn"}
            </div>
            <div className="text-sm text-gray-400">
              {isPlayerTurn ? "Select a move to attack" : "Waiting for opponent..."}
            </div>
          </div>
          
          <button
            onClick={resetBattle}
            className="bg-red-500 text-white py-2 px-4 rounded-md hover:bg-red-600 transition-colors"
          >
            Flee Battle
          </button>
        </div>
      </div>
    )
  }
  
  // Render result screen
  const renderResultScreen = () => {
    if (!playerPokemon || !opponentPokemon) return null
    
    const isPlayerWinner = playerHealth > 0
    
    return (
      <div className="px-4">
        <div className="bg-gray-800 rounded-lg p-8 pixel-borders text-center">
          <div className="mb-8">
            <div className={`w-20 h-20 mx-auto ${isPlayerWinner ? 'bg-green-500' : 'bg-red-500'} rounded-full flex items-center justify-center`}>
              <Trophy size={40} className="text-white" />
            </div>
            
            <h2 className="text-3xl font-bold text-white mt-4">
              {isPlayerWinner ? 'Victory!' : 'Defeat!'}
            </h2>
            
            <p className="text-gray-400 mt-2">
              {isPlayerWinner 
                ? `Your ${playerPokemon.name.toUpperCase()} defeated the opponent's ${opponentPokemon.name.toUpperCase()}!`
                : `Your ${playerPokemon.name.toUpperCase()} was defeated by the opponent's ${opponentPokemon.name.toUpperCase()}!`
              }
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {/* Player result */}
            <div className="bg-gray-700 rounded-lg p-4">
              <div className="flex items-center mb-4">
                <div className="w-16 h-16 mr-3">
                  <img 
                    src={playerPokemon.sprites.other['official-artwork'].front_default || playerPokemon.sprites.front_default}
                    alt={playerPokemon.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                
                <div className="text-left">
                  <h3 className="text-lg font-semibold text-white capitalize">
                    {playerPokemon.name}
                  </h3>
                  <div className="flex space-x-1 mt-1">
                    {playerPokemon.types.map(typeInfo => (
                      <span 
                        key={typeInfo.type.name}
                        className={`${typeColors[typeInfo.type.name]} px-1 rounded text-xs text-white capitalize`}
                      >
                        {typeInfo.type.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="text-left">
                <div className="text-sm text-gray-400">Final HP</div>
                <div className="w-full bg-gray-800 rounded-full h-3 mb-1">
                  <div 
                    className={`${getHealthColor(playerHealth, playerMaxHealth)} h-3 rounded-full`}
                    style={{ width: `${Math.max(0, (playerHealth / playerMaxHealth) * 100)}%` }}
                  ></div>
                </div>
                <div className="text-xs text-gray-300">{playerHealth}/{playerMaxHealth}</div>
              </div>
            </div>
            
            {/* Opponent result */}
            <div className="bg-gray-700 rounded-lg p-4">
              <div className="flex items-center mb-4">
                <div className="w-16 h-16 mr-3">
                  <img 
                    src={opponentPokemon.sprites.other['official-artwork'].front_default || opponentPokemon.sprites.front_default}
                    alt={opponentPokemon.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                
                <div className="text-left">
                  <h3 className="text-lg font-semibold text-white capitalize">
                    {opponentPokemon.name}
                  </h3>
                  <div className="flex space-x-1 mt-1">
                    {opponentPokemon.types.map(typeInfo => (
                      <span 
                        key={typeInfo.type.name}
                        className={`${typeColors[typeInfo.type.name]} px-1 rounded text-xs text-white capitalize`}
                      >
                        {typeInfo.type.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="text-left">
                <div className="text-sm text-gray-400">Final HP</div>
                <div className="w-full bg-gray-800 rounded-full h-3 mb-1">
                  <div 
                    className={`${getHealthColor(opponentHealth, opponentMaxHealth)} h-3 rounded-full`}
                    style={{ width: `${Math.max(0, (opponentHealth / opponentMaxHealth) * 100)}%` }}
                  ></div>
                </div>
                <div className="text-xs text-gray-300">{opponentHealth}/{opponentMaxHealth}</div>
              </div>
            </div>
          </div>
          
          <div className="flex justify-center space-x-4">
            <button 
              onClick={resetBattle}
              className="bg-[#004aad] text-white py-2 px-6 rounded-md hover:bg-[#003a8a] transition-colors"
            >
              <RefreshCw size={16} className="inline mr-2" />
              New Battle
            </button>
            
            <button 
              onClick={() => navigate('/history')}
              className="bg-[#de9c29] text-white py-2 px-6 rounded-md hover:bg-[#c48a23] transition-colors"
            >
              View Battle History
            </button>
          </div>
        </div>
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
      <div className="container mx-auto">
        {/* Back button */}
        {battlePhase === 'selection' && (
          <div className="mb-6 px-4">
            <button 
              onClick={() => navigate(-1)}
              className="bg-gray-800 text-white px-4 py-2 rounded-md flex items-center hover:bg-gray-700 transition-colors"
            >
              <ArrowLeft size={16} className="mr-1" /> Back
            </button>
          </div>
        )}
        
        {/* Error message */}
        {error && (
          <div className="bg-red-500/20 border border-red-500 rounded-md p-4 mb-6 mx-4 text-white">
            {error}
          </div>
        )}
        
        {/* Loading state */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="w-12 h-12 bg-[#de9c29] rounded-full pixel-bounce"></div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {battlePhase === 'selection' && (
              <motion.div
                key="selection"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {renderSelectionScreen()}
              </motion.div>
            )}
            
            {battlePhase === 'battle' && (
              <motion.div
                key="battle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {renderBattleScreen()}
              </motion.div>
            )}
            
            {battlePhase === 'result' && (
              <motion.div
                key="result"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {renderResultScreen()}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </motion.div>
  )
}

export default Battle