import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useMutation } from 'react-query';
import axios from 'axios';
import { 
  Calendar, 
  Clock, 
  Users, 
  BookOpen, 
  Settings,
  Plus,
  X,
  Info
} from 'lucide-react';
import toast from 'react-hot-toast';

const CreateClass = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject: '',
    startTime: '',
    endTime: '',
    maxStudents: 50,
    isPublic: true,
    price: 0,
    tags: [],
    settings: {
      allowChat: true,
      allowScreenShare: true,
      allowRecording: false,
      muteOnJoin: true,
      requireApproval: false,
      waitingRoom: false
    }
  });
  
  const [currentTag, setCurrentTag] = useState('');
  const [errors, setErrors] = useState({});

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science',
    'English', 'History', 'Geography', 'Economics', 'Business Studies',
    'Art', 'Music', 'Physical Education', 'Psychology', 'Philosophy'
  ];

  const createClassMutation = useMutation(
    async (classData) => {
      const response = await axios.post('/api/classes', classData);
      return response.data;
    },
    {
      onSuccess: (data) => {
        toast.success('Class created successfully!');
        navigate(`/classroom/${data.class._id}`);
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to create class';
        toast.error(message);
      }
    }
  );

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.startsWith('settings.')) {
      const settingName = name.split('.')[1];
      setFormData({
        ...formData,
        settings: {
          ...formData.settings,
          [settingName]: type === 'checkbox' ? checked : value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: type === 'checkbox' ? checked : value
      });
    }

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const addTag = () => {
    if (currentTag.trim() && !formData.tags.includes(currentTag.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, currentTag.trim()]
      });
      setCurrentTag('');
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToRemove)
    });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (!formData.subject) {
      newErrors.subject = 'Subject is required';
    }

    if (!formData.startTime) {
      newErrors.startTime = 'Start time is required';
    }

    if (!formData.endTime) {
      newErrors.endTime = 'End time is required';
    }

    if (formData.startTime && formData.endTime) {
      const start = new Date(formData.startTime);
      const end = new Date(formData.endTime);
      
      if (start >= end) {
        newErrors.endTime = 'End time must be after start time';
      }
      
      if (start < new Date()) {
        newErrors.startTime = 'Start time cannot be in the past';
      }
    }

    if (formData.maxStudents < 1 || formData.maxStudents > 500) {
      newErrors.maxStudents = 'Max students must be between 1 and 500';
    }

    if (formData.price < 0) {
      newErrors.price = 'Price cannot be negative';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const classData = {
      ...formData,
      schedule: {
        startTime: formData.startTime,
        endTime: formData.endTime,
        timezone: 'Asia/Kolkata'
      }
    };

    createClassMutation.mutate(classData);
  };

  if (user?.role !== 'teacher') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary-50 pt-16">
        <div className="text-center">
          <p className="text-error-600 mb-4">Only teachers can create classes</p>
          <button onClick={() => navigate('/dashboard')} className="btn-primary">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary-50 pt-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-secondary-900 mb-2">
            Create New Class
          </h1>
          <p className="text-secondary-600">
            Set up your live class and start teaching students around the world
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="card">
            <h2 className="text-xl font-semibold text-secondary-900 mb-6 flex items-center">
              <BookOpen className="w-5 h-5 mr-2" />
              Basic Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label htmlFor="title" className="form-label">
                  Class Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className={`form-input ${errors.title ? 'border-error-500' : ''}`}
                  placeholder="Enter class title"
                />
                {errors.title && <p className="mt-1 text-sm text-error-600">{errors.title}</p>}
              </div>

              <div className="md:col-span-2">
                <label htmlFor="description" className="form-label">
                  Description *
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  value={formData.description}
                  onChange={handleChange}
                  className={`form-input ${errors.description ? 'border-error-500' : ''}`}
                  placeholder="Describe what students will learn in this class"
                />
                {errors.description && <p className="mt-1 text-sm text-error-600">{errors.description}</p>}
              </div>

              <div>
                <label htmlFor="subject" className="form-label">
                  Subject *
                </label>
                <select
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className={`form-input ${errors.subject ? 'border-error-500' : ''}`}
                >
                  <option value="">Select a subject</option>
                  {subjects.map(subject => (
                    <option key={subject} value={subject}>{subject}</option>
                  ))}
                </select>
                {errors.subject && <p className="mt-1 text-sm text-error-600">{errors.subject}</p>}
              </div>

              <div>
                <label htmlFor="maxStudents" className="form-label">
                  Max Students
                </label>
                <input
                  type="number"
                  id="maxStudents"
                  name="maxStudents"
                  min="1"
                  max="500"
                  value={formData.maxStudents}
                  onChange={handleChange}
                  className={`form-input ${errors.maxStudents ? 'border-error-500' : ''}`}
                />
                {errors.maxStudents && <p className="mt-1 text-sm text-error-600">{errors.maxStudents}</p>}
              </div>
            </div>
          </div>

          {/* Schedule */}
          <div className="card">
            <h2 className="text-xl font-semibold text-secondary-900 mb-6 flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              Schedule
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="startTime" className="form-label">
                  Start Time *
                </label>
                <input
                  type="datetime-local"
                  id="startTime"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleChange}
                  className={`form-input ${errors.startTime ? 'border-error-500' : ''}`}
                />
                {errors.startTime && <p className="mt-1 text-sm text-error-600">{errors.startTime}</p>}
              </div>

              <div>
                <label htmlFor="endTime" className="form-label">
                  End Time *
                </label>
                <input
                  type="datetime-local"
                  id="endTime"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleChange}
                  className={`form-input ${errors.endTime ? 'border-error-500' : ''}`}
                />
                {errors.endTime && <p className="mt-1 text-sm text-error-600">{errors.endTime}</p>}
              </div>
            </div>
          </div>

          {/* Pricing & Visibility */}
          <div className="card">
            <h2 className="text-xl font-semibold text-secondary-900 mb-6 flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Pricing & Visibility
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="price" className="form-label">
                  Price (₹)
                </label>
                <input
                  type="number"
                  id="price"
                  name="price"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={handleChange}
                  className={`form-input ${errors.price ? 'border-error-500' : ''}`}
                  placeholder="0 for free class"
                />
                {errors.price && <p className="mt-1 text-sm text-error-600">{errors.price}</p>}
              </div>

              <div>
                <label className="form-label">Visibility</label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="isPublic"
                      value="true"
                      checked={formData.isPublic === true}
                      onChange={(e) => setFormData({ ...formData, isPublic: true })}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-secondary-300"
                    />
                    <span className="ml-2 text-sm text-secondary-700">
                      Public - Anyone can find and join
                    </span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="isPublic"
                      value="false"
                      checked={formData.isPublic === false}
                      onChange={(e) => setFormData({ ...formData, isPublic: false })}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-secondary-300"
                    />
                    <span className="ml-2 text-sm text-secondary-700">
                      Private - Only with access code
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="card">
            <h2 className="text-xl font-semibold text-secondary-900 mb-6">
              Tags
            </h2>

            <div className="space-y-4">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={currentTag}
                  onChange={(e) => setCurrentTag(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  className="form-input flex-1"
                  placeholder="Add a tag (e.g., beginner, advanced, exam-prep)"
                />
                <button
                  type="button"
                  onClick={addTag}
                  className="btn-secondary flex items-center"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </button>
              </div>

              {formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 bg-primary-100 text-primary-800 text-sm rounded-full"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="ml-2 text-primary-600 hover:text-primary-800"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Class Settings */}
          <div className="card">
            <h2 className="text-xl font-semibold text-secondary-900 mb-6 flex items-center">
              <Settings className="w-5 h-5 mr-2" />
              Class Settings
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="settings.allowChat"
                    checked={formData.settings.allowChat}
                    onChange={handleChange}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-secondary-300 rounded"
                  />
                  <span className="ml-2 text-sm text-secondary-700">Allow chat</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="settings.allowScreenShare"
                    checked={formData.settings.allowScreenShare}
                    onChange={handleChange}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-secondary-300 rounded"
                  />
                  <span className="ml-2 text-sm text-secondary-700">Allow screen sharing</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="settings.allowRecording"
                    checked={formData.settings.allowRecording}
                    onChange={handleChange}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-secondary-300 rounded"
                  />
                  <span className="ml-2 text-sm text-secondary-700">Allow recording</span>
                </label>
              </div>

              <div className="space-y-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="settings.muteOnJoin"
                    checked={formData.settings.muteOnJoin}
                    onChange={handleChange}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-secondary-300 rounded"
                  />
                  <span className="ml-2 text-sm text-secondary-700">Mute participants on join</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="settings.requireApproval"
                    checked={formData.settings.requireApproval}
                    onChange={handleChange}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-secondary-300 rounded"
                  />
                  <span className="ml-2 text-sm text-secondary-700">Require approval to join</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="settings.waitingRoom"
                    checked={formData.settings.waitingRoom}
                    onChange={handleChange}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-secondary-300 rounded"
                  />
                  <span className="ml-2 text-sm text-secondary-700">Enable waiting room</span>
                </label>
              </div>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex items-center justify-between pt-6 border-t border-secondary-200">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn-secondary"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={createClassMutation.isLoading}
              className="btn-primary flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {createClassMutation.isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              Create Class
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateClass;
