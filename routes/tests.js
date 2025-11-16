const express = require('express');
const router = express.Router();
const Test = require('../models/Test');
const auth = require('../middleware/auth');

// @route   GET /api/tests
// @desc    Get all tests
// @access  Public
router.get('/', async (req, res) => {
  try {
    const tests = await Test.find().populate('createdBy', 'name email');
    res.json(tests);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET /api/tests/:id
// @desc    Get test by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const test = await Test.findById(req.params.id).populate('createdBy', 'name email');
    
    if (!test) {
      return res.status(404).json({ msg: 'Test not found' });
    }
    
    res.json(test);
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Test not found' });
    }
    res.status(500).send('Server Error');
  }
});

// @route   POST /api/tests
// @desc    Create a test
// @access  Private (Admin/Teacher)
router.post('/', auth, async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      difficulty,
      duration,
      questions,
      passingScore
    } = req.body;

    const newTest = new Test({
      title,
      description,
      category,
      difficulty,
      duration,
      questions,
      passingScore,
      createdBy: req.user.id
    });

    const test = await newTest.save();
    res.json(test);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT /api/tests/:id
// @desc    Update a test
// @access  Private (Admin/Teacher)
router.put('/:id', auth, async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      difficulty,
      duration,
      questions,
      passingScore
    } = req.body;

    let test = await Test.findById(req.params.id);

    if (!test) {
      return res.status(404).json({ msg: 'Test not found' });
    }

    // Check if user owns the test or is admin
    if (test.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    test = await Test.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description,
        category,
        difficulty,
        duration,
        questions,
        passingScore,
        updatedAt: Date.now()
      },
      { new: true }
    );

    res.json(test);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE /api/tests/:id
// @desc    Delete a test
// @access  Private (Admin/Teacher)
router.delete('/:id', auth, async (req, res) => {
  try {
    const test = await Test.findById(req.params.id);

    if (!test) {
      return res.status(404).json({ msg: 'Test not found' });
    }

    // Check if user owns the test or is admin
    if (test.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    await Test.findByIdAndRemove(req.params.id);
    res.json({ msg: 'Test removed' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST /api/tests/:id/submit
// @desc    Submit test answers
// @access  Private
router.post('/:id/submit', auth, async (req, res) => {
  try {
    const { answers } = req.body;
    const test = await Test.findById(req.params.id);

    if (!test) {
      return res.status(404).json({ msg: 'Test not found' });
    }

    // Calculate score
    let correctAnswers = 0;
    const results = test.questions.map((question, index) => {
      const userAnswer = answers[index];
      const isCorrect = userAnswer === question.correctAnswer;
      if (isCorrect) correctAnswers++;
      
      return {
        questionId: question._id,
        userAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect
      };
    });

    const score = Math.round((correctAnswers / test.questions.length) * 100);
    const passed = score >= test.passingScore;

    // Save test attempt
    const testAttempt = {
      userId: req.user.id,
      testId: req.params.id,
      answers: results,
      score,
      passed,
      completedAt: new Date()
    };

    // Add to test attempts
    test.attempts.push(testAttempt);
    await test.save();

    res.json({
      score,
      passed,
      correctAnswers,
      totalQuestions: test.questions.length,
      results,
      passingScore: test.passingScore
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
