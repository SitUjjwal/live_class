const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const Contact = require('../models/Contact');

// Configure nodemailer
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// @route   POST /api/contact/feedback
// @desc    Submit feedback
// @access  Public
router.post('/feedback', async (req, res) => {
  try {
    const { name, email, phone, subject, message, rating } = req.body;

    // Save to database
    const newContact = new Contact({
      name,
      email,
      phone,
      subject,
      message,
      rating,
      type: 'feedback'
    });

    await newContact.save();

    // Send email notification (optional)
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      const mailOptions = {
        from: email,
        to: process.env.ADMIN_EMAIL || 'admin@sharanstudy.com',
        subject: `New Feedback: ${subject}`,
        html: `
          <h3>New Feedback Received</h3>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Phone:</strong> ${phone}</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <p><strong>Rating:</strong> ${rating}/5 stars</p>
          <p><strong>Message:</strong></p>
          <p>${message}</p>
          <p><strong>Submitted at:</strong> ${new Date().toLocaleString()}</p>
        `
      };

      await transporter.sendMail(mailOptions);
    }

    res.json({ msg: 'Feedback submitted successfully' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET /api/contact/feedback
// @desc    Get all feedback (Admin only)
// @access  Private
router.get('/feedback', async (req, res) => {
  try {
    const feedback = await Contact.find({ type: 'feedback' })
      .sort({ createdAt: -1 });
    
    res.json(feedback);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
