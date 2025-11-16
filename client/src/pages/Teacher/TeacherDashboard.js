import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
  BookOpen,
  Users,
  FileText,
  Plus,
  BarChart3,
  Calendar,
  Upload,
  Edit,
  Trash2,
  Eye,
  Clock,
  Target,
  Award
} from 'lucide-react';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'tests', label: 'My Tests', icon: FileText },
    { id: 'classes', label: 'My Classes', icon: BookOpen },
    { id: 'notes', label: 'My Notes', icon: Upload },
    { id: 'students', label: 'Students', icon: Users }
  ];

  const stats = [
    { label: 'Total Tests', value: '12', icon: FileText, color: 'text-blue-400' },
    { label: 'Active Classes', value: '8', icon: BookOpen, color: 'text-green-400' },
    { label: 'Students', value: '156', icon: Users, color: 'text-purple-400' },
    { label: 'Notes Uploaded', value: '24', icon: Upload, color: 'text-accent-400' }
  ];

  const recentTests = [
    { id: 1, title: 'Grammar Basics Test', attempts: 45, avgScore: 78, created: '2024-01-15' },
    { id: 2, title: 'Vocabulary Quiz', attempts: 32, avgScore: 85, created: '2024-01-20' },
    { id: 3, title: 'Speaking Assessment', attempts: 28, avgScore: 72, created: '2024-01-25' }
  ];

  const recentClasses = [
    { id: 1, title: 'English Grammar Fundamentals', students: 25, nextClass: '2024-02-01 10:00 AM' },
    { id: 2, title: 'Advanced Speaking Skills', students: 18, nextClass: '2024-02-01 2:00 PM' },
    { id: 3, title: 'Business English', students: 22, nextClass: '2024-02-02 11:00 AM' }
  ];

  const recentNotes = [
    { id: 1, title: 'Grammar Rules Cheat Sheet', downloads: 89, uploaded: '2024-01-20' },
    { id: 2, title: 'Pronunciation Guide', downloads: 67, uploaded: '2024-01-22' },
    { id: 3, title: 'Writing Tips', downloads: 45, uploaded: '2024-01-25' }
  ];

  const renderOverview = () => (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-secondary-800/80 backdrop-blur-sm rounded-2xl p-6 border border-secondary-700/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm">{stat.label}</p>
                <p className="text-3xl font-bold text-white mt-1">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 ${stat.color} bg-opacity-20 rounded-lg flex items-center justify-center`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-secondary-800/80 backdrop-blur-sm rounded-2xl p-6 border border-secondary-700/50">
        <h3 className="text-xl font-bold text-white mb-6">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="bg-gradient-to-r from-accent-500 to-accent-600 text-black p-4 rounded-xl font-medium hover:from-accent-600 hover:to-accent-700 transition-all duration-300 flex items-center space-x-3">
            <Plus className="w-5 h-5" />
            <span>Create Test</span>
          </button>
          <button className="bg-gradient-to-r from-primary-600 to-primary-700 text-white p-4 rounded-xl font-medium hover:from-primary-700 hover:to-primary-800 transition-all duration-300 flex items-center space-x-3">
            <BookOpen className="w-5 h-5" />
            <span>Create Class</span>
          </button>
          <button className="bg-gradient-to-r from-green-600 to-green-700 text-white p-4 rounded-xl font-medium hover:from-green-700 hover:to-green-800 transition-all duration-300 flex items-center space-x-3">
            <Upload className="w-5 h-5" />
            <span>Upload Notes</span>
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Tests */}
        <div className="bg-secondary-800/80 backdrop-blur-sm rounded-2xl p-6 border border-secondary-700/50">
          <h3 className="text-xl font-bold text-white mb-6">Recent Tests</h3>
          <div className="space-y-4">
            {recentTests.map(test => (
              <div key={test.id} className="bg-secondary-700/50 rounded-lg p-4">
                <h4 className="font-semibold text-white mb-2">{test.title}</h4>
                <div className="flex items-center justify-between text-sm text-white/60">
                  <span>{test.attempts} attempts</span>
                  <span>Avg: {test.avgScore}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Classes */}
        <div className="bg-secondary-800/80 backdrop-blur-sm rounded-2xl p-6 border border-secondary-700/50">
          <h3 className="text-xl font-bold text-white mb-6">Upcoming Classes</h3>
          <div className="space-y-4">
            {recentClasses.map(cls => (
              <div key={cls.id} className="bg-secondary-700/50 rounded-lg p-4">
                <h4 className="font-semibold text-white mb-2">{cls.title}</h4>
                <div className="flex items-center justify-between text-sm text-white/60">
                  <span>{cls.students} students</span>
                  <span>{cls.nextClass}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderTests = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-white">My Tests</h3>
        <button className="bg-gradient-to-r from-accent-500 to-accent-600 text-black px-6 py-3 rounded-xl font-medium hover:from-accent-600 hover:to-accent-700 transition-all duration-300 flex items-center space-x-2">
          <Plus className="w-5 h-5" />
          <span>Create New Test</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {recentTests.map(test => (
          <div key={test.id} className="bg-secondary-800/80 backdrop-blur-sm rounded-2xl p-6 border border-secondary-700/50">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-700 to-secondary-700 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-accent-400" />
              </div>
              <div className="flex space-x-2">
                <button className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-400/10 rounded-lg transition-colors">
                  <Eye className="w-4 h-4" />
                </button>
                <button className="p-2 text-green-400 hover:text-green-300 hover:bg-green-400/10 rounded-lg transition-colors">
                  <Edit className="w-4 h-4" />
                </button>
                <button className="p-2 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-lg transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <h4 className="text-lg font-semibold text-white mb-2">{test.title}</h4>
            <div className="space-y-2 text-sm text-white/60">
              <div className="flex items-center justify-between">
                <span>Attempts:</span>
                <span>{test.attempts}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Avg Score:</span>
                <span className="text-accent-400 font-semibold">{test.avgScore}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Created:</span>
                <span>{test.created}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderClasses = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-white">My Classes</h3>
        <button className="bg-gradient-to-r from-primary-600 to-primary-700 text-white px-6 py-3 rounded-xl font-medium hover:from-primary-700 hover:to-primary-800 transition-all duration-300 flex items-center space-x-2">
          <Plus className="w-5 h-5" />
          <span>Create New Class</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {recentClasses.map(cls => (
          <div key={cls.id} className="bg-secondary-800/80 backdrop-blur-sm rounded-2xl p-6 border border-secondary-700/50">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-700 to-secondary-700 rounded-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-accent-400" />
              </div>
              <div className="flex space-x-2">
                <button className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-400/10 rounded-lg transition-colors">
                  <Eye className="w-4 h-4" />
                </button>
                <button className="p-2 text-green-400 hover:text-green-300 hover:bg-green-400/10 rounded-lg transition-colors">
                  <Edit className="w-4 h-4" />
                </button>
              </div>
            </div>
            <h4 className="text-lg font-semibold text-white mb-2">{cls.title}</h4>
            <div className="space-y-2 text-sm text-white/60">
              <div className="flex items-center justify-between">
                <span>Students:</span>
                <span>{cls.students}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Next Class:</span>
                <span className="text-accent-400 font-semibold">{cls.nextClass}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderNotes = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-white">My Notes</h3>
        <button className="bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-3 rounded-xl font-medium hover:from-green-700 hover:to-green-800 transition-all duration-300 flex items-center space-x-2">
          <Upload className="w-5 h-5" />
          <span>Upload New Note</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {recentNotes.map(note => (
          <div key={note.id} className="bg-secondary-800/80 backdrop-blur-sm rounded-2xl p-6 border border-secondary-700/50">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-700 to-secondary-700 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-accent-400" />
              </div>
              <div className="flex space-x-2">
                <button className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-400/10 rounded-lg transition-colors">
                  <Eye className="w-4 h-4" />
                </button>
                <button className="p-2 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-lg transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <h4 className="text-lg font-semibold text-white mb-2">{note.title}</h4>
            <div className="space-y-2 text-sm text-white/60">
              <div className="flex items-center justify-between">
                <span>Downloads:</span>
                <span className="text-accent-400 font-semibold">{note.downloads}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Uploaded:</span>
                <span>{note.uploaded}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderStudents = () => (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold text-white">My Students</h3>
      
      <div className="bg-secondary-800/80 backdrop-blur-sm rounded-2xl p-6 border border-secondary-700/50">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(student => (
            <div key={student} className="bg-secondary-700/50 rounded-lg p-4">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-gradient-to-br from-accent-400 to-accent-500 rounded-full flex items-center justify-center">
                  <span className="text-black font-semibold text-sm">S{student}</span>
                </div>
                <div>
                  <h4 className="font-semibold text-white">Student {student}</h4>
                  <p className="text-xs text-white/60">student{student}@email.com</p>
                </div>
              </div>
              <div className="space-y-1 text-sm text-white/60">
                <div className="flex justify-between">
                  <span>Tests Taken:</span>
                  <span>{Math.floor(Math.random() * 10) + 1}</span>
                </div>
                <div className="flex justify-between">
                  <span>Avg Score:</span>
                  <span className="text-accent-400">{Math.floor(Math.random() * 30) + 70}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'overview': return renderOverview();
      case 'tests': return renderTests();
      case 'classes': return renderClasses();
      case 'notes': return renderNotes();
      case 'students': return renderStudents();
      default: return renderOverview();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-900 via-primary-800 to-secondary-800 pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-accent-400 to-accent-500 bg-clip-text text-transparent mb-2">
            Teacher Dashboard
          </h1>
          <p className="text-white/80">Welcome back, {user?.name || 'Teacher'}!</p>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-secondary-800/80 backdrop-blur-sm rounded-2xl p-2 mb-8 border border-secondary-700/50">
          <div className="flex space-x-2 overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-accent-500 to-accent-600 text-black'
                    : 'text-white/70 hover:text-white hover:bg-secondary-700/50'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {renderContent()}
      </div>
    </div>
  );
};

export default TeacherDashboard;
