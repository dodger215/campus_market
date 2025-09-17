# 🚀 StreetWise Campus Trade Market - Deployment Guide

## 📋 Deployment Options

### Option 1: Frontend on Netlify + Backend on Railway (Recommended)
- **Frontend**: Netlify (Free tier)
- **Backend**: Railway (Free tier available)
- **Database**: Railway PostgreSQL
- **File Storage**: Cloudinary (Free tier)

### Option 2: Full Stack on Vercel
- **Frontend**: Vercel (Free tier)
- **Backend**: Vercel Serverless Functions
- **Database**: Vercel Postgres
- **File Storage**: Vercel Blob

### Option 3: Full Stack on Render
- **Frontend**: Render Static Site (Free tier)
- **Backend**: Render Web Service (Free tier)
- **Database**: Render PostgreSQL
- **File Storage**: AWS S3

---

## 🌐 Option 1: Netlify + Railway Deployment

### Step 1: Deploy Backend to Railway

1. **Create Railway Account**
   - Go to [railway.app](https://railway.app)
   - Sign up with GitHub

2. **Deploy Backend**
   ```bash
   # Install Railway CLI
   npm install -g @railway/cli
   
   # Login to Railway
   railway login
   
   # Initialize project
   railway init
   
   # Deploy
   railway up
   ```

3. **Set Environment Variables in Railway**
   ```env
   NODE_ENV=production
   PORT=5000
   JWT_SECRET=your-production-secret-key
   FRONTEND_URL=https://your-netlify-site.netlify.app
   DATABASE_URL=postgresql://user:pass@host:port/db
   ```

4. **Add PostgreSQL Database**
   - In Railway dashboard, click "New" → "Database" → "PostgreSQL"
   - Copy the DATABASE_URL to environment variables

### Step 2: Deploy Frontend to Netlify

1. **Prepare Repository**
   ```bash
   # Create .gitignore
   echo "node_modules/
   .env
   uploads/
   logs/
   *.log" > .gitignore
   
   # Initialize git
   git init
   git add .
   git commit -m "Initial commit"
   ```

2. **Push to GitHub**
   ```bash
   # Create repository on GitHub
   # Add remote
   git remote add origin https://github.com/yourusername/streetwise-campus-trade-market.git
   git push -u origin main
   ```

3. **Deploy to Netlify**
   - Go to [netlify.com](https://netlify.com)
   - Click "New site from Git"
   - Connect GitHub repository
   - Build settings:
     - Build command: (leave empty)
     - Publish directory: (leave empty - root)
   - Click "Deploy site"

4. **Configure Environment Variables in Netlify**
   - Go to Site settings → Environment variables
   - Add:
     ```
     REACT_APP_API_URL=https://your-railway-backend.railway.app
     ```

### Step 3: Update Frontend API Configuration

Update the API client to use the production backend URL:

```javascript
// In api-client.js, update the baseURL
class StreetWiseAPI {
    constructor(baseURL = process.env.REACT_APP_API_URL || 'https://your-railway-backend.railway.app/api') {
        this.baseURL = baseURL;
        // ... rest of the code
    }
}
```

---

## 🚀 Option 2: Vercel Full Stack Deployment

### Step 1: Prepare for Vercel

1. **Create Vercel Configuration**
   ```json
   // vercel.json
   {
     "version": 2,
     "builds": [
       {
         "src": "server.js",
         "use": "@vercel/node"
       },
       {
         "src": "index.html",
         "use": "@vercel/static"
       }
     ],
     "routes": [
       {
         "src": "/api/(.*)",
         "dest": "/server.js"
       },
       {
         "src": "/(.*)",
         "dest": "/index.html"
       }
     ]
   }
   ```

2. **Deploy to Vercel**
   ```bash
   # Install Vercel CLI
   npm install -g vercel
   
   # Deploy
   vercel
   
   # Set environment variables
   vercel env add JWT_SECRET
   vercel env add DATABASE_URL
   ```

---

## 🎯 Option 3: Render Full Stack Deployment

### Step 1: Deploy Backend to Render

1. **Create render.yaml**
   ```yaml
   services:
     - type: web
       name: streetwise-backend
       env: node
       buildCommand: npm install
       startCommand: npm start
       envVars:
         - key: NODE_ENV
           value: production
         - key: JWT_SECRET
           generateValue: true
   
   databases:
     - name: streetwise-db
       databaseName: streetwise
       user: streetwise
   ```

2. **Deploy to Render**
   - Connect GitHub repository
   - Select "Web Service"
   - Choose Node.js
   - Set build and start commands

### Step 2: Deploy Frontend to Render

1. **Create Static Site**
   - Select "Static Site"
   - Connect same repository
   - Set build command: (empty)
   - Set publish directory: (root)

---

## 🔧 Environment Variables Setup

### Backend Environment Variables
```env
NODE_ENV=production
PORT=5000
JWT_SECRET=your-super-secure-secret-key
FRONTEND_URL=https://your-frontend-url.com
DATABASE_URL=postgresql://user:pass@host:port/db
REDIS_URL=redis://host:port
AWS_ACCESS_KEY_ID=your-aws-key
AWS_SECRET_ACCESS_KEY=your-aws-secret
AWS_S3_BUCKET=your-bucket-name
```

### Frontend Environment Variables
```env
REACT_APP_API_URL=https://your-backend-url.com/api
REACT_APP_SOCKET_URL=https://your-backend-url.com
```

---

## 📱 PWA Configuration for Production

### Update manifest.json
```json
{
  "name": "StreetWise Campus Trade Market",
  "short_name": "StreetWise Trade",
  "description": "Buy, sell and trade items on campus with fellow students",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#2563eb",
  "icons": [
    {
      "src": "/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

### Update Service Worker
```javascript
// In sw.js, update cache name and URLs
const CACHE_NAME = 'streetwise-campus-trade-market-v1';
const urlsToCache = [
  '/',
  '/styles.css',
  '/script.js',
  '/api-client.js',
  '/manifest.json'
];
```

---

## 🗄️ Database Migration

### For PostgreSQL (Railway/Render)
```sql
-- Create tables
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    university VARCHAR(255),
    student_id VARCHAR(50),
    role VARCHAR(20) DEFAULT 'student',
    verification_status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'GHS',
    category VARCHAR(100) NOT NULL,
    condition VARCHAR(50) NOT NULL,
    seller_id UUID REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'available',
    views INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add indexes
CREATE INDEX idx_items_category ON items(category);
CREATE INDEX idx_items_seller ON items(seller_id);
CREATE INDEX idx_items_status ON items(status);
```

---

## 🔒 Security Configuration

### SSL/HTTPS
- Netlify: Automatic SSL
- Railway: Automatic SSL
- Render: Automatic SSL

### CORS Configuration
```javascript
// In server.js
app.use(cors({
    origin: [
        'https://your-netlify-site.netlify.app',
        'https://your-custom-domain.com'
    ],
    credentials: true
}));
```

### Environment Security
- Use strong JWT secrets
- Enable rate limiting
- Use HTTPS only
- Set secure headers

---

## 📊 Monitoring & Analytics

### Health Checks
```javascript
// Add to server.js
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV,
        version: '1.0.0'
    });
});
```

### Error Tracking
- Add Sentry for error tracking
- Set up uptime monitoring
- Configure logging

---

## 🚀 Quick Deploy Commands

### Netlify CLI
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy --prod --dir .
```

### Railway CLI
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway up
```

---

## 🎯 Recommended Deployment Strategy

1. **Start with Option 1 (Netlify + Railway)**
   - Easiest to set up
   - Good free tiers
   - Easy to scale

2. **Set up custom domain**
   - Buy domain (e.g., streetwise-campus.com)
   - Configure DNS
   - Enable SSL

3. **Add monitoring**
   - Set up health checks
   - Configure error tracking
   - Monitor performance

4. **Scale as needed**
   - Upgrade to paid tiers
   - Add CDN
   - Implement caching

---

## 🆘 Troubleshooting

### Common Issues

1. **CORS Errors**
   - Check FRONTEND_URL in backend env vars
   - Verify CORS configuration

2. **Database Connection Issues**
   - Check DATABASE_URL format
   - Verify database is running

3. **File Upload Issues**
   - Check file size limits
   - Verify storage configuration

4. **Build Failures**
   - Check Node.js version
   - Verify all dependencies

### Support
- Railway: [docs.railway.app](https://docs.railway.app)
- Netlify: [docs.netlify.com](https://docs.netlify.com)
- Vercel: [vercel.com/docs](https://vercel.com/docs)

---

**Ready to deploy? Choose your preferred option and follow the steps! 🚀**
