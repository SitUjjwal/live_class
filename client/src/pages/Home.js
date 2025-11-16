import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Video,
  Users,
  MessageCircle,
  Calendar,
  BookOpen,
  Award,
  TrendingUp,
  Star,
  ArrowRight,
  CheckCircle,
  Clock,
  Play,
  User
} from 'lucide-react';

const Home = () => {
  const { user } = useAuth();

  const courses = [
    {
      id: 1,
      title: '30 Days Basic English Challenge',
      subtitle: 'Complete FREE Course',
      price: 0,
      originalPrice: 999,
      discount: '100% OFF',
      duration: '30 Days',
      level: 'Beginner',
      instructor: 'Expert Faculty',
      image: '/api/placeholder/300/200',
      features: [
        '30 Days structured video lessons',
        'Daily live sessions with English',
        'Bonus grammar & vocab',
        'Structured friendly approach'
      ]
    },
    {
      id: 2,
      title: 'Premium Spoken English Course',
      subtitle: 'English as 2nd Language',
      price: 2509,
      originalPrice: 5000,
      discount: '49.90% OFF',
      duration: '6 Months',
      level: 'Intermediate',
      instructor: 'Tech Instructor',
      image: '/api/placeholder/300/200',
      features: [
        'Basic English & Advanced Grammar',
        'Live class, Weekly Schedule',
        'Live Test, Weekly Schedule',
        'Comprehensive English Support'
      ]
    },
    {
      id: 3,
      title: 'Basic Spoken English Course',
      subtitle: 'LEVEL 1',
      price: 1209,
      originalPrice: 2400,
      discount: '49.90% OFF',
      duration: '3 Months',
      level: 'Beginner',
      instructor: 'Database Expert',
      image: '/api/placeholder/300/200',
      features: [
        'Daily Live Classes',
        '30+ Live Practice Sessions',
        'Grammar Support',
        '24/7 Practice Support'
      ]
    },
    {
      id: 4,
      title: 'Personal English Course',
      subtitle: 'One-on-One Sessions',
      price: 6009,
      originalPrice: 10000,
      discount: '39.90% OFF',
      duration: '1 Month',
      level: 'Advanced',
      instructor: 'Personal Tutor',
      image: '/api/placeholder/300/200',
      features: [
        'Personal 1-on-1 Sessions',
        'Customized Learning Plan',
        'Flexible Schedule',
        'Premium Support'
      ]
    }
  ];

  const stats = [
    { number: '10,000+', label: 'Active Students' },
    { number: '500+', label: 'Expert Teachers' },
    { number: '1,000+', label: 'Live Classes Daily' },
    { number: '98%', label: 'Satisfaction Rate' }
  ];

  const features = [
    {
      icon: Video,
      title: 'HD Video Conferencing',
      description: 'Crystal clear video and audio quality for seamless learning experience'
    },
    {
      icon: MessageCircle,
      title: 'Real-time Chat',
      description: 'Interactive chat system with file sharing and emoji support'
    },
    {
      icon: Users,
      title: 'Class Management',
      description: 'Organize students, track attendance, and manage class schedules'
    },
    {
      icon: BookOpen,
      title: 'Resource Library',
      description: 'Upload and share study materials, recordings, and assignments'
    },
    {
      icon: Star,
      title: 'Interactive Tools',
      description: 'Whiteboard, polls, quizzes, and collaborative features'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-gradient-to-r from-primary-900 to-secondary-900 shadow-lg border-b border-secondary-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-accent-500 rounded-full flex items-center justify-center">
                <span className="text-black font-bold text-sm">SS</span>
              </div>
              <span className="text-xl font-bold text-white">Vision Tech</span>
            </div>
            
            <div className="flex items-center space-x-8">
              <Link to="/" className="text-white/90 hover:text-accent-400 font-medium transition-colors">Home</Link>
              <Link to="/courses" className="text-white/90 hover:text-accent-400 font-medium transition-colors">Courses</Link>
              <Link to="/tests" className="text-white/90 hover:text-accent-400 font-medium transition-colors">Free Tests</Link>
              <Link to="/testimonials" className="text-white/90 hover:text-accent-400 font-medium transition-colors">Testimonials</Link>
              <Link to="/contact" className="text-white/90 hover:text-accent-400 font-medium transition-colors">Contact</Link>
              
              {user ? (
                <Link to="/dashboard" className="bg-accent-500 text-black px-6 py-2 rounded-lg font-medium hover:bg-accent-600 transition-colors">
                  Dashboard
                </Link>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link to="/login" className="bg-accent-500 text-black px-6 py-2 rounded-lg font-medium hover:bg-accent-600 transition-colors">
                    Login
                  </Link>
                  <Link to="/teacher/login" className="bg-blue-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-600 transition-colors text-sm">
                    Teacher
                  </Link>
                  <Link to="/admin/login" className="bg-red-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-600 transition-colors text-sm">
                    Admin
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-primary-900 via-primary-800 to-primary-700 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-900/90 to-accent-500/20"></div>
        <div className="relative max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="text-left">
              <h1 className="text-5xl md:text-6xl font-bold mb-6">
                <span className="text-accent-500">India's No.1</span><br/>
                <span className="text-white">Vision Tech</span>
                <span className="text-accent-500"> Institute</span>
              </h1>
              <p className="text-xl text-white/90 mb-8 max-w-2xl">
                "Join the institute that helped thousands of students speak confidently in interviews, meetings, and daily life."
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/register"
                  className="bg-accent-500 text-white px-8 py-4 rounded-lg font-semibold hover:bg-accent-600 transition-colors text-center"
                >
                  Start Free Trial
                </Link>
                <Link
                  to="/courses"
                  className="bg-primary-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-primary-700 transition-colors text-center border border-white/20"
                >
                  View All Courses
                </Link>
              </div>
            </div>
            
            {/* Right Content - Instructor Image Placeholder */}
            <div className="relative">
              <div className="bg-gradient-to-br from-accent-400 to-accent-600 rounded-2xl p-8 text-center">
                <div className="w-48 h-48 mx-auto bg-black/20 rounded-full flex items-center justify-center mb-4">
                  <User className="w-24 h-24 text-black" />
                </div>
                <div className="text-black">
                  <h3 className="text-xl font-bold mb-2">VISION TECH</h3>
                  <p className="text-sm opacity-80">Connecting World......</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hero Image/Demo */}
      <div className="mt-16 relative">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg h-32 flex items-center justify-center border border-primary-300">
              <Video className="w-8 h-8 text-primary-700" />
            </div>
            <div className="bg-gradient-to-br from-secondary-100 to-secondary-200 rounded-lg h-32 flex items-center justify-center border border-secondary-300">
              <Users className="w-8 h-8 text-secondary-700" />
            </div>
            <div className="bg-gradient-to-br from-accent-100 to-accent-200 rounded-lg h-32 flex items-center justify-center border border-accent-400">
              <MessageCircle className="w-8 h-8 text-accent-800" />
            </div>
          </div>
          <div className="mt-4 text-center">
            <p className="text-primary-700 font-medium">Live Interactive Classroom Experience</p>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary-600 mb-2">
                  {stat.number}
                </div>
                <div className="text-secondary-600 font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Courses Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-primary-900 mb-4">
              "Start Your English Speaking Journey Today!"
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {courses.map((course) => (
              <div key={course.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow border border-gray-200">
                {/* Course Image */}
                <div className="relative h-48 bg-gradient-to-r from-accent-400 to-accent-600 flex items-center justify-center">
                  <div className="text-center text-white">
                    <BookOpen className="w-16 h-16 mx-auto mb-2" />
                    <div className="text-sm font-medium">{course.level}</div>
                  </div>
                  {course.discount && (
                    <div className="absolute top-3 right-3 bg-red-500 text-white px-2 py-1 rounded text-xs font-bold">
                      {course.discount}
                    </div>
                  )}
                </div>
                
                {/* Course Content */}
                <div className="p-6">
                  <h3 className="text-lg font-bold text-primary-900 mb-2">
                    {course.title}
                  </h3>
                  <p className="text-sm text-secondary-600 mb-4">
                    {course.subtitle}
                  </p>
                  
                  {/* Course Features */}
                  <ul className="space-y-1 mb-4">
                    {course.features.slice(0, 3).map((feature, idx) => (
                      <li key={idx} className="text-xs text-secondary-600 flex items-center">
                        <CheckCircle className="w-3 h-3 text-green-500 mr-2 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  
                  {/* Course Meta */}
                  <div className="flex items-center justify-between text-xs text-secondary-500 mb-4">
                    <div className="flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      {course.duration}
                    </div>
                    <div className="flex items-center">
                      <User className="w-3 h-3 mr-1" />
                      {course.instructor}
                    </div>
                  </div>
                  
                  {/* Price */}
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <span className="text-2xl font-bold text-primary-900">
                        ₹{course.price === 0 ? '0' : course.price.toLocaleString()}
                      </span>
                      {course.originalPrice > course.price && (
                        <span className="text-sm text-secondary-500 line-through ml-2">
                          ₹{course.originalPrice.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  {/* Buy Button */}
                  <Link
                    to={`/course/${course.id}`}
                    className="w-full bg-accent-500 text-white py-3 px-4 rounded-lg font-semibold hover:bg-accent-600 transition-colors text-center block"
                  >
                    {course.price === 0 ? 'Enroll Free' : 'Buy Now'}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-secondary-900 mb-4">
              Everything You Need for Online Learning
            </h2>
            <p className="text-xl text-secondary-600 max-w-2xl mx-auto">
              Our platform provides all the tools and features needed for effective online education
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="card card-hover">
                  <div className="w-12 h-12 bg-gradient-to-br from-accent-100 to-accent-200 rounded-lg flex items-center justify-center mb-4 border border-accent-400">
                    <Icon className="w-6 h-6 text-accent-800" />
                  </div>
                  <h3 className="text-xl font-semibold text-secondary-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-secondary-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-900 via-secondary-900 to-primary-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              <span className="text-white">Learn </span><span className="text-accent-400">Live</span><span className="text-white">, Learn </span><span className="text-accent-400">Better</span>
            </h1>
            <p className="text-xl text-white/90 mb-8 max-w-3xl mx-auto">
              Join interactive live classes with expert teachers. Experience real-time learning with video, chat, and collaborative tools.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="bg-gradient-to-r from-primary-500 to-primary-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-primary-600 hover:to-primary-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              >
                Start Learning Today
              </Link>
              <Link
                to="/login"
                className="bg-gradient-to-r from-accent-500 to-accent-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-accent-600 hover:to-accent-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              >
                Login to Your Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-white/80">
            2025 VISION TECH . All rights reserved. | Empowering English Learning Journey
          </p>
        </div>
      </footer>

    </div>
  );
};

export default Home;
