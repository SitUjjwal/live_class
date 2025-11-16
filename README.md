# LiveClass - Interactive Online Learning Platform

A comprehensive live class web application built with the MERN stack (MongoDB, Express.js, React.js, Node.js) featuring real-time video conferencing, interactive chat, and class management.

## 🚀 Features

### Core Features
- **User Authentication**: JWT-based authentication with role-based access (Student/Teacher)
- **Live Video Conferencing**: HD video calls with Agora SDK integration
- **Real-time Chat**: Interactive messaging with Socket.io
- **Class Management**: Create, schedule, and manage live classes
- **Screen Sharing**: Share screens and presentations
- **File Sharing**: Upload and share study materials
- **Recording**: Record live sessions for later playback
- **Responsive Design**: Mobile-first responsive UI with Tailwind CSS

### Advanced Features
- **Real-time Notifications**: Instant updates for class events
- **Attendance Tracking**: Automatic attendance monitoring
- **Interactive Tools**: Raise hand, polls, and Q&A features
- **User Profiles**: Comprehensive teacher and student profiles
- **Search & Filters**: Advanced search for classes and teachers
- **Payment Integration**: Support for paid classes
- **Multi-language Support**: Optimized for Indian users

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database with Mongoose ODM
- **Socket.io** - Real-time communication
- **JWT** - Authentication
- **Cloudinary** - File storage and management
- **Bcrypt** - Password hashing

### Frontend
- **React.js** - Frontend framework
- **Tailwind CSS** - Styling framework
- **React Router** - Navigation
- **React Query** - Data fetching and caching
- **Axios** - HTTP client
- **Agora SDK** - Video conferencing
- **React Hot Toast** - Notifications

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn**

## 🔧 Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/live-class-app.git
cd live-class-app
```

### 2. Install Backend Dependencies
```bash
npm install
```

### 3. Install Frontend Dependencies
```bash
cd client
npm install
cd ..
```

### 4. Environment Configuration

Create a `.env` file in the root directory and configure the following variables:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/liveclass

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_here

# Client URL
CLIENT_URL=http://localhost:3000

# Cloudinary Configuration (for file uploads)
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Email Configuration (for notifications)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Agora Configuration (for video conferencing)
AGORA_APP_ID=your_agora_app_id
AGORA_APP_CERTIFICATE=your_agora_app_certificate

# Environment
NODE_ENV=development
```

### 5. Frontend Environment Configuration

Create a `.env` file in the `client` directory:

```env
REACT_APP_SERVER_URL=http://localhost:5000
REACT_APP_AGORA_APP_ID=your_agora_app_id
```

### 6. Database Setup

Make sure MongoDB is running on your system:

```bash
# On Windows (if MongoDB is installed as a service)
net start MongoDB

# On macOS with Homebrew
brew services start mongodb/brew/mongodb-community

# On Linux
sudo systemctl start mongod
```

## 🚀 Running the Application

### Development Mode

1. **Start the backend server:**
```bash
npm run server
```

2. **Start the frontend development server:**
```bash
npm run client
```

3. **Run both concurrently:**
```bash
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

### Production Mode

1. **Build the frontend:**
```bash
npm run build
```

2. **Start the production server:**
```bash
npm start
```

## 📱 Usage Guide

### For Students

1. **Register/Login**: Create an account as a student
2. **Browse Classes**: Explore available classes by subject or teacher
3. **Join Classes**: Enroll in classes and join live sessions
4. **Interactive Learning**: Participate in chat, raise hand, and engage with content
5. **Access Materials**: Download shared resources and recordings

### For Teachers

1. **Register/Login**: Create an account as a teacher
2. **Create Classes**: Set up new classes with schedules and settings
3. **Manage Students**: Monitor enrollment and attendance
4. **Conduct Sessions**: Lead live classes with video, audio, and screen sharing
5. **Share Resources**: Upload materials and record sessions
6. **Track Analytics**: Monitor class performance and student engagement

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/logout` - Logout user

### Classes
- `GET /api/classes` - Get all classes
- `POST /api/classes` - Create new class (Teacher only)
- `GET /api/classes/:id` - Get class details
- `PUT /api/classes/:id` - Update class (Teacher only)
- `DELETE /api/classes/:id` - Delete class (Teacher only)
- `POST /api/classes/:id/join` - Join class (Student)
- `POST /api/classes/:id/leave` - Leave class (Student)

### Users
- `GET /api/users/teachers` - Get all teachers
- `GET /api/users/dashboard` - Get dashboard data
- `GET /api/users/profile/:id` - Get user profile

### File Upload
- `POST /api/upload/avatar` - Upload user avatar
- `POST /api/upload/class-material/:classId` - Upload class materials
- `POST /api/upload/recording/:classId` - Upload class recording

## 🔒 Security Features

- **JWT Authentication** with secure token handling
- **Password Hashing** using bcrypt
- **Input Validation** with express-validator
- **Rate Limiting** to prevent abuse
- **CORS Configuration** for secure cross-origin requests
- **Helmet.js** for security headers

## 🌐 Deployment

### Heroku Deployment

1. **Create a Heroku app:**
```bash
heroku create your-app-name
```

2. **Set environment variables:**
```bash
heroku config:set MONGODB_URI=your_mongodb_uri
heroku config:set JWT_SECRET=your_jwt_secret
# ... set other environment variables
```

3. **Deploy:**
```bash
git push heroku main
```

### Other Platforms

The application can be deployed on:
- **Vercel** (Frontend)
- **Railway** (Full-stack)
- **DigitalOcean** (VPS)
- **AWS** (EC2/Elastic Beanstalk)

## 📊 Performance Optimizations

- **React Query** for efficient data caching
- **Code Splitting** with React.lazy()
- **Image Optimization** with Cloudinary
- **MongoDB Indexing** for faster queries
- **Socket.io Optimization** for real-time performance
- **CDN Integration** for static assets

## 🧪 Testing

Run tests with:

```bash
# Backend tests
npm test

# Frontend tests
cd client && npm test
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Email: support@liveclass.com
- Documentation: [Wiki](https://github.com/your-username/live-class-app/wiki)

## 🙏 Acknowledgments

- **Agora** for video conferencing SDK
- **Socket.io** for real-time communication
- **Cloudinary** for media management
- **MongoDB** for database solutions
- **React** community for excellent documentation

## 🔮 Future Enhancements

- [ ] Mobile app development (React Native)
- [ ] AI-powered content recommendations
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Whiteboard integration
- [ ] Breakout rooms functionality
- [ ] Quiz and assessment tools
- [ ] Calendar integration
- [ ] Payment gateway integration (Razorpay/Stripe)
- [ ] Progressive Web App (PWA) features

---

**Made with ❤️ for the education community**
