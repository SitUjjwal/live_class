const express = require('express');
const { body, validationResult } = require('express-validator');
const Class = require('../models/Class');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/classes
// @desc    Create a new class
// @access  Private (Teachers only)
router.post('/', auth, [
  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required'),
  body('schedule.startTime')
    .isISO8601()
    .withMessage('Valid start time is required'),
  body('schedule.endTime')
    .isISO8601()
    .withMessage('Valid end time is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    // Check if user is a teacher
    if (req.userDoc.role !== 'teacher') {
      return res.status(403).json({
        success: false,
        message: 'Only teachers can create classes'
      });
    }

    const {
      title,
      description,
      subject,
      schedule,
      maxStudents,
      isPublic,
      settings,
      tags,
      price
    } = req.body;

    // Validate schedule
    const startTime = new Date(schedule.startTime);
    const endTime = new Date(schedule.endTime);
    
    if (startTime >= endTime) {
      return res.status(400).json({
        success: false,
        message: 'End time must be after start time'
      });
    }

    if (startTime < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Start time cannot be in the past'
      });
    }

    const newClass = new Class({
      title,
      description,
      subject,
      teacher: req.user.id,
      schedule,
      maxStudents: maxStudents || 50,
      isPublic: isPublic || false,
      settings: settings || {},
      tags: tags || [],
      price: price || 0
    });

    await newClass.save();

    // Add class to teacher's created classes
    await User.findByIdAndUpdate(req.user.id, {
      $push: { createdClasses: newClass._id }
    });

    await newClass.populate('teacher', 'name email avatar');

    res.status(201).json({
      success: true,
      message: 'Class created successfully',
      class: newClass
    });
  } catch (error) {
    console.error('Create class error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during class creation'
    });
  }
});

// @route   GET /api/classes
// @desc    Get all classes (with filters)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const {
      subject,
      teacher,
      status,
      isPublic,
      page = 1,
      limit = 10,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {};
    
    // Build query filters
    if (subject) query.subject = new RegExp(subject, 'i');
    if (teacher) query.teacher = teacher;
    if (status) query.status = status;
    if (isPublic !== undefined) query.isPublic = isPublic === 'true';
    
    // Search functionality
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { subject: new RegExp(search, 'i') }
      ];
    }

    // Only show public classes or classes user is enrolled in if not authenticated
    if (!req.header('x-auth-token') && !req.header('Authorization')) {
      query.isPublic = true;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    const classes = await Class.find(query)
      .populate('teacher', 'name email avatar')
      .populate('students.user', 'name email avatar')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Class.countDocuments(query);

    res.json({
      success: true,
      classes,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get classes error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching classes'
    });
  }
});

// @route   GET /api/classes/:id
// @desc    Get class by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const classDoc = await Class.findById(req.params.id)
      .populate('teacher', 'name email avatar bio subjects')
      .populate('students.user', 'name email avatar')
      .populate('chat.user', 'name avatar');

    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    res.json({
      success: true,
      class: classDoc
    });
  } catch (error) {
    console.error('Get class error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching class'
    });
  }
});

// @route   POST /api/classes/:id/join
// @desc    Join a class
// @access  Private
router.post('/:id/join', auth, async (req, res) => {
  try {
    const classDoc = await Class.findById(req.params.id);
    
    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    // Check if user is the teacher
    if (classDoc.teacher.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Teachers cannot join their own classes'
      });
    }

    // Check if already enrolled
    const existingStudent = classDoc.students.find(
      student => student.user.toString() === req.user.id
    );

    if (existingStudent) {
      return res.status(400).json({
        success: false,
        message: 'Already enrolled in this class'
      });
    }

    // Check class capacity
    const enrolledCount = classDoc.students.filter(s => s.status === 'enrolled').length;
    if (enrolledCount >= classDoc.maxStudents) {
      return res.status(400).json({
        success: false,
        message: 'Class is full'
      });
    }

    // Add student to class
    classDoc.students.push({
      user: req.user.id,
      status: classDoc.settings.requireApproval ? 'pending' : 'enrolled'
    });

    await classDoc.save();

    // Add class to user's joined classes
    await User.findByIdAndUpdate(req.user.id, {
      $push: { joinedClasses: classDoc._id }
    });

    res.json({
      success: true,
      message: classDoc.settings.requireApproval 
        ? 'Join request sent for approval' 
        : 'Successfully joined the class'
    });
  } catch (error) {
    console.error('Join class error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while joining class'
    });
  }
});

// @route   POST /api/classes/:id/leave
// @desc    Leave a class
// @access  Private
router.post('/:id/leave', auth, async (req, res) => {
  try {
    const classDoc = await Class.findById(req.params.id);
    
    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    // Remove student from class
    classDoc.students = classDoc.students.filter(
      student => student.user.toString() !== req.user.id
    );

    await classDoc.save();

    // Remove class from user's joined classes
    await User.findByIdAndUpdate(req.user.id, {
      $pull: { joinedClasses: classDoc._id }
    });

    res.json({
      success: true,
      message: 'Successfully left the class'
    });
  } catch (error) {
    console.error('Leave class error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while leaving class'
    });
  }
});

// @route   PUT /api/classes/:id
// @desc    Update class
// @access  Private (Teacher only)
router.put('/:id', auth, async (req, res) => {
  try {
    const classDoc = await Class.findById(req.params.id);
    
    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    // Check if user is the teacher
    if (classDoc.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only the class teacher can update this class'
      });
    }

    const allowedUpdates = [
      'title', 'description', 'subject', 'schedule', 'maxStudents', 
      'isPublic', 'settings', 'tags', 'price'
    ];

    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    // Validate schedule if being updated
    if (updates.schedule) {
      const startTime = new Date(updates.schedule.startTime);
      const endTime = new Date(updates.schedule.endTime);
      
      if (startTime >= endTime) {
        return res.status(400).json({
          success: false,
          message: 'End time must be after start time'
        });
      }
    }

    Object.assign(classDoc, updates);
    await classDoc.save();

    await classDoc.populate('teacher', 'name email avatar');

    res.json({
      success: true,
      message: 'Class updated successfully',
      class: classDoc
    });
  } catch (error) {
    console.error('Update class error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating class'
    });
  }
});

// @route   DELETE /api/classes/:id
// @desc    Delete class
// @access  Private (Teacher only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const classDoc = await Class.findById(req.params.id);
    
    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    // Check if user is the teacher
    if (classDoc.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only the class teacher can delete this class'
      });
    }

    // Remove class from all users' joined/created classes
    await User.updateMany(
      { $or: [{ joinedClasses: classDoc._id }, { createdClasses: classDoc._id }] },
      { $pull: { joinedClasses: classDoc._id, createdClasses: classDoc._id } }
    );

    await Class.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Class deleted successfully'
    });
  } catch (error) {
    console.error('Delete class error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting class'
    });
  }
});

// @route   POST /api/classes/:id/start
// @desc    Start a live class
// @access  Private (Teacher only)
router.post('/:id/start', auth, async (req, res) => {
  try {
    const classDoc = await Class.findById(req.params.id);
    
    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    // Check if user is the teacher
    if (classDoc.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only the class teacher can start this class'
      });
    }

    classDoc.status = 'live';
    await classDoc.save();

    res.json({
      success: true,
      message: 'Class started successfully',
      class: classDoc
    });
  } catch (error) {
    console.error('Start class error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while starting class'
    });
  }
});

// @route   POST /api/classes/:id/end
// @desc    End a live class
// @access  Private (Teacher only)
router.post('/:id/end', auth, async (req, res) => {
  try {
    const classDoc = await Class.findById(req.params.id);
    
    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    // Check if user is the teacher
    if (classDoc.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only the class teacher can end this class'
      });
    }

    classDoc.status = 'ended';
    await classDoc.save();

    res.json({
      success: true,
      message: 'Class ended successfully',
      class: classDoc
    });
  } catch (error) {
    console.error('End class error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while ending class'
    });
  }
});

module.exports = router;
