import { createContext, useState, useContext, useCallback } from 'react'
import axios from 'axios'

const PokemonContext = createContext()

export const usePokemon = () => useContext(PokemonContext)

export const PokemonProvider = ({ children }) => {
  const [pokemonList, setPokemonList] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [pagination, setPagination] = useState({
    count: 0,
    next: null,
    previous: null,
    results: []
  })

  // Fetch pokemon list with pagination
  const fetchPokemonList = useCallback(async (url = 'https://pokeapi.co/api/v2/pokemon?limit=12') => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await axios.get(url)
      setPagination(response.data)
      
      // Get detailed data for each Pokemon
      const pokemonData = await Promise.all(
        response.data.results.map(async (pokemon) => {
          const detailResponse = await axios.get(pokemon.url)
          return detailResponse.data
        })
      )
      
      setPokemonList(pokemonData)
    } catch (err) {
      setError('Failed to fetch Pokemon list. Please try again.')
      console.error('Error fetching Pokemon list:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch a single pokemon by ID or name
  const fetchPokemonDetail = useCallback(async (idOrName) => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await axios.get(`https://pokeapi.co/api/v2/pokemon/${idOrName}`)
      
      // Get species data for evolution chain
      const speciesResponse = await axios.get(response.data.species.url)
      
      // Get evolution chain
      const evolutionResponse = await axios.get(speciesResponse.data.evolution_chain.url)
      
      return {
        ...response.data,
        species: speciesResponse.data,
        evolutionChain: evolutionResponse.data
      }
    } catch (err) {
      setError('Failed to fetch Pokemon details. Please try again.')
      console.error('Error fetching Pokemon details:', err)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  // Search pokemon by name or ID
  const searchPokemon = useCallback(async (query) => {
    if (!query.trim()) {
      fetchPokemonList()
      return
    }
    
    setLoading(true)
    setError(null)
    
    try {
      const response = await axios.get(`https://pokeapi.co/api/v2/pokemon/${query.toLowerCase()}`)
      setPokemonList([response.data])
      setPagination({
        count: 1,
        next: null,
        previous: null,
        results: [{ name: response.data.name, url: `https://pokeapi.co/api/v2/pokemon/${response.data.id}` }]
      })
    } catch (err) {
      setError('No Pokemon found with that name or ID. Please try again.')
      console.error('Error searching Pokemon:', err)
      setPokemonList([])
      setPagination({
        count: 0,
        next: null,
        previous: null,
        results: []
      })
    } finally {
      setLoading(false)
    }
  }, [fetchPokemonList])

  // Filter pokemon by type
  const filterPokemonByType = useCallback(async (type) => {
    if (!type || type === 'all') {
      fetchPokemonList()
      return
    }
    
    setLoading(true)
    setError(null)
    
    try {
      const response = await axios.get(`https://pokeapi.co/api/v2/type/${type}`)
      
      // Get detailed data for each Pokemon (limit to 12 for pagination)
      const pokemonOfType = response.data.pokemon.slice(0, 12)
      
      const pokemonData = await Promise.all(
        pokemonOfType.map(async (item) => {
          const detailResponse = await axios.get(item.pokemon.url)
          return detailResponse.data
        })
      )
      
      setPokemonList(pokemonData)
      setPagination({
        count: response.data.pokemon.length,
        next: pokemonOfType.length < response.data.pokemon.length ? 'more' : null,
        previous: null,
        results: pokemonOfType.map(item => item.pokemon)
      })
    } catch (err) {
      setError('Failed to filter Pokemon by type. Please try again.')
      console.error('Error filtering Pokemon by type:', err)
      setPokemonList([])
      setPagination({
        count: 0,
        next: null,
        previous: null,
        results: []
      })
    } finally {
      setLoading(false)
    }
  }, [fetchPokemonList])

  // Get moves for a pokemon
  const getPokemonMoves = useCallback(async (pokemonId) => {
    try {
      const response = await axios.get(`https://pokeapi.co/api/v2/pokemon/${pokemonId}`)
      
      // Get 4 random moves (or fewer if the pokemon has less than 4 moves)
      const allMoves = response.data.moves
      const shuffledMoves = [...allMoves].sort(() => 0.5 - Math.random())
      const selectedMoves = shuffledMoves.slice(0, Math.min(4, shuffledMoves.length))
      
      // Get detailed move data
      const moveDetails = await Promise.all(
        selectedMoves.map(async (moveInfo) => {
          const moveResponse = await axios.get(moveInfo.move.url)
          return moveResponse.data
        })
      )
      
      return moveDetails
    } catch (err) {
      console.error('Error fetching Pokemon moves:', err)
      return []
    }
  }, [])

  const value = {
    pokemonList,
    loading,
    error,
    pagination,
    fetchPokemonList,
    fetchPokemonDetail,
    searchPokemon,
    filterPokemonByType,
    getPokemonMoves
  }

  return (
    <PokemonContext.Provider value={value}>
      {children}
    </PokemonContext.Provider>
  )
}