import { createContext, useState, useContext, useEffect, useCallback } from 'react'
import axios from 'axios'

const BattleHistoryContext = createContext()

export const useBattleHistory = () => useContext(BattleHistoryContext)

export const BattleHistoryProvider = ({ children }) => {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Fetch battle history from JSON server
  const fetchBattleHistory = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await axios.get('http://localhost:3001/battleHistory')
      setHistory(response.data)
    } catch (err) {
      setError('Failed to fetch battle history. Please ensure the JSON server is running.')
      console.error('Error fetching battle history:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  // Add a battle to history
  const addBattleToHistory = useCallback(async (battleData) => {
    try {
      const newBattle = {
        ...battleData,
        date: new Date().toISOString(),
        duration: battleData.duration || 0
      }
      
      const response = await axios.post('http://localhost:3001/battleHistory', newBattle)
      
      setHistory(prevHistory => [response.data, ...prevHistory])
    } catch (err) {
      setError('Failed to record battle history. Please try again.')
      console.error('Error recording battle history:', err)
    }
  }, [])

  // Clear battle history
  const clearBattleHistory = useCallback(async () => {
    try {
      // Delete each history entry
      await Promise.all(
        history.map(entry => 
          axios.delete(`http://localhost:3001/battleHistory/${entry.id}`)
        )
      )
      
      setHistory([])
    } catch (err) {
      setError('Failed to clear battle history. Please try again.')
      console.error('Error clearing battle history:', err)
    }
  }, [history])

  // Delete a single battle from history
  const deleteBattle = useCallback(async (battleId) => {
    try {
      await axios.delete(`http://localhost:3001/battleHistory/${battleId}`)
      setHistory(prevHistory => prevHistory.filter(battle => battle.id !== battleId))
    } catch (err) {
      setError('Failed to delete battle from history. Please try again.')
      console.error('Error deleting battle from history:', err)
    }
  }, [])

  // Load battle history on initial mount
  useEffect(() => {
    fetchBattleHistory()
  }, [fetchBattleHistory])

  const value = {
    history,
    loading,
    error,
    fetchBattleHistory,
    addBattleToHistory,
    clearBattleHistory,
    deleteBattle
  }

  return (
    <BattleHistoryContext.Provider value={value}>
      {children}
    </BattleHistoryContext.Provider>
  )
}