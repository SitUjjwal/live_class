import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Eye, EyeOff, User, Lock, BookOpen } from 'lucide-react';

const TeacherLogin = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login, dispatch } = useAuth();
  const navigate = useNavigate();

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

    try {
      // Check for default teacher credentials
      if (formData.email === 'teacher@sharanstudy.com' && formData.password === 'teacher123') {
        const teacherUser = {
          id: 'teacher-default',
          name: 'Teacher Demo',
          email: 'teacher@sharanstudy.com',
          role: 'teacher',
          avatar: null
        };

        // Store teacher token and user data
        localStorage.setItem('token', 'teacher-token-default');
        localStorage.setItem('user', JSON.stringify(teacherUser));

        // Update auth context - simulate login for teacher
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: {
            user: teacherUser,
            token: 'teacher-token-default'
          }
        });
        
        navigate('/teacher/dashboard');
        return;
      }

      // Check for registered teacher credentials
      const storedTeachers = JSON.parse(localStorage.getItem('teachers') || '[]');
      const teacher = storedTeachers.find(t => t.email === formData.email && t.password === formData.password);

      if (teacher) {
        const teacherUser = {
          id: teacher.id,
          name: teacher.name,
          email: teacher.email,
          role: 'teacher',
          avatar: null
        };

        localStorage.setItem('token', `teacher-token-${teacher.id}`);
        localStorage.setItem('user', JSON.stringify(teacherUser));

        // Update auth context - simulate login for registered teacher
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: {
            user: teacherUser,
            token: `teacher-token-${teacher.id}`
          }
        });
        
        navigate('/teacher/dashboard');
      } else {
        setError('Invalid email or password');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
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
              Teacher Login
            </h1>
            <p className="text-white/70">Access your teaching dashboard</p>
          </div>

          {/* Default Credentials Info */}
          <div className="bg-primary-800/50 rounded-lg p-4 mb-6 border border-primary-700/50">
            <h3 className="text-sm font-semibold text-accent-400 mb-2">Demo Credentials:</h3>
            <p className="text-xs text-white/80">Email: teacher@Vision Tech.com</p>
            <p className="text-xs text-white/80">Password: teacher123</p>
          </div>

          {error && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 mb-6">
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-white/90 mb-2">
                Email Address
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5" />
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
                Password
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
                  placeholder="Enter your password"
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

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 px-4 rounded-xl font-medium transition-all duration-300 ${
                loading
                  ? 'bg-secondary-600 cursor-not-allowed'
                  : 'bg-gradient-to-r from-accent-500 to-accent-600 hover:from-accent-600 hover:to-accent-700 text-black shadow-lg hover:shadow-xl'
              }`}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-white/70">
              Don't have a teacher account?{' '}
              <Link
                to="/teacher/register"
                className="text-accent-400 hover:text-accent-300 font-medium transition-colors"
              >
                Register here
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

export default TeacherLogin;
