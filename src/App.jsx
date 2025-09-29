import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'

// Contexts
import { PokemonProvider } from './contexts/PokemonContext'
import { FavoritesProvider } from './contexts/FavoritesContext'
import { TeamsProvider } from './contexts/TeamsContext'
import { BattleHistoryProvider } from './contexts/BattleHistoryContext'

// Layout
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'

// Pages
import Home from './pages/Home'
import Pokedex from './pages/Pokedex'
import PokemonDetail from './pages/PokemonDetail'
import Favorites from './pages/Favorites'
import Teams from './pages/Teams'
import Battle from './pages/Battle'
import TeamBattle from './pages/TeamBattle'
import History from './pages/History'
import NotFound from './pages/NotFound'

function App() {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Simulate loading resources
    setTimeout(() => {
      setLoading(false)
    }, 1000)
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="pixel-borders p-4 bg-gray-800 rounded-lg">
          <h1 className="text-lg text-center mb-4 text-white">Loading PixelMon...</h1>
          <div className="flex justify-center">
            <div className="w-8 h-8 bg-[#de9c29] rounded-full pixel-bounce"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <PokemonProvider>
      <FavoritesProvider>
        <TeamsProvider>
          <BattleHistoryProvider>
            <div className="min-h-screen flex flex-col">
              <Navbar />
              <main className="flex-grow p-4 container mx-auto">
                <AnimatePresence mode="wait">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/pokedex" element={<Pokedex />} />
                    <Route path="/pokemon/:id" element={<PokemonDetail />} />
                    <Route path="/favorites" element={<Favorites />} />
                    <Route path="/teams" element={<Teams />} />
                    <Route path="/battle" element={<Battle />} />
                    <Route path="/team-battle" element={<TeamBattle />} />
                    <Route path="/history" element={<History />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </AnimatePresence>
              </main>
              <Footer />
            </div>
          </BattleHistoryProvider>
        </TeamsProvider>
      </FavoritesProvider>
    </PokemonProvider>
  )
}

export default App