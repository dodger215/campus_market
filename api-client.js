// StreetWise Campus Trade Market - API Client
class StreetWiseAPI {
    constructor(baseURL = null) {
        // Auto-detect API URL based on environment
        if (baseURL) {
            this.baseURL = baseURL;
        } else if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            this.baseURL = 'http://localhost:8000/api';
        } else {
            // Production - try to use environment variable or default
            this.baseURL = process.env.REACT_APP_API_URL || 'https://streetwise-backend.railway.app/api';
        }
        
        this.token = localStorage.getItem('streetwise_token');
        console.log('API Base URL:', this.baseURL);
    }

    // Set authentication token
    setToken(token) {
        this.token = token;
        localStorage.setItem('streetwise_token', token);
    }

    // Clear authentication token
    clearToken() {
        this.token = null;
        localStorage.removeItem('streetwise_token');
    }

    // Make HTTP request
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        // Add authorization header if token exists
        if (this.token) {
            config.headers.Authorization = `Bearer ${this.token}`;
        }

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Request failed');
            }

            return data;
        } catch (error) {
            console.error('API Request failed:', error);
            throw error;
        }
    }

    // Authentication methods
    async register(userData) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    }

    async login(email, password) {
        const response = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        
        if (response.token) {
            this.setToken(response.token);
        }
        
        return response;
    }

    async adminLogin(email, password, adminCode) {
        const response = await this.request('/auth/admin-login', {
            method: 'POST',
            body: JSON.stringify({ email, password, adminCode })
        });
        
        if (response.token) {
            this.setToken(response.token);
        }
        
        return response;
    }

    async logout() {
        this.clearToken();
    }

    // Items methods
    async getItems(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/items${queryString ? `?${queryString}` : ''}`);
    }

    async getItem(id) {
        return this.request(`/items/${id}`);
    }

    async createItem(itemData) {
        const formData = new FormData();
        
        // Add text fields
        Object.keys(itemData).forEach(key => {
            if (key !== 'images') {
                formData.append(key, itemData[key]);
            }
        });
        
        // Add images
        if (itemData.images && itemData.images.length > 0) {
            itemData.images.forEach(image => {
                formData.append('images', image);
            });
        }

        return this.request('/items', {
            method: 'POST',
            headers: {}, // Remove Content-Type to let browser set it for FormData
            body: formData
        });
    }

    async updateItem(id, itemData) {
        return this.request(`/items/${id}`, {
            method: 'PUT',
            body: JSON.stringify(itemData)
        });
    }

    async deleteItem(id) {
        return this.request(`/items/${id}`, {
            method: 'DELETE'
        });
    }

    // User methods
    async getUserProfile() {
        return this.request('/users/profile');
    }

    async updateUserProfile(userData) {
        return this.request('/users/profile', {
            method: 'PUT',
            body: JSON.stringify(userData)
        });
    }

    // Universities methods
    async getUniversities() {
        return this.request('/universities');
    }

    // Categories methods
    async getCategories() {
        return this.request('/categories');
    }

    // Notifications methods
    async getNotifications() {
        return this.request('/notifications');
    }

    async markNotificationAsRead(id) {
        return this.request(`/notifications/${id}/read`, {
            method: 'PUT'
        });
    }

    // Admin methods
    async getAdminUsers() {
        return this.request('/admin/users');
    }

    async getAdminItems() {
        return this.request('/admin/items');
    }

    async updateUserStatus(userId, status) {
        return this.request(`/admin/users/${userId}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status })
        });
    }

    async updateItemStatus(itemId, status) {
        return this.request(`/admin/items/${itemId}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status })
        });
    }

    // Health check
    async healthCheck() {
        return this.request('/health');
    }
}

// Create global API instance
window.streetwiseAPI = new StreetWiseAPI();

// Socket.io client for real-time features
class StreetWiseSocket {
    constructor() {
        this.socket = null;
        this.isConnected = false;
    }

    connect(token) {
        if (this.socket) {
            this.disconnect();
        }

        // Auto-detect Socket.io URL
        let socketURL;
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            socketURL = 'http://localhost:5000';
        } else {
            socketURL = process.env.REACT_APP_SOCKET_URL || 'https://streetwise-backend.railway.app';
        }

        this.socket = io(socketURL, {
            auth: {
                token: token
            }
        });

        this.socket.on('connect', () => {
            console.log('Connected to server');
            this.isConnected = true;
        });

        this.socket.on('disconnect', () => {
            console.log('Disconnected from server');
            this.isConnected = false;
        });

        this.socket.on('connect_error', (error) => {
            console.error('Connection error:', error);
            this.isConnected = false;
        });

        return this.socket;
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
            this.isConnected = false;
        }
    }

    joinConversation(conversationId) {
        if (this.socket) {
            this.socket.emit('join_conversation', conversationId);
        }
    }

    sendMessage(conversationId, message, messageType = 'text') {
        if (this.socket) {
            this.socket.emit('send_message', {
                conversationId,
                message,
                messageType
            });
        }
    }

    onNewMessage(callback) {
        if (this.socket) {
            this.socket.on('new_message', callback);
        }
    }

    onNotification(callback) {
        if (this.socket) {
            this.socket.on('notification', callback);
        }
    }

    onUserTyping(callback) {
        if (this.socket) {
            this.socket.on('user_typing', callback);
        }
    }

    startTyping(conversationId) {
        if (this.socket) {
            this.socket.emit('typing_start', conversationId);
        }
    }

    stopTyping(conversationId) {
        if (this.socket) {
            this.socket.emit('typing_stop', conversationId);
        }
    }
}

// Create global socket instance
window.streetwiseSocket = new StreetWiseSocket();
