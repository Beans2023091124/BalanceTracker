# 🎮 Card Game Tracker

A modern web app for tracking player balances during live Blackjack and Poker games. No physical chips needed!

![Card Game Tracker](https://img.shields.io/badge/React-18.3.1-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-06B6D4)

## ✨ Features

### 🏠 Player Management
- Add/remove players with custom starting balances
- Track balances in real-time
- Reset all balances with one click
- Persistent data (saved in browser)

### ♠️ Blackjack Mode
- Place bets for each player
- Mark results: Blackjack (3:2 payout), Win, Loss, or Push
- **Insurance bets** - Optional side bet when dealer shows an ace
- Sound effects for each outcome
- Transaction history tracking

### ♦️ Poker Mode
- Live pot tracking
- Track bets, raises, calls, and folds for each player
- Support for multiple betting rounds (pre-flop, flop, turn, river)
- **Antes/Blinds** - Optional automatic collection at hand start
- Split pots among multiple winners
- Full transaction logging

### 📊 Transaction History
- Complete log of all game activity
- Filter by player
- View wins, losses, and balance changes
- Timestamps for every transaction
- Clear history option

### 🔊 Sound Effects
- Toggle sounds on/off
- Different sounds for wins, losses, bets, calls, folds
- Special blackjack fanfare
- Chip clicking sounds

### 🎨 Modern UI
- Dark theme with purple accents
- Fully responsive (works on phone, tablet, desktop)
- Smooth animations and transitions
- Intuitive navigation

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- npm or pnpm package manager

### Installation

1. Clone or download this repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open your browser to `http://localhost:5173`

## 📦 Build for Production

Create an optimized production build:

```bash
npm run build
```

The built files will be in the `dist` folder, ready to deploy.

## 🌐 Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed step-by-step instructions on deploying to:
- Vercel (recommended)
- Netlify
- GitHub Pages
- Your own server

## 🎯 How to Use

### First Time Setup
1. Go to the **Home** page
2. Add players with their starting chip amounts
3. Navigate to **Blackjack** or **Poker** to start playing

### Playing Blackjack
1. Enter each player's bet amount
2. Click **Start Round**
3. Play your physical blackjack game
4. Mark each player's result (Blackjack, Win, Loss, Push)
5. Mark insurance results if applicable
6. Click **Finish Round** to update balances

### Playing Poker
1. Optionally set antes/blinds
2. Click **Start New Hand**
3. Track bets, raises, calls, and folds as the hand progresses
4. Use **New Betting Round** for flop/turn/river
5. Select the winner(s) at showdown
6. Click **Finish Hand** to settle balances

### Viewing History
- Click the **History** button (floating in bottom-right)
- View all transactions
- Filter by specific players
- Clear history when starting a new session

## 🛠️ Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS v4** - Styling
- **React Router 7** - Navigation
- **Vite** - Build tool
- **Web Audio API** - Sound effects
- **LocalStorage** - Data persistence

## 📱 Mobile Support

The app is fully responsive and works great on:
- iOS Safari
- Android Chrome
- Desktop browsers

**Tip:** Add to your home screen for a native app-like experience!

## 🔒 Data & Privacy

- All data is stored locally in your browser (localStorage)
- No server, no database, no tracking
- Your data never leaves your device
- Clear your browser data to reset everything

## 🎨 Customization

### Change Color Theme
Edit `/src/app/components/Layout.tsx` and page files to change colors:
- Primary accent: `purple-600` → your color
- Balance display: `purple-400` → your color
- Background: `slate-950` → your color

### Disable Sound Effects
Click the speaker icon in Blackjack or Poker pages, or modify `/src/app/utils/sounds.ts`

## 📄 Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── Layout.tsx              # Navigation & layout
│   │   └── TransactionHistory.tsx  # History modal
│   ├── context/
│   │   └── GameContext.tsx         # Global state management
│   ├── pages/
│   │   ├── Home.tsx                # Player management
│   │   ├── Blackjack.tsx           # Blackjack game
│   │   └── Poker.tsx               # Poker game
│   ├── utils/
│   │   └── sounds.ts               # Sound effects system
│   ├── types.ts                    # TypeScript types
│   ├── routes.tsx                  # Route definitions
│   └── App.tsx                     # App entry point
└── styles/
    └── theme.css                   # Tailwind theme
```

## 🤝 Contributing

This is a personal project, but suggestions are welcome! Feel free to fork and customize for your own use.

## 📝 License

Free to use for personal projects. Built with Figma Make.

## 🎮 Use Cases

Perfect for:
- Home poker games with friends
- Blackjack practice sessions
- Casino night parties
- Teaching card games
- Any situation where you need to track chips without physical currency

## 💡 Tips

1. **Use realistic starting balances** - Makes the game more engaging
2. **Check transaction history** - Review controversial hands
3. **Take breaks** - Use the cancel button if you need to pause
4. **Back up data** - Screenshot your balances before clearing browser data
5. **Test first** - Try a practice round before your real game

## 🐛 Known Issues

None currently! The app has been tested on modern browsers.

## 🔮 Future Ideas

- Export session data as CSV
- Multiple simultaneous game sessions
- Statistics and analytics
- Custom game rules
- Dark/light mode toggle
- Progressive Web App (PWA) support

---

**Enjoy your games!** ♠️♥️♦️♣️
