// StreetWise Campus Trade Market App JavaScript
class StreetWiseCampusTradeMarket {
    constructor() {
        this.items = [];
        this.cart = [];
        this.favorites = [];
        this.currentUser = null;
        this.users = [];
        this.notifications = [];
        this.trades = [];
        this.reviews = [];
        this.reports = [];
        this.uploadedImages = [];
        this.studentVerifications = [];
        this.universities = [];
        this.currentTheme = 'default';
        this.isDarkMode = false;
        this.filters = {
            category: '',
            priceMin: '',
            priceMax: '',
            sortBy: 'newest'
        };
        
        // Backend integration
        this.api = window.streetwiseAPI;
        this.socket = window.streetwiseSocket;
        this.isBackendConnected = false;
        
        // Payment system
        this.paymentMethods = {
            'mtn-momo': {
                name: 'MTN Mobile Money',
                icon: 'fas fa-mobile-alt',
                color: '#FFC72C',
                description: 'Pay with your MTN MoMo account'
            },
            'tecel': {
                name: 'TECEL',
                icon: 'fas fa-credit-card',
                color: '#0066CC',
                description: 'Secure online payment with TECEL'
            },
            'airteltigo': {
                name: 'AirtelTigo Money',
                icon: 'fas fa-mobile-alt',
                color: '#E60012',
                description: 'Pay with your AirtelTigo account'
            },
            'bank-transfer': {
                name: 'Bank Transfer',
                icon: 'fas fa-university',
                color: '#28a745',
                description: 'Direct bank transfer'
            },
            'cash': {
                name: 'Cash on Delivery',
                icon: 'fas fa-money-bill-wave',
                color: '#17a2b8',
                description: 'Pay when you receive the item'
            }
        };
        this.currentPaymentMethod = null;
        this.pendingPayment = null;
        
        // Currency system
        this.currencies = {
            'GHS': { symbol: '₵', name: 'Ghana Cedis', rate: 1 },
            'USD': { symbol: '$', name: 'US Dollars', rate: 0.067 },
            'EUR': { symbol: '€', name: 'Euros', rate: 0.062 },
            'GBP': { symbol: '£', name: 'British Pounds', rate: 0.053 }
        };
        this.defaultCurrency = 'GHS';
        this.userCurrency = 'GHS';
        this.init();
    }

    async init() {
        this.loadData();
        this.loadThemeSettings(); // Load theme first for consistent styling
        this.bindEvents();
        
        // Check backend connection
        await this.checkBackendConnection();
        
        // Load data from backend if connected, otherwise use local data
        if (this.isBackendConnected) {
            await this.loadDataFromBackend();
        } else {
            this.renderItems();
        }
        
        this.updateCartCount();
        this.renderFavorites();
        this.updateAuthUI();
        this.updateNotificationCount();
        this.initializeIntegrations();
    }

    // Load data from localStorage or create sample data
    // Check backend connection
    async checkBackendConnection() {
        try {
            await this.api.healthCheck();
            this.isBackendConnected = true;
            console.log('✅ Backend connected successfully');
        } catch (error) {
            this.isBackendConnected = false;
            console.log('⚠️ Backend not available, using local data');
        }
    }

    // Load data from backend
    async loadDataFromBackend() {
        try {
            // Load items from backend
            const itemsResponse = await this.api.getItems({ limit: 50 });
            this.items = itemsResponse.items || [];
            
            // Load universities from backend
            this.universities = await this.api.getUniversities();
            
            // Load categories from backend
            const categories = await this.api.getCategories();
            
            // Load notifications if user is logged in
            if (this.currentUser) {
                this.notifications = await this.api.getNotifications();
                this.updateNotificationCount();
            }
            
            this.renderItems();
            console.log('✅ Data loaded from backend');
        } catch (error) {
            console.error('Failed to load data from backend:', error);
            // Fallback to local data
            this.renderItems();
        }
    }

    loadData() {
        // Load items from localStorage
        const savedItems = localStorage.getItem('campusMarketplaceItems');
        if (savedItems) {
            this.items = JSON.parse(savedItems);
        } else {
            this.loadSampleData();
        }
        this.saveData();
    }

    // Load comprehensive Ghana universities database
    loadUniversitiesDatabase() {
        this.universities = [
            // Public Universities
            {
                name: "University of Ghana",
                shortName: "UG",
                type: "Public",
                location: "Legon, Accra",
                established: 1948,
                studentIdFormat: /^[0-9]{9}$/,
                website: "https://www.ug.edu.gh"
            },
            {
                name: "Kwame Nkrumah University of Science and Technology",
                shortName: "KNUST",
                type: "Public",
                location: "Kumasi",
                established: 1952,
                studentIdFormat: /^[0-9]{9}$/,
                website: "https://www.knust.edu.gh"
            },
            {
                name: "University of Cape Coast",
                shortName: "UCC",
                type: "Public",
                location: "Cape Coast",
                established: 1962,
                studentIdFormat: /^[0-9]{9}$/,
                website: "https://www.ucc.edu.gh"
            },
            {
                name: "University for Development Studies",
                shortName: "UDS",
                type: "Public",
                location: "Tamale",
                established: 1992,
                studentIdFormat: /^[0-9]{9}$/,
                website: "https://www.uds.edu.gh"
            },
            {
                name: "University of Education, Winneba",
                shortName: "UEW",
                type: "Public",
                location: "Winneba",
                established: 1992,
                studentIdFormat: /^[0-9]{9}$/,
                website: "https://www.uew.edu.gh"
            },
            {
                name: "University of Energy and Natural Resources",
                shortName: "UENR",
                type: "Public",
                location: "Sunyani",
                established: 2011,
                studentIdFormat: /^[0-9]{9}$/,
                website: "https://www.uenr.edu.gh"
            },
            {
                name: "University of Health and Allied Sciences",
                shortName: "UHAS",
                type: "Public",
                location: "Ho",
                established: 2011,
                studentIdFormat: /^[0-9]{9}$/,
                website: "https://www.uhas.edu.gh"
            },
            {
                name: "University of Mines and Technology",
                shortName: "UMaT",
                type: "Public",
                location: "Tarkwa",
                established: 2004,
                studentIdFormat: /^[0-9]{9}$/,
                website: "https://www.umat.edu.gh"
            },
            {
                name: "University of Professional Studies",
                shortName: "UPSA",
                type: "Public",
                location: "Accra",
                established: 1965,
                studentIdFormat: /^[0-9]{9}$/,
                website: "https://www.upsa.edu.gh"
            },
            {
                name: "Ghana Institute of Management and Public Administration",
                shortName: "GIMPA",
                type: "Public",
                location: "Accra",
                established: 1961,
                studentIdFormat: /^[0-9]{9}$/,
                website: "https://www.gimpa.edu.gh"
            },
            {
                name: "Ghana Communication Technology University",
                shortName: "GCTU",
                type: "Public",
                location: "Accra",
                established: 2005,
                studentIdFormat: /^[0-9]{9}$/,
                website: "https://www.gctu.edu.gh",
                founder: true
            },
            // Technical Universities
            {
                name: "Accra Technical University",
                shortName: "ATU",
                type: "Technical",
                location: "Accra",
                established: 1957,
                studentIdFormat: /^[0-9]{9}$/,
                website: "https://www.atu.edu.gh"
            },
            {
                name: "Kumasi Technical University",
                shortName: "KsTU",
                type: "Technical",
                location: "Kumasi",
                established: 1954,
                studentIdFormat: /^[0-9]{9}$/,
                website: "https://www.kstu.edu.gh"
            },
            {
                name: "Takoradi Technical University",
                shortName: "TaTU",
                type: "Technical",
                location: "Takoradi",
                established: 1954,
                studentIdFormat: /^[0-9]{9}$/,
                website: "https://www.tatu.edu.gh"
            },
            // Private Universities
            {
                name: "Ashesi University",
                shortName: "Ashesi",
                type: "Private",
                location: "Berekuso",
                established: 2002,
                studentIdFormat: /^[0-9]{6}$/,
                website: "https://www.ashesi.edu.gh"
            },
            {
                name: "Central University",
                shortName: "CEN",
                type: "Private",
                location: "Miotso",
                established: 1988,
                studentIdFormat: /^[0-9]{7}$/,
                website: "https://www.central.edu.gh"
            },
            {
                name: "Presbyterian University College",
                shortName: "PUC",
                type: "Private",
                location: "Abetifi",
                established: 2003,
                studentIdFormat: /^[0-9]{8}$/,
                website: "https://www.presbyuniversity.edu.gh"
            }
        ];
    }

        // Load cart from localStorage
        const savedCart = localStorage.getItem('campusMarketplaceCart');
        if (savedCart) {
            this.cart = JSON.parse(savedCart);
        }

        // Load favorites from localStorage
        const savedFavorites = localStorage.getItem('campusMarketplaceFavorites');
        if (savedFavorites) {
            this.favorites = JSON.parse(savedFavorites);
        }

        // Load users from localStorage
        const savedUsers = localStorage.getItem('campusMarketplaceUsers');
        if (savedUsers) {
            this.users = JSON.parse(savedUsers);
        }

        // Load current user from localStorage
        const savedCurrentUser = localStorage.getItem('campusMarketplaceCurrentUser');
        if (savedCurrentUser) {
            this.currentUser = JSON.parse(savedCurrentUser);
        }

        // Load notifications from localStorage
        const savedNotifications = localStorage.getItem('campusMarketplaceNotifications');
        if (savedNotifications) {
            this.notifications = JSON.parse(savedNotifications);
        } else {
            this.loadSampleNotifications();
        }

        // Load trades from localStorage
        const savedTrades = localStorage.getItem('campusMarketplaceTrades');
        if (savedTrades) {
            this.trades = JSON.parse(savedTrades);
        } else {
            this.loadSampleTrades();
        }

        // Load currency preferences
        const savedUserCurrency = localStorage.getItem('campusMarketplaceUserCurrency');
        if (savedUserCurrency) {
            this.userCurrency = savedUserCurrency;
        }

        // Load reviews and reports
        const savedReviews = localStorage.getItem('campusMarketplaceReviews');
        if (savedReviews) {
            this.reviews = JSON.parse(savedReviews);
        } else {
            this.loadSampleReviews();
        }

        const savedReports = localStorage.getItem('campusMarketplaceReports');
        if (savedReports) {
            this.reports = JSON.parse(savedReports);
        }

        // Load student verifications
        const savedVerifications = localStorage.getItem('campusMarketplaceStudentVerifications');
        if (savedVerifications) {
            this.studentVerifications = JSON.parse(savedVerifications);
        }

        // Load universities database
        this.loadUniversitiesDatabase();
        
        // Load theme settings
        this.loadThemeSettings();
    }

    // Save data to localStorage
    saveData() {
        localStorage.setItem('campusMarketplaceItems', JSON.stringify(this.items));
        localStorage.setItem('campusMarketplaceCart', JSON.stringify(this.cart));
        localStorage.setItem('campusMarketplaceFavorites', JSON.stringify(this.favorites));
        localStorage.setItem('campusMarketplaceUsers', JSON.stringify(this.users));
        localStorage.setItem('campusMarketplaceCurrentUser', JSON.stringify(this.currentUser));
        localStorage.setItem('campusMarketplaceNotifications', JSON.stringify(this.notifications));
        localStorage.setItem('campusMarketplaceTrades', JSON.stringify(this.trades));
        localStorage.setItem('campusMarketplaceReviews', JSON.stringify(this.reviews));
        localStorage.setItem('campusMarketplaceReports', JSON.stringify(this.reports));
        localStorage.setItem('campusMarketplaceStudentVerifications', JSON.stringify(this.studentVerifications));
        localStorage.setItem('campusMarketplaceUserCurrency', this.userCurrency);
        localStorage.setItem('campusMarketplaceCurrentTheme', this.currentTheme);
        localStorage.setItem('campusMarketplaceDarkMode', this.isDarkMode.toString());
    }

    // Sample data for demonstration
    loadSampleData() {
        this.items = [
            {
                id: 1,
                title: "MacBook Pro 13-inch M2",
                description: "Excellent condition MacBook Pro with M2 chip. Perfect for programming, design work, and academic projects. Comes with original charger.",
                price: 8500,
                currency: "GHS",
                category: "Electronics",
                condition: "Excellent",
                image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop",
                seller: "Tech Student",
                contact: "tech@university.edu",
                datePosted: "2024-01-15",
                location: "Legon Campus",
                status: "available",
                views: 45,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: false,
                tradeInterests: "Looking for iPhone 13 or gaming laptop"
            },
            {
                id: 2,
                title: "Calculus Textbook - 3rd Edition",
                description: "Essential textbook for engineering students. Clean copy with minimal highlighting. Includes practice problems and solutions.",
                price: 150,
                currency: "GHS",
                category: "Books",
                condition: "Good",
                image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=300&fit=crop",
                seller: "Engineering Student",
                contact: "engineer@university.edu",
                datePosted: "2024-01-14",
                location: "KNUST Campus",
                status: "available",
                views: 23,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: false,
                acceptsServices: false
            },
            {
                id: 3,
                title: "LED Study Desk Lamp",
                description: "Modern LED desk lamp with adjustable brightness and color temperature. Perfect for late-night studying and reading.",
                price: 85,
                currency: "GHS",
                category: "Furniture",
                condition: "Very Good",
                image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop",
                seller: "Design Student",
                contact: "design@university.edu",
                datePosted: "2024-01-13",
                location: "UCC Campus",
                status: "available",
                views: 12,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: true,
                tradeInterests: "Need tutoring in graphic design"
            },
            {
                id: 4,
                title: "iPhone 12 Pro Max",
                description: "iPhone 12 Pro Max in excellent condition. 256GB storage, Pacific Blue. Includes original box, charger, and case.",
                price: 3200,
                currency: "GHS",
                category: "Electronics",
                condition: "Excellent",
                image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=300&fit=crop",
                seller: "Business Student",
                contact: "business@university.edu",
                datePosted: "2024-01-12",
                location: "GIMPA Campus",
                status: "available",
                views: 67,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: false,
                tradeInterests: "Looking for MacBook or iPad Pro"
            },
            {
                id: 5,
                title: "Organic Chemistry Textbook",
                description: "Comprehensive organic chemistry textbook used by pharmacy and chemistry students. Includes practice problems and lab exercises.",
                price: 180,
                currency: "GHS",
                category: "Books",
                condition: "Very Good",
                image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=300&fit=crop",
                seller: "Pharmacy Student",
                contact: "pharmacy@university.edu",
                datePosted: "2024-01-11",
                location: "UHAS Campus",
                status: "available",
                views: 18,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: false,
                tradeInterests: "Need biology or physics textbooks"
            },
            {
                id: 6,
                title: "Gaming Chair - Ergonomic",
                description: "Comfortable gaming/study chair with lumbar support. Perfect for long study sessions and gaming. Adjustable height and armrests.",
                price: 450,
                currency: "GHS",
                category: "Furniture",
                condition: "Good",
                image: "https://images.unsplash.com/photo-1592078615290-033ee584e267?w=400&h=300&fit=crop",
                seller: "Computer Science Student",
                contact: "cs@university.edu",
                datePosted: "2024-01-10",
                location: "GCTU Campus",
                status: "available",
                views: 34,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: false,
                acceptsServices: true,
                tradeInterests: "Need coding tutoring or web development services"
            },
            {
                id: 7,
                title: "Samsung Galaxy S21",
                description: "Samsung Galaxy S21 in Phantom Black. 128GB storage, excellent camera quality. Perfect for photography and social media.",
                price: 2100,
                currency: "GHS",
                category: "Electronics",
                condition: "Very Good",
                image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop",
                seller: "Media Student",
                contact: "media@university.edu",
                datePosted: "2024-01-09",
                location: "UEW Campus",
                status: "available",
                views: 29,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: false,
                tradeInterests: "Looking for DSLR camera or laptop"
            },
            {
                id: 8,
                title: "Business Law Textbook",
                description: "Essential business law textbook for commerce and law students. Covers contract law, corporate law, and commercial transactions.",
                price: 220,
                currency: "GHS",
                category: "Books",
                condition: "Excellent",
                image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=300&fit=crop",
                seller: "Law Student",
                contact: "law@university.edu",
                datePosted: "2024-01-08",
                location: "UPSA Campus",
                status: "available",
                views: 15,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: false,
                acceptsServices: true,
                tradeInterests: "Need legal research assistance"
            },
            {
                id: 9,
                title: "Study Table with Drawers",
                description: "Solid wood study table with multiple drawers for storage. Perfect for dorm room or apartment. Includes bookshelf space.",
                price: 320,
                currency: "GHS",
                category: "Furniture",
                condition: "Good",
                image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop",
                seller: "Architecture Student",
                contact: "arch@university.edu",
                datePosted: "2024-01-07",
                location: "KNUST Campus",
                status: "available",
                views: 22,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: false,
                tradeInterests: "Looking for drafting tools or art supplies"
            },
            {
                id: 10,
                title: "iPad Air 4th Generation",
                description: "iPad Air with Apple Pencil support. Perfect for note-taking, digital art, and presentations. 64GB WiFi model.",
                price: 2800,
                currency: "GHS",
                category: "Electronics",
                condition: "Excellent",
                image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop",
                seller: "Art Student",
                contact: "art@university.edu",
                datePosted: "2024-01-06",
                location: "UCC Campus",
                status: "available",
                views: 41,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: false,
                tradeInterests: "Looking for MacBook or digital art supplies"
            },
            {
                id: 11,
                title: "Physics Laboratory Manual",
                description: "Comprehensive physics lab manual with experiments and calculations. Essential for physics and engineering students.",
                price: 95,
                currency: "GHS",
                category: "Books",
                condition: "Good",
                image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=300&fit=crop",
                seller: "Physics Student",
                contact: "physics@university.edu",
                datePosted: "2024-01-05",
                location: "University of Ghana",
                status: "available",
                views: 16,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: true,
                tradeInterests: "Need physics tutoring or calculus help"
            },
            {
                id: 12,
                title: "Mini Refrigerator",
                description: "Compact mini fridge perfect for dorm rooms. Energy efficient, quiet operation. Great for storing drinks and snacks.",
                price: 380,
                currency: "GHS",
                category: "Appliances",
                condition: "Very Good",
                image: "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=400&h=300&fit=crop",
                seller: "Nursing Student",
                contact: "nursing@university.edu",
                datePosted: "2024-01-04",
                location: "UHAS Campus",
                status: "available",
                views: 38,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: false,
                acceptsServices: true,
                tradeInterests: "Need nursing or medical tutoring"
            },
            {
                id: 13,
                title: "Wireless Bluetooth Headphones",
                description: "High-quality wireless headphones with noise cancellation. Perfect for studying, music, and online classes.",
                price: 120,
                currency: "GHS",
                category: "Electronics",
                condition: "Excellent",
                image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop",
                seller: "Music Student",
                contact: "music@university.edu",
                datePosted: "2024-01-03",
                location: "UEW Campus",
                status: "available",
                views: 52,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: false,
                tradeInterests: "Looking for musical instruments or audio equipment"
            },
            {
                id: 14,
                title: "Accounting Principles Textbook",
                description: "Comprehensive accounting textbook covering financial accounting, managerial accounting, and auditing principles.",
                price: 195,
                currency: "GHS",
                category: "Books",
                condition: "Very Good",
                image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=300&fit=crop",
                seller: "Accounting Student",
                contact: "accounting@university.edu",
                datePosted: "2024-01-02",
                location: "UPSA Campus",
                status: "available",
                views: 27,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: false,
                acceptsServices: true,
                tradeInterests: "Need accounting tutoring or tax preparation help"
            },
            {
                id: 15,
                title: "Electric Kettle",
                description: "Fast-boiling electric kettle perfect for making tea, coffee, and instant noodles. Auto shut-off feature for safety.",
                price: 75,
                currency: "GHS",
                category: "Appliances",
                condition: "Good",
                image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=300&fit=crop",
                seller: "Hospitality Student",
                contact: "hospitality@university.edu",
                datePosted: "2024-01-01",
                location: "GIMPA Campus",
                status: "available",
                views: 31,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: false,
                tradeInterests: "Looking for cooking supplies or kitchen equipment"
            },
            {
                id: 16,
                title: "Gaming Laptop - ASUS ROG",
                description: "High-performance gaming laptop with RTX 3060, 16GB RAM, 512GB SSD. Perfect for gaming and video editing. Barely used.",
                price: 4500,
                currency: "GHS",
                category: "Electronics",
                condition: "Excellent",
                image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=300&fit=crop",
                seller: "Gaming Enthusiast",
                contact: "gamer@university.edu",
                datePosted: "2024-01-20",
                location: "KNUST Campus",
                status: "available",
                views: 89,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: false,
                tradeInterests: "Looking for MacBook Pro or high-end smartphone"
            },
            {
                id: 17,
                title: "Business Law Textbook",
                description: "Comprehensive business law textbook for MBA and business students. Latest edition with case studies and examples.",
                price: 200,
                currency: "GHS",
                category: "Books",
                condition: "Very Good",
                image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=300&fit=crop",
                seller: "MBA Student",
                contact: "mba@university.edu",
                datePosted: "2024-01-19",
                location: "GIMPA Campus",
                status: "available",
                views: 25,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: false,
                acceptsServices: false
            },
            {
                id: 18,
                title: "Wireless Bluetooth Headphones",
                description: "Premium noise-cancelling wireless headphones. Perfect for studying, music, and calls. Includes charging case.",
                price: 180,
                currency: "GHS",
                category: "Electronics",
                condition: "Excellent",
                image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop",
                seller: "Music Student",
                contact: "music@university.edu",
                datePosted: "2024-01-18",
                location: "UCC Campus",
                status: "available",
                views: 34,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: true,
                tradeInterests: "Need music production software or instruments"
            },
            {
                id: 19,
                title: "Study Desk with Drawers",
                description: "Wooden study desk with multiple drawers for organization. Perfect for dorm rooms. Easy to assemble.",
                price: 320,
                currency: "GHS",
                category: "Furniture",
                condition: "Good",
                image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop",
                seller: "Interior Design Student",
                contact: "interior@university.edu",
                datePosted: "2024-01-17",
                location: "University of Ghana",
                status: "available",
                views: 19,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: false,
                tradeInterests: "Looking for office chair or storage solutions"
            },
            {
                id: 20,
                title: "Samsung Galaxy S21",
                description: "Samsung Galaxy S21 in excellent condition. 128GB storage, Phantom Black. Includes original accessories and case.",
                price: 2800,
                currency: "GHS",
                category: "Electronics",
                condition: "Excellent",
                image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop",
                seller: "Tech Student",
                contact: "tech2@university.edu",
                datePosted: "2024-01-16",
                location: "GCTU Campus",
                status: "available",
                views: 56,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: false,
                tradeInterests: "Looking for iPhone or iPad"
            },
            {
                id: 21,
                title: "Psychology Research Methods Book",
                description: "Essential textbook for psychology students. Covers research methodologies, statistics, and data analysis techniques.",
                price: 165,
                currency: "GHS",
                category: "Books",
                condition: "Good",
                image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=300&fit=crop",
                seller: "Psychology Student",
                contact: "psychology@university.edu",
                datePosted: "2024-01-15",
                location: "UCC Campus",
                status: "available",
                views: 12,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: true,
                tradeInterests: "Need statistics tutoring or research assistance"
            },
            {
                id: 22,
                title: "Portable Bluetooth Speaker",
                description: "High-quality portable speaker with excellent sound quality. Waterproof design, 12-hour battery life. Perfect for parties and outdoor activities.",
                price: 120,
                currency: "GHS",
                category: "Electronics",
                condition: "Very Good",
                image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=300&fit=crop",
                seller: "Event Management Student",
                contact: "events@university.edu",
                datePosted: "2024-01-14",
                location: "UPSA Campus",
                status: "available",
                views: 28,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: false,
                tradeInterests: "Looking for party supplies or event equipment"
            },
            {
                id: 23,
                title: "Office Chair - Ergonomic",
                description: "Comfortable ergonomic office chair with lumbar support. Perfect for long study sessions. Adjustable height and armrests.",
                price: 280,
                currency: "GHS",
                category: "Furniture",
                condition: "Very Good",
                image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop",
                seller: "Health Sciences Student",
                contact: "health@university.edu",
                datePosted: "2024-01-13",
                location: "UHAS Campus",
                status: "available",
                views: 22,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: false,
                tradeInterests: "Looking for standing desk or monitor stand"
            },
            {
                id: 24,
                title: "Digital Camera - Canon EOS",
                description: "Professional DSLR camera with 24MP sensor. Includes 18-55mm lens, memory card, and camera bag. Perfect for photography students.",
                price: 1800,
                currency: "GHS",
                category: "Electronics",
                condition: "Excellent",
                image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&h=300&fit=crop",
                seller: "Photography Student",
                contact: "photo@university.edu",
                datePosted: "2024-01-12",
                location: "UCC Campus",
                status: "available",
                views: 45,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: false,
                tradeInterests: "Looking for additional lenses or photography equipment"
            },
            {
                id: 25,
                title: "Financial Accounting Textbook",
                description: "Comprehensive financial accounting textbook with practice problems and solutions. Latest edition used by accounting students.",
                price: 190,
                currency: "GHS",
                category: "Books",
                condition: "Good",
                image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=300&fit=crop",
                seller: "Accounting Student",
                contact: "accounting@university.edu",
                datePosted: "2024-01-11",
                location: "GIMPA Campus",
                status: "available",
                views: 31,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: false,
                acceptsServices: false
            },
            {
                id: 26,
                title: "Coffee Maker - Drip Style",
                description: "Automatic drip coffee maker with programmable timer. Perfect for early morning classes. Includes reusable filter.",
                price: 95,
                currency: "GHS",
                category: "Home & Living",
                condition: "Very Good",
                image: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=300&fit=crop",
                seller: "Business Student",
                contact: "business2@university.edu",
                datePosted: "2024-01-10",
                location: "University of Ghana",
                status: "available",
                views: 15,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: false,
                tradeInterests: "Looking for coffee beans or kitchen accessories"
            },
            {
                id: 27,
                title: "Graphic Design Software License",
                description: "Adobe Creative Suite license (Photoshop, Illustrator, InDesign). Valid for 1 year. Perfect for design students.",
                price: 450,
                currency: "GHS",
                category: "Software & Digital",
                condition: "New",
                image: "https://images.unsplash.com/photo-1558655146-d09347e92766?w=400&h=300&fit=crop",
                seller: "Design Student",
                contact: "design2@university.edu",
                datePosted: "2024-01-09",
                location: "GCTU Campus",
                status: "available",
                views: 38,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: true,
                tradeInterests: "Need design portfolio review or creative consultation"
            },
            {
                id: 28,
                title: "Bicycle - Mountain Bike",
                description: "Mountain bike in good condition. Perfect for campus transportation and exercise. Recently serviced with new tires.",
                price: 350,
                currency: "GHS",
                category: "Sports & Recreation",
                condition: "Good",
                image: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400&h=300&fit=crop",
                seller: "Sports Science Student",
                contact: "sports@university.edu",
                datePosted: "2024-01-08",
                location: "KNUST Campus",
                status: "available",
                views: 42,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: false,
                tradeInterests: "Looking for sports equipment or gym membership"
            },
            {
                id: 29,
                title: "Microeconomics Textbook",
                description: "Principles of Microeconomics textbook with study guide. Essential for economics and business students. Clean copy.",
                price: 175,
                currency: "GHS",
                category: "Books",
                condition: "Very Good",
                image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=300&fit=crop",
                seller: "Economics Student",
                contact: "economics@university.edu",
                datePosted: "2024-01-07",
                location: "University of Ghana",
                status: "available",
                views: 20,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: true,
                tradeInterests: "Need economics tutoring or study group"
            },
            {
                id: 30,
                title: "Smart Watch - Apple Watch Series 6",
                description: "Apple Watch Series 6 with GPS and cellular. Excellent condition with multiple bands. Perfect for fitness tracking and notifications.",
                price: 1200,
                currency: "GHS",
                category: "Electronics",
                condition: "Excellent",
                image: "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=400&h=300&fit=crop",
                seller: "Fitness Enthusiast",
                contact: "fitness@university.edu",
                datePosted: "2024-01-06",
                location: "UCC Campus",
                status: "available",
                views: 67,
                isFavorited: false,
                acceptsCash: true,
                acceptsTrade: true,
                acceptsServices: false,
                tradeInterests: "Looking for iPhone or AirPods"
            }
        ];
    }

    // Theme Management Methods
    loadThemeSettings() {
        const savedTheme = localStorage.getItem('campusMarketplaceCurrentTheme');
        const savedDarkMode = localStorage.getItem('campusMarketplaceDarkMode');
        
        if (savedTheme) {
            this.currentTheme = savedTheme;
        }
        
        if (savedDarkMode) {
            this.isDarkMode = savedDarkMode === 'true';
        }
        
        this.applyTheme(this.currentTheme, this.isDarkMode);
    }

    applyTheme(theme, darkMode = false) {
        const root = document.documentElement;
        
        // Remove existing theme classes
        root.classList.remove('theme-green', 'theme-purple', 'theme-red', 'theme-orange', 'theme-teal');
        
        // Apply new theme
        if (theme !== 'default') {
            root.classList.add(`theme-${theme}`);
        }
        
        // Apply dark mode
        if (darkMode) {
            root.setAttribute('data-theme', 'dark');
        } else {
            root.removeAttribute('data-theme');
        }
        
        // Update theme selector UI
        this.updateThemeSelector(theme);
    }

    updateThemeSelector(activeTheme) {
        document.querySelectorAll('.theme-option').forEach(option => {
            option.classList.remove('active');
            if (option.dataset.theme === activeTheme) {
                option.classList.add('active');
            }
        });
    }

    selectTheme(theme) {
        this.currentTheme = theme;
        this.applyTheme(theme, this.isDarkMode);
        this.saveData();
        this.showMessage(`Theme changed to ${theme}`, 'success');
    }

    applyCustomTheme() {
        const colorPicker = document.getElementById('customPrimaryColor');
        const hexInput = document.getElementById('customPrimaryHex');
        
        if (colorPicker && hexInput) {
            const color = colorPicker.value;
            hexInput.value = color;
            
            // Apply custom color
            document.documentElement.style.setProperty('--primary-color', color);
            this.generateCustomThemeVariants(color);
            
            this.showMessage('Custom theme applied!', 'success');
        }
    }

    generateCustomThemeVariants(primaryColor) {
        // Generate darker and lighter variants
        const darker = this.lightenDarkenColor(primaryColor, -20);
        const lighter = this.lightenDarkenColor(primaryColor, 40);
        
        document.documentElement.style.setProperty('--primary-dark', darker);
        document.documentElement.style.setProperty('--primary-light', lighter);
    }

    lightenDarkenColor(color, percent) {
        const num = parseInt(color.replace("#", ""), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;
        return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
            (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
            (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
    }

    toggleDarkMode() {
        this.isDarkMode = !this.isDarkMode;
        this.applyTheme(this.currentTheme, this.isDarkMode);
        this.saveData();
        this.showMessage(`Dark mode ${this.isDarkMode ? 'enabled' : 'disabled'}`, 'success');
    }

    saveThemeSettings() {
        const darkModeToggle = document.getElementById('darkModeToggle');
        if (darkModeToggle) {
            this.isDarkMode = darkModeToggle.checked;
        }
        
        this.applyTheme(this.currentTheme, this.isDarkMode);
        this.saveData();
        this.showMessage('Theme settings saved!', 'success');
    }

    // Initialize all system integrations
    initializeIntegrations() {
        // Ensure theme is applied to all modals and components
        this.applyTheme(this.currentTheme, this.isDarkMode);
        
        // Update university dropdown with GCTU as founder
        this.updateUniversityDropdown();
        
        // Initialize theme event listeners
        this.setupThemeEventListeners();
        
        // Ensure all modals use theme system
        this.applyThemeToModals();
        
        // Show welcome message for new users
        this.showWelcomeMessage();
    }

    updateUniversityDropdown() {
        // Ensure GCTU is prominently displayed as founder
        const universitySelect = document.getElementById('signupUniversity');
        if (universitySelect) {
            // Move GCTU to top if not already there
            const gctuOption = universitySelect.querySelector('option[value="Ghana Communication Technology University"]');
            if (gctuOption && gctuOption.parentElement.firstElementChild !== gctuOption) {
                gctuOption.parentElement.insertBefore(gctuOption, gctuOption.parentElement.firstElementChild);
            }
        }
    }

    setupThemeEventListeners() {
        // Re-setup theme event listeners after DOM updates
        document.querySelectorAll('.theme-option').forEach(option => {
            option.removeEventListener('click', this.selectTheme);
            option.addEventListener('click', (e) => this.selectTheme(e.currentTarget.dataset.theme));
        });
    }

    applyThemeToModals() {
        // Ensure all modals inherit theme colors
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.style.setProperty('--modal-bg', 'var(--surface-color)');
            modal.style.setProperty('--modal-border', 'var(--border-color)');
        });
    }

    showWelcomeMessage() {
        // Show welcome message for first-time users
        if (!localStorage.getItem('campusMarketplaceWelcomeShown')) {
            setTimeout(() => {
                this.showMessage('Welcome to StreetWise Campus Trade Market! Founded by Ghana Communication Technology University. 🎓', 'success');
                this.addNotification('info', 'Welcome!', 'Explore our features: Browse items, Trade with students, Customize your theme!');
                localStorage.setItem('campusMarketplaceWelcomeShown', 'true');
            }, 1000);
        }
    }

    // Load sample notifications
    loadSampleNotifications() {
        this.notifications = [
            {
                id: 1,
                type: 'info',
                title: 'Welcome to Campus Marketplace!',
                message: 'Start by browsing items or listing something you want to sell.',
                time: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
                read: false
            },
            {
                id: 2,
                type: 'success',
                title: 'Item Listed Successfully',
                message: 'Your item "Calculus Textbook" has been listed and is now visible to buyers.',
                time: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
                read: false
            },
            {
                id: 3,
                type: 'warning',
                title: 'Price Suggestion',
                message: 'Consider adjusting the price of "MacBook Air" based on similar items.',
                time: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
                read: true
            }
        ];
    }

    // Load sample trades
    loadSampleTrades() {
        this.trades = [
            {
                id: 1,
                itemId: 1,
                itemTitle: "Calculus Textbook - 4th Edition",
                sellerId: "john.d@university.edu",
                sellerName: "John D.",
                buyerId: "sarah.m@university.edu",
                buyerName: "Sarah M.",
                offerType: "item",
                offerDetails: {
                    cashAmount: 0,
                    cashCurrency: "GHS",
                    itemId: 2,
                    itemTitle: "MacBook Air M2 13-inch",
                    serviceDescription: ""
                },
                message: "I can trade my MacBook for your textbook plus some cash. What do you think?",
                status: "pending",
                createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
                updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: 2,
                itemId: 6,
                itemTitle: "Dumbbell Set - 20lbs each",
                sellerId: "david.k@university.edu",
                sellerName: "David K.",
                buyerId: "alex.t@university.edu",
                buyerName: "Alex T.",
                offerType: "service",
                offerDetails: {
                    cashAmount: 0,
                    cashCurrency: "GHS",
                    itemId: null,
                    itemTitle: "",
                    serviceDescription: "2 hours of personal training sessions"
                },
                message: "I can offer personal training sessions in exchange for the dumbbells. I'm a certified trainer.",
                status: "active",
                createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
                updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString() // 12 hours ago
            }
        ];
    }

    // Load sample reviews
    loadSampleReviews() {
        this.reviews = [
            {
                id: 1,
                itemId: 1,
                reviewerId: "sarah.m@university.edu",
                reviewerName: "Sarah M.",
                rating: 5,
                text: "Great textbook, exactly as described. Fast response from seller!",
                date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: 2,
                itemId: 2,
                reviewerId: "john.d@university.edu",
                reviewerName: "John D.",
                rating: 4,
                text: "MacBook works perfectly. Minor scratches as mentioned. Good deal!",
                date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: 3,
                itemId: 6,
                reviewerId: "alex.t@university.edu",
                reviewerName: "Alex T.",
                rating: 5,
                text: "Perfect dumbbells for home workouts. Seller was very helpful!",
                date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
            }
        ];
    }

    bindEvents() {
        // Navigation events
        document.getElementById('sellBtn').addEventListener('click', () => this.openModal('sellModal'));
        document.getElementById('cartBtn').addEventListener('click', () => this.openModal('cartModal'));
        document.getElementById('notificationsBtn').addEventListener('click', () => this.openModal('notificationsModal'));
        document.getElementById('profileBtn').addEventListener('click', () => this.openModal('profileModal'));
        document.getElementById('loginBtn').addEventListener('click', () => this.openModal('loginModal'));
        document.getElementById('mobileMenuBtn').addEventListener('click', () => this.toggleMobileMenu());

        // Modal close events
        document.getElementById('closeSellModal').addEventListener('click', () => this.closeModal('sellModal'));
        document.getElementById('closeItemModal').addEventListener('click', () => this.closeModal('itemModal'));
        document.getElementById('closeCartModal').addEventListener('click', () => this.closeModal('cartModal'));
        document.getElementById('closeProfileModal').addEventListener('click', () => this.closeModal('profileModal'));
        document.getElementById('closeLoginModal').addEventListener('click', () => this.closeModal('loginModal'));
        document.getElementById('closeNotificationsModal').addEventListener('click', () => this.closeModal('notificationsModal'));
        document.getElementById('closeTradeRequestModal').addEventListener('click', () => this.closeModal('tradeRequestModal'));
        document.getElementById('closeTradeManagementModal').addEventListener('click', () => this.closeModal('tradeManagementModal'));
        document.getElementById('closeReviewsModal').addEventListener('click', () => this.closeModal('reviewsModal'));
        document.getElementById('closeAdminModal').addEventListener('click', () => this.closeModal('adminModal'));
        document.getElementById('closeMobileMenu').addEventListener('click', () => this.closeMobileMenu());

        // Form events
        document.getElementById('sellForm').addEventListener('submit', (e) => this.handleSellForm(e));
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLoginForm(e));
        document.getElementById('signupForm').addEventListener('submit', (e) => this.handleSignupForm(e));
        document.getElementById('tradeRequestForm').addEventListener('submit', (e) => this.handleTradeRequestForm(e));
        document.getElementById('reviewForm').addEventListener('submit', (e) => this.handleReviewForm(e));
        document.getElementById('searchInput').addEventListener('input', (e) => this.handleSearch(e));
        document.querySelector('.search-btn').addEventListener('click', () => this.performSearch());

        // Login/Signup tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // Trade tab switching
        document.querySelectorAll('.trade-tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTradeTab(e.target.dataset.tab));
        });

        // Trade offer type changes
        document.getElementById('tradeOfferType').addEventListener('change', (e) => this.handleTradeOfferTypeChange(e));

        // Trade options changes
        document.getElementById('acceptsTrade').addEventListener('change', (e) => this.handleTradeOptionsChange(e));
        document.getElementById('acceptsServices').addEventListener('change', (e) => this.handleTradeOptionsChange(e));

        // Image upload events
        this.setupImageUpload();
        this.setupStudentIdUpload();
        
        // Payment system event listeners
        this.setupPaymentEventListeners();

        // Admin events
        document.querySelectorAll('.admin-tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchAdminTab(e.target.dataset.tab));
        });

        // Theme events
        document.querySelectorAll('.theme-option').forEach(option => {
            option.addEventListener('click', (e) => this.selectTheme(e.currentTarget.dataset.theme));
        });

        // Color picker sync
        const colorPicker = document.getElementById('customPrimaryColor');
        const hexInput = document.getElementById('customPrimaryHex');
        
        if (colorPicker && hexInput) {
            colorPicker.addEventListener('input', (e) => {
                hexInput.value = e.target.value;
            });
            
            hexInput.addEventListener('input', (e) => {
                if (/^#[0-9A-F]{6}$/i.test(e.target.value)) {
                    colorPicker.value = e.target.value;
                }
            });
        }

        // Dark mode toggle
        const darkModeToggle = document.getElementById('darkModeToggle');
        if (darkModeToggle) {
            darkModeToggle.addEventListener('change', () => this.toggleDarkMode());
        }

        // Category events
        document.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('click', () => this.filterByCategory(card.dataset.category));
        });

        // Hero button events
        document.getElementById('browseBtn').addEventListener('click', () => this.scrollToItems());
        document.getElementById('sellNowBtn').addEventListener('click', () => this.openModal('sellModal'));

        // Cart events
        document.getElementById('checkoutBtn').addEventListener('click', () => this.handleCheckout());

        // Filter events
        document.addEventListener('change', (e) => {
            if (e.target.matches('#categoryFilter, #priceMin, #priceMax, #sortBy')) {
                this.applyFilters();
            }
        });

        // Close modals when clicking outside
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal.id);
                }
            });
        });

        // Keyboard events
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }

    // Modal management
    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
            
            // Focus management for accessibility
            const firstInput = modal.querySelector('input, button, select, textarea');
            if (firstInput) {
                setTimeout(() => firstInput.focus(), 100);
            }
        }
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });
        document.body.style.overflow = '';
    }

    // Mobile menu
    toggleMobileMenu() {
        const mobileMenu = document.getElementById('mobileMenu');
        mobileMenu.classList.toggle('active');
    }

    closeMobileMenu() {
        const mobileMenu = document.getElementById('mobileMenu');
        mobileMenu.classList.remove('active');
    }

    // Item rendering
    renderItems(itemsToRender = this.getFilteredItems()) {
        const itemsGrid = document.getElementById('itemsGrid');
        itemsGrid.innerHTML = '';

        if (itemsToRender.length === 0) {
            itemsGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 2rem;">
                    <i class="fas fa-search" style="font-size: 3rem; color: var(--text-secondary); margin-bottom: 1rem;"></i>
                    <h3>No items found</h3>
                    <p>Try adjusting your search or browse all categories</p>
                </div>
            `;
            return;
        }

        itemsToRender.forEach(item => {
            const itemCard = this.createItemCard(item);
            itemsGrid.appendChild(itemCard);
        });
    }

    createItemCard(item) {
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
            <div class="item-image">
                ${item.image ? `<img src="${item.image}" alt="${item.title}">` : `<i class="fas fa-${this.getCategoryIcon(item.category)}"></i>`}
                <div class="item-status ${item.status}">${item.status}</div>
                <button class="favorite-btn ${item.isFavorited ? 'favorited' : ''}" onclick="app.toggleFavorite(${item.id})">
                    <i class="fas fa-heart"></i>
                </button>
                <div class="item-trade-badges">
                    ${item.acceptsCash ? '<span class="trade-badge cash">Cash</span>' : ''}
                    ${item.acceptsTrade ? '<span class="trade-badge trade">Trade</span>' : ''}
                    ${item.acceptsServices ? '<span class="trade-badge service">Services</span>' : ''}
                </div>
            </div>
            <div class="item-content">
                <h3 class="item-title">${item.title}</h3>
                <p class="item-description">${item.description}</p>
                <div class="item-meta">
                    <span class="item-views"><i class="fas fa-eye"></i> ${item.views}</span>
                    <span class="item-date">${new Date(item.datePosted).toLocaleDateString()}</span>
                </div>
                <div class="item-footer">
                    <span class="item-price">${this.getDisplayPrice(item)}</span>
                    <div class="item-actions">
                        <button class="add-to-cart-btn" onclick="app.addToCart(${item.id})">
                            <i class="fas fa-cart-plus"></i>
                        </button>
                        ${(this.currentUser && item.seller !== this.currentUser.name && (item.acceptsTrade || item.acceptsServices)) ? `
                            <button class="trade-btn-item" onclick="app.initiateTrade(${item.id})" title="Make a trade offer">
                                <i class="fas fa-exchange-alt"></i>
                            </button>
                        ` : ''}
                        <button class="rating-btn-item" onclick="app.showItemReviews(${item.id})" title="View reviews">
                            <i class="fas fa-star"></i>
                        </button>
                        ${(this.currentUser && item.seller === this.currentUser.name) ? `
                            <button class="edit-item-btn" onclick="app.editItem(${item.id})">
                                <i class="fas fa-edit"></i>
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;

        card.addEventListener('click', (e) => {
            if (!e.target.closest('.add-to-cart-btn') && !e.target.closest('.favorite-btn') && !e.target.closest('.edit-item-btn')) {
                // Increment view count
                item.views += 1;
                this.saveData();
                this.showItemDetails(item);
            }
        });

        return card;
    }

    getCategoryIcon(category) {
        const icons = {
            textbooks: 'book',
            electronics: 'laptop',
            furniture: 'couch',
            clothing: 'tshirt',
            sports: 'dumbbell',
            other: 'ellipsis-h'
        };
        return icons[category] || 'ellipsis-h';
    }

    // Item details modal
    showItemDetails(item) {
        const modal = document.getElementById('itemModal');
        const title = document.getElementById('modalItemTitle');
        const details = document.getElementById('itemDetails');

        title.textContent = item.title;
        details.innerHTML = `
            <div style="padding: 1.5rem;">
                <div class="item-image" style="width: 100%; height: 200px; margin-bottom: 1.5rem;">
                    <i class="fas fa-${this.getCategoryIcon(item.category)}" style="font-size: 4rem;"></i>
                </div>
                <div style="margin-bottom: 1.5rem;">
                    <h3 style="font-size: 1.5rem; margin-bottom: 0.5rem; color: var(--primary-color);">$${item.price.toFixed(2)}</h3>
                    <p style="color: var(--text-secondary); margin-bottom: 1rem;">Posted by ${item.seller} on ${new Date(item.datePosted).toLocaleDateString()}</p>
                    <p style="line-height: 1.6; margin-bottom: 1.5rem;">${item.description}</p>
                </div>
                <div style="background: var(--background-color); padding: 1rem; border-radius: var(--border-radius); margin-bottom: 1.5rem;">
                    <h4 style="margin-bottom: 0.5rem;">Contact Information</h4>
                    <p style="color: var(--text-secondary);">${item.contact}</p>
                </div>
                <div style="display: flex; gap: 1rem;">
                    <button class="btn btn-primary" onclick="app.addToCart(${item.id}); app.closeModal('itemModal');">
                        <i class="fas fa-cart-plus"></i> Add to Cart
                    </button>
                    <button class="btn btn-secondary" onclick="app.contactSeller('${item.contact}', '${item.title}')">
                        <i class="fas fa-envelope"></i> Contact Seller
                    </button>
                </div>
            </div>
        `;

        this.openModal('itemModal');
    }

    // Cart functionality
    addToCart(itemId) {
        const item = this.items.find(i => i.id === itemId);
        if (item) {
            const existingItem = this.cart.find(cartItem => cartItem.id === itemId);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                this.cart.push({ ...item, quantity: 1 });
            }
            this.updateCartCount();
            this.showMessage('Item added to cart!', 'success');
            
            // Add notification
            this.addNotification('info', 'Item Added to Cart', `"${item.title}" has been added to your cart.`);
        }
    }

    removeFromCart(itemId) {
        this.cart = this.cart.filter(item => item.id !== itemId);
        this.updateCartCount();
        this.renderCart();
    }

    updateCartCount() {
        const count = this.cart.reduce((total, item) => total + item.quantity, 0);
        const cartCount = document.querySelector('.cart-count');
        cartCount.textContent = count;
        cartCount.style.display = count > 0 ? 'flex' : 'none';
    }

    renderCart() {
        const cartItems = document.getElementById('cartItems');
        const cartTotal = document.getElementById('cartTotal');

        if (this.cart.length === 0) {
            cartItems.innerHTML = `
                <div style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                    <i class="fas fa-shopping-cart" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                    <h3>Your cart is empty</h3>
                    <p>Add some items to get started!</p>
                </div>
            `;
            cartTotal.textContent = '0.00';
            return;
        }

        cartItems.innerHTML = this.cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-image">
                    <i class="fas fa-${this.getCategoryIcon(item.category)}"></i>
                </div>
                <div class="cart-item-details">
                    <div class="cart-item-title">${item.title}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)} x ${item.quantity}</div>
                </div>
                <button onclick="app.removeFromCart(${item.id})" style="background: none; border: none; color: var(--danger-color); cursor: pointer; padding: 0.5rem;">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');

        const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotal.textContent = total.toFixed(2);
    }

    // Search functionality
    handleSearch(e) {
        const query = e.target.value.toLowerCase();
        if (query.length > 2) {
            this.performSearch(query);
        } else if (query.length === 0) {
            this.renderItems();
        }
    }

    performSearch(query = null) {
        const searchInput = document.getElementById('searchInput');
        const searchQuery = query || searchInput.value.toLowerCase();

        if (searchQuery.trim() === '') {
            this.renderItems();
            return;
        }

        const filteredItems = this.items.filter(item =>
            item.title.toLowerCase().includes(searchQuery) ||
            item.description.toLowerCase().includes(searchQuery) ||
            item.category.toLowerCase().includes(searchQuery)
        );

        this.renderItems(filteredItems);
        this.showMessage(`Found ${filteredItems.length} item(s)`, 'success');
    }

    // Category filtering
    filterByCategory(category) {
        const filteredItems = this.items.filter(item => item.category === category);
        this.renderItems(filteredItems);
        
        // Update search input
        document.getElementById('searchInput').value = '';
        
        // Scroll to items section
        this.scrollToItems();
        
        this.showMessage(`Showing ${category} items`, 'success');
    }

    // Form handling
    handleSellForm(e) {
        e.preventDefault();
        
        // Check if user is logged in for selling
        if (!this.currentUser) {
            this.showMessage('Please login to list items for sale', 'error');
            this.closeModal('sellModal');
            this.openModal('loginModal');
            return;
        }
        
        const editingId = e.target.dataset.editingId;
        const isEditing = editingId !== undefined;
        
        const newItem = {
            id: isEditing ? parseInt(editingId) : Date.now(),
            title: document.getElementById('itemTitle').value,
            category: document.getElementById('itemCategory').value,
            price: parseFloat(document.getElementById('itemPrice').value) || 0,
            currency: document.getElementById('itemCurrency').value || 'GHS',
            description: document.getElementById('itemDescription').value,
            seller: this.currentUser ? this.currentUser.name : 'Anonymous User',
            contact: this.currentUser ? this.currentUser.email : document.getElementById('sellerContact').value,
            datePosted: isEditing ? this.items.find(i => i.id === parseInt(editingId)).datePosted : new Date().toISOString().split('T')[0],
            status: 'available',
            image: null,
            views: isEditing ? this.items.find(i => i.id === parseInt(editingId)).views : 0,
            isFavorited: false,
            acceptsCash: document.getElementById('acceptsCash').checked,
            acceptsTrade: document.getElementById('acceptsTrade').checked,
            acceptsServices: document.getElementById('acceptsServices').checked,
            tradeInterests: document.getElementById('tradeInterests').value
        };

        if (isEditing) {
            const index = this.items.findIndex(item => item.id === parseInt(editingId));
            if (index !== -1) {
                this.items[index] = newItem;
                this.showMessage('Item updated successfully!', 'success');
            }
        } else {
            this.items.unshift(newItem);
            this.showMessage('Item listed successfully!', 'success');
            
            // Update user stats
            if (this.currentUser) {
                this.currentUser.listings += 1;
                this.saveData();
                this.updateAuthUI();
            }
            
            // Add notification
            this.addNotification('success', 'Item Listed!', `Your item "${newItem.title}" has been listed successfully.`);
        }
        
        this.saveData();
        this.renderItems();
        this.closeModal('sellModal');
        e.target.reset();
        delete e.target.dataset.editingId;
        
        this.scrollToItems();
    }

    // Contact seller
    contactSeller(contact, itemTitle) {
        const subject = encodeURIComponent(`Interested in: ${itemTitle}`);
        const body = encodeURIComponent(`Hi! I'm interested in purchasing "${itemTitle}" from the Campus Marketplace. Could you please provide more details about the item and when we could meet?`);
        
        const mailtoLink = `mailto:${contact}?subject=${subject}&body=${body}`;
        window.open(mailtoLink);
    }

    // Checkout
    handleCheckout() {
        if (this.cart.length === 0) {
            this.showMessage('Your cart is empty!', 'error');
            return;
        }

        if (!this.currentUser) {
            this.showMessage('Please login to proceed with checkout', 'error');
            this.showModal('loginModal');
            return;
        }

        // Show payment modal
        this.showPaymentModal();
    }

    showPaymentModal() {
        const total = this.cart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
        
        // Populate order details
        const orderDetails = document.getElementById('orderDetails');
        orderDetails.innerHTML = '';
        
        this.cart.forEach(item => {
            const orderItem = document.createElement('div');
            orderItem.className = 'order-item';
            orderItem.innerHTML = `
                <span>${item.title} ${item.quantity > 1 ? `(x${item.quantity})` : ''}</span>
                <span>₵${(item.price * (item.quantity || 1)).toFixed(2)}</span>
            `;
            orderDetails.appendChild(orderItem);
        });
        
        // Set total amount
        document.getElementById('totalAmount').textContent = `₵${total.toFixed(2)}`;
        
        // Store pending payment
        this.pendingPayment = {
            items: [...this.cart],
            total: total,
            timestamp: new Date().toISOString()
        };
        
        // Show modal
        this.showModal('paymentModal');
    }

    processPayment() {
        if (!this.currentPaymentMethod || !this.pendingPayment) {
            this.showMessage('Please select a payment method', 'error');
            return;
        }

        // Simulate payment processing
        this.showMessage('Processing payment...', 'info');
        
        // Simulate payment delay
        setTimeout(() => {
            const success = Math.random() > 0.1; // 90% success rate for demo
            
            if (success) {
                this.handlePaymentSuccess();
            } else {
                this.handlePaymentError();
            }
        }, 2000);
    }

    handlePaymentSuccess() {
        const total = this.pendingPayment.total;
        
        // Clear cart and pending payment
        this.cart = [];
        this.pendingPayment = null;
        this.currentPaymentMethod = null;
        
        // Save data
        this.saveData();
        this.updateCartCount();
        this.renderCart();
        
        // Show success message
        this.showMessage(`Payment successful! Total: ₵${total.toFixed(2)}`, 'success');
        this.addNotification('success', 'Payment Complete', `Your payment of ₵${total.toFixed(2)} was successful. Thank you for your purchase!`);
        
        // Close payment modal
        this.hideModal('paymentModal');
        
        // Show payment success modal
        this.showPaymentSuccessModal(total);
    }

    handlePaymentError() {
        this.showMessage('Payment failed. Please try again or use a different payment method.', 'error');
        this.addNotification('error', 'Payment Failed', 'Your payment could not be processed. Please try again.');
    }

    showPaymentSuccessModal(total) {
        const successModal = document.createElement('div');
        successModal.className = 'modal';
        successModal.id = 'paymentSuccessModal';
        successModal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Payment Successful!</h2>
                </div>
                <div class="payment-status success">
                    <i class="fas fa-check-circle"></i>
                    <h3>Payment Completed</h3>
                    <p>Your payment of <strong>₵${total.toFixed(2)}</strong> has been processed successfully.</p>
                    <p>You will receive a confirmation email shortly.</p>
                    <button class="btn btn-primary" onclick="this.closest('.modal').remove()">Continue Shopping</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(successModal);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (successModal.parentNode) {
                successModal.remove();
            }
        }, 5000);
    }

    setupPaymentEventListeners() {
        // Payment method selection
        document.querySelectorAll('.payment-option').forEach(option => {
            option.addEventListener('click', (e) => {
                const method = e.currentTarget.dataset.method;
                this.selectPaymentMethod(method);
            });
        });

        // Payment form radio buttons
        document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                if (e.target.checked) {
                    this.selectPaymentMethod(e.target.value);
                }
            });
        });

        // Payment action buttons
        document.getElementById('proceedPaymentBtn')?.addEventListener('click', () => {
            this.processPayment();
        });

        document.getElementById('cancelPaymentBtn')?.addEventListener('click', () => {
            this.hideModal('paymentModal');
        });

        // Close payment modal
        document.getElementById('closePaymentModal')?.addEventListener('click', () => {
            this.hideModal('paymentModal');
        });
    }

    selectPaymentMethod(method) {
        this.currentPaymentMethod = method;
        
        // Update UI
        document.querySelectorAll('.payment-option').forEach(option => {
            option.classList.remove('selected');
        });
        
        const selectedOption = document.querySelector(`[data-method="${method}"]`);
        if (selectedOption) {
            selectedOption.classList.add('selected');
        }
        
        // Check the radio button
        const radio = document.getElementById(method);
        if (radio) {
            radio.checked = true;
        }
        
        // Show payment form
        this.showPaymentForm(method);
        
        // Enable proceed button
        document.getElementById('proceedPaymentBtn').disabled = false;
    }

    showPaymentForm(method) {
        const paymentForm = document.getElementById('paymentForm');
        const paymentFormContent = document.getElementById('paymentFormContent');
        
        let formHTML = '';
        
        switch (method) {
            case 'mtn-momo':
                formHTML = `
                    <div class="momo-form">
                        <div class="form-group">
                            <label for="momoNumber">MTN Mobile Money Number</label>
                            <input type="tel" id="momoNumber" placeholder="0241234567" pattern="[0-9]{10}" required>
                        </div>
                        <div class="form-group">
                            <label for="momoName">Account Name</label>
                            <input type="text" id="momoName" placeholder="Your full name" required>
                        </div>
                        <div class="momo-instructions">
                            <h4>Payment Instructions:</h4>
                            <ol>
                                <li>You will receive a payment request on your phone</li>
                                <li>Enter your MoMo PIN to authorize the payment</li>
                                <li>Wait for confirmation message</li>
                                <li>Payment will be processed automatically</li>
                            </ol>
                        </div>
                    </div>
                `;
                break;
                
            case 'tecel':
                formHTML = `
                    <div class="momo-form">
                        <div class="form-group">
                            <label for="tecelCardNumber">Card Number</label>
                            <input type="text" id="tecelCardNumber" placeholder="1234 5678 9012 3456" pattern="[0-9\s]{19}" required>
                        </div>
                        <div class="form-group">
                            <label for="tecelExpiry">Expiry Date</label>
                            <input type="text" id="tecelExpiry" placeholder="MM/YY" pattern="[0-9]{2}/[0-9]{2}" required>
                        </div>
                        <div class="form-group">
                            <label for="tecelCVV">CVV</label>
                            <input type="text" id="tecelCVV" placeholder="123" pattern="[0-9]{3}" required>
                        </div>
                        <div class="form-group">
                            <label for="tecelName">Cardholder Name</label>
                            <input type="text" id="tecelName" placeholder="Your full name" required>
                        </div>
                    </div>
                `;
                break;
                
            case 'airteltigo':
                formHTML = `
                    <div class="momo-form">
                        <div class="form-group">
                            <label for="airteltigoNumber">AirtelTigo Money Number</label>
                            <input type="tel" id="airteltigoNumber" placeholder="0271234567" pattern="[0-9]{10}" required>
                        </div>
                        <div class="form-group">
                            <label for="airteltigoName">Account Name</label>
                            <input type="text" id="airteltigoName" placeholder="Your full name" required>
                        </div>
                        <div class="momo-instructions">
                            <h4>Payment Instructions:</h4>
                            <ol>
                                <li>You will receive a payment request on your phone</li>
                                <li>Enter your AirtelTigo Money PIN</li>
                                <li>Confirm the transaction</li>
                                <li>Wait for payment confirmation</li>
                            </ol>
                        </div>
                    </div>
                `;
                break;
                
            case 'bank-transfer':
                formHTML = `
                    <div class="momo-form">
                        <div class="form-group">
                            <label for="bankName">Bank Name</label>
                            <select id="bankName" required>
                                <option value="">Select Bank</option>
                                <option value="Ghana Commercial Bank">Ghana Commercial Bank</option>
                                <option value="Ecobank Ghana">Ecobank Ghana</option>
                                <option value="Standard Chartered Bank">Standard Chartered Bank</option>
                                <option value="Absa Bank Ghana">Absa Bank Ghana</option>
                                <option value="Fidelity Bank Ghana">Fidelity Bank Ghana</option>
                                <option value="Zenith Bank Ghana">Zenith Bank Ghana</option>
                                <option value="Access Bank Ghana">Access Bank Ghana</option>
                                <option value="Stanbic Bank Ghana">Stanbic Bank Ghana</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="accountNumber">Account Number</label>
                            <input type="text" id="accountNumber" placeholder="Account number" required>
                        </div>
                        <div class="form-group">
                            <label for="accountName">Account Name</label>
                            <input type="text" id="accountName" placeholder="Your full name" required>
                        </div>
                        <div class="momo-instructions">
                            <h4>Bank Transfer Instructions:</h4>
                            <ol>
                                <li>Transfer the exact amount to the provided account</li>
                                <li>Use your name as the reference</li>
                                <li>Upload proof of payment</li>
                                <li>Payment will be verified within 24 hours</li>
                            </ol>
                        </div>
                    </div>
                `;
                break;
                
            case 'cash':
                formHTML = `
                    <div class="momo-form">
                        <div class="form-group">
                            <label for="deliveryAddress">Delivery Address</label>
                            <textarea id="deliveryAddress" placeholder="Enter your delivery address" rows="3" required></textarea>
                        </div>
                        <div class="form-group">
                            <label for="contactPhone">Contact Phone</label>
                            <input type="tel" id="contactPhone" placeholder="0241234567" required>
                        </div>
                        <div class="momo-instructions">
                            <h4>Cash on Delivery:</h4>
                            <ol>
                                <li>Item will be delivered to your address</li>
                                <li>Pay the exact amount when you receive the item</li>
                                <li>Inspect the item before payment</li>
                                <li>Delivery fee may apply</li>
                            </ol>
                        </div>
                    </div>
                `;
                break;
        }
        
        paymentFormContent.innerHTML = formHTML;
        paymentForm.style.display = 'block';
    }

    // Socket.io event listeners
    setupSocketListeners() {
        if (!this.socket || !this.socket.socket) return;

        // Listen for new messages
        this.socket.onNewMessage((message) => {
            this.handleNewMessage(message);
            this.addNotification('info', 'New Message', message.message);
            this.updateNotificationCount();
        });

        // Listen for notifications
        this.socket.onNotification((notification) => {
            this.addNotification(notification.type, notification.title, notification.message);
            this.updateNotificationCount();
        });

        // Listen for typing indicators
        this.socket.onUserTyping((data) => {
            this.handleTypingIndicator(data);
        });
    }

    // Handle new message in chat
    handleNewMessage(message) {
        const chatMessages = document.getElementById('chatMessages');
        if (chatMessages) {
            const messageElement = this.createMessageElement(message);
            chatMessages.appendChild(messageElement);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    }

    // Create message element for chat
    createMessageElement(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${message.senderId === this.currentUser?.id ? 'sent' : 'received'}`;
        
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
    handleTypingIndicator(data) {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            if (data.isTyping && data.userId !== this.currentUser?.id) {
                typingIndicator.style.display = 'block';
                typingIndicator.textContent = 'Someone is typing...';
            } else {
                typingIndicator.style.display = 'none';
            }
        }
    }

    // Send message through chat
    async sendChatMessage() {
        const messageInput = document.getElementById('chatMessageInput');
        const message = messageInput.value.trim();
        
        if (!message || !this.currentUser) return;

        try {
            // If backend is connected, use real-time messaging
            if (this.isBackendConnected && this.socket) {
                const conversationId = this.getCurrentConversationId();
                if (conversationId) {
                    this.socket.sendMessage(conversationId, message, 'text');
                }
            } else {
                // Fallback to local storage
                this.addLocalMessage(message);
            }
            
            messageInput.value = '';
        } catch (error) {
            console.error('Failed to send message:', error);
            this.showMessage('Failed to send message', 'error');
        }
    }

    // Add message to local storage (fallback)
    addLocalMessage(message) {
        const conversationId = this.getCurrentConversationId() || 'local-conversation';
        const newMessage = {
            id: Date.now().toString(),
            conversationId,
            senderId: this.currentUser.id,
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
        this.handleNewMessage(newMessage);
    }

    // Get current conversation ID
    getCurrentConversationId() {
        return this.currentConversationId || 'default-conversation';
    }

    // File upload functionality
    async handleFileUpload(files, type = 'item') {
        if (!files || files.length === 0) return [];

        const uploadedFiles = [];
        const maxSize = 5 * 1024 * 1024; // 5MB
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

        for (let file of files) {
            // Validate file size
            if (file.size > maxSize) {
                this.showMessage(`File ${file.name} is too large. Maximum size is 5MB.`, 'error');
                continue;
            }

            // Validate file type
            if (!allowedTypes.includes(file.type)) {
                this.showMessage(`File ${file.name} is not a supported image format.`, 'error');
                continue;
            }

            try {
                if (this.isBackendConnected) {
                    // Upload to backend
                    const formData = new FormData();
                    formData.append('image', file);
                    
                    const response = await fetch(`${this.api.baseURL.replace('/api', '')}/uploads`, {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${this.api.token}`
                        },
                        body: formData
                    });

                    if (response.ok) {
                        const result = await response.json();
                        uploadedFiles.push(result.url);
                    } else {
                        throw new Error('Upload failed');
                    }
                } else {
                    // Fallback to local storage
                    const reader = new FileReader();
                    const promise = new Promise((resolve, reject) => {
                        reader.onload = (e) => resolve(e.target.result);
                        reader.onerror = reject;
                    });
                    
                    reader.readAsDataURL(file);
                    const dataUrl = await promise;
                    uploadedFiles.push(dataUrl);
                }
            } catch (error) {
                console.error('File upload failed:', error);
                this.showMessage(`Failed to upload ${file.name}`, 'error');
            }
        }

        return uploadedFiles;
    }

    // Create item with file upload
    async createItemWithUpload(itemData) {
        try {
            if (this.isBackendConnected) {
                // Use backend API
                const response = await this.api.createItem(itemData);
                return response.item;
            } else {
                // Fallback to local storage
                const newItem = {
                    id: Date.now().toString(),
                    ...itemData,
                    sellerId: this.currentUser.id,
                    status: 'available',
                    views: 0,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                };

                this.items.push(newItem);
                this.saveData();
                return newItem;
            }
        } catch (error) {
            console.error('Failed to create item:', error);
            throw error;
        }
    }

    // Enhanced functionality methods
    getFilteredItems() {
        let filteredItems = [...this.items];

        // Filter by category
        if (this.filters.category) {
            filteredItems = filteredItems.filter(item => item.category === this.filters.category);
        }

        // Filter by price range
        if (this.filters.priceMin) {
            filteredItems = filteredItems.filter(item => item.price >= parseFloat(this.filters.priceMin));
        }
        if (this.filters.priceMax) {
            filteredItems = filteredItems.filter(item => item.price <= parseFloat(this.filters.priceMax));
        }

        // Sort items
        switch (this.filters.sortBy) {
            case 'price-low':
                filteredItems.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                filteredItems.sort((a, b) => b.price - a.price);
                break;
            case 'newest':
                filteredItems.sort((a, b) => new Date(b.datePosted) - new Date(a.datePosted));
                break;
            case 'oldest':
                filteredItems.sort((a, b) => new Date(a.datePosted) - new Date(b.datePosted));
                break;
            case 'popular':
                filteredItems.sort((a, b) => b.views - a.views);
                break;
        }

        return filteredItems;
    }

    applyFilters() {
        this.filters.category = document.getElementById('categoryFilter')?.value || '';
        this.filters.priceMin = document.getElementById('priceMin')?.value || '';
        this.filters.priceMax = document.getElementById('priceMax')?.value || '';
        this.filters.sortBy = document.getElementById('sortBy')?.value || 'newest';
        
        this.renderItems();
    }

    toggleFavorite(itemId) {
        const item = this.items.find(i => i.id === itemId);
        if (item) {
            item.isFavorited = !item.isFavorited;
            if (item.isFavorited) {
                if (!this.favorites.includes(itemId)) {
                    this.favorites.push(itemId);
                }
                this.showMessage('Added to favorites!', 'success');
                this.addNotification('info', 'Item Favorited', `"${item.title}" has been added to your favorites.`);
            } else {
                this.favorites = this.favorites.filter(id => id !== itemId);
                this.showMessage('Removed from favorites', 'success');
            }
            this.saveData();
            this.renderItems();
            this.renderFavorites();
        }
    }

    editItem(itemId) {
        const item = this.items.find(i => i.id === itemId);
        if (item) {
            // Populate form with item data
            document.getElementById('itemTitle').value = item.title;
            document.getElementById('itemCategory').value = item.category;
            document.getElementById('itemPrice').value = item.price;
            document.getElementById('itemDescription').value = item.description;
            document.getElementById('sellerContact').value = item.contact;
            
            // Store editing item ID
            document.getElementById('sellForm').dataset.editingId = itemId;
            
            this.openModal('sellModal');
        }
    }

    deleteItem(itemId) {
        if (confirm('Are you sure you want to delete this item?')) {
            this.items = this.items.filter(item => item.id !== itemId);
            this.cart = this.cart.filter(item => item.id !== itemId);
            this.favorites = this.favorites.filter(id => id !== itemId);
            this.saveData();
            this.renderItems();
            this.updateCartCount();
            this.showMessage('Item deleted successfully', 'success');
        }
    }

    renderFavorites() {
        // This would render a favorites section if needed
        const favoriteCount = this.favorites.length;
        const favoriteBtn = document.querySelector('.favorites-btn');
        if (favoriteBtn) {
            favoriteBtn.querySelector('.count').textContent = favoriteCount;
        }
    }

    showFavorites() {
        const favoriteItems = this.items.filter(item => this.favorites.includes(item.id));
        this.renderItems(favoriteItems);
        this.showMessage(`Showing ${favoriteItems.length} favorite item(s)`, 'success');
    }

    clearFilters() {
        document.getElementById('categoryFilter').value = '';
        document.getElementById('priceMin').value = '';
        document.getElementById('priceMax').value = '';
        document.getElementById('sortBy').value = 'newest';
        
        this.filters = {
            category: '',
            priceMin: '',
            priceMax: '',
            sortBy: 'newest'
        };
        
        this.renderItems();
        this.showMessage('Filters cleared', 'success');
    }

    // Authentication methods
    switchTab(tab) {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
        
        if (tab === 'login') {
            document.getElementById('loginForm').style.display = 'flex';
            document.getElementById('signupForm').style.display = 'none';
        } else {
            document.getElementById('loginForm').style.display = 'none';
            document.getElementById('signupForm').style.display = 'flex';
        }
    }

    async handleLoginForm(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        try {
            const response = await this.api.login(email, password);
            
            this.currentUser = response.user;
            this.saveData();
            this.updateAuthUI();
            this.closeModal('loginModal');
            this.showMessage('Login successful!', 'success');
            this.addNotification('success', 'Welcome Back!', `Welcome back, ${response.user.name}!`);
            
            // Connect to real-time features
            if (this.socket) {
                this.socket.connect(this.api.token);
                this.setupSocketListeners();
            }
            
            // Load user-specific data from backend
            if (this.isBackendConnected) {
                await this.loadDataFromBackend();
            }
        } catch (error) {
            this.showMessage('Invalid email or password', 'error');
        }
    }

    async handleSignupForm(e) {
        e.preventDefault();
        const name = document.getElementById('signupName').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        const university = document.getElementById('signupUniversity').value;
        const studentId = document.getElementById('studentId').value;
        const academicYear = document.getElementById('academicYear').value;
        const studyLevel = document.getElementById('studyLevel').value;
        const programme = document.getElementById('programme').value;
        const verifyStudentStatus = document.getElementById('verifyStudentStatus').checked;
        
        // Validation
        if (!verifyStudentStatus) {
            this.showMessage('Please confirm your student status to continue', 'error');
            return;
        }
        
        if (this.users.find(u => u.email === email)) {
            this.showMessage('User already exists with this email', 'error');
            return;
        }
        
        if (this.users.find(u => u.studentId === studentId)) {
            this.showMessage('Student ID already registered', 'error');
            return;
        }
        
        // Validate student ID format
        const universityData = this.universities.find(u => u.name === university);
        if (universityData && !universityData.studentIdFormat.test(studentId)) {
            this.showMessage(`Invalid student ID format for ${university}. Please check your ID number.`, 'error');
            return;
        }

        try {
            // Try backend registration first
            if (this.isBackendConnected) {
                const userData = {
                    name,
                    email,
                    password,
                    university,
                    studentId,
                    academicYear,
                    studyLevel,
                    programme
                };

                const response = await this.api.register(userData);
                
                // Set current user and token
                this.currentUser = response.user;
                this.saveData();
                this.updateAuthUI();
                this.closeModal('loginModal');
                
                // Connect to real-time features
                if (this.socket) {
                    this.socket.connect(this.api.token);
                    this.setupSocketListeners();
                }
                
                this.showMessage('Account created successfully! Student verification is pending.', 'success');
                this.addNotification('info', 'Student Verification Pending', 'Your student status is being verified. You can browse items while waiting.');
                
                // Enhanced welcome notifications
                this.addNotification('success', 'Welcome to StreetWise Campus Trade Market!', `Welcome, ${name}! Start exploring items and connecting with fellow students.`);
                
                // Special welcome for GCTU students
                if (university === 'Ghana Communication Technology University') {
                    this.addNotification('info', 'GCTU Student Welcome!', 'As a GCTU student, you have access to exclusive features and priority support!');
                }
                
                return;
            }
        } catch (error) {
            console.error('Backend registration failed, falling back to local:', error);
        }
        
        const newUser = {
            id: Date.now(),
            name,
            email,
            password,
            university,
            studentId,
            academicYear,
            studyLevel,
            programme,
            role: email === 'admin@campus.edu' ? 'admin' : 'user',
            joinDate: new Date().toISOString(),
            listings: 0,
            sales: 0,
            rating: 5.0,
            verificationStatus: 'pending',
            studentIdProof: this.uploadedIdImage || null
        };
        
        // Create student verification record
        const verification = {
            id: Date.now(),
            userId: newUser.id,
            studentId,
            university,
            academicYear,
            studyLevel,
            programme,
            status: 'pending',
            submittedAt: new Date().toISOString(),
            verifiedAt: null,
            verifiedBy: null,
            notes: ''
        };
        
        this.users.push(newUser);
        this.studentVerifications.push(verification);
        this.currentUser = newUser;
        this.saveData();
        this.updateAuthUI();
        this.closeModal('loginModal');
        
        // Clear uploaded ID image
        this.uploadedIdImage = null;
        this.clearIdPreview();
        
        this.showMessage('Account created successfully! Your student verification is pending review. You can use the platform while verification is in progress.', 'success');
        
        // Enhanced welcome notifications with integrated features
        this.addNotification('info', 'Student Verification Pending', 'Your student status is being verified. This usually takes 24-48 hours.');
        this.addNotification('success', 'Welcome!', `Welcome to StreetWise Campus Trade Market, ${name}! Founded by Ghana Communication Technology University.`);
        this.addNotification('info', 'Getting Started', 'Start by browsing items or listing something you want to sell.');
        this.addNotification('info', 'Tip', 'Use the heart icon to save items to your favorites!');
        this.addNotification('info', 'Customize Your Experience', 'Go to your profile to change themes and currency preferences!');
        
        // Special welcome for GCTU students
        if (university === 'Ghana Communication Technology University') {
            this.addNotification('success', 'GCTU Student!', 'Welcome fellow GCTU student! Enjoy exclusive features as a founder university member!');
        }
    }

    logout() {
        this.currentUser = null;
        this.saveData();
        this.updateAuthUI();
        this.showMessage('Logged out successfully', 'success');
    }

    updateAuthUI() {
        const profileBtn = document.getElementById('profileBtn');
        const loginBtn = document.getElementById('loginBtn');
        const sellBtn = document.getElementById('sellBtn');
        
        if (this.currentUser) {
            profileBtn.style.display = 'flex';
            loginBtn.style.display = 'none';
            sellBtn.style.display = 'flex';
            
            // Update profile info
            document.getElementById('userName').textContent = this.currentUser.name;
            document.getElementById('userUniversity').textContent = this.currentUser.university;
            document.getElementById('userListings').textContent = this.currentUser.listings;
            document.getElementById('userSales').textContent = this.currentUser.sales;
            document.getElementById('userRating').textContent = this.currentUser.rating.toFixed(1);
        } else {
            profileBtn.style.display = 'none';
            loginBtn.style.display = 'flex';
            sellBtn.style.display = 'none';
        }
    }

    updateProfileModal() {
        if (!this.currentUser) return;
        
        const profileName = document.getElementById('profileName');
        const profileEmail = document.getElementById('profileEmail');
        const profileUniversity = document.getElementById('profileUniversity');
        const profileJoinDate = document.getElementById('profileJoinDate');
        const profileStats = document.getElementById('profileStats');
        const verificationStatus = document.getElementById('verificationStatus');
        
        if (profileName) profileName.textContent = this.currentUser.name;
        if (profileEmail) profileEmail.textContent = this.currentUser.email;
        if (profileUniversity) profileUniversity.textContent = this.currentUser.university;
        if (profileJoinDate) profileJoinDate.textContent = new Date(this.currentUser.joinDate).toLocaleDateString();
        
        if (profileStats) {
            profileStats.innerHTML = `
                <div class="stat">
                    <div class="stat-number">${this.currentUser.listings || 0}</div>
                    <div class="stat-label">Listings</div>
                </div>
                <div class="stat">
                    <div class="stat-number">${this.currentUser.sales || 0}</div>
                    <div class="stat-label">Sales</div>
                </div>
                <div class="stat">
                    <div class="stat-number">${this.currentUser.rating || 5.0}</div>
                    <div class="stat-label">Rating</div>
                </div>
            `;
        }
        
        // Show verification status
        if (verificationStatus && this.currentUser.verificationStatus) {
            const statusClass = this.currentUser.verificationStatus === 'verified' ? 'verified' : 
                              this.currentUser.verificationStatus === 'rejected' ? 'rejected' : 'pending';
            const statusText = this.currentUser.verificationStatus === 'verified' ? 'Verified Student' :
                             this.currentUser.verificationStatus === 'rejected' ? 'Verification Rejected' : 'Verification Pending';
            const statusIcon = this.currentUser.verificationStatus === 'verified' ? 'check-circle' :
                             this.currentUser.verificationStatus === 'rejected' ? 'times-circle' : 'clock';
            
            verificationStatus.innerHTML = `
                <div class="verification-status ${statusClass}">
                    <i class="fas fa-${statusIcon}"></i>
                    <span>${statusText}</span>
                </div>
            `;
        }
        
        // Set preferred currency
        const preferredCurrency = document.getElementById('preferredCurrency');
        if (preferredCurrency) {
            preferredCurrency.value = this.userCurrency || 'GHS';
        }
        
        // Set theme settings
        const darkModeToggle = document.getElementById('darkModeToggle');
        if (darkModeToggle) {
            darkModeToggle.checked = this.isDarkMode;
        }
        
        const customColorPicker = document.getElementById('customPrimaryColor');
        const customHexInput = document.getElementById('customPrimaryHex');
        if (customColorPicker && customHexInput) {
            const currentColor = getComputedStyle(document.documentElement).getPropertyValue('--primary-color').trim();
            customColorPicker.value = currentColor;
            customHexInput.value = currentColor;
        }
    }

    // Notification methods
    addNotification(type, title, message) {
        const notification = {
            id: Date.now(),
            type,
            title,
            message,
            time: new Date().toISOString(),
            read: false
        };
        
        this.notifications.unshift(notification);
        this.saveData();
        this.updateNotificationCount();
    }

    updateNotificationCount() {
        const unreadCount = this.notifications.filter(n => !n.read).length;
        const notificationCount = document.querySelector('.notification-count');
        notificationCount.textContent = unreadCount;
        notificationCount.style.display = unreadCount > 0 ? 'flex' : 'none';
    }

    renderNotifications() {
        const notificationsList = document.getElementById('notificationsList');
        notificationsList.innerHTML = '';
        
        if (this.notifications.length === 0) {
            notificationsList.innerHTML = `
                <div style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                    <i class="fas fa-bell-slash" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                    <h3>No notifications</h3>
                    <p>You're all caught up!</p>
                </div>
            `;
            return;
        }
        
        this.notifications.forEach(notification => {
            const notificationElement = document.createElement('div');
            notificationElement.className = `notification-item ${notification.read ? 'read' : 'unread'}`;
            notificationElement.innerHTML = `
                <div class="notification-icon ${notification.type}">
                    <i class="fas fa-${this.getNotificationIcon(notification.type)}"></i>
                </div>
                <div class="notification-content">
                    <div class="notification-title">${notification.title}</div>
                    <div class="notification-message">${notification.message}</div>
                    <div class="notification-time">${this.formatTime(notification.time)}</div>
                </div>
                <div class="notification-actions">
                    ${!notification.read ? `
                        <button class="notification-btn primary" onclick="app.markAsRead(${notification.id})">Mark Read</button>
                    ` : ''}
                    <button class="notification-btn secondary" onclick="app.deleteNotification(${notification.id})">Delete</button>
                </div>
            `;
            notificationsList.appendChild(notificationElement);
        });
    }

    getNotificationIcon(type) {
        const icons = {
            info: 'info-circle',
            success: 'check-circle',
            warning: 'exclamation-triangle',
            error: 'times-circle'
        };
        return icons[type] || 'info-circle';
    }

    formatTime(timeString) {
        const time = new Date(timeString);
        const now = new Date();
        const diff = now - time;
        
        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
        return time.toLocaleDateString();
    }

    markAsRead(notificationId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
            this.saveData();
            this.updateNotificationCount();
            this.renderNotifications();
        }
    }

    deleteNotification(notificationId) {
        this.notifications = this.notifications.filter(n => n.id !== notificationId);
        this.saveData();
        this.updateNotificationCount();
        this.renderNotifications();
    }

    // Profile methods
    showMyListings() {
        if (!this.currentUser) {
            this.showMessage('Please login to view your listings', 'error');
            return;
        }
        
        const myItems = this.items.filter(item => item.seller === this.currentUser.name);
        this.renderItems(myItems);
        this.closeModal('profileModal');
        this.showMessage(`Showing ${myItems.length} of your listings`, 'success');
    }

    showPurchaseHistory() {
        this.showMessage('Purchase history feature coming soon!', 'info');
        this.closeModal('profileModal');
    }

    showSettings() {
        this.showMessage('Settings feature coming soon!', 'info');
        this.closeModal('profileModal');
    }

    showTradeManagement() {
        if (!this.currentUser) {
            this.showMessage('Please login to manage trades', 'error');
            return;
        }
        
        this.openModal('tradeManagementModal');
        this.renderTradeManagement();
    }

    // Trade System Methods
    initiateTrade(itemId) {
        if (!this.currentUser) {
            this.showMessage('Please login to make trade offers', 'error');
            this.openModal('loginModal');
            return;
        }
        
        const item = this.items.find(i => i.id === itemId);
        if (!item) return;
        
        // Store the item being traded for
        this.currentTradeItem = item;
        
        // Populate trade item info
        document.getElementById('tradeItemInfo').innerHTML = `
            <h4>${item.title}</h4>
            <p class="price">${this.getDisplayPrice(item)}</p>
            <p>Seller: ${item.seller}</p>
            <p>Category: ${item.category}</p>
            ${item.tradeInterests ? `<p><strong>Looking for:</strong> ${item.tradeInterests}</p>` : ''}
        `;
        
        // Populate user's items for trade
        this.populateUserItems();
        
        this.openModal('tradeRequestModal');
    }

    populateUserItems() {
        const tradeItemSelect = document.getElementById('tradeItem');
        tradeItemSelect.innerHTML = '<option value="">Select an item</option>';
        
        if (this.currentUser) {
            const userItems = this.items.filter(item => 
                item.seller === this.currentUser.name && item.status === 'available'
            );
            
            userItems.forEach(item => {
                const option = document.createElement('option');
                option.value = item.id;
                option.textContent = `${item.title} (${this.getDisplayPrice(item)})`;
                tradeItemSelect.appendChild(option);
            });
        }
    }

    handleTradeOfferTypeChange(e) {
        const offerType = e.target.value;
        
        // Hide all groups
        document.getElementById('cashAmountGroup').style.display = 'none';
        document.getElementById('tradeItemGroup').style.display = 'none';
        document.getElementById('serviceOfferGroup').style.display = 'none';
        
        // Show relevant groups
        if (offerType === 'cash' || offerType === 'combination') {
            document.getElementById('cashAmountGroup').style.display = 'block';
        }
        if (offerType === 'item' || offerType === 'combination') {
            document.getElementById('tradeItemGroup').style.display = 'block';
        }
        if (offerType === 'service' || offerType === 'combination') {
            document.getElementById('serviceOfferGroup').style.display = 'block';
        }
    }

    handleTradeOptionsChange(e) {
        const tradeInterestsGroup = document.getElementById('tradeInterestsGroup');
        const acceptsTrade = document.getElementById('acceptsTrade').checked;
        const acceptsServices = document.getElementById('acceptsServices').checked;
        
        if (acceptsTrade || acceptsServices) {
            tradeInterestsGroup.style.display = 'block';
        } else {
            tradeInterestsGroup.style.display = 'none';
        }
    }

    handleTradeRequestForm(e) {
        e.preventDefault();
        
        if (!this.currentUser || !this.currentTradeItem) return;
        
        const offerType = document.getElementById('tradeOfferType').value;
        const cashAmount = parseFloat(document.getElementById('cashAmount').value) || 0;
        const cashCurrency = document.getElementById('cashCurrency').value || 'GHS';
        const tradeItemId = document.getElementById('tradeItem').value;
        const serviceOffer = document.getElementById('serviceOffer').value;
        const message = document.getElementById('tradeMessage').value;
        
        // Get trade item details
        let tradeItemTitle = '';
        if (tradeItemId) {
            const tradeItem = this.items.find(i => i.id === parseInt(tradeItemId));
            tradeItemTitle = tradeItem ? tradeItem.title : '';
        }
        
        const newTrade = {
            id: Date.now(),
            itemId: this.currentTradeItem.id,
            itemTitle: this.currentTradeItem.title,
            sellerId: this.currentTradeItem.contact,
            sellerName: this.currentTradeItem.seller,
            buyerId: this.currentUser.email,
            buyerName: this.currentUser.name,
            offerType,
            offerDetails: {
                cashAmount,
                cashCurrency,
                itemId: tradeItemId ? parseInt(tradeItemId) : null,
                itemTitle: tradeItemTitle,
                serviceDescription: serviceOffer
            },
            message,
            status: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        this.trades.unshift(newTrade);
        this.saveData();
        
        // Add notification for seller
        this.addNotification('info', 'New Trade Offer', `${this.currentUser.name} wants to trade for "${this.currentTradeItem.title}"`);
        
        this.closeModal('tradeRequestModal');
        this.showMessage('Trade offer sent successfully!', 'success');
        
        // Clear form
        e.target.reset();
        this.currentTradeItem = null;
    }

    switchTradeTab(tab) {
        document.querySelectorAll('.trade-tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
        this.renderTradeManagement(tab);
    }

    renderTradeManagement(activeTab = 'pending') {
        if (!this.currentUser) return;
        
        const tradeList = document.getElementById('tradeList');
        tradeList.innerHTML = '';
        
        // Filter trades based on current user and status
        let filteredTrades = this.trades.filter(trade => 
            trade.sellerId === this.currentUser.email || trade.buyerId === this.currentUser.email
        );
        
        if (activeTab === 'pending') {
            filteredTrades = filteredTrades.filter(trade => trade.status === 'pending');
        } else if (activeTab === 'active') {
            filteredTrades = filteredTrades.filter(trade => trade.status === 'active');
        } else if (activeTab === 'completed') {
            filteredTrades = filteredTrades.filter(trade => 
                trade.status === 'completed' || trade.status === 'cancelled'
            );
        }
        
        if (filteredTrades.length === 0) {
            tradeList.innerHTML = `
                <div style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                    <i class="fas fa-exchange-alt" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                    <h3>No ${activeTab} trades</h3>
                    <p>You don't have any ${activeTab} trades at the moment.</p>
                </div>
            `;
            return;
        }
        
        filteredTrades.forEach(trade => {
            const tradeElement = document.createElement('div');
            tradeElement.className = 'trade-item';
            tradeElement.innerHTML = this.createTradeElement(trade);
            tradeList.appendChild(tradeElement);
        });
    }

    createTradeElement(trade) {
        const isSeller = trade.sellerId === this.currentUser.email;
        const otherParty = isSeller ? trade.buyerName : trade.sellerName;
        
        return `
            <div class="trade-item-header">
                <div>
                    <div class="trade-item-title">${trade.itemTitle}</div>
                    <p>${isSeller ? 'Buyer' : 'Seller'}: ${otherParty}</p>
                </div>
                <div class="trade-item-status ${trade.status}">${trade.status}</div>
            </div>
            
            <div class="trade-item-details">
                <p><strong>Offer:</strong> ${this.formatTradeOffer(trade.offerDetails, trade.offerType)}</p>
                ${trade.message ? `<p><strong>Message:</strong> ${trade.message}</p>` : ''}
                <p><strong>Date:</strong> ${new Date(trade.createdAt).toLocaleDateString()}</p>
            </div>
            
            <div class="trade-actions">
                ${this.getTradeActionButtons(trade, isSeller)}
            </div>
        `;
    }

    formatTradeOffer(offerDetails, offerType) {
        let offer = '';
        
        if (offerType === 'cash') {
            offer = this.formatPrice(offerDetails.cashAmount, offerDetails.cashCurrency);
        } else if (offerType === 'item') {
            offer = offerDetails.itemTitle;
        } else if (offerType === 'service') {
            offer = offerDetails.serviceDescription;
        } else if (offerType === 'combination') {
            const parts = [];
            if (offerDetails.cashAmount > 0) {
                parts.push(this.formatPrice(offerDetails.cashAmount, offerDetails.cashCurrency));
            }
            if (offerDetails.itemTitle) parts.push(offerDetails.itemTitle);
            if (offerDetails.serviceDescription) parts.push(offerDetails.serviceDescription);
            offer = parts.join(' + ');
        }
        
        return offer;
    }

    getTradeActionButtons(trade, isSeller) {
        if (trade.status === 'pending' && isSeller) {
            return `
                <button class="trade-btn accept" onclick="app.acceptTrade(${trade.id})">Accept</button>
                <button class="trade-btn decline" onclick="app.declineTrade(${trade.id})">Decline</button>
                <button class="trade-btn counter" onclick="app.counterTrade(${trade.id})">Counter Offer</button>
            `;
        } else if (trade.status === 'active') {
            return `
                <button class="trade-btn complete" onclick="app.completeTrade(${trade.id})">Complete Trade</button>
                <button class="trade-btn cancel" onclick="app.cancelTrade(${trade.id})">Cancel</button>
            `;
        } else {
            return `<p style="color: var(--text-secondary); font-style: italic;">Trade ${trade.status}</p>`;
        }
    }

    acceptTrade(tradeId) {
        const trade = this.trades.find(t => t.id === tradeId);
        if (trade) {
            trade.status = 'active';
            trade.updatedAt = new Date().toISOString();
            this.saveData();
            this.renderTradeManagement();
            this.addNotification('success', 'Trade Accepted', `You accepted the trade offer for "${trade.itemTitle}"`);
            this.showMessage('Trade accepted!', 'success');
        }
    }

    declineTrade(tradeId) {
        const trade = this.trades.find(t => t.id === tradeId);
        if (trade) {
            trade.status = 'cancelled';
            trade.updatedAt = new Date().toISOString();
            this.saveData();
            this.renderTradeManagement();
            this.showMessage('Trade declined', 'info');
        }
    }

    completeTrade(tradeId) {
        const trade = this.trades.find(t => t.id === tradeId);
        if (trade && confirm('Mark this trade as completed?')) {
            trade.status = 'completed';
            trade.updatedAt = new Date().toISOString();
            this.saveData();
            this.renderTradeManagement();
            this.addNotification('success', 'Trade Completed', `Trade for "${trade.itemTitle}" has been completed!`);
            this.showMessage('Trade completed!', 'success');
        }
    }

    cancelTrade(tradeId) {
        const trade = this.trades.find(t => t.id === tradeId);
        if (trade && confirm('Cancel this trade?')) {
            trade.status = 'cancelled';
            trade.updatedAt = new Date().toISOString();
            this.saveData();
            this.renderTradeManagement();
            this.showMessage('Trade cancelled', 'info');
        }
    }

    // Currency System Methods
    convertCurrency(amount, fromCurrency, toCurrency) {
        if (fromCurrency === toCurrency) return amount;
        
        // Convert to GHS first, then to target currency
        const fromRate = this.currencies[fromCurrency]?.rate || 1;
        const toRate = this.currencies[toCurrency]?.rate || 1;
        
        // Convert to GHS: amount / fromRate
        const ghsAmount = amount / fromRate;
        // Convert from GHS to target: ghsAmount * toRate
        return ghsAmount * toRate;
    }

    formatPrice(amount, currency = 'GHS') {
        const currencyInfo = this.currencies[currency];
        if (!currencyInfo) return `₵${amount.toFixed(2)}`;
        
        return `${currencyInfo.symbol}${amount.toFixed(2)}`;
    }

    getDisplayPrice(item, userCurrency = null) {
        const displayCurrency = userCurrency || this.userCurrency;
        const convertedAmount = this.convertCurrency(item.price, item.currency || 'GHS', displayCurrency);
        return this.formatPrice(convertedAmount, displayCurrency);
    }

    saveCurrencyPreference() {
        const preferredCurrency = document.getElementById('preferredCurrency').value;
        this.userCurrency = preferredCurrency;
        this.saveData();
        this.showMessage('Currency preference saved!', 'success');
        this.renderItems(); // Re-render items with new currency
    }

    updateAuthUI() {
        if (this.currentUser) {
            document.getElementById('profileBtn').style.display = 'block';
            document.getElementById('loginBtn').style.display = 'none';
            document.getElementById('sellBtn').style.display = 'block';
            
            // Show admin button for admin users
            if (this.currentUser.role === 'admin') {
                document.getElementById('adminBtn').style.display = 'block';
            }
            
            // Update profile info
            document.getElementById('userName').textContent = this.currentUser.name;
            document.getElementById('userEmail').textContent = this.currentUser.email;
            document.getElementById('userUniversity').textContent = this.currentUser.university;
            document.getElementById('userListings').textContent = this.currentUser.listings || 0;
            document.getElementById('userSales').textContent = this.currentUser.sales || 0;
            document.getElementById('userRating').textContent = this.currentUser.rating || '5.0';
            
            // Set preferred currency
            document.getElementById('preferredCurrency').value = this.userCurrency;
        } else {
            document.getElementById('profileBtn').style.display = 'none';
            document.getElementById('adminBtn').style.display = 'none';
            document.getElementById('loginBtn').style.display = 'block';
            document.getElementById('sellBtn').style.display = 'none';
        }
    }

    // Utility functions
    scrollToItems() {
        document.querySelector('.featured-items').scrollIntoView({
            behavior: 'smooth'
        });
    }

    showMessage(text, type = 'success') {
        // Remove existing messages
        const existingMessages = document.querySelectorAll('.message');
        existingMessages.forEach(msg => msg.remove());

        // Create new message
        const message = document.createElement('div');
        message.className = `message ${type}`;
        message.textContent = text;
        
        // Insert at top of page
        document.body.insertBefore(message, document.body.firstChild);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            message.remove();
        }, 3000);
    }
    // Final integration method to ensure all systems work together
    finalizeIntegrations() {
        // Ensure theme is applied consistently
        this.applyTheme(this.currentTheme, this.isDarkMode);
        
        // Update all UI components with current theme
        this.updateAllUIComponents();
        
        // Ensure GCTU branding is prominent
        this.applyGCTUBranding();
        
        // Final validation of all integrations
        this.validateIntegrations();
    }

    updateAllUIComponents() {
        // Update header with theme colors
        const header = document.querySelector('.header');
        if (header) {
            header.style.setProperty('background', 'var(--surface-color)');
            header.style.setProperty('box-shadow', 'var(--shadow-sm)');
        }

        // Update all buttons with theme colors
        document.querySelectorAll('.btn-primary').forEach(btn => {
            btn.style.setProperty('background', 'var(--primary-color)');
            btn.style.setProperty('border-color', 'var(--primary-color)');
        });

        // Update all cards with theme colors
        document.querySelectorAll('.item-card').forEach(card => {
            card.style.setProperty('background', 'var(--surface-color)');
            card.style.setProperty('border-color', 'var(--border-color)');
        });
    }

    applyGCTUBranding() {
        // Add GCTU founder badge to relevant elements
        const logo = document.querySelector('.logo span');
        if (logo && !logo.querySelector('.founder-badge')) {
            const badge = document.createElement('span');
            badge.className = 'founder-badge';
            badge.innerHTML = 'Founded by GCTU';
            badge.style.cssText = 'font-size: 0.7rem; color: var(--primary-color); margin-left: 0.5rem; font-weight: 600;';
            logo.appendChild(badge);
        }
    }

    validateIntegrations() {
        // Validate that all major features are working
        const validations = [
            { name: 'Theme System', check: () => this.currentTheme !== null },
            { name: 'University Database', check: () => this.universities.length > 0 },
            { name: 'Student Verification', check: () => this.studentVerifications !== undefined },
            { name: 'Trade System', check: () => this.trades !== undefined },
            { name: 'Currency System', check: () => this.currencies !== undefined },
            { name: 'Notification System', check: () => this.notifications !== undefined }
        ];

        const failed = validations.filter(v => !v.check());
        if (failed.length > 0) {
            console.warn('Integration validation failed for:', failed.map(f => f.name));
        } else {
            console.log('✅ All integrations validated successfully!');
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new StreetWiseCampusTradeMarket();
    
        // Update cart display when cart modal is opened
        document.getElementById('cartBtn').addEventListener('click', () => {
            window.app.renderCart();
        });

        // Update notifications when notifications modal is opened
        document.getElementById('notificationsBtn').addEventListener('click', () => {
            window.app.renderNotifications();
        });

        // Update favorites count on page load
        window.app.renderFavorites();

        // Admin dashboard access
        document.getElementById('adminBtn')?.addEventListener('click', () => {
            window.app.showAdminDashboard();
        });
        
        // Finalize all integrations after DOM is ready
        setTimeout(() => {
            window.app.finalizeIntegrations();
        }, 500);
});

// Additional methods for new features
StreetWiseCampusTradeMarket.prototype.setupImageUpload = function() {
    const uploadArea = document.getElementById('imageUploadArea');
    const fileInput = document.getElementById('itemImage');
    
    if (!uploadArea || !fileInput) return;
    
    // Click to upload
    uploadArea.addEventListener('click', () => fileInput.click());

    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const files = Array.from(e.dataTransfer.files);
        this.handleImageUpload(files);
    });

    // File input change
    fileInput.addEventListener('change', (e) => {
        const files = Array.from(e.target.files);
        this.handleImageUpload(files);
    });
};

StreetWiseCampusTradeMarket.prototype.handleImageUpload = function(files) {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    files.forEach(file => {
        if (!validTypes.includes(file.type)) {
            this.showMessage('Please upload only JPG, PNG, or GIF images', 'error');
            return;
        }

        if (file.size > maxSize) {
            this.showMessage('Image size must be less than 5MB', 'error');
            return;
        }

        if (this.uploadedImages.length >= 5) {
            this.showMessage('Maximum 5 images allowed', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            this.addImagePreview(e.target.result, file.name);
        };
        reader.readAsDataURL(file);
    });
};

StreetWiseCampusTradeMarket.prototype.addImagePreview = function(src, filename) {
    const previewContainer = document.getElementById('imagePreviewContainer');
    if (!previewContainer) return;
    
    const preview = document.createElement('div');
    preview.className = 'image-preview';
    
    preview.innerHTML = `
        <img src="${src}" alt="Preview">
        <button class="remove-image" onclick="app.removeImagePreview(this)">×</button>
    `;

    previewContainer.appendChild(preview);
    this.uploadedImages.push({ src, filename });
};

StreetWiseCampusTradeMarket.prototype.removeImagePreview = function(button) {
    const preview = button.parentElement;
    const index = Array.from(preview.parentElement.children).indexOf(preview);
    this.uploadedImages.splice(index, 1);
    preview.remove();
};

StreetWiseCampusTradeMarket.prototype.showItemReviews = function(itemId) {
    const item = this.items.find(i => i.id === itemId);
    if (!item) return;

    this.currentReviewItem = item;
    this.renderReviews(itemId);
    this.openModal('reviewsModal');
};

StreetWiseCampusTradeMarket.prototype.renderReviews = function(itemId) {
    const itemReviews = this.reviews.filter(r => r.itemId === itemId);
    const summary = document.getElementById('reviewsSummary');
    const list = document.getElementById('reviewsList');
    const addSection = document.getElementById('addReviewSection');

    if (!summary || !list || !addSection) return;

    // Calculate average rating
    const avgRating = itemReviews.length > 0 
        ? (itemReviews.reduce((sum, r) => sum + r.rating, 0) / itemReviews.length).toFixed(1)
        : 0;

    // Render summary
    summary.innerHTML = `
        <div class="overall-rating">${avgRating}</div>
        <div class="rating-stars">${'★'.repeat(Math.round(avgRating))}</div>
        <div class="rating-count">${itemReviews.length} review${itemReviews.length !== 1 ? 's' : ''}</div>
    `;

    // Render reviews
    list.innerHTML = '';
    if (itemReviews.length === 0) {
        list.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No reviews yet</p>';
    } else {
        itemReviews.forEach(review => {
            const reviewElement = document.createElement('div');
            reviewElement.className = 'review-item';
            reviewElement.innerHTML = `
                <div class="review-header">
                    <div class="reviewer-info">
                        <div class="reviewer-avatar">${review.reviewerName.charAt(0)}</div>
                        <div class="reviewer-details">
                            <h4>${review.reviewerName}</h4>
                            <div class="review-date">${new Date(review.date).toLocaleDateString()}</div>
                        </div>
                    </div>
                    <div class="review-rating">${'★'.repeat(review.rating)}</div>
                </div>
                <div class="review-text">${review.text}</div>
            `;
            list.appendChild(reviewElement);
        });
    }

    // Show add review section if user is logged in and hasn't reviewed this item
    const hasReviewed = this.currentUser && itemReviews.some(r => r.reviewerId === this.currentUser.email);
    addSection.style.display = (this.currentUser && !hasReviewed) ? 'block' : 'none';
};

StreetWiseCampusTradeMarket.prototype.handleReviewForm = function(e) {
    e.preventDefault();
    
    if (!this.currentUser || !this.currentReviewItem) return;

    const rating = document.querySelector('input[name="rating"]:checked')?.value;
    const text = document.getElementById('reviewText').value;

    if (!rating) {
        this.showMessage('Please select a rating', 'error');
        return;
    }

    const newReview = {
        id: Date.now(),
        itemId: this.currentReviewItem.id,
        reviewerId: this.currentUser.email,
        reviewerName: this.currentUser.name,
        rating: parseInt(rating),
        text,
        date: new Date().toISOString()
    };

    this.reviews.unshift(newReview);
    this.saveData();
    this.renderReviews(this.currentReviewItem.id);
    this.showMessage('Review submitted successfully!', 'success');
    
    // Clear form
    e.target.reset();
};

StreetWiseCampusTradeMarket.prototype.showAdminDashboard = function() {
    if (!this.currentUser || this.currentUser.role !== 'admin') {
        this.showMessage('Access denied. Admin privileges required.', 'error');
        return;
    }
    
    this.openModal('adminModal');
    this.renderAdminOverview();
};

StreetWiseCampusTradeMarket.prototype.renderAdminOverview = function() {
    const totalUsers = document.getElementById('totalUsers');
    const totalItems = document.getElementById('totalItems');
    const totalSales = document.getElementById('totalSales');
    const pendingReports = document.getElementById('pendingReports');
    
    if (totalUsers) totalUsers.textContent = this.users.length;
    if (totalItems) totalItems.textContent = this.items.filter(i => i.status === 'available').length;
    if (totalSales) totalSales.textContent = this.formatPrice(
        this.items.reduce((sum, item) => sum + item.price, 0), 'GHS'
    );
    if (pendingReports) pendingReports.textContent = this.reports.filter(r => r.status === 'pending').length;
};

StreetWiseCampusTradeMarket.prototype.switchAdminTab = function(tab) {
    document.querySelectorAll('.admin-tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    
    document.querySelectorAll('.admin-panel').forEach(panel => panel.style.display = 'none');
    const targetPanel = document.getElementById(`admin${tab.charAt(0).toUpperCase() + tab.slice(1)}`);
    if (targetPanel) targetPanel.style.display = 'block';

    if (tab === 'users') this.renderAdminUsers();
    if (tab === 'items') this.renderAdminItems();
    if (tab === 'reports') this.renderAdminReports();
};

StreetWiseCampusTradeMarket.prototype.setupStudentIdUpload = function() {
    const uploadArea = document.getElementById('studentIdUploadArea');
    const fileInput = document.getElementById('studentIdProof');
    
    if (!uploadArea || !fileInput) return;
    
    // Click to upload
    uploadArea.addEventListener('click', () => fileInput.click());
    
    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const files = Array.from(e.dataTransfer.files);
        this.handleStudentIdUpload(files);
    });
    
    // File input change
    fileInput.addEventListener('change', (e) => {
        const files = Array.from(e.target.files);
        this.handleStudentIdUpload(files);
    });
};

StreetWiseCampusTradeMarket.prototype.handleStudentIdUpload = function(files) {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    const maxSize = 5 * 1024 * 1024; // 5MB
    
    files.forEach(file => {
        if (!validTypes.includes(file.type)) {
            this.showMessage('Please upload only JPG or PNG images for student ID', 'error');
            return;
        }
        
        if (file.size > maxSize) {
            this.showMessage('Student ID image must be less than 5MB', 'error');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            this.uploadedIdImage = {
                src: e.target.result,
                filename: file.name,
                size: file.size,
                type: file.type
            };
            this.addIdPreview(e.target.result, file.name);
        };
        reader.readAsDataURL(file);
    });
};

StreetWiseCampusTradeMarket.prototype.addIdPreview = function(src, filename) {
    const previewContainer = document.getElementById('idPreviewContainer');
    if (!previewContainer) return;
    
    previewContainer.innerHTML = '';
    
    const preview = document.createElement('div');
    preview.className = 'id-preview';
    preview.innerHTML = `
        <img src="${src}" alt="Student ID Preview">
        <button type="button" class="remove-id" onclick="window.app.removeIdPreview(this)">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    previewContainer.appendChild(preview);
};

StreetWiseCampusTradeMarket.prototype.removeIdPreview = function(button) {
    const preview = button.parentElement;
    preview.remove();
    this.uploadedIdImage = null;
};

StreetWiseCampusTradeMarket.prototype.clearIdPreview = function() {
    const previewContainer = document.getElementById('idPreviewContainer');
    if (previewContainer) {
        previewContainer.innerHTML = '';
    }
};

StreetWiseCampusTradeMarket.prototype.saveAdminSettings = function() {
    const siteName = document.getElementById('siteName');
    const maxImages = document.getElementById('maxImages');
    const autoApprove = document.getElementById('autoApprove');
    
    if (!siteName || !maxImages || !autoApprove) return;
    
    // Save settings (in real app, this would go to backend)
    localStorage.setItem('campusMarketplaceSettings', JSON.stringify({
        siteName: siteName.value,
        maxImages: maxImages.value,
        autoApprove: autoApprove.checked
    }));
    
    this.showMessage('Settings saved successfully!', 'success');
};

// Service Worker Registration for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Add some interactive animations
document.addEventListener('DOMContentLoaded', () => {
    // Animate elements on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe elements for animation
    document.querySelectorAll('.category-card, .item-card, .step').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K for search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('searchInput').focus();
    }
    
    // Ctrl/Cmd + / for help
    if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        alert('Keyboard Shortcuts:\n\nCtrl/Cmd + K: Focus search\nCtrl/Cmd + /: Show this help\nEscape: Close modals');
    }
});

// Add drag and drop for file uploads
document.addEventListener('DOMContentLoaded', () => {
    const fileInput = document.getElementById('itemImage');
    const dropZone = fileInput.parentElement;
    
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, highlight, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, unhighlight, false);
    });
    
    function highlight(e) {
        dropZone.style.background = 'var(--background-color)';
        dropZone.style.borderColor = 'var(--primary-color)';
    }
    
    function unhighlight(e) {
        dropZone.style.background = '';
        dropZone.style.borderColor = '';
    }
    
    dropZone.addEventListener('drop', handleDrop, false);
    
    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        
        if (files.length > 0) {
            fileInput.files = files;
            // Trigger change event
            const event = new Event('change', { bubbles: true });
            fileInput.dispatchEvent(event);
        }
    }
});

// Add image preview functionality
document.addEventListener('DOMContentLoaded', () => {
    const fileInput = document.getElementById('itemImage');
    
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                // Create preview
                const preview = document.createElement('div');
                preview.style.cssText = `
                    margin-top: 1rem;
                    text-align: center;
                `;
                preview.innerHTML = `
                    <img src="${e.target.result}" style="max-width: 200px; max-height: 200px; border-radius: var(--border-radius);">
                    <p style="margin-top: 0.5rem; color: var(--text-secondary); font-size: 0.9rem;">Image preview</p>
                `;
                
                // Remove existing preview
                const existingPreview = fileInput.parentElement.querySelector('.image-preview');
                if (existingPreview) {
                    existingPreview.remove();
                }
                
                preview.className = 'image-preview';
                fileInput.parentElement.appendChild(preview);
            };
            reader.readAsDataURL(file);
        }
    });
});
