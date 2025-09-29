import { createContext, useState, useContext, useEffect, useCallback } from 'react'
import axios from 'axios'

const TeamsContext = createContext()

export const useTeams = () => useContext(TeamsContext)

export const TeamsProvider = ({ children }) => {
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Fetch teams from JSON server
  const fetchTeams = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await axios.get('http://localhost:3001/teams')
      
      // Fetch detailed information for each Pokemon in each team
      const detailedTeams = await Promise.all(
        response.data.map(async (team) => {
          // Skip if no pokemons property or empty array
          if (!team.pokemons || team.pokemons.length === 0) {
            return { ...team, pokemons: [] }
          }
          
          const detailedPokemons = await Promise.all(
            team.pokemons.map(async (pokemon) => {
              try {
                const pokemonResponse = await axios.get(`https://pokeapi.co/api/v2/pokemon/${pokemon.id}`)
                return {
                  ...pokemon,
                  details: pokemonResponse.data
                }
              } catch (err) {
                console.error(`Error fetching details for Pokemon ID ${pokemon.id}:`, err)
                return {
                  ...pokemon,
                  details: null  // Still return the pokemon, but without details
                }
              }
            })
          )
          
          return {
            ...team,
            pokemons: detailedPokemons
          }
        })
      )
      
      setTeams(detailedTeams)
    } catch (err) {
      setError('Failed to fetch teams. Please ensure the JSON server is running.')
      console.error('Error fetching teams:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  // Create a new team
  const createTeam = useCallback(async (teamName) => {
    try {
      if (!teamName.trim()) {
        setError('Team name cannot be empty.')
        return null
      }
      
      const newTeam = {
        name: teamName,
        pokemons: [],
        createdAt: new Date().toISOString()
      }
      
      const response = await axios.post('http://localhost:3001/teams', newTeam)
      
      setTeams(prevTeams => [...prevTeams, response.data])
      return response.data
    } catch (err) {
      setError('Failed to create team. Please try again.')
      console.error('Error creating team:', err)
      return null
    }
  }, [])

  // Update a team
  const updateTeam = useCallback(async (teamId, updates) => {
    try {
      const teamToUpdate = teams.find(team => String(team.id) === String(teamId))
      
      if (!teamToUpdate) {
        setError('Team not found.')
        return
      }
      
      const updatedTeam = { ...teamToUpdate, ...updates }
      
      await axios.put(`http://localhost:3001/teams/${teamId}`, updatedTeam)
      
      setTeams(prevTeams => 
        prevTeams.map(team => String(team.id) === String(teamId) ? updatedTeam : team)
      )
    } catch (err) {
      setError('Failed to update team. Please try again.')
      console.error('Error updating team:', err)
    }
  }, [teams])

  // Delete a team
  const deleteTeam = useCallback(async (teamId) => {
    try {
      await axios.delete(`http://localhost:3001/teams/${teamId}`)
      
      setTeams(prevTeams => prevTeams.filter(team => String(team.id) !== String(teamId)))
    } catch (err) {
      setError('Failed to delete team. Please try again.')
      console.error('Error deleting team:', err)
    }
  }, [])

  // Add a Pokemon to a team
  const addPokemonToTeam = useCallback(async (teamId, pokemon, nickname = '', level = 5) => {
    try {
      const teamToUpdate = teams.find(team => String(team.id) === String(teamId))
      
      if (!teamToUpdate) {
        setError('Team not found.')
        return
      }
      
      // Check if team is already at max capacity (6 Pokemon)
      if (teamToUpdate.pokemons.length >= 6) {
        setError('Team already has maximum of 6 Pokemon.')
        return
      }
      
      // Create the new Pokemon entry (only store essential data in DB)
      const newPokemon = {
        id: pokemon.id,
        nickname: nickname || pokemon.name,
        level
      }
      
      // Add the Pokemon to the team's pokemon array for DB
      const updatedPokemons = [...teamToUpdate.pokemons, newPokemon]
      
      // Get detailed information for the new Pokemon
      let pokemonResponse
      try {
        pokemonResponse = await axios.get(`https://pokeapi.co/api/v2/pokemon/${pokemon.id}`)
      } catch (err) {
        console.error(`Error fetching details for Pokemon ID ${pokemon.id}:`, err)
        // Continue even if we can't get details
      }
      
      const newPokemonWithDetails = {
        ...newPokemon,
        details: pokemonResponse?.data || pokemon
      }
      
      // Update the team in the database with the simple version (no details)
      await axios.patch(`http://localhost:3001/teams/${teamId}`, {
        pokemons: updatedPokemons
      })
      
      // Update the state with the detailed version
      setTeams(prevTeams => 
        prevTeams.map(team => {
          if (String(team.id) === String(teamId)) {
            return {
              ...team,
              pokemons: [...team.pokemons, newPokemonWithDetails]
            }
          }
          return team
        })
      )
    } catch (err) {
      setError('Failed to add Pokemon to team. Please try again.')
      console.error('Error adding Pokemon to team:', err)
    }
  }, [teams])

  // Remove a Pokemon from a team
  const removePokemonFromTeam = useCallback(async (teamId, pokemonIndex) => {
    try {
      const teamToUpdate = teams.find(team => String(team.id) === String(teamId))
      
      if (!teamToUpdate) {
        setError('Team not found.')
        return
      }
      
      // Remove the Pokemon at the specified index
      const updatedPokemons = teamToUpdate.pokemons.filter((_, index) => index !== pokemonIndex)
      
      // Update the team in the database
      await axios.patch(`http://localhost:3001/teams/${teamId}`, {
        pokemons: updatedPokemons.map(pokemon => ({
          id: pokemon.id,
          nickname: pokemon.nickname,
          level: pokemon.level
        }))
      })
      
      // Update the state
      setTeams(prevTeams => 
        prevTeams.map(team => {
          if (String(team.id) === String(teamId)) {
            return {
              ...team,
              pokemons: updatedPokemons
            }
          }
          return team
        })
      )
    } catch (err) {
      setError('Failed to remove Pokemon from team. Please try again.')
      console.error('Error removing Pokemon from team:', err)
    }
  }, [teams])

  // Load teams on initial mount
  useEffect(() => {
    fetchTeams()
  }, [fetchTeams])

  const value = {
    teams,
    loading,
    error,
    fetchTeams,
    createTeam,
    updateTeam,
    deleteTeam,
    addPokemonToTeam,
    removePokemonFromTeam
  }

  return (
    <TeamsContext.Provider value={value}>
      {children}
    </TeamsContext.Provider>
  )
}