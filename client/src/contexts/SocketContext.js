import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [classParticipants, setClassParticipants] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      // Initialize socket connection
      const newSocket = io(process.env.REACT_APP_SERVER_URL || 'http://localhost:5000', {
        auth: {
          userId: user._id,
          userName: user.name,
          userType: user.role
        }
      });

      // Connection events
      newSocket.on('connect', () => {
        console.log('Connected to server');
        setSocket(newSocket);
      });

      newSocket.on('disconnect', () => {
        console.log('Disconnected from server');
        setSocket(null);
      });

      // User events
      newSocket.on('user-joined', (userInfo) => {
        setClassParticipants(prev => [...prev, userInfo]);
        toast.success(`${userInfo.userName} joined the class`);
      });

      newSocket.on('user-left', (userInfo) => {
        setClassParticipants(prev => 
          prev.filter(participant => participant.socketId !== userInfo.socketId)
        );
        toast(`${userInfo.userName} left the class`);
      });

      newSocket.on('current-participants', (participants) => {
        setClassParticipants(participants);
      });

      // Chat events
      newSocket.on('receive-message', (messageData) => {
        // This will be handled by individual components
      });

      // Class events
      newSocket.on('hand-raised', (data) => {
        toast(`${data.userName} raised their hand`);
      });

      newSocket.on('screen-share-started', (data) => {
        toast(`Screen sharing started`);
      });

      newSocket.on('screen-share-stopped', (data) => {
        toast(`Screen sharing stopped`);
      });

      // Cleanup on unmount
      return () => {
        newSocket.close();
      };
    }
  }, [user]);

  const joinClass = (classId) => {
    if (socket && user) {
      socket.emit('join-class', {
        classId,
        userId: user._id,
        userType: user.role,
        userName: user.name
      });
    }
  };

  const leaveClass = (classId) => {
    if (socket) {
      socket.emit('leave-class', { classId });
      setClassParticipants([]);
    }
  };

  const sendMessage = (classId, message) => {
    if (socket) {
      socket.emit('send-message', {
        classId,
        message,
        timestamp: new Date().toISOString()
      });
    }
  };

  const raiseHand = (classId) => {
    if (socket) {
      socket.emit('raise-hand', { classId });
    }
  };

  const startScreenShare = (classId) => {
    if (socket) {
      socket.emit('start-screen-share', { classId });
    }
  };

  const stopScreenShare = (classId) => {
    if (socket) {
      socket.emit('stop-screen-share', { classId });
    }
  };

  const value = {
    socket,
    onlineUsers,
    classParticipants,
    joinClass,
    leaveClass,
    sendMessage,
    raiseHand,
    startScreenShare,
    stopScreenShare
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
