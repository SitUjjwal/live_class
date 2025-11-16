import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, Mail, Phone, Lock, BookOpen } from 'lucide-react';

const TeacherRegister = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    teacherKey: '',
    subject: 'english'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const subjects = [
    { value: 'english', label: 'English Language' },
    { value: 'grammar', label: 'English Grammar' },
    { value: 'speaking', label: 'Speaking Skills' },
    { value: 'writing', label: 'Writing Skills' },
    { value: 'pronunciation', label: 'Pronunciation' }
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    if (formData.teacherKey !== 'SHARAN_TEACHER_2024') {
      setError('Invalid teacher registration key');
      setLoading(false);
      return;
    }

    try {
      // Create new teacher
      const newTeacher = {
        id: Date.now().toString(),
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        subject: formData.subject,
        createdAt: new Date().toISOString()
      };

      // Store in localStorage
      const existingTeachers = JSON.parse(localStorage.getItem('teachers') || '[]');
      
      // Check if email already exists
      if (existingTeachers.some(teacher => teacher.email === formData.email)) {
        setError('Email already registered');
        setLoading(false);
        return;
      }

      existingTeachers.push(newTeacher);
      localStorage.setItem('teachers', JSON.stringify(existingTeachers));

      // Auto-login after registration
      const teacherUser = {
        id: newTeacher.id,
        name: newTeacher.name,
        email: newTeacher.email,
        role: 'teacher',
        subject: newTeacher.subject,
        avatar: null
      };

      localStorage.setItem('token', `teacher-token-${newTeacher.id}`);
      localStorage.setItem('user', JSON.stringify(teacherUser));

      navigate('/teacher/dashboard');
    } catch (err) {
      setError('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-900 via-primary-800 to-secondary-800 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-secondary-800/90 backdrop-blur-sm rounded-2xl shadow-2xl border border-secondary-700/50 p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-accent-400 to-accent-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-8 h-8 text-black" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-accent-400 to-accent-500 bg-clip-text text-transparent mb-2">
              Teacher Registration
            </h1>
            <p className="text-white/70">Join our teaching community</p>
          </div>

          {/* Registration Key Info */}
          <div className="bg-primary-800/50 rounded-lg p-4 mb-6 border border-primary-700/50">
            <h3 className="text-sm font-semibold text-accent-400 mb-2">Registration Key Required:</h3>
            <p className="text-xs text-white/80">Contact admin for teacher registration key</p>
          </div>

          {error && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 mb-6">
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-white/90 mb-2">
                Full Name *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5" />
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent bg-secondary-700/50 text-white placeholder-white/60"
                  placeholder="Enter your full name"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/90 mb-2">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5" />
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent bg-secondary-700/50 text-white placeholder-white/60"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/90 mb-2">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5" />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent bg-secondary-700/50 text-white placeholder-white/60"
                  placeholder="Enter your phone number"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/90 mb-2">
                Subject Specialization *
              </label>
              <select
                name="subject"
                required
                value={formData.subject}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent bg-secondary-700/50 text-white"
              >
                {subjects.map(subject => (
                  <option key={subject.value} value={subject.value}>
                    {subject.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/90 mb-2">
                Teacher Registration Key *
              </label>
              <input
                type="text"
                name="teacherKey"
                required
                value={formData.teacherKey}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent bg-secondary-700/50 text-white placeholder-white/60"
                placeholder="Enter registration key"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white/90 mb-2">
                Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-10 pr-12 py-3 border border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent bg-secondary-700/50 text-white placeholder-white/60"
                  placeholder="Create password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/60 hover:text-white/80"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/90 mb-2">
                Confirm Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="w-full pl-10 pr-12 py-3 border border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent bg-secondary-700/50 text-white placeholder-white/60"
                  placeholder="Confirm password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/60 hover:text-white/80"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 px-4 rounded-xl font-medium transition-all duration-300 ${
                loading
                  ? 'bg-secondary-600 cursor-not-allowed'
                  : 'bg-gradient-to-r from-accent-500 to-accent-600 hover:from-accent-600 hover:to-accent-700 text-black shadow-lg hover:shadow-xl'
              }`}
            >
              {loading ? 'Creating Account...' : 'Create Teacher Account'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-white/70">
              Already have a teacher account?{' '}
              <Link
                to="/teacher/login"
                className="text-accent-400 hover:text-accent-300 font-medium transition-colors"
              >
                Sign in here
              </Link>
            </p>
          </div>

          <div className="mt-6 text-center">
            <Link
              to="/"
              className="text-white/60 hover:text-white/80 text-sm transition-colors"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherRegister;
