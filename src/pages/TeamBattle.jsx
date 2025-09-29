import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import { 
  ArrowLeft, Sword, Shield, RefreshCw, Trophy, ChevronDown, ChevronUp, 
  Users, Plus, Trash2, X, Repeat, Zap 
} from 'lucide-react'
import { usePokemon } from '../contexts/PokemonContext'
import { useTeams } from '../contexts/TeamsContext'
import { useBattleHistory } from '../contexts/BattleHistoryContext'
import { calculateDamage, getEffectivenessMessage } from '../utils/battleUtils'

const TeamBattle = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const params = new URLSearchParams(location.search)
  const selectedTeamId = params.get('team')
  
  // Get potential custom opponent team Pokémon from URL
  const opponentPokemonIds = params.getAll('opponentPokemon')

  const { getPokemonMoves, fetchPokemonDetail } = usePokemon()
  const { teams } = useTeams()
  const { addBattleToHistory } = useBattleHistory()

  // Team state
  const [playerTeam, setPlayerTeam] = useState(null)
  const [opponentTeam, setOpponentTeam] = useState(null)
  const [customOpponentTeam, setCustomOpponentTeam] = useState([])
  const [activePlayerPokemonIndex, setActivePlayerPokemonIndex] = useState(0)
  const [activeOpponentPokemonIndex, setActiveOpponentPokemonIndex] = useState(0)
  
  // UI state
  const [showCustomTeamModal, setShowCustomTeamModal] = useState(false)
  const [showSwitchModal, setShowSwitchModal] = useState(false)
  const [battlePhase, setBattlePhase] = useState('selection') // selection, battle, result
  const [battleLog, setBattleLog] = useState([])
  const [showBattleLog, setShowBattleLog] = useState(false)
  const [difficulty, setDifficulty] = useState('normal')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [opponentTeamSize, setOpponentTeamSize] = useState(3)
  
  // Battle state
  const [playerHealth, setPlayerHealth] = useState({})
  const [opponentHealth, setOpponentHealth] = useState({})
  const [selectedMove, setSelectedMove] = useState(null)
  const [isPlayerTurn, setIsPlayerTurn] = useState(true)
  const [isSwitching, setIsSwitching] = useState(false)
  const [battleEnded, setBattleEnded] = useState(false)
  const [battleWinner, setBattleWinner] = useState(null)
  const [battleResult, setBattleResult] = useState(null)
  const [difficultyMultiplier, setDifficultyMultiplier] = useState(1)

  // Load player team if ID is provided in URL
  useEffect(() => {
    if (selectedTeamId && battlePhase === 'selection' && teams.length > 0) {
      // Convert selectedTeamId to string for consistent comparison
      const selectedTeamIdStr = String(selectedTeamId)
      
      const team = teams.find(t => String(t.id) === selectedTeamIdStr)
      if (team) {
        setPlayerTeam(team)
      } else {
        setError(`Team with ID ${selectedTeamId} not found. Please select a team.`)
      }
    }
  }, [selectedTeamId, teams, battlePhase])

  // Load opponent Pokémon from URL if provided
  useEffect(() => {
    const loadOpponentPokemon = async () => {
      if (opponentPokemonIds.length > 0 && battlePhase === 'selection' && !opponentTeam) {
        try {
          setLoading(true)
          
          // Fetch details for each opponent Pokémon
          const opponentPokemonDetails = await Promise.all(
            opponentPokemonIds.map(async (id) => {
              try {
                const pokemon = await fetchPokemonDetail(id);
                const moves = await getPokemonMoves(pokemon.id);
                
                // Make sure we have a complete Pokemon object with all required properties
                return {
                  ...pokemon,
                  moves: moves.map(move => ({
                    ...move,
                    name: move.name || 'unknown-move',
                    power: move.power || 0,
                    pp: move.pp || 30,
                    type: move.type || { name: 'normal' },
                    damage_class: move.damage_class || { name: 'physical' }
                  })),
                  level: 50, // Default level
                  // Ensure stats exist
                  stats: pokemon.stats || [
                    { base_stat: 60, stat: { name: 'hp' } },
                    { base_stat: 60, stat: { name: 'attack' } },
                    { base_stat: 60, stat: { name: 'defense' } },
                    { base_stat: 60, stat: { name: 'special-attack' } },
                    { base_stat: 60, stat: { name: 'special-defense' } },
                    { base_stat: 60, stat: { name: 'speed' } }
                  ],
                  // Ensure types exist
                  types: pokemon.types || [{ type: { name: 'normal' } }]
                };
              } catch (err) {
                console.error(`Error loading Pokémon with ID ${id}:`, err);
                // Return a default Pokemon to avoid breaking the battle
                return {
                  id,
                  name: `Pokemon #${id}`,
                  moves: [{
                    name: 'tackle',
                    power: 40,
                    pp: 35,
                    type: { name: 'normal' },
                    damage_class: { name: 'physical' }
                  }],
                  level: 50,
                  stats: [
                    { base_stat: 60, stat: { name: 'hp' } },
                    { base_stat: 60, stat: { name: 'attack' } },
                    { base_stat: 60, stat: { name: 'defense' } },
                    { base_stat: 60, stat: { name: 'special-attack' } },
                    { base_stat: 60, stat: { name: 'special-defense' } },
                    { base_stat: 60, stat: { name: 'speed' } }
                  ],
                  types: [{ type: { name: 'normal' } }]
                };
              }
            })
          );
          
          // Update custom team
          setCustomOpponentTeam(opponentPokemonDetails.filter(p => p !== null));
          
          // Filter out any failed fetches
          const validPokemon = opponentPokemonDetails.filter(p => p !== null);
          
          if (validPokemon.length > 0) {
            setOpponentTeam({
              id: 'custom-team',
              name: 'Custom Opponent Team',
              pokemons: validPokemon
            });
          }
          
          setLoading(false);
        } catch (err) {
          setError('Failed to load custom opponent team. Please try again.');
          console.error('Error loading custom opponent team:', err);
          setLoading(false);
        }
      }
    };
    
    loadOpponentPokemon();
  }, [opponentPokemonIds, battlePhase, opponentTeam, fetchPokemonDetail, getPokemonMoves]);

  // Set difficulty multiplier when difficulty changes
  useEffect(() => {
    if (difficulty === 'easy') {
      setDifficultyMultiplier(0.8);
    } else if (difficulty === 'normal') {
      setDifficultyMultiplier(1.0);
    } else if (difficulty === 'hard') {
      setDifficultyMultiplier(1.2);
    }
  }, [difficulty]);

  // Generate a random opponent team
  const generateRandomOpponent = async () => {
    try {
      setLoading(true)
      setError(null)

      // Create a new team with random Pokémon
      const randomTeam = await generateRandomTeam(
        opponentTeamSize, 
        30, 
        60, 
        axios.create({ baseURL: 'https://pokeapi.co/api/v2' })
      )

      // Get moves for each Pokémon
      const teamWithMoves = await Promise.all(
        randomTeam.map(async (pokemon) => {
          try {
            const moves = await getPokemonMoves(pokemon.id)
            
            // Ensure moves have required properties
            const validatedMoves = moves.map(move => ({
              ...move,
              name: move.name || 'unknown-move',
              power: move.power || 0,
              pp: move.pp || 30,
              type: move.type || { name: 'normal' },
              damage_class: move.damage_class || { name: 'physical' }
            }));
            
            return {
              ...pokemon,
              moves: validatedMoves,
              // Ensure these critical properties exist
              stats: pokemon.stats || [
                { base_stat: 60, stat: { name: 'hp' } },
                { base_stat: 60, stat: { name: 'attack' } },
                { base_stat: 60, stat: { name: 'defense' } },
                { base_stat: 60, stat: { name: 'special-attack' } },
                { base_stat: 60, stat: { name: 'special-defense' } },
                { base_stat: 60, stat: { name: 'speed' } }
              ],
              types: pokemon.types || [{ type: { name: 'normal' } }]
            }
          } catch (err) {
            console.error(`Error getting moves for Pokemon ${pokemon.id}:`, err)
            return {
              ...pokemon,
              moves: [{ // Default move if fetch fails
                name: 'tackle',
                power: 40,
                pp: 35,
                type: { name: 'normal' },
                damage_class: { name: 'physical' }
              }],
              // Ensure these critical properties exist
              stats: pokemon.stats || [
                { base_stat: 60, stat: { name: 'hp' } },
                { base_stat: 60, stat: { name: 'attack' } },
                { base_stat: 60, stat: { name: 'defense' } },
                { base_stat: 60, stat: { name: 'special-attack' } },
                { base_stat: 60, stat: { name: 'special-defense' } },
                { base_stat: 60, stat: { name: 'speed' } }
              ],
              types: pokemon.types || [{ type: { name: 'normal' } }]
            }
          }
        })
      )

      setOpponentTeam({
        id: 'ai-team',
        name: `AI Team (${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)})`,
        pokemons: teamWithMoves
      })

      // Clear custom team
      setCustomOpponentTeam([])

      setLoading(false)
    } catch (err) {
      setError('Failed to generate random opponent team. Please try again.')
      console.error('Error generating random opponent team:', err)
      setLoading(false)
    }
  }

  // Initialize health for all Pokémon in both teams
  const initializeHealth = () => {
    const playerHealthObj = {};
    const opponentHealthObj = {};
    
    // Initialize player team health
    playerTeam.pokemons.forEach((pokemon, index) => {
      // Get HP stat
      const hpStat = pokemon.details?.stats?.find(stat => stat.stat.name === 'hp')?.base_stat || 100;
      playerHealthObj[index] = {
        current: hpStat,
        max: hpStat,
        fainted: false
      };
    });
    
    // Initialize opponent team health with difficulty adjustment
    opponentTeam.pokemons.forEach((pokemon, index) => {
      // Get HP stat
      const baseHpStat = pokemon.stats?.find(stat => stat.stat.name === 'hp')?.base_stat || 100;
      // Apply difficulty multiplier
      const adjustedHpStat = Math.floor(baseHpStat * difficultyMultiplier);
      
      opponentHealthObj[index] = {
        current: adjustedHpStat,
        max: adjustedHpStat,
        fainted: false
      };
    });
    
    setPlayerHealth(playerHealthObj);
    setOpponentHealth(opponentHealthObj);
  };

  // Check if all Pokémon in a team have fainted
  const checkTeamFainted = (healthObj) => {
    return Object.values(healthObj).every(health => health.fainted);
  };

  // Start battle
  const startBattle = async () => {
    if (!playerTeam || !opponentTeam || playerTeam.pokemons.length === 0 || opponentTeam.pokemons.length === 0) {
      setError('Both teams must have at least one Pokémon to battle.')
      return
    }

    setBattlePhase('battle')
    setBattleLog([{
      message: `Team battle started: ${playerTeam.name} vs ${opponentTeam.name}!`,
      type: 'info'
    }])
    
    // Initialize health for all Pokémon
    initializeHealth();
    
    // Set active Pokémon to the first one in each team
    setActivePlayerPokemonIndex(0);
    setActiveOpponentPokemonIndex(0);
    
    // Reset battle state
    setBattleEnded(false);
    setBattleWinner(null);
    setSelectedMove(null);
    
    // Add log entry for the first Pokémon sent out
    const playerPokemonName = playerTeam.pokemons[0].nickname || 
                              playerTeam.pokemons[0].details?.name || 
                              `Pokemon #${playerTeam.pokemons[0].id}`;
                            
    const opponentPokemonName = opponentTeam.pokemons[0].name || 
                                `Pokemon #${opponentTeam.pokemons[0].id}`;
    
    setBattleLog(prev => [
      ...prev,
      {
        message: `${opponentTeam.name} sent out ${opponentPokemonName}!`,
        type: 'info'
      },
      {
        message: `Go, ${playerPokemonName}!`,
        type: 'info'
      }
    ]);
    
    // Always set player's turn first
    setIsPlayerTurn(true);
  }

  // Handle player move selection
  const handleMoveSelect = (move) => {
    if (!isPlayerTurn || battleEnded) return;
    
    setSelectedMove(move);
    executeTurn(move);
  };

  // Execute a battle turn
  const executeTurn = (playerMove) => {
    if (battleEnded) return;
    
    const playerPokemon = playerTeam.pokemons[activePlayerPokemonIndex];
    const opponentPokemon = opponentTeam.pokemons[activeOpponentPokemonIndex];
    
    // Player's turn
    if (isPlayerTurn && playerMove) {
      const playerAttackResult = calculateDamage(
        {
          ...playerPokemon.details,
          level: playerPokemon.level || 50
        }, 
        opponentPokemon, 
        playerMove
      );
      
      const playerPokemonName = playerPokemon.nickname || 
                               playerPokemon.details?.name || 
                               `Pokemon #${playerPokemon.id}`;
                              
      const opponentPokemonName = opponentPokemon.name || 
                                 `Pokemon #${opponentPokemon.id}`;
      
      // Update opponent health
      const newOpponentHealth = { ...opponentHealth };
      newOpponentHealth[activeOpponentPokemonIndex].current = Math.max(
        0, 
        newOpponentHealth[activeOpponentPokemonIndex].current - playerAttackResult.damage
      );
      
      // Check if opponent fainted
      if (newOpponentHealth[activeOpponentPokemonIndex].current <= 0) {
        newOpponentHealth[activeOpponentPokemonIndex].fainted = true;
      }
      
      setOpponentHealth(newOpponentHealth);
      
      // Add to battle log with more interactive and detailed messages
      const effectivenessMessage = getEffectivenessMessage(playerAttackResult.typeEffectiveness);
      const moveType = playerMove.type?.name || 'normal';
      
      // Create a more detailed battle log entry
      setBattleLog(prev => [
        ...prev, 
        {
          message: `${playerPokemonName} used ${(playerMove.name || 'Unknown Move').toUpperCase()}!`,
          type: 'player-move',
          moveType: moveType,
          damage: playerAttackResult.damage
        }
      ]);
      
      // Add effectiveness message with more detail
      if (effectivenessMessage) {
        setBattleLog(prev => [
          ...prev,
          {
            message: effectivenessMessage,
            type: 'effectiveness',
            effectiveness: playerAttackResult.typeEffectiveness
          }
        ]);
      }
      
      // Add critical hit message with more excitement
      if (playerAttackResult.critical) {
        setBattleLog(prev => [
          ...prev,
          {
            message: "A CRITICAL HIT! Extra damage dealt!",
            type: 'critical'
          }
        ]);
      }
      
      // Add damage report
      setBattleLog(prev => [
        ...prev,
        {
          message: `Dealt ${playerAttackResult.damage} damage to ${opponentPokemonName}!`,
          type: 'damage-report'
        }
      ]);
      
      // Check if opponent fainted
      if (newOpponentHealth[activeOpponentPokemonIndex].current <= 0) {
        setBattleLog(prev => [
          ...prev,
          {
            message: `${opponentPokemonName} fainted!`,
            type: 'faint'
          }
        ]);
        
        // Check if all opponent Pokémon have fainted
        if (checkTeamFainted(newOpponentHealth)) {
          // End battle with player victory
          endBattle('player');
          return;
        } else {
          // Find next non-fainted opponent Pokémon
          const nextOpponentIndex = findNextActivePokemon(newOpponentHealth, activeOpponentPokemonIndex);
          if (nextOpponentIndex !== -1) {
            // Switch to next opponent Pokémon
            setActiveOpponentPokemonIndex(nextOpponentIndex);
            
            const nextOpponentName = opponentTeam.pokemons[nextOpponentIndex].name || 
                                     `Pokemon #${opponentTeam.pokemons[nextOpponentIndex].id}`;
            
            setBattleLog(prev => [
              ...prev,
              {
                message: `${opponentTeam.name} sent out ${nextOpponentName}!`,
                type: 'switch'
              }
            ]);
            
            // Continue to player's next turn
            setIsPlayerTurn(true);
            return;
          }
        }
      }
      
      // Opponent's turn (after a delay)
      setIsPlayerTurn(false);
      
      // Ensure opponent attack happens even if component rerenders
      const timer = setTimeout(() => {
        if (battlePhase !== 'battle' || battleEnded) return; // Safety check
        
        // Choose a random move for the opponent
        const opponentMoves = opponentPokemon.moves || [];
        let opponentMove;
        
        if (opponentMoves.length > 0) {
          opponentMove = opponentMoves[Math.floor(Math.random() * opponentMoves.length)];
        } else {
          // Fallback to a default move if no moves available
          opponentMove = {
            name: 'tackle',
            power: 40,
            pp: 35,
            type: { name: 'normal' },
            damage_class: { name: 'physical' }
          };
        }
        
        const opponentAttackResult = calculateDamage(
          opponentPokemon, 
          {
            ...playerPokemon.details,
            level: playerPokemon.level || 50
          }, 
          opponentMove
        );
        
        // Update player health
        const newPlayerHealth = { ...playerHealth };
        newPlayerHealth[activePlayerPokemonIndex].current = Math.max(
          0, 
          newPlayerHealth[activePlayerPokemonIndex].current - opponentAttackResult.damage
        );
        
        // Check if player fainted
        if (newPlayerHealth[activePlayerPokemonIndex].current <= 0) {
          newPlayerHealth[activePlayerPokemonIndex].fainted = true;
        }
        
        setPlayerHealth(newPlayerHealth);
        
        // Add to battle log
        const opponentEffectivenessMessage = getEffectivenessMessage(opponentAttackResult.typeEffectiveness);
        const opponentMoveType = opponentMove.type?.name || 'normal';
        
        setBattleLog(prev => [
          ...prev,
          {
            message: `${opponentPokemonName} used ${(opponentMove.name || 'Unknown Move').toUpperCase()}!`,
            type: 'opponent-move',
            moveType: opponentMoveType,
            damage: opponentAttackResult.damage
          }
        ]);
        
        if (opponentEffectivenessMessage) {
          setBattleLog(prev => [
            ...prev,
            {
              message: opponentEffectivenessMessage,
              type: 'effectiveness',
              effectiveness: opponentAttackResult.typeEffectiveness
            }
          ]);
        }
        
        if (opponentAttackResult.critical) {
          setBattleLog(prev => [
            ...prev,
            {
              message: "A CRITICAL HIT! Extra damage dealt!",
              type: 'critical'
            }
          ]);
        }
        
        // Add damage report
        setBattleLog(prev => [
          ...prev,
          {
            message: `Dealt ${opponentAttackResult.damage} damage to ${playerPokemonName}!`,
            type: 'damage-report'
          }
        ]);
        
        // Check if player fainted
        if (newPlayerHealth[activePlayerPokemonIndex].current <= 0) {
          setBattleLog(prev => [
            ...prev,
            {
              message: `${playerPokemonName} fainted!`,
              type: 'faint'
            }
          ]);
          
          // Check if all player Pokémon have fainted
          if (checkTeamFainted(newPlayerHealth)) {
            // End battle with opponent victory
            endBattle('opponent');
            return;
          } else {
            // Open switch modal to select next Pokémon
            setIsSwitching(true);
            setShowSwitchModal(true);
            return;
          }
        }
        
        // Back to player's turn
        setIsPlayerTurn(true);
      }, 1500);
      
      // Clean up timer if component unmounts or battle ends
      return () => clearTimeout(timer);
    }
  };

  // Find next non-fainted Pokémon
  const findNextActivePokemon = (healthObj, currentIndex) => {
    const indices = Object.keys(healthObj).map(Number);
    for (let i = 0; i < indices.length; i++) {
      const idx = (currentIndex + i + 1) % indices.length;
      if (!healthObj[idx].fainted) {
        return idx;
      }
    }
    return -1; // All Pokémon fainted
  };

  // Handle player switching Pokémon
  const handleSwitchPokemon = (index) => {
    if (battleEnded || (!isSwitching && !isPlayerTurn)) return;
    
    const playerPokemon = playerTeam.pokemons[activePlayerPokemonIndex];
    const newPlayerPokemon = playerTeam.pokemons[index];
    
    const playerPokemonName = playerPokemon.nickname || 
                              playerPokemon.details?.name || 
                              `Pokemon #${playerPokemon.id}`;
                              
    const newPlayerPokemonName = newPlayerPokemon.nickname || 
                                newPlayerPokemon.details?.name || 
                                `Pokemon #${newPlayerPokemon.id}`;
    
    // Switch the active Pokémon
    setActivePlayerPokemonIndex(index);
    
    // Add to battle log
    setBattleLog(prev => [
      ...prev,
      {
        message: `${playerPokemonName}, come back!`,
        type: 'switch'
      },
      {
        message: `Go, ${newPlayerPokemonName}!`,
        type: 'switch'
      }
    ]);
    
    // Close modal
    setShowSwitchModal(false);
    
    // If switching was forced (due to fainting), opponent gets a free turn
    if (isSwitching) {
      setIsSwitching(false);
      setIsPlayerTurn(false);
      
      // Opponent's turn (after a delay)
      const timer = setTimeout(() => {
        if (battleEnded || battlePhase !== 'battle') return; // Safety check
        
        const opponentPokemon = opponentTeam.pokemons[activeOpponentPokemonIndex];
        
        // Choose a random move for the opponent
        let opponentMove;
        const opponentMoves = opponentPokemon.moves || [];
        
        if (opponentMoves.length > 0) {
          opponentMove = opponentMoves[Math.floor(Math.random() * opponentMoves.length)];
        } else {
          // Fallback to a default move if no moves available
          opponentMove = {
            name: 'tackle',
            power: 40,
            pp: 35,
            type: { name: 'normal' },
            damage_class: { name: 'physical' }
          };
        }
        
        const opponentAttackResult = calculateDamage(
          opponentPokemon, 
          {
            ...newPlayerPokemon.details,
            level: newPlayerPokemon.level || 50
          }, 
          opponentMove
        );
        
        const opponentPokemonName = opponentPokemon.name || 
                                    `Pokemon #${opponentPokemon.id}`;
        
        // Update player health
        const newPlayerHealth = { ...playerHealth };
        newPlayerHealth[index].current = Math.max(
          0, 
          newPlayerHealth[index].current - opponentAttackResult.damage
        );
        
        // Check if player fainted
        if (newPlayerHealth[index].current <= 0) {
          newPlayerHealth[index].fainted = true;
        }
        
        setPlayerHealth(newPlayerHealth);
        
        // Add to battle log
        const opponentEffectivenessMessage = getEffectivenessMessage(opponentAttackResult.typeEffectiveness);
        const opponentMoveType = opponentMove.type?.name || 'normal';
        
        setBattleLog(prev => [
          ...prev,
          {
            message: `${opponentPokemonName} used ${(opponentMove.name || 'Unknown Move').toUpperCase()}!`,
            type: 'opponent-move',
            moveType: opponentMoveType,
            damage: opponentAttackResult.damage
          }
        ]);
        
        if (opponentEffectivenessMessage) {
          setBattleLog(prev => [
            ...prev,
            {
              message: opponentEffectivenessMessage,
              type: 'effectiveness',
              effectiveness: opponentAttackResult.typeEffectiveness
            }
          ]);
        }
        
        if (opponentAttackResult.critical) {
          setBattleLog(prev => [
            ...prev,
            {
              message: "A CRITICAL HIT! Extra damage dealt!",
              type: 'critical'
            }
          ]);
        }
        
        // Add damage report
        setBattleLog(prev => [
          ...prev,
          {
            message: `Dealt ${opponentAttackResult.damage} damage to ${newPlayerPokemonName}!`,
            type: 'damage-report'
          }
        ]);
        
        // Check if player fainted
        if (newPlayerHealth[index].current <= 0) {
          setBattleLog(prev => [
            ...prev,
            {
              message: `${newPlayerPokemonName} fainted!`,
              type: 'faint'
            }
          ]);
          
          // Check if all player Pokémon have fainted
          if (checkTeamFainted(newPlayerHealth)) {
            // End battle with opponent victory
            endBattle('opponent');
            return;
          } else {
            // Open switch modal to select next Pokémon
            setIsSwitching(true);
            setShowSwitchModal(true);
            return;
          }
        }
        
        // Back to player's turn
        setIsPlayerTurn(true);
      }, 1500);
      
      // Clean up timer if component unmounts or battle ends
      return () => clearTimeout(timer);
    } else {
      // If voluntary switch, player loses their turn
      setIsPlayerTurn(false);
      
      // Opponent's turn (after a delay)
      const timer = setTimeout(() => {
        if (battleEnded || battlePhase !== 'battle') return; // Safety check
        
        const opponentPokemon = opponentTeam.pokemons[activeOpponentPokemonIndex];
        
        // Choose a random move for the opponent
        let opponentMove;
        const opponentMoves = opponentPokemon.moves || [];
        
        if (opponentMoves.length > 0) {
          opponentMove = opponentMoves[Math.floor(Math.random() * opponentMoves.length)];
        } else {
          // Fallback to a default move if no moves available
          opponentMove = {
            name: 'tackle',
            power: 40,
            pp: 35,
            type: { name: 'normal' },
            damage_class: { name: 'physical' }
          };
        }
        
        const opponentAttackResult = calculateDamage(
          opponentPokemon, 
          {
            ...newPlayerPokemon.details,
            level: newPlayerPokemon.level || 50
          }, 
          opponentMove
        );
        
        const opponentPokemonName = opponentPokemon.name || 
                                    `Pokemon #${opponentPokemon.id}`;
        
        // Update player health
        const newPlayerHealth = { ...playerHealth };
        newPlayerHealth[index].current = Math.max(
          0, 
          newPlayerHealth[index].current - opponentAttackResult.damage
        );
        
        if (newPlayerHealth[index].current <= 0) {
          newPlayerHealth[index].fainted = true;
        }
        
        setPlayerHealth(newPlayerHealth);
        
        // Add to battle log
        const opponentEffectivenessMessage = getEffectivenessMessage(opponentAttackResult.typeEffectiveness);
        const opponentMoveType = opponentMove.type?.name || 'normal';
        
        setBattleLog(prev => [
          ...prev,
          {
            message: `${opponentPokemonName} used ${(opponentMove.name || 'Unknown Move').toUpperCase()}!`,
            type: 'opponent-move',
            moveType: opponentMoveType,
            damage: opponentAttackResult.damage
          }
        ]);
        
        if (opponentEffectivenessMessage) {
          setBattleLog(prev => [
            ...prev,
            {
              message: opponentEffectivenessMessage,
              type: 'effectiveness',
              effectiveness: opponentAttackResult.typeEffectiveness
            }
          ]);
        }
        
        if (opponentAttackResult.critical) {
          setBattleLog(prev => [
            ...prev,
            {
              message: "A CRITICAL HIT! Extra damage dealt!",
              type: 'critical'
            }
          ]);
        }
        
        // Add damage report
        setBattleLog(prev => [
          ...prev,
          {
            message: `Dealt ${opponentAttackResult.damage} damage to ${newPlayerPokemonName}!`,
            type: 'damage-report'
          }
        ]);
        
        // Check if player fainted
        if (newPlayerHealth[index].current <= 0) {
          setBattleLog(prev => [
            ...prev,
            {
              message: `${newPlayerPokemonName} fainted!`,
              type: 'faint'
            }
          ]);
          
          if (checkTeamFainted(newPlayerHealth)) {
            endBattle('opponent');
            return;
          } else {
            setIsSwitching(true);
            setShowSwitchModal(true);
            return;
          }
        }
        
        // Back to player's turn
        setIsPlayerTurn(true);
      }, 1500);
      
      // Clean up timer if component unmounts or battle ends
      return () => clearTimeout(timer);
    }
  };

  // End battle
  const endBattle = async (winner) => {
    setBattleEnded(true);
    setBattleWinner(winner);
    
    // Count remaining Pokémon
    const playerRemaining = Object.values(playerHealth).filter(health => !health.fainted).length;
    const opponentRemaining = Object.values(opponentHealth).filter(health => !health.fainted).length;
    
    // Create battle result
    const result = {
      winner,
      playerRemaining,
      opponentRemaining
    };
    
    setBattleResult(result);
    
    // Add final result to battle log
    setBattleLog(prev => [
      ...prev,
      {
        message: winner === 'player' 
          ? `${playerTeam.name} wins the battle!`
          : `${opponentTeam.name} wins the battle!`,
        type: winner === 'player' ? 'win' : 'lose'
      }
    ]);
    
    // After a delay, show the result screen
    setTimeout(async () => {
      setBattlePhase('result');
      
      // Record battle in history
      try {
        await addBattleToHistory({
          type: 'team',
          playerTeam: {
            id: playerTeam.id,
            name: playerTeam.name,
            pokemons: playerTeam.pokemons.map(p => ({
              id: p.id,
              name: p.details?.name || p.nickname || `Pokemon #${p.id}`,
              level: p.level || 50
            }))
          },
          opponentTeam: {
            id: opponentTeam.id,
            name: opponentTeam.name,
            pokemons: opponentTeam.pokemons.map(p => ({
              id: p.id,
              name: p.name || `Pokemon #${p.id}`,
              level: p.level || 50
            }))
          },
          winner: winner === 'player' ? 'player' : 'opponent',
          difficulty,
          battleLog
        });
      } catch (err) {
        console.error('Error recording battle history:', err);
      }
    }, 2000);
  };

  // Reset battle while preserving team ID
  const resetBattle = () => {
    setBattlePhase('selection');
    setOpponentTeam(null);
    setBattleLog([]);
    setBattleResult(null);
    setPlayerHealth({});
    setOpponentHealth({});
    setBattleEnded(false);
    setBattleWinner(null);
    setActivePlayerPokemonIndex(0);
    setActiveOpponentPokemonIndex(0);
    setIsPlayerTurn(true);
    setIsSwitching(false);
    setShowSwitchModal(false);
    
    // Preserve player team when resetting
    if (playerTeam) {
      navigate(`/team-battle?team=${playerTeam.id}`);
    } else {
      navigate('/team-battle');
    }
  };
  
  // Add a Pokémon to the custom opponent team
  const addToCustomTeam = () => {
    if (!playerTeam) {
      setError('Please select your team first')
      return
    }
    
    // Navigate to pokedex with team ID and custom parameters
    let url = `/pokedex?selectFor=opponentTeam&team=${playerTeam.id}`
    
    // Add any existing opponent Pokémon as URL parameters
    if (customOpponentTeam.length > 0) {
      customOpponentTeam.forEach(pokemon => {
        url += `&opponentPokemon=${pokemon.id}`
      })
    }
    
    navigate(url)
  }
  
  // Remove a Pokémon from the custom opponent team
  const removeFromCustomTeam = (index) => {
    setCustomOpponentTeam(prevTeam => prevTeam.filter((_, i) => i !== index))
  }
  
  // Use the custom team as the opponent team
  const useCustomTeamAsOpponent = () => {
    if (customOpponentTeam.length === 0) {
      setError('Custom team must have at least one Pokémon.')
      return
    }
    
    setOpponentTeam({
      id: 'custom-team',
      name: 'Custom Opponent Team',
      pokemons: customOpponentTeam.map(pokemon => ({
        ...pokemon,
        // Ensure these critical properties exist
        stats: pokemon.stats || [
          { base_stat: 60, stat: { name: 'hp' } },
          { base_stat: 60, stat: { name: 'attack' } },
          { base_stat: 60, stat: { name: 'defense' } },
          { base_stat: 60, stat: { name: 'special-attack' } },
          { base_stat: 60, stat: { name: 'special-defense' } },
          { base_stat: 60, stat: { name: 'speed' } }
        ],
        types: pokemon.types || [{ type: { name: 'normal' } }],
        moves: pokemon.moves && pokemon.moves.length > 0 ? pokemon.moves : [{
          name: 'tackle',
          power: 40,
          pp: 35,
          type: { name: 'normal' },
          damage_class: { name: 'physical' }
        }]
      }))
    })
    
    setShowCustomTeamModal(false)
  }
  
  // Clear opponent team while preserving player team
  const clearOpponentTeam = () => {
    setOpponentTeam(null)
    setCustomOpponentTeam([])
    
    // Preserve team ID in URL when clearing opponent
    if (playerTeam) {
      const url = new URL(window.location.href)
      url.search = `team=${playerTeam.id}`
      navigate(url.toString())
    } else {
      navigate('/team-battle')
    }
  }

  // Health bar color based on remaining HP percentage
  const getHealthColor = (current, max) => {
    const percentage = (current / max) * 100;
    if (percentage > 50) return 'bg-green-500';
    if (percentage > 20) return 'bg-yellow-500';
    return 'bg-red-500';
  };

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

  // Get Pokémon types
  const getPokemonTypes = (pokemon, isPlayer) => {
    if (isPlayer) {
      return pokemon?.details?.types || [];
    } else {
      return pokemon?.types || [];
    }
  };

  // Get Pokémon moves
  const getPokemonMovesList = (pokemon, isPlayer) => {
    let moves = [];
    
    if (isPlayer) {
      // For player Pokémon, get moves from details
      if (pokemon?.details?.moves) {
        // If moves are in the details, they should be in the correct format
        moves = pokemon.details.moves;
      } else if (pokemon?.moves) {
        // If moves are in the main object, they might need formatting
        moves = pokemon.moves.map(move => {
          if (typeof move === 'string') {
            return {
              name: move,
              power: 40,
              pp: 30,
              type: { name: 'normal' },
              damage_class: { name: 'physical' }
            };
          }
          return move;
        });
      }
    } else {
      // For opponent Pokémon, get moves directly
      if (pokemon?.moves) {
        moves = pokemon.moves.map(move => {
          if (typeof move === 'string') {
            return {
              name: move,
              power: 40,
              pp: 30,
              type: { name: 'normal' },
              damage_class: { name: 'physical' }
            };
          }
          return move;
        });
      }
    }
    
    // Make sure each move has required properties
    const validatedMoves = moves.map(move => {
      // Ensure the move has all required properties
      return {
        name: move.name || move.move?.name || 'tackle',
        power: move.power || move.move?.power || 40,
        pp: move.pp || move.move?.pp || 30,
        type: move.type || move.move?.type || { name: 'normal' },
        damage_class: move.damage_class || move.move?.damage_class || { name: 'physical' }
      };
    }).slice(0, 4);  // Limit to 4 moves max
    
    // If no moves, add a default tackle
    if (validatedMoves.length === 0) {
      validatedMoves.push({
        name: 'tackle',
        power: 40,
        pp: 35,
        type: { name: 'normal' },
        damage_class: { name: 'physical' }
      });
    }
    
    return validatedMoves;
  };

  // Render selection screen
  const renderSelectionScreen = () => {
    return (
      <div className="px-4">
        <h1 className="text-3xl font-bold text-white mb-6 flex items-center">
          <Users size={28} className="text-[#de9c29] mr-3" />
          Team Battle
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Player team selection */}
          <div className="bg-gray-800 rounded-lg p-6 pixel-borders">
            <h2 className="text-xl font-bold text-white mb-4">Your Team</h2>

            {playerTeam ? (
              <div>
                <div className="flex items-center mb-4">
                  <h3 className="text-lg font-semibold text-white mr-2">
                    {playerTeam.name}
                  </h3>
                  <span className="text-gray-400 text-sm">
                    ({playerTeam.pokemons.length}/6)
                  </span>
                </div>

                {playerTeam.pokemons.length > 0 ? (
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {playerTeam.pokemons.map((pokemon, index) => (
                      <div 
                        key={`${pokemon.id}-${index}`}
                        className="bg-gray-700 rounded-lg p-2 text-center"
                      >
                        <div className="w-16 h-16 mx-auto relative">
                          <img
                            src={pokemon.details?.sprites?.front_default || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
                            alt={pokemon.nickname || pokemon.details?.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="text-xs text-white mt-1 capitalize">
                          {pokemon.nickname || pokemon.details?.name}
                        </div>
                        <div className="text-xs text-gray-400">
                          Lv. {pokemon.level}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 bg-gray-700 rounded-lg mb-4">
                    <p className="text-gray-400">No Pokémon in this team</p>
                  </div>
                )}

                <button
                  onClick={() => {
                    setPlayerTeam(null)
                    navigate('/team-battle')
                  }}
                  className="text-sm text-[#de9c29] hover:underline"
                >
                  Change Team
                </button>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-400 mb-4">Select your team</p>
                <button 
                  onClick={() => navigate('/teams')}
                  className="bg-[#004aad] text-white px-4 py-2 rounded-md"
                >
                  Choose Team
                </button>
              </div>
            )}
          </div>

          {/* Opponent team selection */}
          <div className="bg-gray-800 rounded-lg p-6 pixel-borders">
            <h2 className="text-xl font-bold text-white mb-4">Opponent Team</h2>

            {opponentTeam ? (
              <div>
                <div className="flex items-center mb-4">
                  <h3 className="text-lg font-semibold text-white mr-2">
                    {opponentTeam.name}
                  </h3>
                  <span className="text-gray-400 text-sm">
                    ({opponentTeam.pokemons.length} Pokémon)
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4">
                  {opponentTeam.pokemons.map((pokemon, index) => (
                    <div 
                      key={`${pokemon.id}-${index}`}
                      className="bg-gray-700 rounded-lg p-2 text-center"
                    >
                      <div className="w-16 h-16 mx-auto relative">
                        <img
                          src={pokemon.sprites?.front_default || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
                          alt={pokemon.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="text-xs text-white mt-1 capitalize">
                        {pokemon.name}
                      </div>
                      <div className="text-xs text-gray-400">
                        Lv. {pokemon.level || 50}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={generateRandomOpponent}
                    className="text-sm text-[#de9c29] hover:underline"
                  >
                    Generate Another
                  </button>
                  
                  <button
                    onClick={clearOpponentTeam}
                    className="text-sm text-red-400 hover:underline"
                  >
                    Clear Team
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="text-center py-4 mb-4">
                  <p className="text-gray-400 mb-4">Choose an opponent team</p>
                  
                  <div className="flex flex-col sm:flex-row justify-center space-y-3 sm:space-y-0 sm:space-x-3 mb-6">
                    <button 
                      onClick={generateRandomOpponent}
                      className="bg-[#004aad] text-white px-4 py-2 rounded-md flex items-center justify-center"
                      disabled={!playerTeam}
                    >
                      <RefreshCw size={16} className="mr-2" />
                      Random Team
                    </button>
                    
                    <button 
                      onClick={() => setShowCustomTeamModal(true)}
                      className="bg-[#de9c29] text-white px-4 py-2 rounded-md flex items-center justify-center"
                      disabled={!playerTeam}
                    >
                      <Plus size={16} className="mr-2" />
                      Build Custom Team
                    </button>
                  </div>
                  
                  <div className="flex justify-center space-x-4">
                    <button 
                      onClick={() => setOpponentTeamSize(3)}
                      className={`py-2 px-4 rounded-md ${
                        opponentTeamSize === 3
                          ? 'bg-[#de9c29] text-white'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      3 Pokémon
                    </button>
                    <button 
                      onClick={() => setOpponentTeamSize(6)}
                      className={`py-2 px-4 rounded-md ${
                        opponentTeamSize === 6
                          ? 'bg-[#de9c29] text-white'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      6 Pokémon
                    </button>
                  </div>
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
            disabled={!playerTeam || !opponentTeam || playerTeam?.pokemons.length === 0 || opponentTeam?.pokemons.length === 0}
            className={`py-3 px-8 rounded-md text-lg font-bold ${
              playerTeam && opponentTeam && playerTeam?.pokemons.length > 0 && opponentTeam?.pokemons.length > 0
                ? 'bg-[#004aad] text-white hover:bg-[#003a8a]'
                : 'bg-gray-700 text-gray-500 cursor-not-allowed'
            }`}
          >
            Start Team Battle
          </button>
        </div>
        
        {/* Custom Team Builder Modal */}
        {showCustomTeamModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 px-4">
            <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full pixel-borders">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-white">Build Custom Opponent Team</h3>
                <button 
                  onClick={() => setShowCustomTeamModal(false)}
                  className="p-1 bg-gray-700 rounded-full text-gray-400 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>
              
              {/* Current team */}
              <div className="mb-6">
                <h4 className="text-white font-medium mb-2">Current Team ({customOpponentTeam.length}/6)</h4>
                
                {customOpponentTeam.length > 0 ? (
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {customOpponentTeam.map((pokemon, index) => (
                      <div 
                        key={`custom-${pokemon.id}-${index}`}
                        className="bg-gray-700 rounded-lg p-2 text-center relative"
                      >
                        <button
                          onClick={() => removeFromCustomTeam(index)}
                          className="absolute -top-2 -right-2 p-1 bg-red-500 rounded-full text-white"
                          aria-label="Remove Pokémon"
                        >
                          <X size={12} />
                        </button>
                        
                        <div className="w-16 h-16 mx-auto">
                          <img
                            src={pokemon.sprites?.front_default || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
                            alt={pokemon.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="text-xs text-white mt-1 capitalize">
                          {pokemon.name}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 bg-gray-700 rounded-lg mb-4">
                    <p className="text-gray-400">No Pokémon in team yet</p>
                  </div>
                )}
              </div>
              
              <div className="flex flex-col space-y-3">
                <button
                  onClick={addToCustomTeam}
                  disabled={customOpponentTeam.length >= 6}
                  className={`py-2 px-4 rounded-md flex items-center justify-center ${
                    customOpponentTeam.length < 6
                      ? 'bg-[#de9c29] text-white'
                      : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <Plus size={16} className="mr-2" />
                  Add Pokémon from Pokédex
                </button>
                
                <button
                  onClick={useCustomTeamAsOpponent}
                  disabled={customOpponentTeam.length === 0}
                  className={`py-2 px-4 rounded-md ${
                    customOpponentTeam.length > 0
                      ? 'bg-[#004aad] text-white'
                      : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  Use This Team
                </button>
                
                <button
                  onClick={() => setShowCustomTeamModal(false)}
                  className="py-2 px-4 rounded-md bg-gray-700 text-white"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  // Render battle screen
  const renderBattleScreen = () => {
    if (!playerTeam || !opponentTeam) return null;
    
    // Get the active Pokémon
    const playerPokemon = playerTeam.pokemons[activePlayerPokemonIndex];
    const opponentPokemon = opponentTeam.pokemons[activeOpponentPokemonIndex];
    
    // Get Pokemon names
    const playerPokemonName = playerPokemon?.nickname || 
                              playerPokemon?.details?.name || 
                              `Pokemon #${playerPokemon?.id}`;
    
    const opponentPokemonName = opponentPokemon?.name || 
                                `Pokemon #${opponentPokemon?.id}`;
    
    // Get Pokemon types
    const playerTypes = getPokemonTypes(playerPokemon, true);
    const opponentTypes = getPokemonTypes(opponentPokemon, false);
    
    // Get Pokemon moves for the player
    const playerMoves = getPokemonMovesList(playerPokemon, true);

    return (
      <div className="px-4">
        <div className="relative mb-8 pt-8 px-4 pb-4 bg-gray-800 rounded-lg pixel-borders overflow-hidden min-h-[400px]">
          {/* Battle background with dynamic battle animations */}
          <div className="absolute inset-0 opacity-10 bg-gradient-to-b from-[#004aad] to-[#de9c29]"></div>
          
          {/* Dynamic battle effect */}
          {!isPlayerTurn && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ 
                opacity: [0, 0.1, 0.2, 0.1, 0],
                scale: [1, 1.05, 1.1, 1.05, 1]
              }}
              transition={{ duration: 1.5, repeat: Infinity, repeatType: "loop" }}
              className="absolute inset-0 bg-[#de9c29] rounded-lg"
            />
          )}
          {isPlayerTurn && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ 
                opacity: [0, 0.1, 0.2, 0.1, 0],
                scale: [1, 1.05, 1.1, 1.05, 1]
              }}
              transition={{ duration: 1.5, repeat: Infinity, repeatType: "loop" }}
              className="absolute inset-0 bg-[#004aad] rounded-lg"
            />
          )}
          
          {/* Opponent */}
          <div className="flex justify-between items-center mb-8 relative z-10">
            <div className="flex-1">
              <div className="flex items-center mb-2">
                <h3 className="text-lg font-bold text-white capitalize mr-2">
                  {opponentPokemonName}
                </h3>
                <span className="text-xs text-gray-400">Lv{opponentPokemon?.level || 50}</span>
              </div>
              
              <div className="w-full bg-gray-700 rounded-full h-3 mb-1">
                <div 
                  className={`${getHealthColor(
                    opponentHealth[activeOpponentPokemonIndex]?.current || 0,
                    opponentHealth[activeOpponentPokemonIndex]?.max || 1
                  )} h-3 rounded-full transition-all duration-500`}
                  style={{ width: `${Math.max(0, ((opponentHealth[activeOpponentPokemonIndex]?.current || 0) / (opponentHealth[activeOpponentPokemonIndex]?.max || 1)) * 100)}%` }}
                ></div>
              </div>
              
              <div className="flex justify-between text-xs">
                <span className="text-gray-300">
                  HP: {opponentHealth[activeOpponentPokemonIndex]?.current || 0}/{opponentHealth[activeOpponentPokemonIndex]?.max || 0}
                </span>
                <div className="flex space-x-1">
                  {opponentTypes.map(typeInfo => (
                    <span 
                      key={typeInfo.type.name}
                      className={`${typeColors[typeInfo.type.name] || 'bg-gray-500'} px-1 rounded text-white capitalize`}
                    >
                      {typeInfo.type.name}
                    </span>
                  ))}
                </div>
              </div>
              
              {/* Enhanced opponent team indicators */}
              <div className="flex mt-2 space-x-1">
                {Object.keys(opponentHealth).map((idx) => {
                  const healthPercentage = (opponentHealth[idx].current / opponentHealth[idx].max) * 100;
                  const isActive = Number(idx) === activeOpponentPokemonIndex;
                  const isFainted = opponentHealth[idx].fainted;
                  
                  // Determine health color based on percentage
                  let healthColor = 'bg-green-500';
                  if (healthPercentage <= 20) healthColor = 'bg-red-500';
                  else if (healthPercentage <= 50) healthColor = 'bg-yellow-500';
                  
                  return (
                    <motion.div 
                      key={idx}
                      animate={{ 
                        scale: isActive ? [1, 1.2, 1] : 1,
                        rotate: isFainted ? 45 : 0
                      }}
                      transition={{ 
                        scale: { duration: 2, repeat: isActive ? Infinity : 0 },
                        rotate: { duration: 0.3 }
                      }}
                      className={`w-4 h-4 rounded-full flex items-center justify-center 
                        ${isFainted ? 'bg-gray-700' : 'bg-gray-600'} 
                        ${isActive ? 'ring-2 ring-white' : ''}`}
                    >
                      {!isFainted && (
                        <div 
                          className={`w-2 h-2 rounded-full ${healthColor}`}
                          style={{ opacity: healthPercentage / 100 }}
                        />
                      )}
                      {isFainted && (
                        <div className="w-2 h-0.5 bg-red-500" />
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
            
            <div className="w-24 h-24 ml-4 relative">
              <img 
                src={opponentPokemon?.sprites?.front_default || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${opponentPokemon?.id || 1}.png`}
                alt={opponentPokemonName}
                className="w-full h-full object-contain"
              />
              
              {/* Attack animation with type-based effect */}
              {!isPlayerTurn && (
                <>
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: [0, 1.5, 0], opacity: [0, 1, 0] }}
                    transition={{ duration: 0.8 }}
                    className={`absolute inset-0 ${
                      opponentPokemon?.types?.[0]?.type?.name 
                        ? typeColors[opponentPokemon.types[0].type.name] || 'bg-white' 
                        : 'bg-white'
                    } rounded-full`}
                  ></motion.div>
                  <motion.div
                    initial={{ x: 0 }}
                    animate={{ x: [-5, 5, -3, 3, 0] }}
                    transition={{ duration: 0.3, delay: 0.1 }}
                    className="absolute inset-0"
                  >
                    <img 
                      src={opponentPokemon?.sprites?.front_default || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${opponentPokemon?.id || 1}.png`}
                      alt={opponentPokemonName}
                      className="w-full h-full object-contain"
                    />
                  </motion.div>
                </>
              )}
            </div>
          </div>
          
          {/* Player */}
          <div className="flex justify-between items-center relative z-10">
            <div className="w-24 h-24 mr-4 relative">
              <img 
                src={playerPokemon?.details?.sprites?.back_default || 
                     playerPokemon?.details?.sprites?.front_default || 
                     `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/${playerPokemon?.id || 1}.png`}
                alt={playerPokemonName}
                className="w-full h-full object-contain"
              />
              
              {/* Attack animation with type-based effect and movement */}
              {isPlayerTurn && selectedMove && (
                <>
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: [0, 1.5, 0], opacity: [0, 1, 0] }}
                    transition={{ duration: 0.8 }}
                    className={`absolute inset-0 ${
                      selectedMove?.type?.name 
                        ? typeColors[selectedMove.type.name] || 'bg-white' 
                        : 'bg-white'
                    } rounded-full`}
                  ></motion.div>
                  <motion.div
                    initial={{ x: 0 }}
                    animate={{ x: [5, -5, 3, -3, 0] }}
                    transition={{ duration: 0.3, delay: 0.1 }}
                    className="absolute inset-0"
                  >
                    <img 
                      src={playerPokemon?.details?.sprites?.back_default || 
                           playerPokemon?.details?.sprites?.front_default || 
                           `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/${playerPokemon?.id || 1}.png`}
                      alt={playerPokemonName}
                      className="w-full h-full object-contain"
                    />
                  </motion.div>
                </>
              )}
            </div>
            
            <div className="flex-1">
              <div className="flex items-center mb-2">
                <h3 className="text-lg font-bold text-white capitalize mr-2">
                  {playerPokemonName}
                </h3>
                <span className="text-xs text-gray-400">Lv{playerPokemon?.level || 50}</span>
              </div>
              
              <div className="w-full bg-gray-700 rounded-full h-3 mb-1">
                <div 
                  className={`${getHealthColor(
                    playerHealth[activePlayerPokemonIndex]?.current || 0,
                    playerHealth[activePlayerPokemonIndex]?.max || 1
                  )} h-3 rounded-full transition-all duration-500`}
                  style={{ width: `${Math.max(0, ((playerHealth[activePlayerPokemonIndex]?.current || 0) / (playerHealth[activePlayerPokemonIndex]?.max || 1)) * 100)}%` }}
                ></div>
              </div>
              
              <div className="flex justify-between text-xs">
                <span className="text-gray-300">
                  HP: {playerHealth[activePlayerPokemonIndex]?.current || 0}/{playerHealth[activePlayerPokemonIndex]?.max || 0}
                </span>
                <div className="flex space-x-1">
                  {playerTypes.map(typeInfo => (
                    <span 
                      key={typeInfo.type.name}
                      className={`${typeColors[typeInfo.type.name] || 'bg-gray-500'} px-1 rounded text-white capitalize`}
                    >
                      {typeInfo.type.name}
                    </span>
                  ))}
                </div>
              </div>
              
              {/* Enhanced player team indicators */}
              <div className="flex mt-2 space-x-1 justify-end">
                {Object.keys(playerHealth).map((idx) => {
                  const healthPercentage = (playerHealth[idx].current / playerHealth[idx].max) * 100;
                  const isActive = Number(idx) === activePlayerPokemonIndex;
                  const isFainted = playerHealth[idx].fainted;
                  
                  // Determine health color based on percentage
                  let healthColor = 'bg-green-500';
                  if (healthPercentage <= 20) healthColor = 'bg-red-500';
                  else if (healthPercentage <= 50) healthColor = 'bg-yellow-500';
                  
                  return (
                    <motion.div 
                      key={idx}
                      animate={{ 
                        scale: isActive ? [1, 1.2, 1] : 1,
                        rotate: isFainted ? 45 : 0
                      }}
                      transition={{ 
                        scale: { duration: 2, repeat: isActive ? Infinity : 0 },
                        rotate: { duration: 0.3 }
                      }}
                      className={`w-4 h-4 rounded-full flex items-center justify-center 
                        ${isFainted ? 'bg-gray-700' : 'bg-gray-600'} 
                        ${isActive ? 'ring-2 ring-white' : ''}`}
                    >
                      {!isFainted && (
                        <div 
                          className={`w-2 h-2 rounded-full ${healthColor}`}
                          style={{ opacity: healthPercentage / 100 }}
                        />
                      )}
                      {isFainted && (
                        <div className="w-2 h-0.5 bg-red-500" />
                      )}
                    </motion.div>
                  );
                })}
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
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                    className={`mb-2 p-1 rounded ${
                      entry.type === 'player-move' ? 'bg-[#004aad]/10 text-[#004aad] font-medium' :
                      entry.type === 'opponent-move' ? 'bg-[#de9c29]/10 text-[#de9c29] font-medium' :
                      entry.type === 'effectiveness' ? 'bg-green-400/10 text-green-400' :
                      entry.type === 'critical' ? 'bg-yellow-400/10 text-yellow-400 font-bold' :
                      entry.type === 'faint' ? 'bg-red-500/10 text-red-500 font-medium' :
                      entry.type === 'switch' ? 'bg-purple-400/10 text-purple-400' :
                      entry.type === 'win' ? 'bg-green-500/20 text-green-500 font-bold' :
                      entry.type === 'lose' ? 'bg-red-500/20 text-red-500 font-bold' :
                      entry.type === 'damage-report' ? 'text-gray-300 italic' :
                      'text-white'
                    }`}
                  >
                    <div className="flex items-center">
                      {entry.type === 'player-move' && (
                        <div className={`w-2 h-2 rounded-full mr-2 ${typeColors[entry.moveType] || 'bg-gray-400'}`}></div>
                      )}
                      {entry.type === 'opponent-move' && (
                        <div className={`w-2 h-2 rounded-full mr-2 ${typeColors[entry.moveType] || 'bg-gray-400'}`}></div>
                      )}
                      {entry.type === 'critical' && (
                        <motion.span 
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 0.5, repeat: 2 }}
                          className="mr-1">⚡</motion.span>
                      )}
                      {entry.type === 'effectiveness' && entry.effectiveness > 1 && (
                        <span className="mr-1">🎯</span>
                      )}
                      {entry.type === 'effectiveness' && entry.effectiveness < 1 && (
                        <span className="mr-1">🛡️</span>
                      )}
                      {entry.type === 'faint' && (
                        <span className="mr-1">💥</span>
                      )}
                      {entry.type === 'win' && (
                        <span className="mr-1">🏆</span>
                      )}
                      {entry.type === 'lose' && (
                        <span className="mr-1">😓</span>
                      )}
                      {entry.message}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        {/* Move selection with enhanced UI */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          {playerMoves.map((move, index) => {
            const moveType = move.type?.name || 'normal';
            const movePower = move.power || '—';
            
            return (
              <motion.button
                key={index}
                whileHover={{ scale: isPlayerTurn && !battleEnded ? 1.03 : 1 }}
                whileTap={{ scale: isPlayerTurn && !battleEnded ? 0.97 : 1 }}
                onClick={() => handleMoveSelect(move)}
                disabled={!isPlayerTurn || battleEnded}
                className={`relative py-3 px-4 rounded-lg text-white text-left overflow-hidden ${
                  isPlayerTurn && !battleEnded
                    ? `${typeColors[moveType] || 'bg-gray-700'} hover:brightness-110`
                    : 'bg-gray-700 opacity-50 cursor-not-allowed'
                }`}
              >
                {/* Animated background for available moves */}
                {isPlayerTurn && !battleEnded && (
                  <motion.div 
                    className="absolute inset-0 bg-white opacity-0"
                    animate={{ opacity: [0, 0.1, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                )}
                
                <div className="relative z-10">
                  <div className="flex justify-between items-center">
                    <span className="font-medium capitalize">{(move.name || 'Unknown Move').replace(/-/g, ' ')}</span>
                    <span className={`text-xs ${typeColors[moveType]} bg-black/30 px-2 py-1 rounded-full capitalize flex items-center`}>
                      {movePower !== '—' && (
                        <span className="inline-block w-2 h-2 bg-white rounded-full mr-1"></span>
                      )}
                      {moveType}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs mt-2">
                    <div className="flex items-center">
                      <span className="bg-black/20 rounded px-1 py-0.5">Power: {movePower}</span>
                    </div>
                    <div>
                      <span className="bg-black/20 rounded px-1 py-0.5">PP: {move.pp || '—'}</span>
                    </div>
                  </div>
                  
                  {/* Move category indicator */}
                  <div className="absolute bottom-1 right-1">
                    {move.damage_class?.name === 'physical' && (
                      <span className="text-xs bg-red-500/70 px-1 rounded text-white">P</span>
                    )}
                    {move.damage_class?.name === 'special' && (
                      <span className="text-xs bg-blue-500/70 px-1 rounded text-white">S</span>
                    )}
                    {move.damage_class?.name === 'status' && (
                      <span className="text-xs bg-purple-500/70 px-1 rounded text-white">St</span>
                    )}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
        
        {/* Battle controls */}
        <div className="flex justify-center space-x-4 mb-6">
          <button
            onClick={() => setShowSwitchModal(true)}
            disabled={!isPlayerTurn || battleEnded}
            className={`py-2 px-4 rounded-md ${
              isPlayerTurn && !battleEnded
                ? 'bg-[#004aad] text-white hover:bg-[#003a8a]'
                : 'bg-gray-700 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Repeat size={16} className="inline mr-1" /> Switch Pokémon
          </button>
          
          <button
            onClick={resetBattle}
            className="bg-red-500 text-white py-2 px-4 rounded-md hover:bg-red-600 transition-colors"
          >
            Flee Battle
          </button>
        </div>
        
        {/* Enhanced Battle Status UI */}
        <div className={`bg-gray-800 rounded-lg p-4 pixel-borders ${isPlayerTurn ? 'border-[#004aad]' : 'border-[#de9c29]'}`}>
          <div className="flex justify-between items-center">
            <div>
              <div className={`text-xl font-bold ${isPlayerTurn ? 'text-[#004aad]' : 'text-[#de9c29]'}`}>
                {battleEnded ? "Battle ended" : (isPlayerTurn ? "Your turn" : "Opponent's turn")}
              </div>
              <div className="text-sm text-gray-400 mt-1">
                {battleEnded 
                  ? (battleWinner === 'player' ? "You won the battle!" : "You lost the battle!") 
                  : (isPlayerTurn ? "Select a move to attack or switch Pokémon" : "Opponent is choosing a move...")}
              </div>
            </div>
            
            {/* Battle Status Indicators */}
            <div className="flex space-x-4 items-center">
              <div className="text-center">
                <motion.div 
                  animate={{ 
                    scale: isPlayerTurn ? [1, 1.1, 1] : 1,
                    opacity: isPlayerTurn ? [0.7, 1, 0.7] : 0.7
                  }}
                  transition={{ duration: 1.5, repeat: isPlayerTurn ? Infinity : 0 }}
                  className="w-3 h-3 bg-[#004aad] rounded-full mx-auto mb-1"
                />
                <span className="text-xs text-gray-400">You</span>
              </div>
              <span className="text-gray-600 font-bold">VS</span>
              <div className="text-center">
                <motion.div 
                  animate={{ 
                    scale: !isPlayerTurn ? [1, 1.1, 1] : 1,
                    opacity: !isPlayerTurn ? [0.7, 1, 0.7] : 0.7
                  }}
                  transition={{ duration: 1.5, repeat: !isPlayerTurn ? Infinity : 0 }}
                  className="w-3 h-3 bg-[#de9c29] rounded-full mx-auto mb-1"
                />
                <span className="text-xs text-gray-400">Opponent</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Enhanced Switch Pokémon Modal */}
        {showSwitchModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 px-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-gray-800 rounded-lg p-6 max-w-md w-full pixel-borders"
            >
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center">
                  <div className="w-6 h-6 bg-[#004aad] rounded-full flex items-center justify-center mr-2">
                    <Repeat size={14} className="text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Switch Pokémon</h3>
                </div>
                {!isSwitching && (
                  <button 
                    onClick={() => setShowSwitchModal(false)}
                    className="p-1 bg-gray-700 rounded-full text-gray-400 hover:text-white"
                  >
                    <X size={20} />
                  </button>
                )}
              </div>
              
              <div className={`mb-4 p-3 rounded-lg ${isSwitching ? 'bg-red-500/20 border border-red-500/40' : 'bg-blue-500/20 border border-blue-500/40'}`}>
                <p className="text-white">
                  {isSwitching 
                    ? "Your Pokémon fainted! Select a Pokémon to send out next." 
                    : "Select a Pokémon to switch to. This will use your turn."}
                </p>
              </div>
              
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {playerTeam.pokemons.map((pokemon, index) => {
                  // Skip current Pokémon and fainted ones
                  if (index === activePlayerPokemonIndex || playerHealth[index]?.fainted) {
                    return null;
                  }
                  
                  const pokemonName = pokemon.nickname || pokemon.details?.name || `Pokemon #${pokemon.id}`;
                  const types = getPokemonTypes(pokemon, true);
                  const healthPercentage = (playerHealth[index]?.current / playerHealth[index]?.max) * 100;
                  
                  // Determine health color based on percentage
                  let healthColor = 'bg-green-500';
                  if (healthPercentage <= 20) healthColor = 'bg-red-500';
                  else if (healthPercentage <= 50) healthColor = 'bg-yellow-500';
                  
                  return (
                    <motion.button
                      key={index}
                      whileHover={{ scale: 1.02, backgroundColor: 'rgba(75, 85, 99, 0.8)' }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleSwitchPokemon(index)}
                      className="w-full bg-gray-700 rounded-lg p-3 transition-colors flex items-center"
                    >
                      <div className="w-12 h-12 mr-3 relative">
                        <div className={`absolute inset-0 rounded-full ${typeColors[types[0]?.type?.name] || 'bg-gray-600'} opacity-20`}></div>
                        <img
                          src={pokemon.details?.sprites?.front_default || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
                          alt={pokemonName}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="text-left flex-grow">
                        <div className="text-white font-medium capitalize">{pokemonName}</div>
                        <div className="flex space-x-1 mt-1">
                          {types.map(typeInfo => (
                            <span 
                              key={typeInfo.type.name}
                              className={`${typeColors[typeInfo.type.name] || 'bg-gray-500'} px-1 rounded text-xs text-white capitalize`}
                            >
                              {typeInfo.type.name}
                            </span>
                          ))}
                        </div>
                        
                        {/* HP bar */}
                        <div className="w-full bg-gray-600 rounded-full h-1.5 mt-2">
                          <div 
                            className={`${healthColor} h-1.5 rounded-full`}
                            style={{ width: `${healthPercentage}%` }}
                          ></div>
                        </div>
                      </div>
                      <div className="ml-3 text-right">
                        <div className="text-xs text-gray-400">HP</div>
                        <div className="text-white font-medium">{playerHealth[index]?.current || 0}/{playerHealth[index]?.max || 0}</div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
              
              {/* Show "no available Pokémon" message if all other Pokémon fainted */}
              {playerTeam.pokemons.filter((_, index) => 
                index !== activePlayerPokemonIndex && !playerHealth[index]?.fainted
              ).length === 0 && (
                <div className="text-center p-4 bg-gray-700 rounded-lg mt-3">
                  <p className="text-gray-400">No other Pokémon available to switch</p>
                </div>
              )}
              
              {!isSwitching && (
                <div className="mt-4 flex justify-end">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowSwitchModal(false)}
                    className="bg-gray-700 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </motion.button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </div>
    )
  }

  // Render result screen
  const renderResultScreen = () => {
    if (!playerTeam || !opponentTeam || !battleResult) return null;

    const isPlayerWinner = battleResult.winner === 'player';
    
    // Count remaining and fainted Pokémon
    const playerRemaining = battleResult.playerRemaining;
    const opponentRemaining = battleResult.opponentRemaining;
    const playerFainted = playerTeam.pokemons.length - playerRemaining;
    const opponentFainted = opponentTeam.pokemons.length - opponentRemaining;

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
                ? `Your team ${playerTeam.name} defeated the opponent's team!`
                : `Your team ${playerTeam.name} was defeated by the opponent's team!`
              }
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {/* Player result */}
            <div className="bg-gray-700 rounded-lg p-4">
              <h3 className="text-xl font-semibold text-white mb-3">{playerTeam.name}</h3>
              
              <div className="grid grid-cols-3 gap-2 mb-3">
                {playerTeam.pokemons.map((pokemon, index) => {
                  const isFainted = playerHealth[index]?.fainted;
                  const pokemonName = pokemon.nickname || pokemon.details?.name || `Pokemon #${pokemon.id}`;
                  
                  return (
                    <div 
                      key={index}
                      className={`bg-gray-800 rounded p-2 text-center ${isFainted ? 'opacity-50' : ''}`}
                    >
                      <div className="w-12 h-12 mx-auto">
                        <img
                          src={pokemon.details?.sprites?.front_default || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
                          alt={pokemonName}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="text-xs text-white mt-1 capitalize truncate">{pokemonName}</div>
                      <div className="text-xs text-gray-400">
                        {isFainted ? 'Fainted' : 'Active'}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="bg-gray-800 p-2 rounded-lg">
                <div className="flex justify-between">
                  <span className="text-gray-400">Pokémon Remaining:</span>
                  <span className="text-white font-medium">{playerRemaining}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Pokémon Fainted:</span>
                  <span className="text-white font-medium">{playerFainted}</span>
                </div>
              </div>
            </div>
            
            {/* Opponent result */}
            <div className="bg-gray-700 rounded-lg p-4">
              <h3 className="text-xl font-semibold text-white mb-3">{opponentTeam.name}</h3>
              
              <div className="grid grid-cols-3 gap-2 mb-3">
                {opponentTeam.pokemons.map((pokemon, index) => {
                  const isFainted = opponentHealth[index]?.fainted;
                  const pokemonName = pokemon.name || `Pokemon #${pokemon.id}`;
                  
                  return (
                    <div 
                      key={index}
                      className={`bg-gray-800 rounded p-2 text-center ${isFainted ? 'opacity-50' : ''}`}
                    >
                      <div className="w-12 h-12 mx-auto">
                        <img
                          src={pokemon.sprites?.front_default || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
                          alt={pokemonName}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="text-xs text-white mt-1 capitalize truncate">{pokemonName}</div>
                      <div className="text-xs text-gray-400">
                        {isFainted ? 'Fainted' : 'Active'}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="bg-gray-800 p-2 rounded-lg">
                <div className="flex justify-between">
                  <span className="text-gray-400">Pokémon Remaining:</span>
                  <span className="text-white font-medium">{opponentRemaining}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Pokémon Fainted:</span>
                  <span className="text-white font-medium">{opponentFainted}</span>
                </div>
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

// Helper function that mimics the one from battleUtils.js
const generateRandomTeam = async (size = 6, minLevel = 5, maxLevel = 50, pokeApiClient) => {
  try {
    // Create an array of random Pokémon IDs
    const randomIds = Array.from({ length: size }, () => Math.floor(Math.random() * 898) + 1);
    
    // Fetch the Pokémon data
    const team = await Promise.all(
      randomIds.map(async (id) => {
        try {
          const response = await pokeApiClient.get(`/pokemon/${id}`);
          const pokemon = response.data;
          
          // Add a random level
          const level = Math.floor(Math.random() * (maxLevel - minLevel + 1)) + minLevel;
          
          return {
            ...pokemon,
            level
          };
        } catch (error) {
          console.error(`Failed to fetch Pokémon with ID ${id}:`, error);
          // Return a fallback Pokémon
          return {
            id: 25, // Pikachu as fallback
            name: "Unknown Pokémon",
            sprites: { front_default: `/placeholder.png` },
            stats: [
              { base_stat: 60, stat: { name: 'hp' } },
              { base_stat: 60, stat: { name: 'attack' } },
              { base_stat: 60, stat: { name: 'defense' } },
              { base_stat: 60, stat: { name: 'special-attack' } },
              { base_stat: 60, stat: { name: 'special-defense' } },
              { base_stat: 60, stat: { name: 'speed' } }
            ],
            types: [{ type: { name: 'normal' } }],
            level
          };
        }
      })
    );
    
    return team;
  } catch (error) {
    console.error("Error generating random team:", error);
    // Return a minimal team with one Pokémon
    return [{
      id: 25, // Pikachu
      name: "Pikachu",
      sprites: { front_default: `/placeholder.png` },
      stats: [
        { base_stat: 60, stat: { name: 'hp' } },
        { base_stat: 60, stat: { name: 'attack' } },
        { base_stat: 60, stat: { name: 'defense' } },
        { base_stat: 60, stat: { name: 'special-attack' } },
        { base_stat: 60, stat: { name: 'special-defense' } },
        { base_stat: 60, stat: { name: 'speed' } }
      ],
      types: [{ type: { name: 'electric' } }],
      level: 50
    }];
  }
};

export default TeamBattle