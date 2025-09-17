// StreetWise Campus Trade Market - Backend Server
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const { Server } = require('socket.io');
const http = require('http');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Environment variables
const PORT = 8000;
const JWT_SECRET = process.env.JWT_SECRET || 'streetwise-campus-trade-market-secret-key-2024';
const NODE_ENV = process.env.NODE_ENV || 'development';

// Middleware
app.use(helmet());
app.use(cors({
    origin: "*",
    credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Auth rate limiting
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // limit each IP to 5 requests per windowMs
    message: 'Too many authentication attempts, please try again later.'
});
app.use('/api/auth/', authLimiter);

// File upload configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(__dirname, 'uploads');
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'), false);
        }
    }
});

// Ensure uploads directory exists
const ensureUploadsDir = async () => {
    try {
        await fs.access('uploads');
    } catch {
        await fs.mkdir('uploads', { recursive: true });
    }
};

// In-memory database (replace with real database in production)
let database = {
    users: [],
    items: [],
    trades: [],
    conversations: [],
    messages: [],
    reviews: [],
    notifications: [],
    favorites: [],
    cart: [],
    universities: [],
    categories: [
        { id: '1', name: 'Books', description: 'Textbooks and academic materials' },
        { id: '2', name: 'Electronics', description: 'Laptops, phones, gadgets' },
        { id: '3', name: 'Furniture', description: 'Desks, chairs, storage' },
        { id: '4', name: 'Clothing', description: 'Clothes and accessories' },
        { id: '5', name: 'Sports & Recreation', description: 'Sports equipment and gear' },
        { id: '6', name: 'Home & Living', description: 'Home appliances and items' },
        { id: '7', name: 'Software & Digital', description: 'Software licenses and digital products' },
        { id: '8', name: 'Services', description: 'Tutoring and other services' },
        { id: '9', name: 'Other', description: 'Miscellaneous items' }
    ]
};

// Load sample data
const loadSampleData = () => {
    // Sample universities
    database.universities = [
        {
            id: '1',
            name: 'Ghana Communication Technology University',
            shortName: 'GCTU',
            type: 'public',
            location: 'Accra',
            established: 2005,
            studentIdFormat: '^[0-9]{9}$',
            website: 'https://www.gctu.edu.gh',
            isFounder: true
        },
        {
            id: '2',
            name: 'University of Ghana',
            shortName: 'UG',
            type: 'public',
            location: 'Legon, Accra',
            established: 1948,
            studentIdFormat: '^[0-9]{9}$',
            website: 'https://www.ug.edu.gh',
            isFounder: false
        },
        {
            id: '3',
            name: 'Kwame Nkrumah University of Science and Technology',
            shortName: 'KNUST',
            type: 'public',
            location: 'Kumasi',
            established: 1952,
            studentIdFormat: '^[0-9]{9}$',
            website: 'https://www.knust.edu.gh',
            isFounder: false
        }
    ];

    // Sample admin user
    const adminPassword = bcrypt.hashSync('admin123', 10);
    database.users.push({
        id: 'admin-1',
        email: 'admin@streetwise.edu.gh',
        password: adminPassword,
        name: 'System Administrator',
        role: 'admin',
        university: 'Ghana Communication Technology University',
        verificationStatus: 'verified',
        createdAt: new Date().toISOString(),
        isActive: true
    });
};

// Authentication middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid or expired token' });
        }
        req.user = user;
        next();
    });
};

// Role-based access control
const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ error: 'Insufficient permissions' });
        }
        next();
    };
};

// Socket.io authentication middleware
io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
        return next(new Error('Authentication error'));
    }
    
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) return next(new Error('Authentication error'));
        socket.userId = decoded.userId;
        socket.userRole = decoded.role;
        next();
    });
});

// Socket.io connection handling
io.on('connection', (socket) => {
    console.log(`User ${socket.userId} connected`);
    
    // Join user-specific room
    socket.join(`user_${socket.userId}`);
    
    // Join conversation room
    socket.on('join_conversation', (conversationId) => {
        socket.join(`conversation_${conversationId}`);
    });
    
    // Handle new messages
    socket.on('send_message', async (data) => {
        const { conversationId, message, messageType = 'text' } = data;
        
        // Create new message
        const newMessage = {
            id: uuidv4(),
            conversationId,
            senderId: socket.userId,
            message,
            messageType,
            isRead: false,
            createdAt: new Date().toISOString()
        };
        
        // Add to database
        database.messages.push(newMessage);
        
        // Get conversation
        const conversation = database.conversations.find(c => c.id === conversationId);
        if (!conversation) return;
        
        const recipientId = conversation.buyerId === socket.userId 
            ? conversation.sellerId 
            : conversation.buyerId;
        
        // Send message to conversation room
        io.to(`conversation_${conversationId}`).emit('new_message', newMessage);
        
        // Send notification to recipient
        const notification = {
            id: uuidv4(),
            userId: recipientId,
            type: 'message',
            title: 'New Message',
            message: `You have a new message`,
            isRead: false,
            createdAt: new Date().toISOString()
        };
        
        database.notifications.push(notification);
        io.to(`user_${recipientId}`).emit('notification', notification);
    });
    
    // Handle typing indicators
    socket.on('typing_start', (conversationId) => {
        socket.to(`conversation_${conversationId}`).emit('user_typing', {
            userId: socket.userId,
            isTyping: true
        });
    });
    
    socket.on('typing_stop', (conversationId) => {
        socket.to(`conversation_${conversationId}`).emit('user_typing', {
            userId: socket.userId,
            isTyping: false
        });
    });
    
    socket.on('disconnect', () => {
        console.log(`User ${socket.userId} disconnected`);
    });
});

// API Routes

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        timestamp: new Date().toISOString(),
        environment: NODE_ENV 
    });
});

// Authentication routes
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password, university, studentId, academicYear, studyLevel, programme } = req.body;
        
        // Check if user already exists
        const existingUser = database.users.find(u => u.email === email);
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }
        
        // Hash password
        const hashedPassword = bcrypt.hashSync(password, 10);
        
        // Create user
        const newUser = {
            id: uuidv4(),
            email,
            password: hashedPassword,
            name,
            university,
            studentId,
            academicYear,
            studyLevel,
            programme,
            role: 'student',
            verificationStatus: 'pending',
            createdAt: new Date().toISOString(),
            isActive: true
        };
        
        database.users.push(newUser);
        
        // Generate JWT token
        const token = jwt.sign(
            { userId: newUser.id, email: newUser.email, role: newUser.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );
        
        res.status(201).json({
            message: 'User created successfully',
            token,
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                university: newUser.university,
                role: newUser.role,
                verificationStatus: newUser.verificationStatus
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Find user
        const user = database.users.find(u => u.email === email && u.isActive);
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        // Check password
        const isValidPassword = bcrypt.compareSync(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        // Generate JWT token
        const token = jwt.sign(
            { userId: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );
        
        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                university: user.university,
                role: user.role,
                verificationStatus: user.verificationStatus
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Admin login
app.post('/api/auth/admin-login', async (req, res) => {
    try {
        const { email, password, adminCode } = req.body;
        
        // Check admin code
        if (adminCode !== 'STREETWISE2024') {
            return res.status(401).json({ error: 'Invalid admin code' });
        }
        
        // Find admin user
        const user = database.users.find(u => u.email === email && u.role === 'admin' && u.isActive);
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        // Check password
        const isValidPassword = bcrypt.compareSync(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        // Generate JWT token
        const token = jwt.sign(
            { userId: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );
        
        res.json({
            message: 'Admin login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Items routes
app.get('/api/items', (req, res) => {
    try {
        const { page = 1, limit = 20, category, search, sortBy = 'newest' } = req.query;
        
        let items = [...database.items];
        
        // Filter by category
        if (category) {
            items = items.filter(item => item.category === category);
        }
        
        // Search
        if (search) {
            const searchTerm = search.toLowerCase();
            items = items.filter(item => 
                item.title.toLowerCase().includes(searchTerm) ||
                item.description.toLowerCase().includes(searchTerm)
            );
        }
        
        // Sort
        switch (sortBy) {
            case 'price_low':
                items.sort((a, b) => a.price - b.price);
                break;
            case 'price_high':
                items.sort((a, b) => b.price - a.price);
                break;
            case 'newest':
            default:
                items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                break;
        }
        
        // Pagination
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + parseInt(limit);
        const paginatedItems = items.slice(startIndex, endIndex);
        
        res.json({
            items: paginatedItems,
            total: items.length,
            page: parseInt(page),
            limit: parseInt(limit),
            totalPages: Math.ceil(items.length / limit)
        });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.post('/api/items', authenticateToken, upload.array('images', 5), (req, res) => {
    try {
        const { title, description, price, category, condition, location, acceptsCash, acceptsTrade, acceptsServices, tradeInterests } = req.body;
        
        const newItem = {
            id: uuidv4(),
            title,
            description,
            price: parseFloat(price),
            currency: 'GHS',
            category,
            condition,
            sellerId: req.user.userId,
            location,
            status: 'available',
            views: 0,
            acceptsCash: acceptsCash === 'true',
            acceptsTrade: acceptsTrade === 'true',
            acceptsServices: acceptsServices === 'true',
            tradeInterests: tradeInterests || '',
            images: req.files ? req.files.map(file => `/uploads/${file.filename}`) : [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        database.items.push(newItem);
        
        res.status(201).json({
            message: 'Item created successfully',
            item: newItem
        });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/api/items/:id', (req, res) => {
    try {
        const item = database.items.find(i => i.id === req.params.id);
        if (!item) {
            return res.status(404).json({ error: 'Item not found' });
        }
        
        // Increment views
        item.views = (item.views || 0) + 1;
        
        res.json(item);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Universities routes
app.get('/api/universities', (req, res) => {
    res.json(database.universities);
});

// Categories routes
app.get('/api/categories', (req, res) => {
    res.json(database.categories);
});

// User routes
app.get('/api/users/profile', authenticateToken, (req, res) => {
    try {
        const user = database.users.find(u => u.id === req.user.userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        // Get user's items
        const userItems = database.items.filter(item => item.sellerId === req.user.userId);
        
        res.json({
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                university: user.university,
                studentId: user.studentId,
                academicYear: user.academicYear,
                studyLevel: user.studyLevel,
                programme: user.programme,
                role: user.role,
                verificationStatus: user.verificationStatus,
                createdAt: user.createdAt
            },
            stats: {
                listings: userItems.length,
                sold: userItems.filter(item => item.status === 'sold').length,
                views: userItems.reduce((total, item) => total + (item.views || 0), 0)
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Notifications routes
app.get('/api/notifications', authenticateToken, (req, res) => {
    try {
        const userNotifications = database.notifications
            .filter(n => n.userId === req.user.userId)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        res.json(userNotifications);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.put('/api/notifications/:id/read', authenticateToken, (req, res) => {
    try {
        const notification = database.notifications.find(n => n.id === req.params.id && n.userId === req.user.userId);
        if (!notification) {
            return res.status(404).json({ error: 'Notification not found' });
        }
        
        notification.isRead = true;
        res.json({ message: 'Notification marked as read' });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Admin routes
app.get('/api/admin/users', authenticateToken, requireRole(['admin']), (req, res) => {
    try {
        const users = database.users.map(user => ({
            id: user.id,
            name: user.name,
            email: user.email,
            university: user.university,
            role: user.role,
            verificationStatus: user.verificationStatus,
            createdAt: user.createdAt,
            isActive: user.isActive
        }));
        
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/api/admin/items', authenticateToken, requireRole(['admin']), (req, res) => {
    try {
        const items = database.items.map(item => ({
            id: item.id,
            title: item.title,
            sellerId: item.sellerId,
            price: item.price,
            status: item.status,
            createdAt: item.createdAt
        }));
        
        res.json(items);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// Error handling middleware
app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'File too large. Maximum size is 5MB.' });
        }
    }
    
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Initialize server
const startServer = async () => {
    try {
        await ensureUploadsDir();
        loadSampleData();
        
        server.listen(PORT, () => {
            console.log(`🚀 StreetWise Campus Trade Market Server running on port ${PORT}`);
            console.log(`📱 Environment: ${NODE_ENV}`);
            console.log(`🔗 API Base URL: http://localhost:${PORT}/api`);
            console.log(`📁 Upload Directory: ${path.join(__dirname, 'uploads')}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();

module.exports = { app, server, io };
