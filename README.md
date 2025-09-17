# StreetWise Campus Trade Market App

A modern, responsive web application for buying, selling, and trading items on campus. Built with HTML5, CSS3, and JavaScript, featuring a Progressive Web App (PWA) architecture with advanced trade system and multicurrency support.

## 🚀 Features

### Core Functionality
- **Browse Items**: Search and filter through available items by category
- **Sell Items**: List new items with photos, descriptions, and pricing
- **Shopping Cart**: Add items to cart and manage purchases
- **User Authentication**: Login/signup system with user profiles
- **User Profiles**: Manage your listings, stats, and purchase history
- **Notifications**: Real-time notification system with different types
- **Favorites**: Save and manage favorite items
- **Contact System**: Direct messaging with sellers via email

### Categories
- 📚 Textbooks
- 💻 Electronics
- 🛋️ Furniture
- 👕 Clothing
- 🏃 Sports & Fitness
- 🔧 Other Items

### Technical Features
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Progressive Web App**: Installable on devices with offline support
- **Modern UI/UX**: Clean, intuitive interface with smooth animations
- **Data Persistence**: localStorage integration for user data and preferences
- **User Authentication**: Complete login/signup system with session management
- **Notification System**: Real-time notifications with read/unread status
- **Advanced Filtering**: Category, price range, and sorting options
- **Accessibility**: Keyboard navigation and screen reader support
- **Performance**: Optimized loading and smooth interactions

## 🛠️ Technologies Used

### Frontend
- **HTML5**: Semantic markup and modern web standards
- **CSS3**: Flexbox, Grid, animations, and responsive design
- **JavaScript (ES6+)**: Modern JavaScript with classes and modules
- **Font Awesome**: Icons for enhanced visual appeal
- **Google Fonts**: Inter font family for typography
- **Service Worker**: Offline functionality and caching
- **Web App Manifest**: PWA installation support

### Backend (Full Stack Mode)
- **Node.js**: Server-side JavaScript runtime
- **Express.js**: Web application framework
- **Socket.io**: Real-time bidirectional communication
- **JWT**: JSON Web Tokens for authentication
- **Multer**: File upload handling
- **bcryptjs**: Password hashing
- **CORS**: Cross-origin resource sharing
- **Helmet**: Security middleware

## 🚀 Getting Started

### Prerequisites
- **Frontend Only**: Modern web browser (Chrome, Firefox, Safari, Edge)
- **Full Stack**: Node.js 18+, npm 8+

### Quick Start (Frontend Only)
1. Clone or download this repository
2. Open `index.html` in your web browser
3. Start exploring the marketplace!

### Full Stack Setup (Recommended)
1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Backend Server**
   ```bash
   npm start
   # or for development
   npm run dev
   ```

3. **Access Application**
   - Backend API: http://localhost:5000
   - Frontend: Open `index.html` in browser
   - Health Check: http://localhost:5000/api/health

### Admin Access
- **Email**: admin@streetwise.edu.gh
- **Password**: admin123
- **Admin Code**: STREETWISE2024

## 📱 PWA Features

- **Installable**: Add to home screen on mobile devices
- **Offline Support**: Browse cached content without internet
- **Push Notifications**: Get notified about new items (ready for implementation)
- **Background Sync**: Sync offline actions when connection is restored
- **App-like Experience**: Full-screen mode and native feel

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- A local web server (optional, for development)

### Installation

1. **Clone or Download** the project files
2. **Open** `index.html` in your web browser
3. **For Development**: Use a local server like Live Server (VS Code) or Python's http.server

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (if you have http-server installed)
npx http-server
```

### Usage

1. **Create Account**: Click "Login" to sign up or sign in
2. **Browse Items**: Use the search bar, filters, or click on category cards
3. **Sell Items**: Click the "Sell" button to list new items (requires login)
4. **Add to Cart**: Click the cart icon on any item
5. **Manage Favorites**: Click the heart icon to save items
6. **View Notifications**: Click the bell icon for updates
7. **Profile Management**: Access your profile, listings, and stats
8. **Contact Sellers**: Use the contact button to email sellers directly
9. **Mobile**: Install as PWA for app-like experience

## 📁 Project Structure

```
streetwise-campus-trade-market/
├── index.html          # Main HTML file
├── styles.css          # All CSS styles and responsive design
├── script.js           # JavaScript functionality
├── api-client.js       # Backend API client
├── server.js           # Backend Express.js server
├── package.json        # Node.js dependencies
├── Dockerfile          # Docker configuration
├── docker-compose.yml  # Docker Compose setup
├── start.js            # Startup script
├── manifest.json       # PWA manifest file
├── sw.js              # Service worker for offline support
├── BACKEND_README.md   # Backend documentation
├── README.md          # Project documentation
└── icons/             # PWA icons (to be added)
    ├── icon-72x72.png
    ├── icon-96x96.png
    ├── icon-128x128.png
    ├── icon-144x144.png
    ├── icon-152x152.png
    ├── icon-192x192.png
    ├── icon-384x384.png
    └── icon-512x512.png
```

## 🎨 Design Features

### Color Scheme
- **Primary**: Blue (#2563eb) - Trust and reliability
- **Secondary**: Slate (#64748b) - Professional and modern
- **Accent**: Amber (#f59e0b) - Attention and highlights
- **Background**: Light gray (#f8fafc) - Clean and minimal
- **Trade Badge**: Orange (#f59e0b) - Trading and exchange
- **Service Badge**: Yellow (#eab308) - Services and tutoring

### Typography
- **Font Family**: Inter - Modern, readable, and professional
- **Weights**: 300, 400, 500, 600, 700
- **Responsive**: Scales appropriately across devices

### Animations
- **Smooth Transitions**: 0.3s cubic-bezier for natural feel
- **Hover Effects**: Subtle lift and color changes
- **Loading States**: Spinner animations for better UX
- **Scroll Animations**: Elements fade in as they come into view

## 🔧 Customization

### Adding New Categories
1. Update the `categories` array in `script.js`
2. Add corresponding CSS styles in `styles.css`
3. Update the category icons mapping

### Styling Changes
- Modify CSS custom properties in `:root` for global changes
- Update component-specific styles in their respective sections
- Responsive breakpoints: 768px (tablet), 480px (mobile)

### Functionality Extensions
- Add user authentication system
- Implement real-time messaging
- Add payment processing
- Include image upload functionality
- Add item favoriting system

## 📱 Mobile Optimization

- **Touch-Friendly**: Large tap targets and intuitive gestures
- **Responsive Images**: Optimized for different screen sizes
- **Mobile Menu**: Collapsible navigation for small screens
- **PWA Installation**: Native app-like experience
- **Offline Support**: Browse without internet connection

## 🔒 Security Considerations

- **Input Validation**: Client-side validation for forms
- **XSS Prevention**: Proper escaping of user input
- **HTTPS**: Required for PWA features and service worker
- **Content Security Policy**: Ready for implementation

## 🚀 Performance Optimizations

- **Lazy Loading**: Images and content load as needed
- **Caching Strategy**: Service worker caches static assets
- **Minification**: CSS and JS can be minified for production
- **Image Optimization**: WebP format support ready
- **Code Splitting**: Modular JavaScript architecture

## 🧪 Testing

### Browser Compatibility
- ✅ Chrome 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ✅ Edge 80+

### Device Testing
- ✅ Desktop (1920x1080)
- ✅ Tablet (768x1024)
- ✅ Mobile (375x667)

## 📈 Future Enhancements

### Phase 2 Features
- [x] User authentication and profiles
- [x] Advanced search filters
- [x] Notification system
- [x] Favorites system
- [ ] Real-time chat system
- [ ] Payment integration (Stripe/PayPal)
- [ ] Image upload and management
- [ ] Item recommendations
- [ ] Seller ratings and reviews
- [ ] Push notifications
- [ ] Admin dashboard

### Technical Improvements
- [ ] Backend API integration
- [ ] Database implementation
- [ ] Image optimization service
- [ ] Advanced caching strategies
- [ ] Performance monitoring
- [ ] Error tracking
- [ ] A/B testing framework

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 📞 Support

For support, questions, or feature requests:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## 🙏 Acknowledgments

- Design inspiration from modern marketplace apps
- Icons provided by Font Awesome
- Typography by Google Fonts
- PWA best practices from Google's Web Fundamentals

---

**Built with ❤️ for the campus community**
