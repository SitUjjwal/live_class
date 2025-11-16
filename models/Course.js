const mongoose = require('mongoose');

const RatingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  review: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const CourseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Grammar', 'Vocabulary', 'Speaking', 'Writing', 'Reading', 'Listening', 'Business English', 'IELTS', 'TOEFL']
  },
  level: {
    type: String,
    required: true,
    enum: ['Beginner', 'Intermediate', 'Advanced']
  },
  duration: {
    type: String,
    required: true // e.g., "8 weeks", "3 months"
  },
  price: {
    type: Number,
    required: true,
    default: 0
  },
  thumbnail: {
    type: String
  },
  syllabus: [{
    week: Number,
    title: String,
    topics: [String]
  }],
  prerequisites: [String],
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  enrolledStudents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  studentCount: {
    type: Number,
    default: 0
  },
  ratings: [RatingSchema],
  averageRating: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for better performance
CourseSchema.index({ category: 1, level: 1 });
CourseSchema.index({ instructor: 1 });
CourseSchema.index({ createdAt: -1 });
CourseSchema.index({ averageRating: -1 });

module.exports = mongoose.model('Course', CourseSchema);
