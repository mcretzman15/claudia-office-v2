# 🏰 Claudia's Virtual Office v1.1

An isometric pixel-art virtual office where you can watch Claudia work in real-time.

## ✨ Features

- **Isometric World**: 2.5D pixel art environment
- **Animated Character**: CSS-based Claudia sprite with crown and Italian sash
- **Two Buildings**: Stormbreaker Digital (blue) & TextEvidence (green)
- **Real-time Updates**: Connects to file watcher for live activity
- **Click Interactions**: Click buildings to see task details
- **Character Animation**: Walking, typing, celebrating states
- **Mobile Responsive**: Works on all devices

## 🎮 Controls

- **Click buildings**: See project details
- **Press 1**: Go to Stormbreaker building
- **Press 2**: Go to TextEvidence building
- **Press ESC**: Close building panel

## 🚀 Quick Start

### 1. Start the File Watcher
```bash
cd ~/projects/claudia-office/watcher
npm start
```

### 2. Serve the Office
```bash
cd ~/projects/claudia-office-v2
npm start
```

### 3. Open Browser
Go to `http://localhost:3000`

## 🌐 Deployment

### Vercel
```bash
vercel --prod
```

## 🎨 Architecture

- **Pure HTML/CSS/JS** - No frameworks
- **Isometric CSS** - 2.5D transforms
- **CSS Pixel Art** - All graphics in CSS
- **Polling API** - Connects to local watcher

## 🏗️ File Structure

```
claudia-office-v2/
├── index.html       # Main page
├── css/
│   └── style.css   # Isometric world + animations
├── js/
│   └── app.js      # Game logic + watcher connection
└── vercel.json     # Deployment config
```

## 🎯 v1.1 vs v1.0 Changes

- ✅ Isometric world (not flat)
- ✅ CSS character (not emoji)
- ✅ Walking animations
- ✅ Building click interactions
- ✅ Pure HTML/CSS/JS (no React)
- ✅ Mobile responsive
- ✅ Under 3 second load

## 📱 Mobile

The office scales down automatically. Best viewed on tablet or desktop.

## 🔧 Development

### Test File Changes
Open browser console and run:
```javascript
simulateFileChange('stormbreaker', 'test-file.js');
```

## 📝 License

Built for Matt Cretzman with ❤️ by Claudia