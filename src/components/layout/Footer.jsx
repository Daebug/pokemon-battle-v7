import { Github, Twitter } from 'lucide-react'

const Footer = () => {
  return (
    <footer className="bg-gray-900 border-t border-gray-800 mt-auto">
      <div className="container mx-auto px-4 py-6">
        <div className="md:flex md:justify-between">
          {/* Logo and description */}
          <div className="mb-6 md:mb-0 md:w-1/3">
            <div className="flex items-center">
              <div className="w-6 h-6 bg-[#de9c29] rounded-full mr-2 pixel-bounce"></div>
              <span className="text-lg font-bold bg-gradient-to-r from-[#004aad] to-[#de9c29] text-transparent bg-clip-text">
                PixelMon
              </span>
            </div>
            <p className="mt-3 text-sm text-gray-400 max-w-md">
              A retro-styled Pokémon battle simulator using the PokéAPI. Create teams, battle AI opponents, and track your progress!
            </p>
          </div>

          {/* Quick links */}
          <div className="grid grid-cols-2 gap-8 md:gap-12 md:w-2/3 md:grid-cols-3">
            <div>
              <h3 className="text-sm font-semibold text-[#de9c29] tracking-wider uppercase mb-3">
                Battle
              </h3>
              <ul className="space-y-2">
                <li>
                  <a href="/battle" className="text-gray-400 hover:text-white text-sm">
                    1v1 Battle
                  </a>
                </li>
                <li>
                  <a href="/team-battle" className="text-gray-400 hover:text-white text-sm">
                    Team Battle
                  </a>
                </li>
                <li>
                  <a href="/history" className="text-gray-400 hover:text-white text-sm">
                    Battle History
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#de9c29] tracking-wider uppercase mb-3">
                Pokémon
              </h3>
              <ul className="space-y-2">
                <li>
                  <a href="/pokedex" className="text-gray-400 hover:text-white text-sm">
                    Pokédex
                  </a>
                </li>
                <li>
                  <a href="/favorites" className="text-gray-400 hover:text-white text-sm">
                    Favorites
                  </a>
                </li>
                <li>
                  <a href="/teams" className="text-gray-400 hover:text-white text-sm">
                    Team Builder
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#de9c29] tracking-wider uppercase mb-3">
                Resources
              </h3>
              <ul className="space-y-2">
                <li>
                  <a 
                    href="https://pokeapi.co/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-white text-sm"
                  >
                    PokéAPI
                  </a>
                </li>
                <li>
                  <a 
                    href="https://github.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-white text-sm flex items-center"
                  >
                    <Github size={14} className="mr-1" /> Source Code
                  </a>
                </li>
                <li>
                  <a 
                    href="https://twitter.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-white text-sm flex items-center"
                  >
                    <Twitter size={14} className="mr-1" /> Updates
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-gray-800 pt-6 flex flex-col md:flex-row justify-between items-center">
          <p className="text-xs text-gray-500">
            &copy; {new Date().getFullYear()} PixelMon Battle. All rights reserved. Pokémon and Pokémon character names are trademarks of Nintendo.
          </p>
          <div className="mt-4 md:mt-0 flex space-x-4">
            <a 
              href="#"
              className="text-gray-500 hover:text-white"
            >
              <span className="sr-only">GitHub</span>
              <Github size={18} />
            </a>
            <a 
              href="#"
              className="text-gray-500 hover:text-white"
            >
              <span className="sr-only">Twitter</span>
              <Twitter size={18} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer