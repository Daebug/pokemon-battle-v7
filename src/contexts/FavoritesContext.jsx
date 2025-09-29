import { createContext, useState, useContext, useEffect, useCallback } from 'react'
import axios from 'axios'

const FavoritesContext = createContext()

export const useFavorites = () => useContext(FavoritesContext)

export const FavoritesProvider = ({ children }) => {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Fetch favorites from JSON server
  const fetchFavorites = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await axios.get('http://localhost:3001/favorites')
      
      // Fetch detailed information for each favorite Pokemon
      const detailedFavorites = await Promise.all(
        response.data.map(async (favorite) => {
          try {
            const pokemonResponse = await axios.get(`https://pokeapi.co/api/v2/pokemon/${favorite.id}`)
            return {
              ...favorite,
              details: pokemonResponse.data
            }
          } catch (err) {
            console.error(`Error fetching details for Pokemon ID ${favorite.id}:`, err)
            return {
              ...favorite,
              details: null  // Still return the favorite, but without details
            }
          }
        })
      )
      
      setFavorites(detailedFavorites)
    } catch (err) {
      setError('Failed to fetch favorites. Please ensure the JSON server is running.')
      console.error('Error fetching favorites:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  // Add a Pokemon to favorites
  const addFavorite = useCallback(async (pokemon) => {
    try {
      // Check if the Pokemon is already in favorites
      const exists = favorites.some(fav => String(fav.id) === String(pokemon.id))
      
      if (exists) {
        setError('This Pokemon is already in your favorites!')
        return
      }
      
      const favoriteToAdd = {
        id: pokemon.id,
        name: pokemon.name,
        addedAt: new Date().toISOString()
      }
      
      const response = await axios.post('http://localhost:3001/favorites', favoriteToAdd)
      
      // Add the newly favorited Pokemon with its details
      setFavorites(prevFavorites => [
        ...prevFavorites,
        {
          ...response.data, // Use the response from the server which has any generated IDs
          details: pokemon
        }
      ])
    } catch (err) {
      setError('Failed to add to favorites. Please try again.')
      console.error('Error adding to favorites:', err)
    }
  }, [favorites])

  // Remove a Pokemon from favorites
  const removeFavorite = useCallback(async (pokemonId) => {
    try {
      // Convert to string for consistent comparison
      const pokemonIdStr = String(pokemonId)
      
      // Find the favorite item that matches the Pokemon ID
      const favoriteToRemove = favorites.find(fav => String(fav.id) === pokemonIdStr)
      
      if (!favoriteToRemove) {
        setError('Pokemon not found in favorites.')
        return
      }
      
      // First, check if the favorite has a separate record ID
      const recordId = favoriteToRemove._id || favoriteToRemove.recordId || pokemonIdStr
      
      // Try to delete using the record ID first
      try {
        await axios.delete(`http://localhost:3001/favorites/${recordId}`)
      } catch (initialError) {
        // If that fails, try deleting with the Pokemon ID
        await axios.delete(`http://localhost:3001/favorites/${pokemonIdStr}`)
      }
      
      // Update state to remove the Pokemon
      setFavorites(prevFavorites => prevFavorites.filter(fav => String(fav.id) !== pokemonIdStr))
    } catch (err) {
      setError('Failed to remove from favorites. Please try again.')
      console.error('Error removing from favorites:', err)
    }
  }, [favorites])

  // Check if a Pokemon is in favorites
  const isFavorite = useCallback((pokemonId) => {
    // Convert to string for consistent comparison
    return favorites.some(fav => String(fav.id) === String(pokemonId))
  }, [favorites])

  // Load favorites on initial mount
  useEffect(() => {
    fetchFavorites()
  }, [fetchFavorites])

  const value = {
    favorites,
    loading,
    error,
    fetchFavorites,
    addFavorite,
    removeFavorite,
    isFavorite
  }

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  )
}