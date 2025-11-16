import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useQuery } from 'react-query';
import axios from 'axios';
import { 
  Calendar, 
  Users, 
  BookOpen, 
  Clock, 
  Play, 
  Plus,
  TrendingUp,
  Award,
  Video,
  MessageCircle
} from 'lucide-react';
import LoadingSpinner from '../components/UI/LoadingSpinner';

const Dashboard = () => {
  const { user } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState('week');

  // Fetch dashboard data
  const { data: dashboardData, isLoading, error } = useQuery(
    'dashboard',
    async () => {
      const response = await axios.get('/api/users/dashboard');
      return response.data.dashboard;
    },
    {
      refetchInterval: 30000, // Refresh every 30 seconds
    }
  );

  if (isLoading) {
    return <LoadingSpinner text="Loading dashboard..." />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-white">Failed to load dashboard data</p>
        </div>
      </div>
    );
  }

  const stats = dashboardData?.stats || {};
  const upcomingClasses = dashboardData?.upcomingClasses || [];

  return (
    <div className="p-6 pt-20 max-w-7xl mx-auto bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900 min-h-screen">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-white/80">
          {user?.role === 'teacher' ? 'Manage your classes and students' : 'Continue your learning journey'}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-lg p-6 border border-secondary-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-700 text-sm font-medium">Total Classes</p>
              <p className="text-3xl font-bold text-primary-900">{stats.totalClasses || 0}</p>
            </div>
            <div className="w-12 h-12 bg-accent-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-accent-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border border-accent-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-700 text-sm font-medium">
                {user?.role === 'teacher' ? 'Students' : 'Hours Learned'}
              </p>
              <p className="text-3xl font-bold text-primary-900">
                {user?.role === 'teacher' ? (stats.totalStudents || 0) : (stats.hoursLearned || 0)}
              </p>
            </div>
            <div className="w-12 h-12 bg-success-100 rounded-lg flex items-center justify-center">
              {user?.role === 'teacher' ? 
                <Users className="w-6 h-6 text-success-600" /> : 
                <Clock className="w-6 h-6 text-success-600" />
              }
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border border-accent-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-700 text-sm font-medium">This Week</p>
              <p className="text-3xl font-bold text-primary-900">{stats.thisWeek || 0}</p>
            </div>
            <div className="w-12 h-12 bg-warning-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-warning-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border border-accent-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-700 text-sm font-medium">Achievements</p>
              <p className="text-3xl font-bold text-primary-900">{stats.achievements || 0}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Award className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upcoming Classes */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-accent-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-primary-900">Upcoming Classes</h2>
            <Link
              to="/classes"
              className="text-accent-600 hover:text-accent-700 text-sm font-medium"
            >
              View All
            </Link>
          </div>

          {upcomingClasses.length > 0 ? (
            <div className="space-y-4">
              {upcomingClasses.slice(0, 3).map((classItem) => (
                <div key={classItem._id} className="flex items-center p-4 bg-accent-50 rounded-lg border border-accent-200">
                  <div className="w-12 h-12 bg-accent-100 rounded-lg flex items-center justify-center mr-4">
                    <Video className="w-6 h-6 text-accent-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-primary-900">{classItem.title}</h3>
                    <p className="text-sm text-primary-700">
                      {new Date(classItem.scheduledAt).toLocaleDateString()} at{' '}
                      {new Date(classItem.scheduledAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <Link
                    to={`/classroom/${classItem._id}`}
                    className="bg-gradient-to-r from-accent-500 to-accent-600 text-white px-4 py-2 rounded-lg font-medium hover:from-accent-600 hover:to-accent-700 transition-all duration-300 text-sm shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  >
                    Join
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="w-16 h-16 text-primary-400 mx-auto mb-4" />
              <p className="text-primary-600 mb-4">No upcoming classes</p>
              <Link
                to={user?.role === 'teacher' ? '/create-class' : '/classes'}
                className="bg-gradient-to-r from-accent-500 to-accent-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-accent-600 hover:to-accent-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                {user?.role === 'teacher' ? 'Create Class' : 'Browse Classes'}
              </Link>
            </div>
          )}
        </div>

        {/* Quick Actions & Recent Activity */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-accent-200">
            <h2 className="text-xl font-bold text-primary-900 mb-6">Quick Actions</h2>
            <div className="space-y-4">
              {user?.role === 'teacher' ? (
                <>
                  <Link
                    to="/create-class"
                    className="flex items-center p-4 bg-accent-50 rounded-lg hover:bg-accent-100 transition-colors group border border-accent-200"
                  >
                    <div className="w-12 h-12 bg-accent-100 rounded-lg flex items-center justify-center mr-4 group-hover:bg-accent-200">
                      <Plus className="w-6 h-6 text-accent-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-primary-900">Create New Class</h3>
                      <p className="text-sm text-primary-700">Start a new live class session</p>
                    </div>
                  </Link>
                  
                  <Link
                    to="/classes?filter=my"
                    className="flex items-center p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors group border border-primary-200"
                  >
                    <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mr-4 group-hover:bg-primary-200">
                      <BookOpen className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-primary-900">My Classes</h3>
                      <p className="text-sm text-primary-700">Manage your existing classes</p>
                    </div>
                  </Link>
                  
                  <Link
                    to="/students"
                    className="flex items-center p-4 bg-success-50 rounded-lg hover:bg-success-100 transition-colors group border border-success-200"
                  >
                    <div className="w-12 h-12 bg-success-100 rounded-lg flex items-center justify-center mr-4 group-hover:bg-success-200">
                      <Users className="w-6 h-6 text-success-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-primary-900">My Students</h3>
                      <p className="text-sm text-primary-700">View and manage students</p>
                    </div>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/classes"
                    className="flex items-center p-4 bg-accent-50 rounded-lg hover:bg-accent-100 transition-colors group border border-accent-200"
                  >
                    <div className="w-12 h-12 bg-accent-100 rounded-lg flex items-center justify-center mr-4 group-hover:bg-accent-200">
                      <BookOpen className="w-6 h-6 text-accent-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-primary-900">Browse Classes</h3>
                      <p className="text-sm text-primary-700">Find new classes to join</p>
                    </div>
                  </Link>
                  
                  <Link
                    to="/teachers"
                    className="flex items-center p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors group border border-primary-200"
                  >
                    <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mr-4 group-hover:bg-primary-200">
                      <Users className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-primary-900">Find Teachers</h3>
                      <p className="text-sm text-primary-700">Discover expert instructors</p>
                    </div>
                  </Link>
                  
                  <Link
                    to="/profile"
                    className="flex items-center p-4 bg-success-50 rounded-lg hover:bg-success-100 transition-colors group border border-success-200"
                  >
                    <div className="w-12 h-12 bg-success-100 rounded-lg flex items-center justify-center mr-4 group-hover:bg-success-200">
                      <MessageCircle className="w-6 h-6 text-success-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-primary-900">My Progress</h3>
                      <p className="text-sm text-primary-700">Track your learning journey</p>
                    </div>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-accent-200">
            <h2 className="text-xl font-bold text-primary-900 mb-6">Recent Activity</h2>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-success-100 rounded-full flex items-center justify-center">
                  <Video className="w-4 h-4 text-success-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-primary-900">Class completed</p>
                  <p className="text-xs text-primary-700">Mathematics - 2 hours ago</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                  <MessageCircle className="w-4 h-4 text-primary-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-primary-900">New message</p>
                  <p className="text-xs text-primary-700">From John Doe - 5 hours ago</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-warning-100 rounded-full flex items-center justify-center">
                  <Users className="w-4 h-4 text-warning-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-primary-900">New enrollment</p>
                  <p className="text-xs text-primary-700">Physics Class - 1 day ago</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
