import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import { 
  Search, 
  Filter, 
  Star, 
  Users, 
  BookOpen, 
  MapPin,
  User,
  Heart,
  MessageCircle
} from 'lucide-react';
import LoadingSpinner from '../components/UI/LoadingSpinner';

const Teachers = () => {
  const [filters, setFilters] = useState({
    search: '',
    subject: ''
  });
  const [showFilters, setShowFilters] = useState(false);

  // Fetch teachers
  const { data: teachersData, isLoading, error } = useQuery(
    ['teachers', filters],
    async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      
      const response = await axios.get(`/api/users/teachers?${params.toString()}`);
      return response.data;
    },
    {
      keepPreviousData: true
    }
  );

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    // Search is handled automatically by the query
  };

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science',
    'English', 'History', 'Geography', 'Economics', 'Business Studies'
  ];

  if (isLoading) {
    return <LoadingSpinner text="Loading teachers..." />;
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="text-error-600">Failed to load teachers</p>
      </div>
    );
  }

  const teachers = teachersData?.teachers || [];

  return (
    <div className="min-h-screen bg-secondary-50 pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-secondary-900 mb-2">
            Find Expert Teachers
          </h1>
          <p className="text-secondary-600">
            Connect with qualified educators and start your learning journey
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6 mb-8">
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search teachers by name, subject, or expertise..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </form>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 text-secondary-600 hover:text-secondary-900"
          >
            <Filter className="w-4 h-4" />
            <span>Filters</span>
          </button>

          {/* Filters */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-secondary-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              </div>
            </div>
          )}
        </div>

        {/* Teachers Grid */}
        {teachers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teachers.map((teacher) => (
              <div key={teacher._id} className="card card-hover">
                {/* Teacher Header */}
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
                    {teacher.avatar ? (
                      <img
                        src={teacher.avatar}
                        alt={teacher.name}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    ) : (
                      <User className="w-8 h-8 text-primary-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-secondary-900">
                      {teacher.name}
                    </h3>
                    <div className="flex items-center space-x-2 text-sm text-secondary-600">
                      <Star className="w-4 h-4 text-warning-500" />
                      <span>4.8 (24 reviews)</span>
                    </div>
                  </div>
                </div>

                {/* Bio */}
                <p className="text-secondary-600 text-sm mb-4 line-clamp-3">
                  {teacher.bio || 'Experienced educator passionate about helping students achieve their goals.'}
                </p>

                {/* Subjects */}
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-secondary-900 mb-2">Subjects</h4>
                  <div className="flex flex-wrap gap-2">
                    {teacher.subjects?.slice(0, 3).map((subject) => (
                      <span
                        key={subject}
                        className="px-2 py-1 bg-primary-100 text-primary-800 text-xs rounded-full"
                      >
                        {subject}
                      </span>
                    ))}
                    {teacher.subjects?.length > 3 && (
                      <span className="px-2 py-1 bg-secondary-100 text-secondary-600 text-xs rounded-full">
                        +{teacher.subjects.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 mb-4 text-center">
                  <div>
                    <div className="text-lg font-semibold text-secondary-900">
                      {teacher.createdClasses?.length || 0}
                    </div>
                    <div className="text-xs text-secondary-600">Classes</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-secondary-900">
                      {Math.floor(Math.random() * 500) + 50}
                    </div>
                    <div className="text-xs text-secondary-600">Students</div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-secondary-200">
                  <Link
                    to={`/users/profile/${teacher._id}`}
                    className="text-primary-600 hover:text-primary-700 font-medium text-sm"
                  >
                    View Profile
                  </Link>
                  
                  <div className="flex items-center space-x-2">
                    <button className="p-2 text-secondary-400 hover:text-error-500 transition-colors">
                      <Heart className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-secondary-400 hover:text-primary-600 transition-colors">
                      <MessageCircle className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-secondary-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-secondary-900 mb-2">No teachers found</h3>
            <p className="text-secondary-600 mb-6">
              Try adjusting your search criteria or browse all available teachers
            </p>
            <button
              onClick={() => setFilters({ search: '', subject: '' })}
              className="btn-primary"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Teachers;
