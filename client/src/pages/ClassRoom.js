import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { useQuery } from 'react-query';
import axios from 'axios';
import AgoraRTC from 'agora-rtc-sdk-ng';
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Phone, 
  PhoneOff,
  MessageCircle,
  Users,
  Share2,
  Hand,
  Settings,
  MoreVertical,
  Send,
  Paperclip,
  Smile
} from 'lucide-react';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const ClassRoom = () => {
  const { classId } = useParams();
  const { user } = useAuth();
  const { socket, joinClass, leaveClass, sendMessage, raiseHand } = useSocket();
  const navigate = useNavigate();

  // Video conferencing state
  const [client] = useState(() => AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' }));
  const [localTracks, setLocalTracks] = useState({ video: null, audio: null });
  const [remoteUsers, setRemoteUsers] = useState([]);
  const [isJoined, setIsJoined] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);

  // UI state
  const [showChat, setShowChat] = useState(true);
  const [showParticipants, setShowParticipants] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [handRaised, setHandRaised] = useState(false);

  // Refs
  const localVideoRef = useRef(null);
  const chatContainerRef = useRef(null);

  // Fetch class data
  const { data: classData, isLoading, error } = useQuery(
    ['class', classId],
    async () => {
      const response = await axios.get(`/api/classes/${classId}`);
      return response.data.class;
    }
  );

  // Initialize Agora client
  useEffect(() => {
    const initializeAgora = async () => {
      try {
        // Generate token (in production, this should come from your backend)
        const appId = process.env.REACT_APP_AGORA_APP_ID || 'your-agora-app-id';
        const token = null; // For testing, use null. In production, generate from backend
        
        // Join channel
        await client.join(appId, classId, token, user._id);
        
        // Create local tracks
        const [audioTrack, videoTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
        
        setLocalTracks({ audio: audioTrack, video: videoTrack });
        
        // Play local video
        if (localVideoRef.current) {
          videoTrack.play(localVideoRef.current);
        }
        
        // Publish tracks
        await client.publish([audioTrack, videoTrack]);
        
        setIsJoined(true);
        toast.success('Joined video call successfully');
      } catch (error) {
        console.error('Failed to initialize Agora:', error);
        toast.error('Failed to join video call');
      }
    };

    if (classData && user) {
      initializeAgora();
      joinClass(classId);
    }

    return () => {
      cleanup();
    };
  }, [classData, user, classId]);

  // Handle remote users
  useEffect(() => {
    const handleUserPublished = async (user, mediaType) => {
      await client.subscribe(user, mediaType);
      
      if (mediaType === 'video') {
        const videoElement = document.getElementById(`remote-video-${user.uid}`);
        if (videoElement) {
          user.videoTrack.play(videoElement);
        }
      }
      
      if (mediaType === 'audio') {
        user.audioTrack.play();
      }
      
      setRemoteUsers(prev => [...prev.filter(u => u.uid !== user.uid), user]);
    };

    const handleUserUnpublished = (user) => {
      setRemoteUsers(prev => prev.filter(u => u.uid !== user.uid));
    };

    const handleUserLeft = (user) => {
      setRemoteUsers(prev => prev.filter(u => u.uid !== user.uid));
    };

    client.on('user-published', handleUserPublished);
    client.on('user-unpublished', handleUserUnpublished);
    client.on('user-left', handleUserLeft);

    return () => {
      client.off('user-published', handleUserPublished);
      client.off('user-unpublished', handleUserUnpublished);
      client.off('user-left', handleUserLeft);
    };
  }, [client]);

  // Handle socket events
  useEffect(() => {
    if (socket) {
      socket.on('receive-message', (messageData) => {
        setChatMessages(prev => [...prev, messageData]);
        scrollToBottom();
      });

      return () => {
        socket.off('receive-message');
      };
    }
  }, [socket]);

  const cleanup = async () => {
    try {
      if (localTracks.audio) {
        localTracks.audio.close();
      }
      if (localTracks.video) {
        localTracks.video.close();
      }
      if (isJoined) {
        await client.leave();
      }
      leaveClass(classId);
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  };

  const toggleVideo = async () => {
    if (localTracks.video) {
      if (isVideoEnabled) {
        await localTracks.video.setEnabled(false);
        setIsVideoEnabled(false);
      } else {
        await localTracks.video.setEnabled(true);
        setIsVideoEnabled(true);
      }
    }
  };

  const toggleAudio = async () => {
    if (localTracks.audio) {
      if (isAudioEnabled) {
        await localTracks.audio.setEnabled(false);
        setIsAudioEnabled(false);
      } else {
        await localTracks.audio.setEnabled(true);
        setIsAudioEnabled(true);
      }
    }
  };

  const leaveCall = async () => {
    await cleanup();
    navigate('/dashboard');
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (chatMessage.trim() && socket) {
      sendMessage(classId, chatMessage.trim());
      setChatMessage('');
    }
  };

  const handleRaiseHand = () => {
    if (socket) {
      raiseHand(classId);
      setHandRaised(!handRaised);
      toast.success(handRaised ? 'Hand lowered' : 'Hand raised');
    }
  };

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading classroom..." />;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-error-600 mb-4">Failed to load classroom</p>
          <button onClick={() => navigate('/dashboard')} className="btn-primary">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-secondary-900 flex flex-col">
      {/* Header */}
      <div className="bg-secondary-800 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-white font-semibold text-lg">{classData?.title}</h1>
          <p className="text-secondary-300 text-sm">{classData?.subject}</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <span className="text-secondary-300 text-sm">
            {new Date(classData?.schedule?.startTime).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse"></div>
            <span className="text-success-400 text-sm">Live</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Main Video Area */}
        <div className="flex-1 p-4">
          <div className="h-full bg-black rounded-lg relative overflow-hidden">
            {/* Local Video */}
            <div className="absolute top-4 right-4 w-48 h-36 bg-secondary-700 rounded-lg overflow-hidden z-10">
              <div
                ref={localVideoRef}
                className="w-full h-full"
                style={{ display: isVideoEnabled ? 'block' : 'none' }}
              />
              {!isVideoEnabled && (
                <div className="w-full h-full flex items-center justify-center bg-secondary-700">
                  <div className="w-12 h-12 bg-secondary-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold">
                      {user?.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                </div>
              )}
              <div className="absolute bottom-2 left-2 text-white text-xs">You</div>
            </div>

            {/* Remote Videos */}
            <div className="video-grid video-grid-4 h-full p-4">
              {remoteUsers.map((remoteUser) => (
                <div
                  key={remoteUser.uid}
                  className="video-container relative"
                >
                  <div
                    id={`remote-video-${remoteUser.uid}`}
                    className="w-full h-full"
                  />
                  <div className="absolute bottom-2 left-2 text-white text-sm">
                    User {remoteUser.uid}
                  </div>
                </div>
              ))}
              
              {remoteUsers.length === 0 && (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center text-white">
                    <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg">Waiting for others to join...</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        {(showChat || showParticipants) && (
          <div className="w-80 bg-white border-l border-secondary-200 flex flex-col">
            {/* Sidebar Header */}
            <div className="border-b border-secondary-200 p-4">
              <div className="flex space-x-2">
                <button
                  onClick={() => {
                    setShowChat(true);
                    setShowParticipants(false);
                  }}
                  className={`px-3 py-2 text-sm font-medium rounded-lg ${
                    showChat
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-secondary-600 hover:text-secondary-900'
                  }`}
                >
                  <MessageCircle className="w-4 h-4 inline mr-1" />
                  Chat
                </button>
                <button
                  onClick={() => {
                    setShowParticipants(true);
                    setShowChat(false);
                  }}
                  className={`px-3 py-2 text-sm font-medium rounded-lg ${
                    showParticipants
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-secondary-600 hover:text-secondary-900'
                  }`}
                >
                  <Users className="w-4 h-4 inline mr-1" />
                  Participants ({remoteUsers.length + 1})
                </button>
              </div>
            </div>

            {/* Chat */}
            {showChat && (
              <>
                <div
                  ref={chatContainerRef}
                  className="flex-1 p-4 overflow-y-auto chat-container"
                >
                  {chatMessages.map((message, index) => (
                    <div key={index} className="chat-message mb-4">
                      <div className="flex items-start space-x-2">
                        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-semibold text-primary-600">
                            {message.userName?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="text-sm font-medium text-secondary-900">
                              {message.userName}
                            </span>
                            <span className="text-xs text-secondary-500">
                              {new Date(message.timestamp).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                          <p className="text-sm text-secondary-700">{message.message}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Chat Input */}
                <div className="border-t border-secondary-200 p-4">
                  <form onSubmit={handleSendMessage} className="flex space-x-2">
                    <input
                      type="text"
                      value={chatMessage}
                      onChange={(e) => setChatMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                    <button
                      type="submit"
                      disabled={!chatMessage.trim()}
                      className="px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </>
            )}

            {/* Participants */}
            {showParticipants && (
              <div className="flex-1 p-4">
                <div className="space-y-3">
                  {/* Current User */}
                  <div className="flex items-center space-x-3 p-2 rounded-lg bg-primary-50">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-semibold text-primary-600">
                        {user?.name?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-secondary-900">
                        {user?.name} (You)
                      </p>
                      <p className="text-xs text-secondary-500 capitalize">{user?.role}</p>
                    </div>
                    <div className="flex items-center space-x-1">
                      {!isAudioEnabled && <MicOff className="w-4 h-4 text-error-500" />}
                      {!isVideoEnabled && <VideoOff className="w-4 h-4 text-error-500" />}
                    </div>
                  </div>

                  {/* Remote Users */}
                  {remoteUsers.map((remoteUser) => (
                    <div key={remoteUser.uid} className="flex items-center space-x-3 p-2">
                      <div className="w-8 h-8 bg-secondary-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-semibold text-secondary-600">
                          U
                        </span>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-secondary-900">
                          User {remoteUser.uid}
                        </p>
                        <p className="text-xs text-secondary-500">Participant</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="bg-secondary-800 px-6 py-4">
        <div className="flex items-center justify-center space-x-4">
          {/* Audio Toggle */}
          <button
            onClick={toggleAudio}
            className={`p-3 rounded-full transition-colors ${
              isAudioEnabled
                ? 'bg-secondary-700 hover:bg-secondary-600 text-white'
                : 'bg-error-600 hover:bg-error-700 text-white'
            }`}
          >
            {isAudioEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </button>

          {/* Video Toggle */}
          <button
            onClick={toggleVideo}
            className={`p-3 rounded-full transition-colors ${
              isVideoEnabled
                ? 'bg-secondary-700 hover:bg-secondary-600 text-white'
                : 'bg-error-600 hover:bg-error-700 text-white'
            }`}
          >
            {isVideoEnabled ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </button>

          {/* Screen Share */}
          <button
            className="p-3 rounded-full bg-secondary-700 hover:bg-secondary-600 text-white transition-colors"
          >
            <Share2 className="w-5 h-5" />
          </button>

          {/* Raise Hand */}
          <button
            onClick={handleRaiseHand}
            className={`p-3 rounded-full transition-colors ${
              handRaised
                ? 'bg-warning-600 hover:bg-warning-700 text-white'
                : 'bg-secondary-700 hover:bg-secondary-600 text-white'
            }`}
          >
            <Hand className="w-5 h-5" />
          </button>

          {/* Chat Toggle */}
          <button
            onClick={() => setShowChat(!showChat)}
            className={`p-3 rounded-full transition-colors ${
              showChat
                ? 'bg-primary-600 hover:bg-primary-700 text-white'
                : 'bg-secondary-700 hover:bg-secondary-600 text-white'
            }`}
          >
            <MessageCircle className="w-5 h-5" />
          </button>

          {/* Participants Toggle */}
          <button
            onClick={() => setShowParticipants(!showParticipants)}
            className={`p-3 rounded-full transition-colors ${
              showParticipants
                ? 'bg-primary-600 hover:bg-primary-700 text-white'
                : 'bg-secondary-700 hover:bg-secondary-600 text-white'
            }`}
          >
            <Users className="w-5 h-5" />
          </button>

          {/* Settings */}
          <button className="p-3 rounded-full bg-secondary-700 hover:bg-secondary-600 text-white transition-colors">
            <Settings className="w-5 h-5" />
          </button>

          {/* Leave Call */}
          <button
            onClick={leaveCall}
            className="p-3 rounded-full bg-error-600 hover:bg-error-700 text-white transition-colors"
          >
            <PhoneOff className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClassRoom;
