// StreetWise Campus Trade Market - Enhanced Features Integration
// This file contains the enhanced features that integrate with the backend

// Enhanced Chat System
class EnhancedChatSystem {
    constructor(app) {
        this.app = app;
        this.currentConversationId = null;
        this.typingTimeout = null;
    }

    // Initialize chat system
    init() {
        this.setupChatEventListeners();
        this.loadChatHistory();
    }

    // Setup chat event listeners
    setupChatEventListeners() {
        const sendBtn = document.getElementById('sendMessageBtn');
        const messageInput = document.getElementById('chatMessageInput');
        const attachBtn = document.getElementById('attachFileBtn');
        const offerBtn = document.getElementById('makeOfferBtn');

        if (sendBtn) {
            sendBtn.addEventListener('click', () => this.sendMessage());
        }

        if (messageInput) {
            messageInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendMessage();
                } else {
                    this.handleTyping();
                }
            });
        }

        if (attachBtn) {
            attachBtn.addEventListener('click', () => this.attachFile());
        }

        if (offerBtn) {
            offerBtn.addEventListener('click', () => this.makeOffer());
        }
    }

    // Send message
    async sendMessage() {
        const messageInput = document.getElementById('chatMessageInput');
        const message = messageInput.value.trim();
        
        if (!message || !this.app.currentUser) return;

        try {
            // If backend is connected, use real-time messaging
            if (this.app.isBackendConnected && this.app.socket) {
                const conversationId = this.getCurrentConversationId();
                if (conversationId) {
                    this.app.socket.sendMessage(conversationId, message, 'text');
                }
            } else {
                // Fallback to local storage
                this.addLocalMessage(message);
            }
            
            messageInput.value = '';
            this.stopTyping();
        } catch (error) {
            console.error('Failed to send message:', error);
            this.app.showMessage('Failed to send message', 'error');
        }
    }

    // Add message to local storage (fallback)
    addLocalMessage(message) {
        const conversationId = this.getCurrentConversationId() || 'local-conversation';
        const newMessage = {
            id: Date.now().toString(),
            conversationId,
            senderId: this.app.currentUser.id,
            message,
            messageType: 'text',
            isRead: false,
            createdAt: new Date().toISOString()
        };

        // Store in localStorage
        let messages = JSON.parse(localStorage.getItem('streetwise_messages') || '[]');
        messages.push(newMessage);
        localStorage.setItem('streetwise_messages', JSON.stringify(messages));

        // Update UI
        this.displayMessage(newMessage);
    }

    // Display message in chat
    displayMessage(message) {
        const chatMessages = document.getElementById('chatMessages');
        if (chatMessages) {
            const messageElement = this.createMessageElement(message);
            chatMessages.appendChild(messageElement);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    }

    // Create message element
    createMessageElement(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${message.senderId === this.app.currentUser?.id ? 'sent' : 'received'}`;
        
        const time = new Date(message.createdAt).toLocaleTimeString();
        messageDiv.innerHTML = `
            <div class="message-content">
                <p>${message.message}</p>
                <span class="message-time">${time}</span>
            </div>
        `;
        
        return messageDiv;
    }

    // Handle typing indicators
    handleTyping() {
        if (this.app.socket && this.app.isBackendConnected) {
            const conversationId = this.getCurrentConversationId();
            if (conversationId) {
                this.app.socket.startTyping(conversationId);
                
                // Clear existing timeout
                if (this.typingTimeout) {
                    clearTimeout(this.typingTimeout);
                }
                
                // Set timeout to stop typing
                this.typingTimeout = setTimeout(() => {
                    this.stopTyping();
                }, 1000);
            }
        }
    }

    // Stop typing
    stopTyping() {
        if (this.app.socket && this.app.isBackendConnected) {
            const conversationId = this.getCurrentConversationId();
            if (conversationId) {
                this.app.socket.stopTyping(conversationId);
            }
        }
        
        if (this.typingTimeout) {
            clearTimeout(this.typingTimeout);
            this.typingTimeout = null;
        }
    }

    // Attach file
    attachFile() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (e) => this.handleFileAttachment(e.target.files[0]);
        input.click();
    }

    // Handle file attachment
    async handleFileAttachment(file) {
        if (!file) return;

        try {
            const uploadedFile = await this.app.handleFileUpload([file], 'chat');
            if (uploadedFile.length > 0) {
                const message = `[File attached: ${file.name}]`;
                await this.sendMessage();
            }
        } catch (error) {
            console.error('Failed to attach file:', error);
            this.app.showMessage('Failed to attach file', 'error');
        }
    }

    // Make offer
    makeOffer() {
        // Open trade modal or create offer
        this.app.showModal('tradeModal');
    }

    // Load chat history
    loadChatHistory() {
        const messages = JSON.parse(localStorage.getItem('streetwise_messages') || '[]');
        const chatMessages = document.getElementById('chatMessages');
        
        if (chatMessages) {
            chatMessages.innerHTML = '';
            messages.forEach(message => {
                this.displayMessage(message);
            });
        }
    }

    // Get current conversation ID
    getCurrentConversationId() {
        return this.currentConversationId || 'default-conversation';
    }
}

// Enhanced File Upload System
class EnhancedFileUpload {
    constructor(app) {
        this.app = app;
    }

    // Initialize file upload system
    init() {
        this.setupUploadAreas();
    }

    // Setup upload areas
    setupUploadAreas() {
        const uploadAreas = document.querySelectorAll('.file-upload-area');
        uploadAreas.forEach(area => {
            this.setupUploadArea(area);
        });
    }

    // Setup individual upload area
    setupUploadArea(area) {
        // Drag and drop events
        area.addEventListener('dragover', (e) => {
            e.preventDefault();
            area.classList.add('drag-over');
        });

        area.addEventListener('dragleave', () => {
            area.classList.remove('drag-over');
        });

        area.addEventListener('drop', (e) => {
            e.preventDefault();
            area.classList.remove('drag-over');
            this.handleFiles(e.dataTransfer.files, area);
        });

        // Click to upload
        area.addEventListener('click', () => {
            const input = area.querySelector('input[type="file"]');
            if (input) {
                input.click();
            }
        });

        // File input change
        const fileInput = area.querySelector('input[type="file"]');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                this.handleFiles(e.target.files, area);
            });
        }
    }

    // Handle files
    async handleFiles(files, area) {
        if (!files || files.length === 0) return;

        try {
            const uploadedFiles = await this.app.handleFileUpload(files, 'item');
            this.displayUploadedFiles(uploadedFiles, area);
        } catch (error) {
            console.error('File upload failed:', error);
            this.app.showMessage('File upload failed', 'error');
        }
    }

    // Display uploaded files
    displayUploadedFiles(files, area) {
        const previewContainer = area.querySelector('.upload-preview') || this.createPreviewContainer(area);
        
        files.forEach((file, index) => {
            const preview = this.createFilePreview(file, index);
            previewContainer.appendChild(preview);
        });
    }

    // Create preview container
    createPreviewContainer(area) {
        const container = document.createElement('div');
        container.className = 'upload-preview';
        area.appendChild(container);
        return container;
    }

    // Create file preview
    createFilePreview(file, index) {
        const preview = document.createElement('div');
        preview.className = 'file-preview';
        preview.innerHTML = `
            <img src="${file}" alt="Preview ${index + 1}">
            <button type="button" class="remove-file" onclick="this.parentElement.remove()">×</button>
        `;
        return preview;
    }
}

// Enhanced Admin Panel
class EnhancedAdminPanel {
    constructor(app) {
        this.app = app;
        this.adminUsers = [];
        this.adminItems = [];
    }

    // Initialize admin panel
    init() {
        this.setupAdminEventListeners();
    }

    // Setup admin event listeners
    setupAdminEventListeners() {
        const adminBtn = document.getElementById('adminBtn');
        if (adminBtn) {
            adminBtn.addEventListener('click', () => this.showAdminPanel());
        }
    }

    // Show admin panel
    async showAdminPanel() {
        if (!this.app.currentUser || this.app.currentUser.role !== 'admin') {
            this.app.showMessage('Access denied. Admin privileges required.', 'error');
            return;
        }

        try {
            // Load admin data from backend if connected
            if (this.app.isBackendConnected) {
                await this.loadAdminData();
            }
            
            this.app.showModal('adminModal');
        } catch (error) {
            console.error('Failed to load admin data:', error);
            this.app.showMessage('Failed to load admin panel data', 'error');
        }
    }

    // Load admin data from backend
    async loadAdminData() {
        try {
            const [usersResponse, itemsResponse] = await Promise.all([
                this.app.api.getAdminUsers(),
                this.app.api.getAdminItems()
            ]);

            this.adminUsers = usersResponse;
            this.adminItems = itemsResponse;
            
            this.renderAdminUsers();
            this.renderAdminItems();
        } catch (error) {
            console.error('Failed to load admin data:', error);
            throw error;
        }
    }

    // Render admin users
    renderAdminUsers() {
        const usersList = document.getElementById('adminUsersList');
        if (!usersList) return;

        usersList.innerHTML = this.adminUsers.map(user => `
            <div class="admin-user-item">
                <div class="user-info">
                    <h4>${user.name}</h4>
                    <p>${user.email}</p>
                    <p>${user.university}</p>
                    <span class="user-role ${user.role}">${user.role}</span>
                    <span class="verification-status ${user.verificationStatus}">${user.verificationStatus}</span>
                </div>
                <div class="user-actions">
                    <button onclick="enhancedAdmin.updateUserStatus('${user.id}', 'verified')" class="btn btn-success">Verify</button>
                    <button onclick="enhancedAdmin.updateUserStatus('${user.id}', 'rejected')" class="btn btn-danger">Reject</button>
                    <button onclick="enhancedAdmin.toggleUserStatus('${user.id}')" class="btn ${user.isActive ? 'btn-warning' : 'btn-primary'}">
                        ${user.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Render admin items
    renderAdminItems() {
        const itemsList = document.getElementById('adminItemsList');
        if (!itemsList) return;

        itemsList.innerHTML = this.adminItems.map(item => `
            <div class="admin-item-item">
                <div class="item-info">
                    <h4>${item.title}</h4>
                    <p>Price: ${item.price} GHS</p>
                    <p>Seller ID: ${item.sellerId}</p>
                    <span class="item-status ${item.status}">${item.status}</span>
                </div>
                <div class="item-actions">
                    <button onclick="enhancedAdmin.updateItemStatus('${item.id}', 'available')" class="btn btn-success">Approve</button>
                    <button onclick="enhancedAdmin.updateItemStatus('${item.id}', 'removed')" class="btn btn-danger">Remove</button>
                </div>
            </div>
        `).join('');
    }

    // Update user status
    async updateUserStatus(userId, status) {
        try {
            if (this.app.isBackendConnected) {
                await this.app.api.updateUserStatus(userId, status);
            } else {
                // Fallback to local update
                const user = this.app.users.find(u => u.id === userId);
                if (user) {
                    user.verificationStatus = status;
                    this.app.saveData();
                }
            }
            
            this.app.showMessage(`User status updated to ${status}`, 'success');
            await this.loadAdminData();
        } catch (error) {
            console.error('Failed to update user status:', error);
            this.app.showMessage('Failed to update user status', 'error');
        }
    }

    // Update item status
    async updateItemStatus(itemId, status) {
        try {
            if (this.app.isBackendConnected) {
                await this.app.api.updateItemStatus(itemId, status);
            } else {
                // Fallback to local update
                const item = this.app.items.find(i => i.id === itemId);
                if (item) {
                    item.status = status;
                    this.app.saveData();
                }
            }
            
            this.app.showMessage(`Item status updated to ${status}`, 'success');
            await this.loadAdminData();
        } catch (error) {
            console.error('Failed to update item status:', error);
            this.app.showMessage('Failed to update item status', 'error');
        }
    }

    // Toggle user active status
    async toggleUserStatus(userId) {
        try {
            const user = this.adminUsers.find(u => u.id === userId);
            if (!user) return;

            const newStatus = !user.isActive;
            
            if (this.app.isBackendConnected) {
                await this.app.api.updateUserStatus(userId, newStatus ? 'active' : 'inactive');
            } else {
                // Fallback to local update
                const localUser = this.app.users.find(u => u.id === userId);
                if (localUser) {
                    localUser.isActive = newStatus;
                    this.app.saveData();
                }
            }
            
            this.app.showMessage(`User ${newStatus ? 'activated' : 'deactivated'}`, 'success');
            await this.loadAdminData();
        } catch (error) {
            console.error('Failed to toggle user status:', error);
            this.app.showMessage('Failed to update user status', 'error');
        }
    }
}

// Initialize enhanced features when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Wait for main app to be initialized
    setTimeout(() => {
        if (window.app) {
            // Initialize enhanced features
            window.enhancedChat = new EnhancedChatSystem(window.app);
            window.enhancedUpload = new EnhancedFileUpload(window.app);
            window.enhancedAdmin = new EnhancedAdminPanel(window.app);
            
            // Initialize all enhanced features
            window.enhancedChat.init();
            window.enhancedUpload.init();
            window.enhancedAdmin.init();
            
            console.log('✅ Enhanced features initialized successfully!');
        }
    }, 1000);
});
