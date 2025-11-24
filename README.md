# 🎉 World Festivals Calendar

An interactive web calendar showcasing world festivals by month. Explore festivals visually, filter by country, switch between languages, and enjoy beautiful animations.

![Festival Calendar](https://img.shields.io/badge/Status-Ready-success)
![Languages](https://img.shields.io/badge/Languages-EN%20%7C%20中文-blue)
![Theme](https://img.shields.io/badge/Theme-Light%20%7C%20Dark-purple)

## ✨ Features

### 📅 Calendar Display
- **Month-based view** - Browse festivals organized from January to December
- **Festival cards** - Each card displays a festival image and name
- **Hover tooltips** - See the country name when hovering over a card
- **Responsive grid** - Desktop shows 4 columns, mobile shows a vertical scroll

### 🎨 Festival Details
- **Slide-in panel** - Click any festival card to open a detailed view
- **Bilingual content** - Festival names, countries, and descriptions in English and Chinese
- **Beautiful images** - High-quality photos for each festival
- **Confetti animation** - Celebrate when opening festival details

### 🔍 Filters & Search
- **Country filter** - Dropdown to filter festivals by country
- **Month selector** - View festivals from specific months
- **Search bar** - Find festivals by name, country, or keyword
- **Instant filtering** - All filtering happens client-side with no page reload

### 🌐 Language Toggle
- **English / 中文** - Switch between languages with one click
- **Dynamic updates** - All text updates instantly
- **Persistent preference** - Your language choice is saved

### 🌓 Theme Mode
- **Light/Dark mode** - Toggle between themes
- **Smooth transitions** - Beautiful color transitions
- **Saved preference** - Theme persists across sessions

### 💾 LocalStorage
- Language preference saved
- Theme preference saved
- Filter selections saved (country and month)

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- Python 3 (for running the local server)

### Installation

1. **Clone or download** the project files
2. **Navigate** to the project directory
3. **Start the server**:

```bash
# Using Python 3
python -m http.server 8080

# Or using Python 2
python -m SimpleHTTPServer 8080
```

4. **Open your browser** and go to:
```
http://localhost:8080
```

## 📁 Project Structure

```
Claude-Sonnet-4.5/
├── index.html          # Main HTML structure
├── style.css           # Styles, themes, and animations
├── script.js           # JavaScript functionality
├── festivals.json      # Festival dataset (24 festivals)
└── README.md          # This file
```

## 🎭 Festivals Included

The calendar features **24 festivals** from around the world:

- 🏮 **Chinese New Year** (China, January)
- 🎭 **Carnival** (Brazil, February)
- 🎨 **Holi** (India, March)
- 💦 **Songkran** (Thailand, April)
- 🇲🇽 **Cinco de Mayo** (Mexico, May)
- 🌸 **Midsummer** (Sweden, June)
- 🎆 **Independence Day** (USA, July)
- 🏮 **Obon Festival** (Japan, August)
- 🍺 **Oktoberfest** (Germany, September)
- 🪔 **Diwali** (India, October)
- 💀 **Day of the Dead** (Mexico, November)
- 🎄 **Christmas** (Global, December)

...and many more!

## 🛠️ Technical Details

### Technologies Used
- **HTML5** - Semantic structure
- **CSS3** - Modern styling with CSS variables, Grid, and Flexbox
- **Vanilla JavaScript** - No frameworks required
- **LocalStorage API** - For saving user preferences
- **Canvas API** - For confetti animation

### Browser Support
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

### Responsive Breakpoints
- **Desktop** (1025px+): 4-column grid
- **Tablet** (769px-1024px): 2-column grid
- **Mobile** (<768px): 1-column grid

## 🎨 Customization

### Adding New Festivals

Edit `festivals.json` and add a new festival object:

```json
{
  "id": 25,
  "name": {
    "en": "Festival Name",
    "zh": "节日名称"
  },
  "country": {
    "en": "Country",
    "zh": "国家"
  },
  "month": 1,
  "description": {
    "en": "Description in English",
    "zh": "中文描述"
  },
  "image": "https://picsum.photos/400/300?random=25"
}
```

### Changing Colors

Modify CSS variables in `style.css`:

```css
:root {
    --accent-color: #667eea;  /* Change to your preferred color */
    --accent-hover: #5a67d8;
}
```

### Adjusting Animation Speed

Update transition variables in `style.css`:

```css
:root {
    --transition-fast: 0.2s ease;
    --transition-medium: 0.3s ease;
    --transition-slow: 0.5s ease;
}
```

## 🐛 Known Issues

None at the moment! 🎉

## 📝 License

This project is free to use for educational and personal purposes.

## 👨‍💻 Development

Built with ❤️ as a demonstration of modern web development practices.

### Key Features Implemented
- ✅ Month-based calendar view
- ✅ Festival detail panel with slide-in animation
- ✅ Country, month, and search filters
- ✅ Bilingual support (English/Chinese)
- ✅ Light/Dark theme toggle
- ✅ LocalStorage persistence
- ✅ Responsive design
- ✅ Confetti animation
- ✅ Smooth transitions throughout

## 🙏 Acknowledgments

- Images provided by [Picsum Photos](https://picsum.photos/)
- Festival information compiled from various cultural sources

---

**Enjoy exploring world festivals! 🎊**
