import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Users,
  Clock,
  Calendar,
  BookOpen,
  Star,
  Eye,
  Play,
  Download,
  Upload
} from 'lucide-react';

const Courses = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    category: 'english',
    level: 'beginner',
    duration: '',
    price: '',
    image: null,
    syllabus: ''
  });

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'english', label: 'English Language' },
    { value: 'speaking', label: 'Speaking Skills' },
    { value: 'grammar', label: 'Grammar' },
    { value: 'writing', label: 'Writing Skills' },
    { value: 'pronunciation', label: 'Pronunciation' },
    { value: 'business', label: 'Business English' }
  ];

  const levels = [
    { value: 'beginner', label: 'Beginner' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'advanced', label: 'Advanced' },
    { value: 'expert', label: 'Expert' }
  ];

  // Mock data - replace with actual API calls
  useEffect(() => {
    const mockCourses = [
      {
        id: 1,
        title: 'English Grammar Fundamentals',
        description: 'Master the basics of English grammar with comprehensive lessons and practice exercises.',
        category: 'grammar',
        level: 'beginner',
        duration: '8 weeks',
        price: 2999,
        students: 156,
        rating: 4.8,
        image: '/api/placeholder/300/200',
        instructor: 'Teacher Jane',
        createdAt: '2024-01-15',
        status: 'active'
      },
      {
        id: 2,
        title: 'Advanced Speaking Skills',
        description: 'Improve your English speaking confidence with interactive sessions and real-world practice.',
        category: 'speaking',
        level: 'advanced',
        duration: '12 weeks',
        price: 4999,
        students: 89,
        rating: 4.9,
        image: '/api/placeholder/300/200',
        instructor: 'Teacher Mike',
        createdAt: '2024-01-20',
        status: 'active'
      },
      {
        id: 3,
        title: 'Business English Mastery',
        description: 'Professional English communication for workplace success and career advancement.',
        category: 'business',
        level: 'intermediate',
        duration: '10 weeks',
        price: 3999,
        students: 234,
        rating: 4.7,
        image: '/api/placeholder/300/200',
        instructor: 'Teacher Sarah',
        createdAt: '2024-01-25',
        status: 'active'
      }
    ];
    setCourses(mockCourses);
    setFilteredCourses(mockCourses);
  }, []);

  // Filter and search functionality
  useEffect(() => {
    let filtered = courses;

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(course => course.category === selectedCategory);
    }

    if (searchTerm) {
      filtered = filtered.filter(course =>
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredCourses(filtered);
  }, [courses, selectedCategory, searchTerm]);

  const handleCreateCourse = (e) => {
    e.preventDefault();
    
    const newCourse = {
      id: Date.now(),
      ...courseForm,
      students: 0,
      rating: 0,
      instructor: user?.name || 'Admin',
      createdAt: new Date().toISOString().split('T')[0],
      status: 'active',
      image: '/api/placeholder/300/200'
    };

    if (editingCourse) {
      setCourses(courses.map(course => 
        course.id === editingCourse.id ? { ...newCourse, id: editingCourse.id } : course
      ));
      setEditingCourse(null);
    } else {
      setCourses([newCourse, ...courses]);
    }

    setShowCreateModal(false);
    setCourseForm({
      title: '',
      description: '',
      category: 'english',
      level: 'beginner',
      duration: '',
      price: '',
      image: null,
      syllabus: ''
    });
  };

  const handleEditCourse = (course) => {
    setEditingCourse(course);
    setCourseForm({
      title: course.title,
      description: course.description,
      category: course.category,
      level: course.level,
      duration: course.duration,
      price: course.price.toString(),
      image: null,
      syllabus: course.syllabus || ''
    });
    setShowCreateModal(true);
  };

  const handleDeleteCourse = (courseId) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      setCourses(courses.filter(course => course.id !== courseId));
    }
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
                Courses
              </h1>
              <p className="text-white/80">Discover and manage English learning courses</p>
            </div>
            {canManage && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-gradient-to-r from-accent-500 to-accent-600 text-black px-6 py-3 rounded-xl font-medium hover:from-accent-600 hover:to-accent-700 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center space-x-2"
              >
                <Plus className="w-5 h-5" />
                <span>Create Course</span>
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
                  placeholder="Search courses..."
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

        {/* Courses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCourses.map((course) => (
            <div key={course.id} className="bg-secondary-800/90 backdrop-blur-sm rounded-2xl shadow-lg border border-secondary-700/50 overflow-hidden hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <div className="relative">
                <div className="w-full h-48 bg-gradient-to-br from-primary-700 to-secondary-700 flex items-center justify-center">
                  <BookOpen className="w-16 h-16 text-accent-400" />
                </div>
                <div className="absolute top-4 right-4">
                  <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                    course.level === 'beginner' ? 'bg-green-100 text-green-800' :
                    course.level === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                    course.level === 'advanced' ? 'bg-orange-100 text-orange-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {course.level}
                  </span>
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-xl font-bold text-white line-clamp-2">{course.title}</h3>
                  {canManage && (
                    <div className="flex space-x-1 ml-2">
                      <button
                        onClick={() => handleEditCourse(course)}
                        className="p-1 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteCourse(course.id)}
                        className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                <p className="text-white/70 text-sm mb-4 line-clamp-3">{course.description}</p>

                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between text-sm text-white/60">
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      <span>{course.duration}</span>
                    </div>
                    <div className="flex items-center">
                      <Users className="w-4 h-4 mr-1" />
                      <span>{course.students} students</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-white/60">
                    <div className="flex items-center">
                      <Star className="w-4 h-4 mr-1 text-accent-400 fill-current" />
                      <span>{course.rating || 'New'}</span>
                    </div>
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      <span>{course.createdAt}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold text-accent-400">
                    ₹{course.price}
                  </div>
                  <div className="flex space-x-2">
                    <button className="bg-gradient-to-r from-primary-600 to-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:from-primary-700 hover:to-primary-800 transition-all duration-300 flex items-center space-x-1">
                      <Eye className="w-4 h-4" />
                      <span>View</span>
                    </button>
                    {canManage && (
                      <button className="bg-gradient-to-r from-accent-500 to-accent-600 text-black px-4 py-2 rounded-lg text-sm font-medium hover:from-accent-600 hover:to-accent-700 transition-all duration-300 flex items-center space-x-1">
                        <Play className="w-4 h-4" />
                        <span>Manage</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredCourses.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-white/40 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">No courses found</h3>
            <p className="text-white/70">Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>

      {/* Create/Edit Course Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-secondary-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-secondary-700">
            <div className="p-8">
              <h3 className="text-2xl font-bold text-white mb-6">
                {editingCourse ? 'Edit Course' : 'Create New Course'}
              </h3>
              
              <form onSubmit={handleCreateCourse} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white/90 mb-2">
                      Course Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={courseForm.title}
                      onChange={(e) => setCourseForm({...courseForm, title: e.target.value})}
                      className="w-full px-4 py-3 border border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent bg-secondary-700/50 text-white placeholder-white/60"
                      placeholder="Enter course title"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white/90 mb-2">
                      Category *
                    </label>
                    <select
                      value={courseForm.category}
                      onChange={(e) => setCourseForm({...courseForm, category: e.target.value})}
                      className="w-full px-4 py-3 border border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent bg-secondary-700/50 text-white"
                    >
                      {categories.slice(1).map(category => (
                        <option key={category.value} value={category.value}>
                          {category.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    required
                    value={courseForm.description}
                    onChange={(e) => setCourseForm({...courseForm, description: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
                    rows="4"
                    placeholder="Enter course description"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Level *
                    </label>
                    <select
                      value={courseForm.level}
                      onChange={(e) => setCourseForm({...courseForm, level: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
                    >
                      {levels.map(level => (
                        <option key={level.value} value={level.value}>
                          {level.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Duration *
                    </label>
                    <input
                      type="text"
                      required
                      value={courseForm.duration}
                      onChange={(e) => setCourseForm({...courseForm, duration: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
                      placeholder="e.g., 8 weeks"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      value={courseForm.price}
                      onChange={(e) => setCourseForm({...courseForm, price: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
                      placeholder="2999"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Course Image
                  </label>
                  <input
                    type="file"
                    onChange={(e) => setCourseForm({...courseForm, image: e.target.files[0]})}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
                    accept="image/*"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Syllabus
                  </label>
                  <textarea
                    value={courseForm.syllabus}
                    onChange={(e) => setCourseForm({...courseForm, syllabus: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
                    rows="4"
                    placeholder="Enter course syllabus and topics"
                  />
                </div>

                <div className="flex justify-end space-x-4 pt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false);
                      setEditingCourse(null);
                      setCourseForm({
                        title: '',
                        description: '',
                        category: 'english',
                        level: 'beginner',
                        duration: '',
                        price: '',
                        image: null,
                        syllabus: ''
                      });
                    }}
                    className="px-6 py-3 text-white/70 hover:text-white font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-gradient-to-r from-accent-500 to-accent-600 text-black px-8 py-3 rounded-xl font-medium hover:from-accent-600 hover:to-accent-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    {editingCourse ? 'Update Course' : 'Create Course'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Courses;
