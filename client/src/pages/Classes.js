import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import { 
  Search, 
  Filter, 
  Calendar, 
  Clock, 
  Users, 
  Star,
  Play,
  BookOpen,
  User,
  MapPin
} from 'lucide-react';
import LoadingSpinner from '../components/UI/LoadingSpinner';

const Classes = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    subject: searchParams.get('subject') || '',
    status: searchParams.get('status') || '',
    isPublic: searchParams.get('isPublic') || ''
  });
  const [showFilters, setShowFilters] = useState(false);

  // Fetch classes
  const { data: classesData, isLoading, error } = useQuery(
    ['classes', filters],
    async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      
      const response = await axios.get(`/api/classes?${params.toString()}`);
      return response.data;
    },
    {
      keepPreviousData: true
    }
  );

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    
    // Update URL params
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    setSearchParams(params);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    handleFilterChange('search', filters.search);
  };

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science',
    'English', 'History', 'Geography', 'Economics', 'Business Studies'
  ];

  if (isLoading) {
    return <LoadingSpinner text="Loading classes..." />;
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="text-error-600">Failed to load classes</p>
      </div>
    );
  }

  const classes = classesData?.classes || [];
  const pagination = classesData?.pagination || {};

  const handleJoinClass = (classId) => {
    // Navigate to class room or handle join logic
    console.log('Joining class:', classId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-4">Browse Classes</h1>
          <p className="text-white/80">
            Discover live classes from expert teachers around the world
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-secondary-200">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search Bar */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-accent-500 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search classes..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500 transition-all duration-200"
                />
              </div>
            </div>

            {/* Filter Button */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="border-2 border-accent-500 text-accent-600 px-6 py-3 rounded-lg font-semibold hover:bg-accent-50 transition-colors flex items-center"
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
            </button>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-4 border-t border-secondary-200">
              <div>
                <label className="form-label">Subject</label>
                <select
                  value={filters.subject}
                  onChange={(e) => handleFilterChange('subject', e.target.value)}
                  className="form-input"
                >
                  <option value="">All Subjects</option>
                  {subjects.map(subject => (
                    <option key={subject} value={subject}>{subject}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Status</label>
                <select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className="form-input"
                >
                  <option value="">All Status</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="live">Live Now</option>
                  <option value="ended">Completed</option>
                </select>
              </div>

              <div>
                <label className="form-label">Availability</label>
                <select
                  value={filters.isPublic}
                  onChange={(e) => handleFilterChange('isPublic', e.target.value)}
                  className="form-input"
                >
                  <option value="">All Classes</option>
                  <option value="true">Public Classes</option>
                  <option value="false">Private Classes</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        {isLoading ? (
          <LoadingSpinner text="Loading classes..." />
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-white mb-4">Failed to load classes</p>
            <button 
              onClick={() => window.location.reload()}
              className="bg-accent-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-accent-600 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : classes.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-white/60 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">
              No classes found
            </h3>
            <p className="text-white/80 mb-6">
              Try adjusting your search criteria or check back later for new classes.
            </p>
            <Link to="/create-class" className="bg-gradient-to-r from-accent-500 to-accent-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-accent-600 hover:to-accent-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
              Create a Class
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map((classItem) => (
              <div key={classItem._id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow border border-secondary-200">
                {/* Class Header */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-primary-900 mb-2">
                        {classItem.title}
                      </h3>
                      <p className="text-primary-700 text-sm line-clamp-2">
                        {classItem.description}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      classItem.status === 'live' 
                        ? 'bg-success-100 text-success-800'
                        : classItem.status === 'scheduled'
                        ? 'bg-accent-100 text-accent-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {classItem.status}
                    </span>
                  </div>

                  {/* Class Meta */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-primary-700 text-sm">
                      <User className="w-4 h-4 mr-2" />
                      <span>{classItem.teacher?.name || 'Unknown Teacher'}</span>
                    </div>
                    
                    <div className="flex items-center text-primary-700 text-sm">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span>
                        {new Date(classItem.scheduledAt).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <div className="flex items-center text-primary-700 text-sm">
                      <Clock className="w-4 h-4 mr-2" />
                      <span>
                        {new Date(classItem.scheduledAt).toLocaleTimeString()}
                      </span>
                    </div>
                    
                    <div className="flex items-center text-primary-700 text-sm">
                      <Users className="w-4 h-4 mr-2" />
                      <span>
                        {classItem.students?.length || 0} / {classItem.maxStudents || '∞'} students
                      </span>
                    </div>
                  </div>

                  {/* Tags */}
                  {classItem.tags && classItem.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {classItem.tags.slice(0, 3).map((tag, index) => (
                        <span 
                          key={index}
                          className="px-2 py-1 bg-accent-100 text-accent-700 text-xs rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                      {classItem.tags.length > 3 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                          +{classItem.tags.length - 3} more
                        </span>
                      )}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex space-x-2 mt-4">
                    <button
                      onClick={() => handleJoinClass(classItem._id)}
                      className="btn-primary flex-1"
                    >
                      {classItem.status === 'live' ? 'Join Now' : 'Join Class'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {classes.length > 0 && pagination.pages > 1 && (
          <div className="flex items-center justify-center space-x-2 mt-8">
            <button
              disabled={pagination.current === 1}
              className="px-3 py-2 border border-secondary-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-secondary-50"
            >
              Previous
            </button>
            
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                className={`px-3 py-2 border rounded-lg ${
                  page === pagination.current
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'border-secondary-300 hover:bg-secondary-50'
                }`}
              >
                {page}
              </button>
            ))}
            
            <button
              disabled={pagination.current === pagination.pages}
              className="px-3 py-2 border border-secondary-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-secondary-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Classes;
