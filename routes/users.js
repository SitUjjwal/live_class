const express = require('express');
const User = require('../models/User');
const Class = require('../models/Class');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users/profile/:id
// @desc    Get user profile by ID
// @access  Public
router.get('/profile/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -verificationToken -resetPasswordToken -resetPasswordExpires')
      .populate('createdClasses', 'title subject schedule status enrolledCount')
      .populate('joinedClasses', 'title subject schedule status teacher');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Filter based on privacy settings
    const publicProfile = {
      _id: user._id,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
      bio: user.bio,
      subjects: user.subjects,
      createdAt: user.createdAt,
      isOnline: user.isOnline
    };

    if (user.preferences.privacy.showEmail) {
      publicProfile.email = user.email;
    }

    if (user.preferences.privacy.showProfile) {
      publicProfile.createdClasses = user.createdClasses;
      publicProfile.joinedClasses = user.joinedClasses;
    }

    res.json({
      success: true,
      user: publicProfile
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user profile'
    });
  }
});

// @route   GET /api/users/dashboard
// @desc    Get user dashboard data
// @access  Private
router.get('/dashboard', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate({
        path: 'createdClasses',
        populate: {
          path: 'students.user',
          select: 'name email avatar'
        }
      })
      .populate({
        path: 'joinedClasses',
        populate: {
          path: 'teacher',
          select: 'name email avatar'
        }
      });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const now = new Date();
    const dashboardData = {
      user: user.getPublicProfile(),
      stats: {},
      upcomingClasses: [],
      recentActivity: []
    };

    if (user.role === 'teacher') {
      // Teacher dashboard stats
      const totalClasses = user.createdClasses.length;
      const liveClasses = user.createdClasses.filter(c => c.status === 'live').length;
      const totalStudents = user.createdClasses.reduce((sum, c) => 
        sum + c.students.filter(s => s.status === 'enrolled').length, 0);
      
      dashboardData.stats = {
        totalClasses,
        liveClasses,
        totalStudents,
        scheduledClasses: user.createdClasses.filter(c => 
          c.status === 'scheduled' && new Date(c.schedule.startTime) > now
        ).length
      };

      // Upcoming classes for teacher
      dashboardData.upcomingClasses = user.createdClasses
        .filter(c => c.status === 'scheduled' && new Date(c.schedule.startTime) > now)
        .sort((a, b) => new Date(a.schedule.startTime) - new Date(b.schedule.startTime))
        .slice(0, 5);

    } else {
      // Student dashboard stats
      const totalClasses = user.joinedClasses.length;
      const attendedClasses = user.joinedClasses.filter(c => c.status === 'ended').length;
      
      dashboardData.stats = {
        totalClasses,
        attendedClasses,
        upcomingClasses: user.joinedClasses.filter(c => 
          c.status === 'scheduled' && new Date(c.schedule.startTime) > now
        ).length,
        liveClasses: user.joinedClasses.filter(c => c.status === 'live').length
      };

      // Upcoming classes for student
      dashboardData.upcomingClasses = user.joinedClasses
        .filter(c => c.status === 'scheduled' && new Date(c.schedule.startTime) > now)
        .sort((a, b) => new Date(a.schedule.startTime) - new Date(b.schedule.startTime))
        .slice(0, 5);
    }

    res.json({
      success: true,
      dashboard: dashboardData
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching dashboard'
    });
  }
});

// @route   GET /api/users/search
// @desc    Search users
// @access  Private
router.get('/search', auth, async (req, res) => {
  try {
    const { q, role, page = 1, limit = 10 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Search query must be at least 2 characters'
      });
    }

    const query = {
      $or: [
        { name: new RegExp(q, 'i') },
        { email: new RegExp(q, 'i') },
        { subjects: new RegExp(q, 'i') }
      ]
    };

    if (role) {
      query.role = role;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const users = await User.find(query)
      .select('name email role avatar bio subjects isOnline createdAt')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ name: 1 });

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      users,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while searching users'
    });
  }
});

// @route   GET /api/users/teachers
// @desc    Get all teachers
// @access  Public
router.get('/teachers', async (req, res) => {
  try {
    const { subject, page = 1, limit = 12 } = req.query;

    const query = { role: 'teacher' };
    
    if (subject) {
      query.subjects = new RegExp(subject, 'i');
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const teachers = await User.find(query)
      .select('name email avatar bio subjects createdAt')
      .populate('createdClasses', 'title subject enrolledCount')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      teachers,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get teachers error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching teachers'
    });
  }
});

// @route   POST /api/users/follow/:id
// @desc    Follow/Unfollow a teacher
// @access  Private
router.post('/follow/:id', auth, async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (targetUser.role !== 'teacher') {
      return res.status(400).json({
        success: false,
        message: 'You can only follow teachers'
      });
    }

    if (req.params.id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot follow yourself'
      });
    }

    const currentUser = await User.findById(req.user.id);
    const isFollowing = currentUser.following?.includes(req.params.id);

    if (isFollowing) {
      // Unfollow
      await User.findByIdAndUpdate(req.user.id, {
        $pull: { following: req.params.id }
      });
      await User.findByIdAndUpdate(req.params.id, {
        $pull: { followers: req.user.id }
      });

      res.json({
        success: true,
        message: 'Unfollowed successfully',
        isFollowing: false
      });
    } else {
      // Follow
      await User.findByIdAndUpdate(req.user.id, {
        $addToSet: { following: req.params.id }
      });
      await User.findByIdAndUpdate(req.params.id, {
        $addToSet: { followers: req.user.id }
      });

      res.json({
        success: true,
        message: 'Followed successfully',
        isFollowing: true
      });
    }
  } catch (error) {
    console.error('Follow user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while following user'
    });
  }
});

module.exports = router;
