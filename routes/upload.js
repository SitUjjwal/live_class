const express = require('express');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { body, validationResult } = require('express-validator');
const Class = require('../models/Class');
const auth = require('../middleware/auth');

const router = express.Router();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure Multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow documents, images, and videos
    const allowedTypes = [
      'image/jpeg', 'image/png', 'image/gif', 'image/webp',
      'application/pdf', 'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'video/mp4', 'video/webm', 'video/ogg'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'), false);
    }
  }
});

// @route   POST /api/upload/avatar
// @desc    Upload user avatar
// @access  Private
router.post('/avatar', auth, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          resource_type: 'image',
          folder: 'live-class/avatars',
          transformation: [
            { width: 300, height: 300, crop: 'fill', gravity: 'face' },
            { quality: 'auto', fetch_format: 'auto' }
          ]
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      ).end(req.file.buffer);
    });

    res.json({
      success: true,
      message: 'Avatar uploaded successfully',
      url: result.secure_url,
      public_id: result.public_id
    });
  } catch (error) {
    console.error('Avatar upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during avatar upload'
    });
  }
});

// @route   POST /api/upload/class-material/:classId
// @desc    Upload class material
// @access  Private (Teacher only)
router.post('/class-material/:classId', auth, upload.single('material'), [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Material name is required')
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

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const classDoc = await Class.findById(req.params.classId);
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
        message: 'Only the class teacher can upload materials'
      });
    }

    // Determine file type
    let fileType = 'document';
    if (req.file.mimetype.startsWith('image/')) {
      fileType = 'image';
    } else if (req.file.mimetype.startsWith('video/')) {
      fileType = 'video';
    }

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      const uploadOptions = {
        folder: `live-class/materials/${req.params.classId}`,
        resource_type: fileType === 'video' ? 'video' : 'auto'
      };

      if (fileType === 'image') {
        uploadOptions.transformation = [
          { quality: 'auto', fetch_format: 'auto' }
        ];
      }

      cloudinary.uploader.upload_stream(
        uploadOptions,
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      ).end(req.file.buffer);
    });

    // Add material to class
    const material = {
      name: req.body.name,
      url: result.secure_url,
      type: fileType,
      uploadedAt: new Date()
    };

    classDoc.materials.push(material);
    await classDoc.save();

    res.json({
      success: true,
      message: 'Material uploaded successfully',
      material: {
        ...material,
        public_id: result.public_id
      }
    });
  } catch (error) {
    console.error('Material upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during material upload'
    });
  }
});

// @route   DELETE /api/upload/class-material/:classId/:materialId
// @desc    Delete class material
// @access  Private (Teacher only)
router.delete('/class-material/:classId/:materialId', auth, async (req, res) => {
  try {
    const classDoc = await Class.findById(req.params.classId);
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
        message: 'Only the class teacher can delete materials'
      });
    }

    // Find and remove material
    const materialIndex = classDoc.materials.findIndex(
      material => material._id.toString() === req.params.materialId
    );

    if (materialIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Material not found'
      });
    }

    const material = classDoc.materials[materialIndex];
    
    // Extract public_id from Cloudinary URL to delete from Cloudinary
    try {
      const urlParts = material.url.split('/');
      const fileWithExtension = urlParts[urlParts.length - 1];
      const publicId = `live-class/materials/${req.params.classId}/${fileWithExtension.split('.')[0]}`;
      
      await cloudinary.uploader.destroy(publicId);
    } catch (cloudinaryError) {
      console.error('Cloudinary deletion error:', cloudinaryError);
      // Continue with database deletion even if Cloudinary deletion fails
    }

    classDoc.materials.splice(materialIndex, 1);
    await classDoc.save();

    res.json({
      success: true,
      message: 'Material deleted successfully'
    });
  } catch (error) {
    console.error('Material deletion error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during material deletion'
    });
  }
});

// @route   POST /api/upload/recording/:classId
// @desc    Upload class recording
// @access  Private (Teacher only)
router.post('/recording/:classId', auth, upload.single('recording'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No recording file uploaded'
      });
    }

    const classDoc = await Class.findById(req.params.classId);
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
        message: 'Only the class teacher can upload recordings'
      });
    }

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          resource_type: 'video',
          folder: `live-class/recordings/${req.params.classId}`,
          transformation: [
            { quality: 'auto' }
          ]
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      ).end(req.file.buffer);
    });

    // Update class with recording info
    classDoc.recording = {
      isRecorded: true,
      recordingUrl: result.secure_url,
      recordingId: result.public_id,
      recordingDuration: result.duration,
      recordedAt: new Date()
    };

    await classDoc.save();

    res.json({
      success: true,
      message: 'Recording uploaded successfully',
      recording: classDoc.recording
    });
  } catch (error) {
    console.error('Recording upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during recording upload'
    });
  }
});

module.exports = router;
