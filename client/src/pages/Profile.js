import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  User, 
  Mail, 
  Calendar, 
  MapPin, 
  Edit3, 
  Camera,
  Save,
  X,
  BookOpen,
  Users,
  Award,
  Settings
} from 'lucide-react';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    subjects: user?.subjects || []
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubjectChange = (subject) => {
    const updatedSubjects = formData.subjects.includes(subject)
      ? formData.subjects.filter(s => s !== subject)
      : [...formData.subjects, subject];
    
    setFormData({
      ...formData,
      subjects: updatedSubjects
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await updateProfile(formData);
    
    if (result.success) {
      setIsEditing(false);
    }
    
    setLoading(false);
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      bio: user?.bio || '',
      subjects: user?.subjects || []
    });
    setIsEditing(false);
  };

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science',
    'English', 'History', 'Geography', 'Economics', 'Business Studies',
    'Art', 'Music', 'Physical Education', 'Psychology', 'Philosophy'
  ];

  return (
    <div className="min-h-screen bg-secondary-50 pt-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <div className="card mb-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center space-x-6">
              {/* Avatar */}
              <div className="relative">
                <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center">
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-24 h-24 rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-12 h-12 text-primary-600" />
                  )}
                </div>
                <button className="absolute bottom-0 right-0 w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white hover:bg-primary-700 transition-colors">
                  <Camera className="w-4 h-4" />
                </button>
              </div>

              {/* Basic Info */}
              <div>
                <h1 className="text-2xl font-bold text-secondary-900 mb-1">
                  {user?.name}
                </h1>
                <div className="flex items-center space-x-4 text-secondary-600 mb-2">
                  <div className="flex items-center">
                    <Mail className="w-4 h-4 mr-1" />
                    <span className="text-sm">{user?.email}</span>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    <span className="text-sm">
                      Joined {new Date(user?.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <span className="inline-block px-3 py-1 text-sm bg-primary-100 text-primary-800 rounded-full capitalize">
                  {user?.role}
                </span>
              </div>
            </div>

            {/* Edit Button */}
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="btn-secondary flex items-center"
            >
              <Edit3 className="w-4 h-4 mr-2" />
              {isEditing ? 'Cancel' : 'Edit Profile'}
            </button>
          </div>

          {/* Bio Section */}
          <div className="border-t border-secondary-200 pt-6">
            <h3 className="text-lg font-semibold text-secondary-900 mb-3">About</h3>
            {isEditing ? (
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                rows={4}
                className="form-input w-full"
                placeholder="Tell us about yourself..."
              />
            ) : (
              <p className="text-secondary-700">
                {user?.bio || 'No bio available'}
              </p>
            )}
          </div>

          {/* Subjects (for teachers) */}
          {user?.role === 'teacher' && (
            <div className="border-t border-secondary-200 pt-6 mt-6">
              <h3 className="text-lg font-semibold text-secondary-900 mb-3">Subjects I Teach</h3>
              {isEditing ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {subjects.map((subject) => (
                    <label key={subject} className="flex items-center space-x-2 text-sm">
                      <input
                        type="checkbox"
                        checked={formData.subjects.includes(subject)}
                        onChange={() => handleSubjectChange(subject)}
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-secondary-300 rounded"
                      />
                      <span className="text-secondary-700">{subject}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {user?.subjects?.length > 0 ? (
                    user.subjects.map((subject) => (
                      <span
                        key={subject}
                        className="px-3 py-1 bg-secondary-100 text-secondary-800 text-sm rounded-full"
                      >
                        {subject}
                      </span>
                    ))
                  ) : (
                    <p className="text-secondary-500">No subjects specified</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Save/Cancel Buttons */}
          {isEditing && (
            <div className="border-t border-secondary-200 pt-6 mt-6">
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="btn-primary flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  Save Changes
                </button>
                <button
                  onClick={handleCancel}
                  className="btn-secondary flex items-center"
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {user?.role === 'teacher' ? (
            <>
              <div className="card text-center">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <BookOpen className="w-6 h-6 text-primary-600" />
                </div>
                <p className="text-2xl font-bold text-secondary-900 mb-1">
                  {user?.createdClasses?.length || 0}
                </p>
                <p className="text-secondary-600 text-sm">Classes Created</p>
              </div>

              <div className="card text-center">
                <div className="w-12 h-12 bg-success-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Users className="w-6 h-6 text-success-600" />
                </div>
                <p className="text-2xl font-bold text-secondary-900 mb-1">0</p>
                <p className="text-secondary-600 text-sm">Total Students</p>
              </div>

              <div className="card text-center">
                <div className="w-12 h-12 bg-warning-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Award className="w-6 h-6 text-warning-600" />
                </div>
                <p className="text-2xl font-bold text-secondary-900 mb-1">0</p>
                <p className="text-secondary-600 text-sm">Hours Taught</p>
              </div>
            </>
          ) : (
            <>
              <div className="card text-center">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <BookOpen className="w-6 h-6 text-primary-600" />
                </div>
                <p className="text-2xl font-bold text-secondary-900 mb-1">
                  {user?.joinedClasses?.length || 0}
                </p>
                <p className="text-secondary-600 text-sm">Classes Joined</p>
              </div>

              <div className="card text-center">
                <div className="w-12 h-12 bg-success-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Award className="w-6 h-6 text-success-600" />
                </div>
                <p className="text-2xl font-bold text-secondary-900 mb-1">0</p>
                <p className="text-secondary-600 text-sm">Classes Completed</p>
              </div>

              <div className="card text-center">
                <div className="w-12 h-12 bg-warning-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Users className="w-6 h-6 text-warning-600" />
                </div>
                <p className="text-2xl font-bold text-secondary-900 mb-1">0</p>
                <p className="text-secondary-600 text-sm">Hours Learned</p>
              </div>
            </>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Recent Activity</h3>
          <div className="space-y-4">
            <div className="flex items-center space-x-3 p-3 bg-secondary-50 rounded-lg">
              <div className="w-8 h-8 bg-success-100 rounded-full flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-success-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-secondary-900">Profile updated</p>
                <p className="text-xs text-secondary-500">Just now</p>
              </div>
            </div>

            <div className="text-center py-8">
              <p className="text-secondary-500">No recent activity</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
