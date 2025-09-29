# PixelMon Battle

A retro-styled Pokémon battle application built with React and Vite. Browse the Pokédex, create custom teams, and engage in turn-based battles with realistic mechanics.

## Features

### Pokédex
- Browse all Pokémon with detailed information
- View stats, types, abilities, and evolutions
- Search Pokémon by name or ID
- Filter by type
- Pagination support

### Battle System
- **1v1 Battles**: Select your Pokémon and opponent for quick battles
- **Team Battles**: Build teams of up to 6 Pokémon and battle against AI teams
- Type effectiveness system with accurate damage calculations
- Critical hit mechanics
- STAB (Same Type Attack Bonus)
- Three difficulty levels: Easy, Normal, Hard
- Real-time battle animations
- Battle log tracking

### Team Builder
- Create multiple teams with up to 6 Pokémon each
- Add/remove Pokémon from teams
- View team composition with type diversity
- Save teams locally using JSON Server

### Favorites
- Mark Pokémon as favorites
- Quick access to favorite Pokémon
- Persistent storage

### Battle History
- Track all battle results
- View detailed battle logs
- See battle statistics (duration, turns, damage dealt)
- Filter by battle type (1v1 or Team)

## Tech Stack

- **React 19** - UI framework
- **Vite 6** - Build tool and dev server
- **React Router 7** - Client-side routing
- **TailwindCSS 4** - Styling
- **Framer Motion 12** - Animations
- **Axios** - HTTP client for API requests
- **JSON Server** - Local data storage
- **PokeAPI** - Pokémon data source

## Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

## Usage

### Development

Run both the development server and JSON Server concurrently:
```bash
npm start
```

This will start:
- Vite dev server on `http://localhost:5173`
- JSON Server on `http://localhost:3001`

### Build

Build for production:
```bash
npm run build
```

### Preview

Preview production build:
```bash
npm run preview
```

### Other Commands

- Run only Vite dev server: `npm run dev`
- Run only JSON Server: `npm run server`
- Lint code: `npm run lint`

## Project Structure

```
src/
├── components/
│   ├── layout/          # Navbar, Footer
│   └── pokedex/         # PokemonCard
├── contexts/            # React Context providers
│   ├── PokemonContext.jsx
│   ├── FavoritesContext.jsx
│   ├── TeamsContext.jsx
│   └── BattleHistoryContext.jsx
├── pages/               # Route components
│   ├── Home.jsx
│   ├── Pokedex.jsx
│   ├── PokemonDetail.jsx
│   ├── Battle.jsx
│   ├── TeamBattle.jsx
│   ├── Teams.jsx
│   ├── Favorites.jsx
│   ├── History.jsx
│   └── NotFound.jsx
├── utils/
│   └── battleUtils.js   # Battle calculations and simulations
├── App.jsx
└── main.jsx
```

## Battle Mechanics

The battle system implements Pokémon-style combat mechanics:

- **Damage Formula**: Based on official Pokémon damage calculation including level, attack/defense stats, move power, STAB, and type effectiveness
- **Type Effectiveness**: Complete type chart with super effective (2x), not very effective (0.5x), and immunity (0x) modifiers
- **Critical Hits**: 1/16 chance for 1.5x damage multiplier
- **Speed Priority**: Faster Pokémon attacks first (with random variance)
- **Difficulty Modifiers**: Adjust opponent stats based on selected difficulty

## Data Storage

- **Favorites**: Stored in `db.json` via JSON Server
- **Teams**: Stored in `db.json` via JSON Server
- **Battle History**: Stored in `db.json` via JSON Server
- **Pokémon Data**: Fetched from PokeAPI

## API Integration

The application uses [PokeAPI](https://pokeapi.co/) for Pokémon data:
- `/pokemon` - List and individual Pokémon data
- `/pokemon/{id}` - Detailed Pokémon information
- `/type/{type}` - Type-specific data
- `/pokemon-species/{id}` - Evolution chain data

## Styling

The application features a retro pixel art aesthetic:
- Custom pixel-style borders
- Retro color scheme (blue: #004aad, gold: #de9c29)
- Press Start 2P font for that classic feel
- Type-based color coding for Pokémon
- Responsive design for mobile and desktop

## Browser Support

Modern browsers with ES6+ support:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## License

This project is for educational purposes. Pokémon and related assets are property of Nintendo/Game Freak.