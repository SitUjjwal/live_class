import React from 'react';
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Phone, 
  PhoneOff,
  Share2,
  Hand,
  Settings,
  MessageCircle,
  Users
} from 'lucide-react';

const VideoControls = ({
  isAudioEnabled,
  isVideoEnabled,
  isScreenSharing,
  handRaised,
  showChat,
  showParticipants,
  onToggleAudio,
  onToggleVideo,
  onToggleScreenShare,
  onRaiseHand,
  onToggleChat,
  onToggleParticipants,
  onLeaveCall,
  onSettings
}) => {
  return (
    <div className="bg-secondary-800 px-6 py-4">
      <div className="flex items-center justify-center space-x-4">
        {/* Audio Toggle */}
        <button
          onClick={onToggleAudio}
          className={`p-3 rounded-full transition-colors ${
            isAudioEnabled
              ? 'bg-secondary-700 hover:bg-secondary-600 text-white'
              : 'bg-error-600 hover:bg-error-700 text-white'
          }`}
          title={isAudioEnabled ? 'Mute' : 'Unmute'}
        >
          {isAudioEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
        </button>

        {/* Video Toggle */}
        <button
          onClick={onToggleVideo}
          className={`p-3 rounded-full transition-colors ${
            isVideoEnabled
              ? 'bg-secondary-700 hover:bg-secondary-600 text-white'
              : 'bg-error-600 hover:bg-error-700 text-white'
          }`}
          title={isVideoEnabled ? 'Turn off camera' : 'Turn on camera'}
        >
          {isVideoEnabled ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
        </button>

        {/* Screen Share */}
        <button
          onClick={onToggleScreenShare}
          className={`p-3 rounded-full transition-colors ${
            isScreenSharing
              ? 'bg-primary-600 hover:bg-primary-700 text-white'
              : 'bg-secondary-700 hover:bg-secondary-600 text-white'
          }`}
          title={isScreenSharing ? 'Stop sharing' : 'Share screen'}
        >
          <Share2 className="w-5 h-5" />
        </button>

        {/* Raise Hand */}
        <button
          onClick={onRaiseHand}
          className={`p-3 rounded-full transition-colors ${
            handRaised
              ? 'bg-warning-600 hover:bg-warning-700 text-white'
              : 'bg-secondary-700 hover:bg-secondary-600 text-white'
          }`}
          title={handRaised ? 'Lower hand' : 'Raise hand'}
        >
          <Hand className="w-5 h-5" />
        </button>

        {/* Chat Toggle */}
        <button
          onClick={onToggleChat}
          className={`p-3 rounded-full transition-colors ${
            showChat
              ? 'bg-primary-600 hover:bg-primary-700 text-white'
              : 'bg-secondary-700 hover:bg-secondary-600 text-white'
          }`}
          title="Toggle chat"
        >
          <MessageCircle className="w-5 h-5" />
        </button>

        {/* Participants Toggle */}
        <button
          onClick={onToggleParticipants}
          className={`p-3 rounded-full transition-colors ${
            showParticipants
              ? 'bg-primary-600 hover:bg-primary-700 text-white'
              : 'bg-secondary-700 hover:bg-secondary-600 text-white'
          }`}
          title="Toggle participants"
        >
          <Users className="w-5 h-5" />
        </button>

        {/* Settings */}
        <button
          onClick={onSettings}
          className="p-3 rounded-full bg-secondary-700 hover:bg-secondary-600 text-white transition-colors"
          title="Settings"
        >
          <Settings className="w-5 h-5" />
        </button>

        {/* Leave Call */}
        <button
          onClick={onLeaveCall}
          className="p-3 rounded-full bg-error-600 hover:bg-error-700 text-white transition-colors"
          title="Leave call"
        >
          <PhoneOff className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default VideoControls;
