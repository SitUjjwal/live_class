import React, { useState, useEffect } from 'react';
import { Clock, Play, Award, Users, Search, Filter, ChevronRight, CheckCircle, XCircle, Star, BookOpen, FileText, Target, BarChart3, Plus, Trash2 } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const Tests = () => {
  const { user } = useAuth();
  const [tests, setTests] = useState([]);
  const [filteredTests, setFilteredTests] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showTestModal, setShowTestModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [currentTest, setCurrentTest] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});
  const [testResult, setTestResult] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [testForm, setTestForm] = useState({
    title: '',
    description: '',
    category: 'grammar',
    duration: 30,
    questions: [{ question: '', options: ['', '', '', ''], correctAnswer: 0 }]
  });

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'grammar', label: 'Grammar' },
    { value: 'vocabulary', label: 'Vocabulary' },
    { value: 'reading', label: 'Reading Comprehension' },
    { value: 'listening', label: 'Listening' },
    { value: 'speaking', label: 'Speaking' }
  ];

  // Fetch tests from backend
  const fetchTests = async () => {
    try {
      const response = await axios.get('/api/tests');
      setTests(response.data);
      setFilteredTests(response.data);
    } catch (error) {
      console.error('Error fetching tests:', error);
      // Fallback to mock data if backend is not available
      const mockTests = [
        {
          id: 1,
          title: 'English Grammar Basics',
          description: 'Test your understanding of basic English grammar rules',
          category: 'Grammar',
          difficulty: 'Beginner',
          duration: 30,
          questions: [
            {
              id: 1,
              question: 'Which of the following is a correct sentence?',
              options: [
                'She don\'t like coffee',
                'She doesn\'t like coffee',
                'She not like coffee',
                'She no like coffee'
              ],
              correctAnswer: 1
            }
          ],
          attempts: 245,
          averageScore: 78
        }
      ];
      setTests(mockTests);
      setFilteredTests(mockTests);
    }
  };

  useEffect(() => {
    fetchTests();
  }, []);

  // Filter tests
  useEffect(() => {
    let filtered = tests;
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(test => test.category === selectedCategory);
    }
    if (searchTerm) {
      filtered = filtered.filter(test =>
        test.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    setFilteredTests(filtered);
  }, [tests, selectedCategory, searchTerm]);

  // Timer for test
  useEffect(() => {
    if (timeLeft > 0 && showTestModal) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && showTestModal) {
      handleSubmitTest();
    }
  }, [timeLeft, showTestModal]);

  const handleCreateTest = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please login to create tests');
        return;
      }

      const response = await axios.post('/api/tests', testForm, {
        headers: {
          'x-auth-token': token
        }
      });

      setTests([...tests, response.data]);
      setFilteredTests([...tests, response.data]);
      setShowCreateModal(false);
      setTestForm({
        title: '',
        description: '',
        category: 'grammar',
        duration: 30,
        questions: [{ question: '', options: ['', '', '', ''], correctAnswer: 0 }]
      });
    } catch (error) {
      console.error('Error creating test:', error);
      // Fallback to local creation if backend fails
      const newTest = {
        id: tests.length + 1,
        ...testForm,
        attempts: 0,
        averageScore: 0,
        createdAt: new Date().toISOString()
      };
      
      setTests([...tests, newTest]);
      setFilteredTests([...tests, newTest]);
      setShowCreateModal(false);
      setTestForm({
        title: '',
        description: '',
        category: 'grammar',
        duration: 30,
        questions: [{ question: '', options: ['', '', '', ''], correctAnswer: 0 }]
      });
    }
  };

  const addQuestion = () => {
    setTestForm({
      ...testForm,
      questions: [...testForm.questions, { question: '', options: ['', '', '', ''], correctAnswer: 0 }]
    });
  };

  const updateQuestion = (index, field, value) => {
    const newQuestions = [...testForm.questions];
    if (field === 'options') {
      newQuestions[index].options = value;
    } else {
      newQuestions[index][field] = value;
    }
    setTestForm({ ...testForm, questions: newQuestions });
  };

  const removeQuestion = (index) => {
    if (testForm.questions.length > 1) {
      const newQuestions = testForm.questions.filter((_, i) => i !== index);
      setTestForm({ ...testForm, questions: newQuestions });
    }
  };

  const startTest = (test) => {
    setCurrentTest(test);
    setUserAnswers({});
    setTimeLeft(test.duration * 60);
    setShowTestModal(true);
  };

  const handleAnswerChange = (questionIndex, answerIndex) => {
    setUserAnswers({
      ...userAnswers,
      [questionIndex]: answerIndex
    });
  };

  const handleSubmitTest = async () => {
    try {
      const token = localStorage.getItem('token');
      
      if (token) {
        // Submit to backend
        const response = await axios.post(`/api/tests/${currentTest.id}/submit`, {
          answers: Object.values(userAnswers)
        }, {
          headers: {
            'x-auth-token': token
          }
        });
        
        setTestResult(response.data);
      } else {
        // Calculate locally if no token
        const correctAnswers = currentTest.questions.reduce((count, question, index) => {
          return userAnswers[index] === question.correctAnswer ? count + 1 : count;
        }, 0);

        const score = Math.round((correctAnswers / currentTest.questions.length) * 100);
        const passed = score >= 70;

        const result = {
          score,
          correctAnswers,
          totalQuestions: currentTest.questions.length,
          passed,
          results: currentTest.questions.map((question, index) => ({
            questionId: question.id,
            userAnswer: userAnswers[index],
            correctAnswer: question.correctAnswer,
            isCorrect: userAnswers[index] === question.correctAnswer
          }))
        };

        setTestResult(result);
      }
      
      setShowTestModal(false);
      setShowResultModal(true);
    } catch (error) {
      console.error('Error submitting test:', error);
      // Fallback to local calculation
      const correctAnswers = currentTest.questions.reduce((count, question, index) => {
        return userAnswers[index] === question.correctAnswer ? count + 1 : count;
      }, 0);

      const score = Math.round((correctAnswers / currentTest.questions.length) * 100);
      const passed = score >= 70;

      const result = {
        score,
        correctAnswers,
        totalQuestions: currentTest.questions.length,
        passed,
        results: currentTest.questions.map((question, index) => ({
          questionId: question.id,
          userAnswer: userAnswers[index],
          correctAnswer: question.correctAnswer,
          isCorrect: userAnswers[index] === question.correctAnswer
        }))
      };

      setTestResult(result);
      setShowTestModal(false);
      setShowResultModal(true);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const canManage = user && (user.role === 'admin' || user.role === 'teacher');

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-900 via-primary-800 to-secondary-800 pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-accent-400 to-accent-500 bg-clip-text text-transparent mb-2">
                Free Tests
              </h1>
              <p className="text-white/80">Practice and improve your English skills</p>
            </div>
            {canManage && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-gradient-to-r from-accent-500 to-accent-600 text-black px-6 py-3 rounded-xl font-medium hover:from-accent-600 hover:to-accent-700 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center space-x-2"
              >
                <Plus className="w-5 h-5" />
                <span>Create Test</span>
              </button>
            )}
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-secondary-800/80 backdrop-blur-sm rounded-2xl shadow-lg border border-secondary-700/50 p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-accent-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search tests..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent bg-secondary-700/50 text-white placeholder-white/60"
                />
              </div>
            </div>
            <div className="md:w-64">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-accent-400 w-5 h-5" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent appearance-none bg-secondary-700/50 text-white"
                >
                  {categories.map(category => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Tests Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTests.map((test) => (
            <div key={test.id} className="bg-secondary-800/90 backdrop-blur-sm rounded-2xl shadow-lg border border-secondary-700/50 overflow-hidden hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary-700 to-secondary-700 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-accent-400" />
                  </div>
                  <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                    test.category === 'grammar' ? 'bg-green-100 text-green-800' :
                    test.category === 'vocabulary' ? 'bg-blue-100 text-blue-800' :
                    test.category === 'reading' ? 'bg-purple-100 text-purple-800' :
                    'bg-orange-100 text-orange-800'
                  }`}>
                    {categories.find(cat => cat.value === test.category)?.label}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-white mb-2">{test.title}</h3>
                <p className="text-white/70 text-sm mb-4">{test.description}</p>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm text-white/60">
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      <span>{test.duration} minutes</span>
                    </div>
                    <div className="flex items-center">
                      <Target className="w-4 h-4 mr-1" />
                      <span>{test.questions.length} questions</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm text-white/60">
                    <div className="flex items-center">
                      <Users className="w-4 h-4 mr-1" />
                      <span>{test.attempts} attempts</span>
                    </div>
                    <div className="flex items-center">
                      <BookOpen className="w-4 h-4 mr-1" />
                      <span>By {test.createdBy}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => startTest(test)}
                  className="w-full bg-gradient-to-r from-accent-500 to-accent-600 text-black px-4 py-3 rounded-lg font-medium hover:from-accent-600 hover:to-accent-700 transition-all duration-300 flex items-center justify-center space-x-2"
                >
                  <Play className="w-4 h-4" />
                  <span>Start Test</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Create Test Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-secondary-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-secondary-700">
              <div className="p-8">
                <h3 className="text-2xl font-bold text-white mb-6">Create New Test</h3>
                
                <form onSubmit={handleCreateTest} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-white/90 mb-2">Test Title *</label>
                      <input
                        type="text"
                        required
                        value={testForm.title}
                        onChange={(e) => setTestForm({...testForm, title: e.target.value})}
                        className="w-full px-4 py-3 border border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-500 bg-secondary-700/50 text-white placeholder-white/60"
                        placeholder="Enter test title"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white/90 mb-2">Category *</label>
                      <select
                        value={testForm.category}
                        onChange={(e) => setTestForm({...testForm, category: e.target.value})}
                        className="w-full px-4 py-3 border border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-500 bg-secondary-700/50 text-white"
                      >
                        {categories.slice(1).map(category => (
                          <option key={category.value} value={category.value}>
                            {category.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-white/90 mb-2">Duration (minutes) *</label>
                      <input
                        type="number"
                        required
                        min="5"
                        max="180"
                        value={testForm.duration}
                        onChange={(e) => setTestForm({...testForm, duration: parseInt(e.target.value)})}
                        className="w-full px-4 py-3 border border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-500 bg-secondary-700/50 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white/90 mb-2">Description</label>
                      <input
                        type="text"
                        value={testForm.description}
                        onChange={(e) => setTestForm({...testForm, description: e.target.value})}
                        className="w-full px-4 py-3 border border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-500 bg-secondary-700/50 text-white placeholder-white/60"
                        placeholder="Brief description"
                      />
                    </div>
                  </div>

                  {/* Questions */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-semibold text-white">Questions</h4>
                      <button
                        type="button"
                        onClick={addQuestion}
                        className="bg-accent-500 text-black px-4 py-2 rounded-lg text-sm font-medium hover:bg-accent-600 transition-colors"
                      >
                        Add Question
                      </button>
                    </div>

                    {testForm.questions.map((question, qIndex) => (
                      <div key={qIndex} className="bg-secondary-700/50 rounded-xl p-4 mb-4">
                        <div className="flex items-center justify-between mb-3">
                          <h5 className="font-medium text-white">Question {qIndex + 1}</h5>
                          {testForm.questions.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeQuestion(qIndex)}
                              className="text-red-400 hover:text-red-300"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        
                        <input
                          type="text"
                          required
                          value={question.question}
                          onChange={(e) => updateQuestion(qIndex, 'question', e.target.value)}
                          className="w-full px-4 py-3 border border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-500 bg-secondary-700/50 text-white placeholder-white/60 mb-3"
                          placeholder="Enter question"
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                          {question.options.map((option, oIndex) => (
                            <div key={oIndex} className="flex items-center space-x-2">
                              <input
                                type="radio"
                                name={`correct-${qIndex}`}
                                checked={question.correctAnswer === oIndex}
                                onChange={() => updateQuestion(qIndex, 'correctAnswer', oIndex)}
                                className="text-accent-500"
                              />
                              <input
                                type="text"
                                required
                                value={option}
                                onChange={(e) => {
                                  const newOptions = [...question.options];
                                  newOptions[oIndex] = e.target.value;
                                  updateQuestion(qIndex, 'options', newOptions);
                                }}
                                className="flex-1 px-3 py-2 border border-secondary-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500 bg-secondary-700/50 text-white placeholder-white/60"
                                placeholder={`Option ${oIndex + 1}`}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end space-x-4 pt-6">
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="px-6 py-3 text-white/70 hover:text-white font-medium transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="bg-gradient-to-r from-accent-500 to-accent-600 text-black px-8 py-3 rounded-xl font-medium hover:from-accent-600 hover:to-accent-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                      Create Test
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Test Taking Modal */}
        {showTestModal && currentTest && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-secondary-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-secondary-700">
              <div className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-white">{currentTest.title}</h3>
                  <div className="bg-accent-500 text-black px-4 py-2 rounded-lg font-bold">
                    {formatTime(timeLeft)}
                  </div>
                </div>

                <div className="space-y-6">
                  {currentTest.questions.map((question, qIndex) => (
                    <div key={qIndex} className="bg-secondary-700/50 rounded-xl p-6">
                      <h4 className="text-lg font-semibold text-white mb-4">
                        {qIndex + 1}. {question.question}
                      </h4>
                      <div className="space-y-3">
                        {question.options.map((option, oIndex) => (
                          <label key={oIndex} className="flex items-center space-x-3 cursor-pointer">
                            <input
                              type="radio"
                              name={`question-${qIndex}`}
                              value={oIndex}
                              checked={userAnswers[qIndex] === oIndex}
                              onChange={() => handleAnswerChange(qIndex, oIndex)}
                              className="text-accent-500"
                            />
                            <span className="text-white/90">{option}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end pt-6">
                  <button
                    onClick={handleSubmitTest}
                    className="bg-gradient-to-r from-accent-500 to-accent-600 text-black px-8 py-3 rounded-xl font-medium hover:from-accent-600 hover:to-accent-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    Submit Test
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Results Modal */}
        {showResultModal && testResult && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-secondary-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-secondary-700">
              <div className="p-8">
                <div className="text-center mb-8">
                  <div className="w-20 h-20 bg-gradient-to-br from-accent-400 to-accent-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Award className="w-10 h-10 text-black" />
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-2">Test Complete!</h3>
                  <div className="text-6xl font-bold text-accent-400 mb-2">{testResult.percentage}%</div>
                  <p className="text-white/70">
                    You scored {testResult.score} out of {testResult.totalQuestions} questions correctly
                  </p>
                </div>

                <div className="space-y-4 mb-8">
                  <h4 className="text-xl font-semibold text-white mb-4">Review Answers</h4>
                  {testResult.test.questions.map((question, qIndex) => (
                    <div key={qIndex} className="bg-secondary-700/50 rounded-xl p-4">
                      <h5 className="font-semibold text-white mb-3">
                        {qIndex + 1}. {question.question}
                      </h5>
                      <div className="space-y-2">
                        {question.options.map((option, oIndex) => (
                          <div
                            key={oIndex}
                            className={`p-2 rounded-lg flex items-center space-x-2 ${
                              oIndex === question.correctAnswer
                                ? 'bg-green-500/20 border border-green-500/50'
                                : testResult.answers[qIndex] === oIndex && oIndex !== question.correctAnswer
                                ? 'bg-red-500/20 border border-red-500/50'
                                : 'bg-secondary-600/50'
                            }`}
                          >
                            {oIndex === question.correctAnswer && (
                              <CheckCircle className="w-4 h-4 text-green-400" />
                            )}
                            {testResult.answers[qIndex] === oIndex && oIndex !== question.correctAnswer && (
                              <XCircle className="w-4 h-4 text-red-400" />
                            )}
                            <span className="text-white/90">{option}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-secondary-700/50 rounded-xl p-6 mb-6">
                  <h4 className="text-lg font-semibold text-white mb-4">Feedback</h4>
                  <div className="space-y-2 text-white/80">
                    {testResult.percentage >= 80 && (
                      <p>🎉 Excellent work! You have a strong understanding of the material.</p>
                    )}
                    {testResult.percentage >= 60 && testResult.percentage < 80 && (
                      <p>👍 Good job! You're on the right track. Review the incorrect answers to improve.</p>
                    )}
                    {testResult.percentage >= 40 && testResult.percentage < 60 && (
                      <p>📚 Keep practicing! Focus on the areas where you made mistakes.</p>
                    )}
                    {testResult.percentage < 40 && (
                      <p>💪 Don't give up! Review the material and try again. Practice makes perfect!</p>
                    )}
                  </div>
                </div>

                <div className="flex justify-center">
                  <button
                    onClick={() => setShowResultModal(false)}
                    className="bg-gradient-to-r from-accent-500 to-accent-600 text-black px-8 py-3 rounded-xl font-medium hover:from-accent-600 hover:to-accent-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tests;
