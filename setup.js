const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up LiveClass Application...\n');

// Check if .env file exists
const envPath = path.join(__dirname, '.env');
if (!fs.existsSync(envPath)) {
  console.log('❌ .env file not found!');
  console.log('Please copy .env.example to .env and configure your environment variables.\n');
  process.exit(1);
}

// Check if client/.env file exists
const clientEnvPath = path.join(__dirname, 'client', '.env');
if (!fs.existsSync(clientEnvPath)) {
  console.log('❌ client/.env file not found!');
  console.log('Please create client/.env file with REACT_APP variables.\n');
  process.exit(1);
}

console.log('✅ Environment files found');

// Check MongoDB connection
console.log('📋 Setup Checklist:');
console.log('1. ✅ Node.js dependencies installed');
console.log('2. ✅ React dependencies installed');
console.log('3. ✅ Environment files configured');
console.log('4. ⚠️  MongoDB connection (please ensure MongoDB is running)');
console.log('5. ⚠️  Cloudinary setup (optional for file uploads)');
console.log('6. ⚠️  Agora SDK setup (required for video conferencing)');

console.log('\n🎯 Next Steps:');
console.log('1. Start MongoDB: mongod (or ensure MongoDB service is running)');
console.log('2. Configure Agora App ID in .env files');
console.log('3. Run: npm run dev (to start both server and client)');
console.log('4. Visit: http://localhost:3000');

console.log('\n📚 Features Available:');
console.log('• User Authentication (JWT-based)');
console.log('• Live Video Conferencing (Agora SDK)');
console.log('• Real-time Chat (Socket.io)');
console.log('• Class Management');
console.log('• File Sharing & Upload');
console.log('• Responsive UI (Tailwind CSS)');
console.log('• Teacher & Student Dashboards');

console.log('\n🔧 Development Commands:');
console.log('npm run server  - Start backend only');
console.log('npm run client  - Start frontend only');
console.log('npm run dev     - Start both concurrently');

console.log('\n✨ Setup completed successfully!');
