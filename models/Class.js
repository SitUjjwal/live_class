const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  subject: {
    type: String,
    required: true,
    trim: true
  },
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  students: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['enrolled', 'pending', 'blocked'],
      default: 'enrolled'
    }
  }],
  schedule: {
    startTime: {
      type: Date,
      required: true
    },
    endTime: {
      type: Date,
      required: true
    },
    timezone: {
      type: String,
      default: 'Asia/Kolkata'
    },
    recurring: {
      type: String,
      enum: ['none', 'daily', 'weekly', 'monthly'],
      default: 'none'
    },
    recurringDays: [{
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    }]
  },
  status: {
    type: String,
    enum: ['scheduled', 'live', 'ended', 'cancelled'],
    default: 'scheduled'
  },
  maxStudents: {
    type: Number,
    default: 50,
    min: 1,
    max: 500
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  accessCode: {
    type: String,
    unique: true,
    sparse: true
  },
  materials: [{
    name: {
      type: String,
      required: true
    },
    url: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['document', 'video', 'image', 'link'],
      required: true
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  recording: {
    isRecorded: {
      type: Boolean,
      default: false
    },
    recordingUrl: String,
    recordingId: String,
    recordingDuration: Number,
    recordedAt: Date
  },
  chat: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    message: {
      type: String,
      required: true,
      maxlength: 500
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    type: {
      type: String,
      enum: ['text', 'file', 'system'],
      default: 'text'
    }
  }],
  attendance: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    joinTime: Date,
    leaveTime: Date,
    duration: Number, // in minutes
    date: {
      type: Date,
      default: Date.now
    }
  }],
  settings: {
    allowChat: {
      type: Boolean,
      default: true
    },
    allowScreenShare: {
      type: Boolean,
      default: true
    },
    allowRecording: {
      type: Boolean,
      default: false
    },
    muteOnJoin: {
      type: Boolean,
      default: true
    },
    requireApproval: {
      type: Boolean,
      default: false
    },
    waitingRoom: {
      type: Boolean,
      default: false
    }
  },
  tags: [{
    type: String,
    trim: true
  }],
  price: {
    type: Number,
    default: 0,
    min: 0
  },
  currency: {
    type: String,
    default: 'INR'
  }
}, {
  timestamps: true
});

// Indexes for better query performance
classSchema.index({ teacher: 1 });
classSchema.index({ 'schedule.startTime': 1 });
classSchema.index({ status: 1 });
classSchema.index({ subject: 1 });
classSchema.index({ accessCode: 1 });

// Generate unique access code
classSchema.pre('save', function(next) {
  if (!this.accessCode) {
    this.accessCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  }
  next();
});

// Virtual for enrolled students count
classSchema.virtual('enrolledCount').get(function() {
  return this.students.filter(student => student.status === 'enrolled').length;
});

// Virtual for class duration
classSchema.virtual('duration').get(function() {
  if (this.schedule.startTime && this.schedule.endTime) {
    return Math.round((this.schedule.endTime - this.schedule.startTime) / (1000 * 60)); // in minutes
  }
  return 0;
});

// Method to check if class is currently live
classSchema.methods.isCurrentlyLive = function() {
  const now = new Date();
  return this.status === 'live' || 
         (this.schedule.startTime <= now && this.schedule.endTime >= now);
};

// Method to check if user can join class
classSchema.methods.canUserJoin = function(userId) {
  if (this.teacher.toString() === userId.toString()) return true;
  
  const student = this.students.find(s => s.user.toString() === userId.toString());
  return student && student.status === 'enrolled';
};

module.exports = mongoose.model('Class', classSchema);
