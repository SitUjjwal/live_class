import React, { useState, useEffect } from 'react';
import { Play, Award, Clock, Volume2, CheckCircle, XCircle, RotateCcw, Trophy, Star, BookOpen } from 'lucide-react';

const Testimonials = () => {
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedSet, setSelectedSet] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes per test
  const [testStarted, setTestStarted] = useState(false);

  // Sound effects
  const playSound = (type) => {
    const audio = new Audio();
    if (type === 'click') {
      // Create a simple beep sound
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    }
  };

  // Subjects with 10 sets each
  const subjects = [
    {
      id: 'english',
      name: 'English Grammar',
      icon: '📚',
      color: 'from-blue-500 to-blue-600',
      sets: Array.from({length: 10}, (_, i) => ({
        id: i + 1,
        name: `Set ${i + 1}`,
        difficulty: i < 3 ? 'Easy' : i < 7 ? 'Medium' : 'Hard'
      }))
    },
    {
      id: 'math',
      name: 'Mathematics',
      icon: '🔢',
      color: 'from-green-500 to-green-600',
      sets: Array.from({length: 10}, (_, i) => ({
        id: i + 1,
        name: `Set ${i + 1}`,
        difficulty: i < 3 ? 'Easy' : i < 7 ? 'Medium' : 'Hard'
      }))
    },
    {
      id: 'science',
      name: 'General Science',
      icon: '🔬',
      color: 'from-purple-500 to-purple-600',
      sets: Array.from({length: 10}, (_, i) => ({
        id: i + 1,
        name: `Set ${i + 1}`,
        difficulty: i < 3 ? 'Easy' : i < 7 ? 'Medium' : 'Hard'
      }))
    },
    {
      id: 'history',
      name: 'History',
      icon: '🏛️',
      color: 'from-orange-500 to-orange-600',
      sets: Array.from({length: 10}, (_, i) => ({
        id: i + 1,
        name: `Set ${i + 1}`,
        difficulty: i < 3 ? 'Easy' : i < 7 ? 'Medium' : 'Hard'
      }))
    }
  ];

  // Sample questions (20 per set)
  const generateQuestions = (subjectId, setId) => {
    const questionTemplates = {
      english: [
        {
          question: "Which of the following is a correct sentence?",
          options: ["She don't like coffee", "She doesn't like coffee", "She not like coffee", "She no like coffee"],
          correct: 1
        },
        {
          question: "Choose the correct form of the verb:",
          options: ["I has been waiting", "I have been waiting", "I had been wait", "I having been waiting"],
          correct: 1
        },
        // Add more English questions...
      ],
      math: [
        {
          question: "What is 15 × 8?",
          options: ["110", "120", "130", "140"],
          correct: 1
        },
        {
          question: "Solve: 2x + 5 = 15",
          options: ["x = 5", "x = 10", "x = 15", "x = 20"],
          correct: 0
        },
        // Add more Math questions...
      ],
      science: [
        {
          question: "What is the chemical symbol for Gold?",
          options: ["Go", "Gd", "Au", "Ag"],
          correct: 2
        },
        {
          question: "Which planet is closest to the Sun?",
          options: ["Venus", "Mercury", "Earth", "Mars"],
          correct: 1
        },
        // Add more Science questions...
      ],
      history: [
        {
          question: "Who was the first President of India?",
          options: ["Mahatma Gandhi", "Jawaharlal Nehru", "Dr. Rajendra Prasad", "Sardar Patel"],
          correct: 2
        },
        {
          question: "In which year did India gain independence?",
          options: ["1945", "1946", "1947", "1948"],
          correct: 2
        },
        // Add more History questions...
      ]
    };

    // Generate 20 questions by repeating and modifying base questions
    const baseQuestions = questionTemplates[subjectId] || questionTemplates.english;
    const questions = [];
    
    for (let i = 0; i < 20; i++) {
      const baseIndex = i % baseQuestions.length;
      const question = { ...baseQuestions[baseIndex] };
      question.id = i + 1;
      question.question = `${question.question} (Q${i + 1})`;
      questions.push(question);
    }
    
    return questions;
  };

  const [questions, setQuestions] = useState([]);

  // Timer effect
  useEffect(() => {
    if (testStarted && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && testStarted) {
      handleSubmitTest();
    }
  }, [timeLeft, testStarted]);

  const startTest = (subject, set) => {
    setSelectedSubject(subject);
    setSelectedSet(set);
    const testQuestions = generateQuestions(subject.id, set.id);
    setQuestions(testQuestions);
    setCurrentQuestion(0);
    setUserAnswers({});
    setTimeLeft(600); // 10 minutes
    setTestStarted(true);
    setShowResult(false);
  };

  const handleAnswerSelect = (questionIndex, answerIndex) => {
    playSound('click');
    setUserAnswers({
      ...userAnswers,
      [questionIndex]: answerIndex
    });
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmitTest = () => {
    let correctCount = 0;
    questions.forEach((question, index) => {
      if (userAnswers[index] === question.correct) {
        correctCount++;
      }
    });
    
    setScore(correctCount);
    setShowResult(true);
    setTestStarted(false);
  };

  const resetTest = () => {
    setSelectedSubject(null);
    setSelectedSet(null);
    setCurrentQuestion(0);
    setUserAnswers({});
    setShowResult(false);
    setScore(0);
    setTimeLeft(600);
    setTestStarted(false);
    setQuestions([]);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (showResult) {
    const percentage = Math.round((score / questions.length) * 100);
    const passed = percentage >= 60;

    return (
      <div className="min-h-screen bg-gradient-to-br from-secondary-900 via-primary-800 to-secondary-800 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-secondary-800/90 backdrop-blur-sm rounded-2xl shadow-2xl border border-secondary-700/50 p-8 text-center">
            <div className="mb-8">
              {passed ? (
                <Trophy className="w-20 h-20 text-accent-400 mx-auto mb-4" />
              ) : (
                <XCircle className="w-20 h-20 text-red-400 mx-auto mb-4" />
              )}
              <h1 className="text-4xl font-bold text-white mb-2">
                {passed ? 'Congratulations!' : 'Keep Trying!'}
              </h1>
              <p className="text-white/70 text-lg">
                {selectedSubject?.name} - {selectedSet?.name}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-primary-800/50 rounded-xl p-6">
                <div className="text-3xl font-bold text-accent-400">{score}</div>
                <div className="text-white/70">Correct Answers</div>
              </div>
              <div className="bg-primary-800/50 rounded-xl p-6">
                <div className="text-3xl font-bold text-accent-400">{percentage}%</div>
                <div className="text-white/70">Score</div>
              </div>
              <div className="bg-primary-800/50 rounded-xl p-6">
                <div className="text-3xl font-bold text-accent-400">{questions.length}</div>
                <div className="text-white/70">Total Questions</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={resetTest}
                className="bg-accent-500 text-black px-8 py-3 rounded-xl font-medium hover:bg-accent-600 transition-colors flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-5 h-5" />
                Take Another Test
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (testStarted && questions.length > 0) {
    const currentQ = questions[currentQuestion];
    const progress = ((currentQuestion + 1) / questions.length) * 100;

    return (
      <div className="min-h-screen bg-gradient-to-br from-secondary-900 via-primary-800 to-secondary-800 p-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="bg-secondary-800/90 backdrop-blur-sm rounded-2xl shadow-lg border border-secondary-700/50 p-6 mb-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <div>
                <h1 className="text-2xl font-bold text-white">{selectedSubject?.name}</h1>
                <p className="text-white/70">{selectedSet?.name} - Question {currentQuestion + 1} of {questions.length}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-accent-400">
                  <Clock className="w-5 h-5" />
                  <span className="font-mono text-lg">{formatTime(timeLeft)}</span>
                </div>
                <button
                  onClick={() => playSound('click')}
                  className="p-2 bg-primary-700 rounded-lg hover:bg-primary-600 transition-colors"
                >
                  <Volume2 className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="mt-4">
              <div className="w-full bg-secondary-700 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-accent-400 to-accent-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Question */}
          <div className="bg-secondary-800/90 backdrop-blur-sm rounded-2xl shadow-lg border border-secondary-700/50 p-8 mb-6">
            <h2 className="text-xl font-semibold text-white mb-6">
              {currentQ?.question}
            </h2>

            <div className="space-y-4">
              {currentQ?.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(currentQuestion, index)}
                  className={`w-full p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                    userAnswers[currentQuestion] === index
                      ? 'border-accent-500 bg-accent-500/20 text-white'
                      : 'border-secondary-600 bg-secondary-700/50 text-white/90 hover:border-accent-400 hover:bg-accent-500/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      userAnswers[currentQuestion] === index
                        ? 'border-accent-500 bg-accent-500'
                        : 'border-secondary-500'
                    }`}>
                      {userAnswers[currentQuestion] === index && (
                        <CheckCircle className="w-4 h-4 text-black" />
                      )}
                    </div>
                    <span className="font-medium">{String.fromCharCode(65 + index)}.</span>
                    <span>{option}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="bg-secondary-800/90 backdrop-blur-sm rounded-2xl shadow-lg border border-secondary-700/50 p-6">
            <div className="flex justify-between items-center">
              <button
                onClick={prevQuestion}
                disabled={currentQuestion === 0}
                className="px-6 py-3 bg-secondary-700 text-white rounded-xl hover:bg-secondary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>

              <div className="flex gap-2">
                {questions.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentQuestion(index)}
                    className={`w-10 h-10 rounded-lg font-medium transition-colors ${
                      index === currentQuestion
                        ? 'bg-accent-500 text-black'
                        : userAnswers[index] !== undefined
                        ? 'bg-green-600 text-white'
                        : 'bg-secondary-700 text-white hover:bg-secondary-600'
                    }`}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>

              {currentQuestion === questions.length - 1 ? (
                <button
                  onClick={handleSubmitTest}
                  className="px-6 py-3 bg-accent-500 text-black rounded-xl hover:bg-accent-600 transition-colors font-medium"
                >
                  Submit Test
                </button>
              ) : (
                <button
                  onClick={nextQuestion}
                  className="px-6 py-3 bg-accent-500 text-black rounded-xl hover:bg-accent-600 transition-colors font-medium"
                >
                  Next
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-900 via-primary-800 to-secondary-800 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-accent-400 to-accent-500 bg-clip-text text-transparent mb-4">
            MCQ Test Center
          </h1>
          <p className="text-xl text-white/80 max-w-3xl mx-auto">
            Choose your subject and test your knowledge with our comprehensive MCQ tests. 
            Each subject has 10 sets with 20 questions each.
          </p>
        </div>

        {!selectedSubject ? (
          /* Subject Selection */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {subjects.map((subject) => (
              <div
                key={subject.id}
                onClick={() => setSelectedSubject(subject)}
                className="bg-secondary-800/90 backdrop-blur-sm rounded-2xl shadow-lg border border-secondary-700/50 p-8 cursor-pointer hover:scale-105 transition-all duration-300 hover:shadow-2xl"
              >
                <div className={`w-20 h-20 bg-gradient-to-br ${subject.color} rounded-2xl flex items-center justify-center mx-auto mb-6 text-3xl`}>
                  {subject.icon}
                </div>
                <h3 className="text-2xl font-bold text-white text-center mb-4">
                  {subject.name}
                </h3>
                <div className="text-center space-y-2">
                  <div className="flex items-center justify-center gap-2 text-accent-400">
                    <BookOpen className="w-5 h-5" />
                    <span>10 Test Sets</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-accent-400">
                    <Award className="w-5 h-5" />
                    <span>20 Questions Each</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Set Selection */
          <div>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-white">
                {selectedSubject.name} - Choose Test Set
              </h2>
              <button
                onClick={() => setSelectedSubject(null)}
                className="px-6 py-3 bg-secondary-700 text-white rounded-xl hover:bg-secondary-600 transition-colors"
              >
                Back to Subjects
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
              {selectedSubject.sets.map((set) => (
                <div
                  key={set.id}
                  onClick={() => startTest(selectedSubject, set)}
                  className="bg-secondary-800/90 backdrop-blur-sm rounded-2xl shadow-lg border border-secondary-700/50 p-6 cursor-pointer hover:scale-105 transition-all duration-300 hover:shadow-2xl"
                >
                  <div className="text-center">
                    <div className={`w-16 h-16 bg-gradient-to-br ${selectedSubject.color} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                      <Play className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">
                      {set.name}
                    </h3>
                    <p className={`text-sm font-medium mb-4 ${
                      set.difficulty === 'Easy' ? 'text-green-400' :
                      set.difficulty === 'Medium' ? 'text-yellow-400' : 'text-red-400'
                    }`}>
                      {set.difficulty}
                    </p>
                    <div className="space-y-2 text-sm text-white/70">
                      <div className="flex items-center justify-center gap-2">
                        <Clock className="w-4 h-4" />
                        <span>10 minutes</span>
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        <Award className="w-4 h-4" />
                        <span>20 questions</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Testimonials;
