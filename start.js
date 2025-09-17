// StreetWise Campus Trade Market - Startup Script
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🚀 Starting StreetWise Campus Trade Market...\n');

// Check if we're in the right directory
const requiredFiles = ['server.js', 'package.json', 'index.html'];
const missingFiles = requiredFiles.filter(file => !fs.existsSync(file));

if (missingFiles.length > 0) {
    console.error('❌ Missing required files:', missingFiles.join(', '));
    console.error('Please run this script from the project root directory.');
    process.exit(1);
}

// Start the backend server
console.log('📡 Starting backend server...');
const backend = spawn('node', ['server.js'], {
    stdio: 'inherit',
    shell: true
});

backend.on('error', (error) => {
    console.error('❌ Failed to start backend server:', error.message);
    process.exit(1);
});

backend.on('exit', (code) => {
    if (code !== 0) {
        console.error(`❌ Backend server exited with code ${code}`);
        process.exit(1);
    }
});

// Wait a moment for the server to start
setTimeout(() => {
    console.log('\n🌐 Backend server is running on http://localhost:5000');
    console.log('📱 Frontend is available at http://localhost:3000 (if using a local server)');
    console.log('📊 API Documentation: http://localhost:5000/api/health');
    console.log('\n✨ StreetWise Campus Trade Market is ready!');
    console.log('\n📋 Available endpoints:');
    console.log('   • POST /api/auth/register - User registration');
    console.log('   • POST /api/auth/login - User login');
    console.log('   • POST /api/auth/admin-login - Admin login');
    console.log('   • GET  /api/items - Get all items');
    console.log('   • POST /api/items - Create new item');
    console.log('   • GET  /api/universities - Get universities');
    console.log('   • GET  /api/categories - Get categories');
    console.log('   • GET  /api/notifications - Get notifications');
    console.log('   • GET  /api/admin/users - Admin: Get users');
    console.log('   • GET  /api/admin/items - Admin: Get items');
    console.log('\n🔐 Admin credentials:');
    console.log('   Email: admin@streetwise.edu.gh');
    console.log('   Password: admin123');
    console.log('   Admin Code: STREETWISE2024');
    console.log('\n💡 To stop the server, press Ctrl+C');
}, 2000);

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down StreetWise Campus Trade Market...');
    backend.kill('SIGINT');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n🛑 Shutting down StreetWise Campus Trade Market...');
    backend.kill('SIGTERM');
    process.exit(0);
});
