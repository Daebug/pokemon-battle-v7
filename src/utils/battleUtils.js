// Type effectiveness chart
const typeEffectiveness = {
  normal: {
    rock: 0.5,
    ghost: 0,
    steel: 0.5
  },
  fire: {
    fire: 0.5,
    water: 0.5,
    grass: 2,
    ice: 2,
    bug: 2,
    rock: 0.5,
    dragon: 0.5,
    steel: 2
  },
  water: {
    fire: 2,
    water: 0.5,
    grass: 0.5,
    ground: 2,
    rock: 2,
    dragon: 0.5
  },
  electric: {
    water: 2,
    electric: 0.5,
    grass: 0.5,
    ground: 0,
    flying: 2,
    dragon: 0.5
  },
  grass: {
    fire: 0.5,
    water: 2,
    grass: 0.5,
    poison: 0.5,
    ground: 2,
    flying: 0.5,
    bug: 0.5,
    rock: 2,
    dragon: 0.5,
    steel: 0.5
  },
  ice: {
    fire: 0.5,
    water: 0.5,
    grass: 2,
    ice: 0.5,
    ground: 2,
    flying: 2,
    dragon: 2,
    steel: 0.5
  },
  fighting: {
    normal: 2,
    ice: 2,
    poison: 0.5,
    flying: 0.5,
    psychic: 0.5,
    bug: 0.5,
    rock: 2,
    ghost: 0,
    dark: 2,
    steel: 2,
    fairy: 0.5
  },
  poison: {
    grass: 2,
    poison: 0.5,
    ground: 0.5,
    rock: 0.5,
    ghost: 0.5,
    steel: 0,
    fairy: 2
  },
  ground: {
    fire: 2,
    electric: 2,
    grass: 0.5,
    poison: 2,
    flying: 0,
    bug: 0.5,
    rock: 2,
    steel: 2
  },
  flying: {
    electric: 0.5,
    grass: 2,
    fighting: 2,
    bug: 2,
    rock: 0.5,
    steel: 0.5
  },
  psychic: {
    fighting: 2,
    poison: 2,
    psychic: 0.5,
    dark: 0,
    steel: 0.5
  },
  bug: {
    fire: 0.5,
    grass: 2,
    fighting: 0.5,
    poison: 0.5,
    flying: 0.5,
    psychic: 2,
    ghost: 0.5,
    dark: 2,
    steel: 0.5,
    fairy: 0.5
  },
  rock: {
    fire: 2,
    ice: 2,
    fighting: 0.5,
    ground: 0.5,
    flying: 2,
    bug: 2,
    steel: 0.5
  },
  ghost: {
    normal: 0,
    psychic: 2,
    ghost: 2,
    dark: 0.5
  },
  dragon: {
    dragon: 2,
    steel: 0.5,
    fairy: 0
  },
  dark: {
    fighting: 0.5,
    psychic: 2,
    ghost: 2,
    dark: 0.5,
    fairy: 0.5
  },
  steel: {
    fire: 0.5,
    water: 0.5,
    electric: 0.5,
    ice: 2,
    rock: 2,
    steel: 0.5,
    fairy: 2
  },
  fairy: {
    fighting: 2,
    poison: 0.5,
    bug: 2,
    dragon: 2,
    dark: 2,
    steel: 0.5
  }
};

// Ensure Pokemon has valid data structure
const validatePokemon = (pokemon) => {
  if (!pokemon) {
    return {
      id: 1,
      name: 'MissingNo',
      stats: [
        { base_stat: 60, stat: { name: 'hp' } },
        { base_stat: 60, stat: { name: 'attack' } },
        { base_stat: 60, stat: { name: 'defense' } },
        { base_stat: 60, stat: { name: 'special-attack' } },
        { base_stat: 60, stat: { name: 'special-defense' } },
        { base_stat: 60, stat: { name: 'speed' } }
      ],
      types: [{ type: { name: 'normal' } }],
      moves: [],
      level: 50
    };
  }

  // Create a deep copy to avoid modifying original
  const validatedPokemon = JSON.parse(JSON.stringify(pokemon));

  // Ensure stats exist and have proper structure
  if (!validatedPokemon.stats || !Array.isArray(validatedPokemon.stats) || validatedPokemon.stats.length === 0) {
    validatedPokemon.stats = [
      { base_stat: 60, stat: { name: 'hp' } },
      { base_stat: 60, stat: { name: 'attack' } },
      { base_stat: 60, stat: { name: 'defense' } },
      { base_stat: 60, stat: { name: 'special-attack' } },
      { base_stat: 60, stat: { name: 'special-defense' } },
      { base_stat: 60, stat: { name: 'speed' } }
    ];
  } else {
    // Ensure all required stats exist
    const requiredStats = ['hp', 'attack', 'defense', 'special-attack', 'special-defense', 'speed'];
    requiredStats.forEach(statName => {
      if (!validatedPokemon.stats.some(stat => stat.stat?.name === statName)) {
        validatedPokemon.stats.push({ 
          base_stat: 60, 
          stat: { name: statName } 
        });
      }
    });
    
    // Fix any stats with missing base_stat or stat.name
    validatedPokemon.stats = validatedPokemon.stats.map(stat => {
      if (!stat.base_stat && stat.base_stat !== 0) {
        stat.base_stat = 60;
      }
      if (!stat.stat || !stat.stat.name) {
        stat.stat = { name: 'unknown' };
      }
      return stat;
    });
  }

  // Ensure types exist
  if (!validatedPokemon.types || !Array.isArray(validatedPokemon.types) || validatedPokemon.types.length === 0) {
    validatedPokemon.types = [{ type: { name: 'normal' } }];
  } else {
    // Fix any types with missing type.name
    validatedPokemon.types = validatedPokemon.types.map(typeObj => {
      if (!typeObj.type || !typeObj.type.name) {
        return { type: { name: 'normal' } };
      }
      return typeObj;
    });
  }

  // Ensure moves exist
  if (!validatedPokemon.moves || !Array.isArray(validatedPokemon.moves)) {
    validatedPokemon.moves = [{
      name: 'tackle',
      power: 40,
      type: { name: 'normal' },
      damage_class: { name: 'physical' }
    }];
  } else if (validatedPokemon.moves.length === 0) {
    validatedPokemon.moves.push({
      name: 'tackle',
      power: 40,
      type: { name: 'normal' },
      damage_class: { name: 'physical' }
    });
  } else {
    // Fix any moves with missing properties
    validatedPokemon.moves = validatedPokemon.moves.map(move => {
      if (!move.name) move.name = 'unknown move';
      if (!move.power && move.power !== 0) move.power = 40;
      if (!move.type || !move.type.name) move.type = { name: 'normal' };
      if (!move.damage_class || !move.damage_class.name) move.damage_class = { name: 'physical' };
      return move;
    });
  }

  // Ensure level exists
  if (!validatedPokemon.level) {
    validatedPokemon.level = 50;
  }

  // Add current HP property if missing
  if (validatedPokemon.currentHP === undefined) {
    const hpStat = validatedPokemon.stats.find(stat => stat.stat.name === 'hp');
    validatedPokemon.currentHP = hpStat?.base_stat || 60;
  }

  return validatedPokemon;
};

// Calculate damage multiplier based on type effectiveness
export const calculateTypeEffectiveness = (moveType, defenderTypes) => {
  if (!moveType || !defenderTypes || !Array.isArray(defenderTypes) || defenderTypes.length === 0) {
    return 1; // Default to normal effectiveness if data is missing
  }
  
  let multiplier = 1;
  
  defenderTypes.forEach(defenderType => {
    if (!defenderType || !defenderType.type || !defenderType.type.name) return;
    
    const typeEntry = typeEffectiveness[moveType];
    if (!typeEntry) return;
    
    const effectiveness = typeEntry[defenderType.type.name];
    if (effectiveness !== undefined) {
      multiplier *= effectiveness;
    }
  });
  
  return multiplier;
};

// Calculate damage
export const calculateDamage = (attacker, defender, move) => {
  // Validate inputs
  if (!attacker || !defender || !move) {
    return { damage: 0, typeEffectiveness: 1, critical: false };
  }
  
  // Safely get move properties with defaults
  const power = move.power || 40;
  const moveType = move.type?.name || 'normal';
  const damageClass = move.damage_class?.name || 'physical';
  
  // Get attack and defense stats with fallbacks
  const getStatValue = (pokemon, statName) => {
    const stat = pokemon.stats?.find(s => s.stat?.name === statName);
    return stat?.base_stat || 60;
  };
  
  const attackStat = damageClass === 'special' 
    ? getStatValue(attacker, 'special-attack') 
    : getStatValue(attacker, 'attack');
    
  const defenseStat = damageClass === 'special' 
    ? getStatValue(defender, 'special-defense') 
    : getStatValue(defender, 'defense');
  
  // Calculate level factor
  const level = attacker.level || 50;
  
  // Calculate type effectiveness
  const typeMultiplier = calculateTypeEffectiveness(moveType, defender.types || []);
  
  // Same Type Attack Bonus (STAB)
  const stab = attacker.types?.some(type => type.type?.name === moveType) ? 1.5 : 1;
  
  // Random factor (between 0.85 and 1.0)
  const randomFactor = 0.85 + (Math.random() * 0.15);
  
  // Critical hit chance (1/16)
  const critical = Math.random() < 0.0625;
  const criticalMultiplier = critical ? 1.5 : 1;
  
  // Calculate base damage using Pokemon formula
  let damage = Math.floor(((2 * level / 5 + 2) * power * (attackStat / defenseStat)) / 50) + 2;
  
  // Apply modifiers
  damage = Math.floor(damage * stab * typeMultiplier * randomFactor * criticalMultiplier);
  
  // Ensure damage is at least 1 unless type immunity
  damage = typeMultiplier === 0 ? 0 : Math.max(1, damage);
  
  return {
    damage,
    typeEffectiveness: typeMultiplier,
    critical
  };
};

// Determine which Pokemon attacks first
export const determineFirstAttacker = (pokemon1, pokemon2) => {
  if (!pokemon1 || !pokemon2) return pokemon1 || pokemon2 || null;
  
  const getSpeedValue = (pokemon) => {
    const speedStat = pokemon.stats?.find(stat => stat.stat?.name === 'speed');
    return speedStat?.base_stat || 50;
  };
  
  const speed1 = getSpeedValue(pokemon1);
  const speed2 = getSpeedValue(pokemon2);
  
  // Add a small random factor (± 10%) to break ties or add variety
  const adjustedSpeed1 = speed1 * (0.9 + Math.random() * 0.2);
  const adjustedSpeed2 = speed2 * (0.9 + Math.random() * 0.2);
  
  return adjustedSpeed1 >= adjustedSpeed2 ? pokemon1 : pokemon2;
};

// Execute a single turn of battle
export const executeTurn = (attacker, defender, attackerMove, defenderMove) => {
  // Validate inputs
  const validAttacker = validatePokemon(attacker);
  const validDefender = validatePokemon(defender);
  
  // Default moves if not provided
  const validAttackerMove = attackerMove || {
    name: 'tackle',
    power: 40,
    type: { name: 'normal' },
    damage_class: { name: 'physical' }
  };
  
  const validDefenderMove = defenderMove || {
    name: 'tackle',
    power: 40,
    type: { name: 'normal' },
    damage_class: { name: 'physical' }
  };
  
  const result = {
    attacker: { pokemon: validAttacker, move: validAttackerMove, damage: 0, effectiveness: 1, critical: false },
    defender: { pokemon: validDefender, move: validDefenderMove, damage: 0, effectiveness: 1, critical: false },
    first: null,
    second: null,
    winner: null,
    battleLog: []
  };
  
  // Determine who goes first
  const firstAttacker = determineFirstAttacker(validAttacker, validDefender);
  
  if (firstAttacker === validAttacker) {
    result.first = 'attacker';
    result.second = 'defender';
  } else {
    result.first = 'defender';
    result.second = 'attacker';
  }
  
  // First attack
  const firstAttackerObj = result[result.first];
  const firstDefenderObj = result[result.second];
  
  const firstAttackResult = calculateDamage(
    firstAttackerObj.pokemon, 
    firstDefenderObj.pokemon, 
    firstAttackerObj.move
  );
  
  firstAttackerObj.damage = firstAttackResult.damage;
  firstAttackerObj.effectiveness = firstAttackResult.typeEffectiveness;
  firstAttackerObj.critical = firstAttackResult.critical;
  
  result.battleLog.push({
    attacker: firstAttackerObj.pokemon.name,
    move: firstAttackerObj.move.name,
    damage: firstAttackerObj.damage,
    effectiveness: firstAttackerObj.effectiveness,
    critical: firstAttackerObj.critical
  });
  
  // Get defender's HP
  const defenderHPStat = firstDefenderObj.pokemon.stats.find(stat => stat.stat.name === 'hp');
  const defenderHP = defenderHPStat?.base_stat || 0;
  
  // Check if the defender is defeated
  if (firstAttackerObj.damage >= defenderHP) {
    result.winner = result.first;
    return result;
  }
  
  // Second attack
  const secondAttackResult = calculateDamage(
    firstDefenderObj.pokemon, 
    firstAttackerObj.pokemon, 
    firstDefenderObj.move
  );
  
  firstDefenderObj.damage = secondAttackResult.damage;
  firstDefenderObj.effectiveness = secondAttackResult.typeEffectiveness;
  firstDefenderObj.critical = secondAttackResult.critical;
  
  result.battleLog.push({
    attacker: firstDefenderObj.pokemon.name,
    move: firstDefenderObj.move.name,
    damage: firstDefenderObj.damage,
    effectiveness: firstDefenderObj.effectiveness,
    critical: firstDefenderObj.critical
  });
  
  // Get first attacker's HP
  const firstAttackerHPStat = firstAttackerObj.pokemon.stats.find(stat => stat.stat.name === 'hp');
  const firstAttackerHP = firstAttackerHPStat?.base_stat || 0;
  
  // Check if the first attacker is defeated
  if (firstDefenderObj.damage >= firstAttackerHP) {
    result.winner = result.second;
  }
  
  return result;
};

// Simulate a full battle until one Pokemon faints
export const simulateBattle = (pokemon1, pokemon2, moves1, moves2) => {
  // Validate Pokemon data
  const p1 = validatePokemon(pokemon1);
  const p2 = validatePokemon(pokemon2);
  
  // Ensure moves are arrays and not empty
  const movesArray1 = Array.isArray(moves1) && moves1.length > 0 ? moves1 : [
    {
      name: 'tackle',
      power: 40,
      type: { name: 'normal' },
      damage_class: { name: 'physical' }
    }
  ];
  
  const movesArray2 = Array.isArray(moves2) && moves2.length > 0 ? moves2 : [
    {
      name: 'tackle',
      power: 40,
      type: { name: 'normal' },
      damage_class: { name: 'physical' }
    }
  ];
  
  const battleLog = [];
  
  // Get HP stats safely
  const getHpStat = (pokemon) => {
    const hpStat = pokemon.stats.find(stat => stat.stat.name === 'hp');
    return hpStat?.base_stat || 60;
  };
  
  let initialPokemon1HP = getHpStat(p1);
  let initialPokemon2HP = getHpStat(p2);
  
  // Set up current HP
  p1.currentHP = initialPokemon1HP;
  p2.currentHP = initialPokemon2HP;
  
  let turnCount = 0;
  const maxTurns = 50; // Safety to prevent infinite loops
  
  while (p1.currentHP > 0 && p2.currentHP > 0 && turnCount < maxTurns) {
    // Randomly select moves for each Pokemon
    const randomMove1 = movesArray1[Math.floor(Math.random() * movesArray1.length)];
    const randomMove2 = movesArray2[Math.floor(Math.random() * movesArray2.length)];
    
    // Determine who goes first based on speed
    const firstAttacker = determineFirstAttacker(p1, p2);
    
    const turnLog = {
      turn: turnCount + 1,
      first: {},
      second: {},
      p1HP: p1.currentHP,
      p2HP: p2.currentHP
    };
    
    // First attack
    if (firstAttacker.id === p1.id) {
      // Pokemon 1 attacks first
      const result = calculateDamage(p1, p2, randomMove1);
      p2.currentHP = Math.max(0, p2.currentHP - result.damage);
      
      turnLog.first = {
        attacker: p1.name,
        move: randomMove1.name,
        damage: result.damage,
        effectiveness: result.typeEffectiveness,
        critical: result.critical
      };
      
      // If Pokemon 2 is still conscious, it attacks
      if (p2.currentHP > 0) {
        const counterResult = calculateDamage(p2, p1, randomMove2);
        p1.currentHP = Math.max(0, p1.currentHP - counterResult.damage);
        
        turnLog.second = {
          attacker: p2.name,
          move: randomMove2.name,
          damage: counterResult.damage,
          effectiveness: counterResult.typeEffectiveness,
          critical: counterResult.critical
        };
      }
    } else {
      // Pokemon 2 attacks first
      const result = calculateDamage(p2, p1, randomMove2);
      p1.currentHP = Math.max(0, p1.currentHP - result.damage);
      
      turnLog.first = {
        attacker: p2.name,
        move: randomMove2.name,
        damage: result.damage,
        effectiveness: result.typeEffectiveness,
        critical: result.critical
      };
      
      // If Pokemon 1 is still conscious, it attacks
      if (p1.currentHP > 0) {
        const counterResult = calculateDamage(p1, p2, randomMove1);
        p2.currentHP = Math.max(0, p2.currentHP - counterResult.damage);
        
        turnLog.second = {
          attacker: p1.name,
          move: randomMove1.name,
          damage: counterResult.damage,
          effectiveness: counterResult.typeEffectiveness,
          critical: counterResult.critical
        };
      }
    }
    
    turnLog.p1HPAfter = p1.currentHP;
    turnLog.p2HPAfter = p2.currentHP;
    
    battleLog.push(turnLog);
    turnCount++;
  }
  
  // Determine the winner
  let winner = null;
  if (p1.currentHP <= 0 && p2.currentHP <= 0) {
    winner = 'draw'; // Both fainted at the same time (rare)
  } else if (p1.currentHP <= 0) {
    winner = p2;
  } else if (p2.currentHP <= 0) {
    winner = p1;
  } else {
    // Max turns reached without a clear winner
    winner = p1.currentHP > p2.currentHP ? p1 : p2;
  }
  
  return {
    battleLog,
    winner,
    turns: turnCount,
    finalState: {
      p1: {
        pokemon: p1,
        startingHP: initialPokemon1HP,
        remainingHP: p1.currentHP
      },
      p2: {
        pokemon: p2,
        startingHP: initialPokemon2HP,
        remainingHP: p2.currentHP
      }
    }
  };
};

// Simulate a team battle
export const simulateTeamBattle = (team1, team2, difficulty = 'normal') => {
  // Validate teams
  if (!team1 || !Array.isArray(team1) || team1.length === 0) {
    throw new Error("Team 1 is missing or invalid");
  }
  
  if (!team2 || !Array.isArray(team2) || team2.length === 0) {
    throw new Error("Team 2 is missing or invalid");
  }
  
  // Validate and prepare each Pokemon in both teams
  const validatedTeam1 = team1.map(pokemon => validatePokemon(pokemon));
  const validatedTeam2 = team2.map(pokemon => validatePokemon(pokemon));
  
  const battleLog = [];
  let activeTeam1Index = 0;
  let activeTeam2Index = 0;
  
  const results = {
    winner: null,
    team1Remaining: 0,
    team2Remaining: 0,
    matchups: []
  };
  
  // Apply difficulty modifier
  const difficultyModifiers = {
    easy: 0.8,
    normal: 1.0,
    hard: 1.2
  };
  
  const difficultyMod = difficultyModifiers[difficulty] || 1.0;
  
  // Loop until one team has no Pokemon left
  while (activeTeam1Index < validatedTeam1.length && activeTeam2Index < validatedTeam2.length) {
    const pokemon1 = validatedTeam1[activeTeam1Index];
    const pokemon2 = validatedTeam2[activeTeam2Index];
    
    // Apply difficulty modifier to team2's Pokemon stats if not normal difficulty
    let modifiedPokemon2 = pokemon2;
    
    if (difficulty !== 'normal') {
      // Create a deep copy to avoid modifying the original
      modifiedPokemon2 = JSON.parse(JSON.stringify(pokemon2));
      
      // Modify stats based on difficulty
      modifiedPokemon2.stats = modifiedPokemon2.stats.map(stat => ({
        ...stat,
        base_stat: Math.floor(stat.base_stat * difficultyMod)
      }));
      
      // Update currentHP based on modified HP stat
      const hpStat = modifiedPokemon2.stats.find(stat => stat.stat.name === 'hp');
      if (hpStat) {
        modifiedPokemon2.currentHP = hpStat.base_stat;
      }
    }
    
    try {
      // Simulate battle between current active Pokemon
      const battleResult = simulateBattle(
        pokemon1, 
        modifiedPokemon2, 
        pokemon1.moves || [], 
        modifiedPokemon2.moves || []
      );
      
      // Log the battle
      battleLog.push({
        matchup: `${pokemon1.name} vs ${modifiedPokemon2.name}`,
        result: battleResult
      });
      
      // Track matchup result
      results.matchups.push({
        team1Pokemon: pokemon1.name,
        team2Pokemon: modifiedPokemon2.name,
        winner: battleResult.winner.id === pokemon1.id ? 'team1' : 'team2',
        turns: battleResult.turns
      });
      
      // Update team indices based on battle result
      if (battleResult.winner.id === pokemon1.id) {
        // Team 1's Pokemon won, move to next Pokemon in team 2
        activeTeam2Index++;
      } else {
        // Team 2's Pokemon won, move to next Pokemon in team 1
        activeTeam1Index++;
      }
    } catch (error) {
      console.error("Error in battle simulation:", error);
      
      // Fallback: randomly decide the winner of this matchup to avoid breaking the simulation
      const randomWinner = Math.random() > 0.5 ? 'team1' : 'team2';
      
      results.matchups.push({
        team1Pokemon: pokemon1.name,
        team2Pokemon: modifiedPokemon2.name,
        winner: randomWinner,
        turns: 1,
        error: true
      });
      
      if (randomWinner === 'team1') {
        activeTeam2Index++;
      } else {
        activeTeam1Index++;
      }
    }
  }
  
  // Determine the overall winner
  results.team1Remaining = validatedTeam1.length - activeTeam1Index;
  results.team2Remaining = validatedTeam2.length - activeTeam2Index;
  
  if (activeTeam1Index < validatedTeam1.length) {
    results.winner = 'team1';
  } else {
    results.winner = 'team2';
  }
  
  return {
    ...results,
    battleLog
  };
};

// Get a descriptive message for type effectiveness
export const getEffectivenessMessage = (effectiveness) => {
  if (effectiveness === 0) {
    return "It had no effect!";
  } else if (effectiveness < 1) {
    return "It's not very effective...";
  } else if (effectiveness > 1) {
    return "It's super effective!";
  }
  return "";
};

// Get a random AI difficulty level
export const getRandomDifficulty = () => {
  const difficulties = ['easy', 'normal', 'hard'];
  return difficulties[Math.floor(Math.random() * difficulties.length)];
};

// Generate a random team with improved error handling
export const generateRandomTeam = async (size = 6, minLevel = 5, maxLevel = 50, pokeApiClient) => {
  // Validate inputs
  size = Math.min(Math.max(1, size), 6); // Ensure size is between 1 and 6
  
  const team = [];
  
  // Generate random Pokemon IDs between 1 and 898 (limit to National Dex)
  const randomIds = Array.from({ length: size }, () => 
    Math.floor(Math.random() * 898) + 1
  );
  
  // Keep track of failed IDs to avoid duplicate fallback attempts
  const failedIds = new Set();
  
  // Backup IDs for popular Pokemon to use if random selection fails
  const backupIds = [1, 4, 7, 25, 150, 151, 152, 155, 158, 175, 196, 197];
  
  // Fetch Pokemon data for each ID
  for (const id of randomIds) {
    try {
      const pokemonResponse = await pokeApiClient.get(`/pokemon/${id}`);
      const pokemon = pokemonResponse.data;
      
      // Get random moves for this Pokemon (up to 4 moves)
      try {
        const availableMoves = pokemon.moves.map(moveEntry => moveEntry.move);
        
        // Handle case where Pokemon has fewer than 4 moves
        const selectedMoves = availableMoves.length <= 4 ? availableMoves : 
          availableMoves
            .sort(() => 0.5 - Math.random()) // Shuffle moves
            .slice(0, 4); // Get first 4 after shuffling
        
        // Fetch move details for each selected move
        const moveDetailsPromises = selectedMoves.map(async (move) => {
          try {
            const moveResponse = await pokeApiClient.get(move.url);
            return moveResponse.data;
          } catch (moveError) {
            console.error(`Failed to get move details for ${move.name}:`, moveError);
            // Return a basic move object if details fetch fails
            return {
              name: move.name,
              power: 40, // Default power
              accuracy: 100, // Default accuracy
              pp: 20, // Default PP
              type: { name: pokemon.types[0].type.name }, // Default to Pokemon's first type
              damage_class: { name: 'physical' } // Default to physical
            };
          }
        });
        
        const moves = await Promise.all(moveDetailsPromises);
        
        // Assign a random level between minLevel and maxLevel
        const level = Math.floor(Math.random() * (maxLevel - minLevel + 1)) + minLevel;
        
        // Validate the Pokemon before adding it to the team
        const validatedPokemon = validatePokemon({
          ...pokemon,
          level,
          moves
        });
        
        team.push(validatedPokemon);
      } catch (movesError) {
        console.error(`Failed to get moves for Pokemon with ID ${id}:`, movesError);
        
        // Still add the Pokemon but with default moves
        const level = Math.floor(Math.random() * (maxLevel - minLevel + 1)) + minLevel;
        const validatedPokemon = validatePokemon({
          ...pokemon,
          level,
          moves: [{
            name: 'tackle',
            power: 40,
            type: { name: 'normal' },
            damage_class: { name: 'physical' }
          }]
        });
        
        team.push(validatedPokemon);
      }
    } catch (error) {
      console.error(`Failed to get Pokemon with ID ${id}:`, error);
      failedIds.add(id);
      
      // Try with a backup Pokemon
      if (team.length < size) {
        const backupAttempts = [...backupIds];
        
        // Try backup IDs until one works or we run out
        while (backupAttempts.length > 0 && team.length < size) {
          const backupId = backupAttempts.shift();
          
          // Skip if we've already tried this ID
          if (failedIds.has(backupId) || randomIds.includes(backupId)) {
            continue;
          }
          
          try {
            const response = await pokeApiClient.get(`/pokemon/${backupId}`);
            const pokemon = response.data;
            
            // Assign a random level
            const level = Math.floor(Math.random() * (maxLevel - minLevel + 1)) + minLevel;
            
            // Create with default moves
            const validatedPokemon = validatePokemon({
              ...pokemon,
              level,
              moves: [{
                name: 'tackle',
                power: 40,
                type: { name: 'normal' },
                damage_class: { name: 'physical' }
              }]
            });
            
            team.push(validatedPokemon);
            break; // Successfully added a Pokemon, break the backup loop
          } catch (backupError) {
            console.error(`Failed to get backup Pokemon with ID ${backupId}:`, backupError);
            failedIds.add(backupId);
          }
        }
      }
    }
  }
  
  // Ensure we have at least one Pokemon in the team
  if (team.length === 0) {
    // Create a default Pokemon as last resort
    team.push(validatePokemon({
      id: 25, // Pikachu
      name: "Default Pokemon",
      types: [{ type: { name: 'normal' } }],
      stats: [
        { base_stat: 60, stat: { name: 'hp' } },
        { base_stat: 60, stat: { name: 'attack' } },
        { base_stat: 60, stat: { name: 'defense' } },
        { base_stat: 60, stat: { name: 'special-attack' } },
        { base_stat: 60, stat: { name: 'special-defense' } },
        { base_stat: 60, stat: { name: 'speed' } }
      ],
      level: Math.floor((minLevel + maxLevel) / 2),
      moves: [{
        name: 'tackle',
        power: 40,
        type: { name: 'normal' },
        damage_class: { name: 'physical' }
      }]
    }));
  }
  
  return team;
};