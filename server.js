const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/liveclass', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected successfully'))
.catch(err => console.log('MongoDB connection error:', err));

// Socket.io connection handling
const activeUsers = new Map();
const classRooms = new Map();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join class room
  socket.on('join-class', (data) => {
    const { classId, userId, userType, userName } = data;
    socket.join(classId);
    
    const userInfo = { userId, userType, userName, socketId: socket.id };
    activeUsers.set(socket.id, userInfo);
    
    if (!classRooms.has(classId)) {
      classRooms.set(classId, new Set());
    }
    classRooms.get(classId).add(socket.id);
    
    // Notify others in the class
    socket.to(classId).emit('user-joined', userInfo);
    
    // Send current participants to the new user
    const participants = Array.from(classRooms.get(classId))
      .map(socketId => activeUsers.get(socketId))
      .filter(user => user && user.socketId !== socket.id);
    
    socket.emit('current-participants', participants);
  });

  // Handle chat messages
  socket.on('send-message', (data) => {
    const { classId, message, timestamp } = data;
    const user = activeUsers.get(socket.id);
    
    if (user) {
      const messageData = {
        message,
        timestamp,
        userId: user.userId,
        userName: user.userName,
        userType: user.userType
      };
      
      io.to(classId).emit('receive-message', messageData);
    }
  });

  // Handle raise hand
  socket.on('raise-hand', (data) => {
    const { classId } = data;
    const user = activeUsers.get(socket.id);
    
    if (user) {
      socket.to(classId).emit('hand-raised', {
        userId: user.userId,
        userName: user.userName
      });
    }
  });

  // Handle screen sharing
  socket.on('start-screen-share', (data) => {
    const { classId } = data;
    socket.to(classId).emit('screen-share-started', { userId: activeUsers.get(socket.id)?.userId });
  });

  socket.on('stop-screen-share', (data) => {
    const { classId } = data;
    socket.to(classId).emit('screen-share-stopped', { userId: activeUsers.get(socket.id)?.userId });
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    
    const user = activeUsers.get(socket.id);
    if (user) {
      // Remove from all class rooms
      classRooms.forEach((participants, classId) => {
        if (participants.has(socket.id)) {
          participants.delete(socket.id);
          socket.to(classId).emit('user-left', user);
          
          if (participants.size === 0) {
            classRooms.delete(classId);
          }
        }
      });
      
      activeUsers.delete(socket.id);
    }
  });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/classes', require('./routes/classes'));
app.use('/api/users', require('./routes/users'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/tests', require('./routes/tests'));
app.use('/api/courses', require('./routes/courses'));
app.use('/api/notes', require('./routes/notes'));
app.use('/api/contact', require('./routes/contact'));

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static('client/build'));
  
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, 'client', 'build', 'index.html'));
  });
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
