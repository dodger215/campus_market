# StreetWise Campus Trade Market - Backend Integration

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm 8+
- Git

### Installation & Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start the Backend Server**
   ```bash
   npm start
   # or for development with auto-reload
   npm run dev
   ```

3. **Access the Application**
   - Backend API: http://localhost:5000
   - Frontend: Open `index.html` in your browser
   - Health Check: http://localhost:5000/api/health

## 🏗️ Architecture Overview

### Backend Components
- **Express.js Server** - RESTful API endpoints
- **Socket.io** - Real-time messaging and notifications
- **JWT Authentication** - Secure user authentication
- **Multer** - File upload handling
- **In-Memory Database** - Demo data storage (replace with PostgreSQL in production)

### Frontend Integration
- **API Client** - HTTP requests to backend
- **Socket.io Client** - Real-time features
- **Fallback System** - Works offline with localStorage

## 📡 API Endpoints

### Authentication
```
POST /api/auth/register     - User registration
POST /api/auth/login        - User login  
POST /api/auth/admin-login  - Admin login
```

### Items & Marketplace
```
GET  /api/items            - Get all items (with pagination/filters)
POST /api/items            - Create new item
GET  /api/items/:id        - Get item by ID
PUT  /api/items/:id        - Update item
DELETE /api/items/:id      - Delete item
```

### User Management
```
GET  /api/users/profile    - Get user profile
PUT  /api/users/profile    - Update user profile
```

### Universities & Categories
```
GET  /api/universities     - Get all universities
GET  /api/categories       - Get all categories
```

### Notifications
```
GET  /api/notifications           - Get user notifications
PUT  /api/notifications/:id/read  - Mark notification as read
```

### Admin Panel
```
GET  /api/admin/users      - Get all users (admin only)
GET  /api/admin/items      - Get all items (admin only)
PUT  /api/admin/users/:id/status   - Update user status
PUT  /api/admin/items/:id/status   - Update item status
```

## 🔐 Authentication

### User Registration
```javascript
const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        name: 'John Doe',
        email: 'john@university.edu.gh',
        password: 'password123',
        university: 'Ghana Communication Technology University',
        studentId: 'GCTU/2023/001234',
        academicYear: 'Year 2',
        studyLevel: 'Undergraduate',
        programme: 'Computer Science'
    })
});
```

### User Login
```javascript
const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        email: 'john@university.edu.gh',
        password: 'password123'
    })
});

const { token, user } = await response.json();
// Store token for authenticated requests
localStorage.setItem('streetwise_token', token);
```

### Admin Login
```javascript
const response = await fetch('/api/auth/admin-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        email: 'admin@streetwise.edu.gh',
        password: 'admin123',
        adminCode: 'STREETWISE2024'
    })
});
```

## 💬 Real-time Features

### Socket.io Connection
```javascript
// Connect to real-time server
const socket = io('http://localhost:5000', {
    auth: { token: 'your-jwt-token' }
});

// Join conversation
socket.emit('join_conversation', conversationId);

// Send message
socket.emit('send_message', {
    conversationId: 'conv-123',
    message: 'Hello!',
    messageType: 'text'
});

// Listen for new messages
socket.on('new_message', (message) => {
    console.log('New message:', message);
});

// Listen for notifications
socket.on('notification', (notification) => {
    console.log('New notification:', notification);
});
```

## 📁 File Upload

### Item Images
```javascript
const formData = new FormData();
formData.append('title', 'MacBook Pro');
formData.append('description', 'Excellent condition laptop');
formData.append('price', '8500');
formData.append('category', 'Electronics');
formData.append('condition', 'Excellent');
formData.append('images', imageFile1);
formData.append('images', imageFile2);

const response = await fetch('/api/items', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
});
```

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    university VARCHAR(255),
    student_id VARCHAR(50),
    role ENUM('student', 'admin') DEFAULT 'student',
    verification_status ENUM('pending', 'verified', 'rejected') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Items Table
```sql
CREATE TABLE items (
    id UUID PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'GHS',
    category VARCHAR(100) NOT NULL,
    condition VARCHAR(50) NOT NULL,
    seller_id UUID REFERENCES users(id),
    status ENUM('available', 'sold', 'pending') DEFAULT 'available',
    views INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🔧 Configuration

### Environment Variables
Create a `.env` file:
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key
FRONTEND_URL=http://localhost:3000
```

### Docker Deployment
```bash
# Build and run with Docker
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 🧪 Testing

### API Testing with curl
```bash
# Health check
curl http://localhost:5000/api/health

# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@university.edu.gh","password":"password123","university":"Ghana Communication Technology University"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@university.edu.gh","password":"password123"}'
```

## 🚀 Production Deployment

### 1. Database Setup
Replace in-memory database with PostgreSQL:
```bash
# Install PostgreSQL
sudo apt-get install postgresql postgresql-contrib

# Create database
sudo -u postgres createdb streetwise_campus

# Run migrations
npm run migrate
```

### 2. Environment Configuration
```env
NODE_ENV=production
DATABASE_URL=postgresql://user:password@localhost:5432/streetwise_campus
JWT_SECRET=your-production-secret-key
FRONTEND_URL=https://your-domain.com
```

### 3. File Storage
Configure cloud storage for production:
```env
AWS_ACCESS_KEY_ID=your-aws-key
AWS_SECRET_ACCESS_KEY=your-aws-secret
AWS_S3_BUCKET=streetwise-campus-uploads
```

### 4. Payment Integration
Add real payment gateway credentials:
```env
MTN_MOMO_API_KEY=your-mtn-api-key
TECEL_API_KEY=your-tecel-api-key
AIRTELTIGO_API_KEY=your-airteltigo-api-key
```

## 📊 Monitoring & Analytics

### Health Monitoring
- Health check endpoint: `/api/health`
- Server status monitoring
- Error tracking and logging

### Performance Metrics
- Request/response times
- Database query performance
- Real-time connection monitoring

## 🔒 Security Features

### Authentication & Authorization
- JWT token-based authentication
- Role-based access control (RBAC)
- Password hashing with bcrypt
- Rate limiting on API endpoints

### Data Protection
- Input validation and sanitization
- CORS configuration
- Helmet.js security headers
- File upload restrictions

## 🐛 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Find process using port 5000
   lsof -i :5000
   # Kill process
   kill -9 <PID>
   ```

2. **CORS Errors**
   - Check FRONTEND_URL in environment variables
   - Ensure frontend is running on correct port

3. **File Upload Issues**
   - Check uploads directory permissions
   - Verify file size limits (5MB max)

4. **Socket.io Connection Issues**
   - Verify JWT token is valid
   - Check CORS configuration
   - Ensure WebSocket support

### Debug Mode
```bash
# Enable debug logging
DEBUG=* npm start

# Socket.io debug
DEBUG=socket.io* npm start
```

## 📈 Performance Optimization

### Caching
- Redis for session storage
- Response caching for static data
- CDN for image delivery

### Database Optimization
- Index on frequently queried fields
- Connection pooling
- Query optimization

### Real-time Optimization
- Room-based message delivery
- Message batching
- Connection pooling

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

- Documentation: [Backend README](BACKEND_README.md)
- Issues: [GitHub Issues](https://github.com/streetwise-campus/issues)
- Email: support@streetwise.edu.gh

---

**StreetWise Campus Trade Market** - Connecting Ghanaian university students through trade and commerce. 🇬🇭🎓
