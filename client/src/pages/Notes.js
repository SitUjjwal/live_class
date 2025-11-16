import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  Upload,
  Download,
  FileText,
  Trash2,
  Eye,
  Search,
  Filter,
  Plus,
  BookOpen,
  Calendar,
  User
} from 'lucide-react';

const Notes = () => {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [filteredNotes, setFilteredNotes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    category: 'study-material',
    file: null
  });

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'study-material', label: 'Study Materials' },
    { value: 'assignments', label: 'Assignments' },
    { value: 'recordings', label: 'Class Recordings' },
    { value: 'presentations', label: 'Presentations' },
    { value: 'worksheets', label: 'Worksheets' }
  ];

  // Mock data - replace with actual API calls
  useEffect(() => {
    const mockNotes = [
      {
        id: 1,
        title: 'English Grammar Basics',
        description: 'Complete guide to English grammar fundamentals',
        category: 'study-material',
        fileName: 'grammar-basics.pdf',
        fileSize: '2.5 MB',
        uploadedBy: 'Admin',
        uploadDate: '2024-01-15',
        downloads: 145
      },
      {
        id: 2,
        title: 'Speaking Practice Assignment',
        description: 'Weekly speaking practice exercises',
        category: 'assignments',
        fileName: 'speaking-practice.docx',
        fileSize: '1.2 MB',
        uploadedBy: 'Teacher Jane',
        uploadDate: '2024-01-20',
        downloads: 89
      },
      {
        id: 3,
        title: 'Pronunciation Class Recording',
        description: 'Recording of pronunciation masterclass',
        category: 'recordings',
        fileName: 'pronunciation-class.mp4',
        fileSize: '156 MB',
        uploadedBy: 'Teacher Mike',
        uploadDate: '2024-01-22',
        downloads: 67
      },
      {
        id: 4,
        title: 'Vocabulary Building Presentation',
        description: 'Interactive presentation on vocabulary enhancement',
        category: 'presentations',
        fileName: 'vocabulary-building.pptx',
        fileSize: '8.3 MB',
        uploadedBy: 'Admin',
        uploadDate: '2024-01-25',
        downloads: 123
      }
    ];
    setNotes(mockNotes);
    setFilteredNotes(mockNotes);
  }, []);

  // Filter and search functionality
  useEffect(() => {
    let filtered = notes;

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(note => note.category === selectedCategory);
    }

    if (searchTerm) {
      filtered = filtered.filter(note =>
        note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        note.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredNotes(filtered);
  }, [notes, selectedCategory, searchTerm]);

  const handleFileUpload = (e) => {
    e.preventDefault();
    if (!uploadForm.file) {
      alert('Please select a file to upload');
      return;
    }

    // Mock upload - replace with actual upload logic
    const newNote = {
      id: Date.now(),
      title: uploadForm.title,
      description: uploadForm.description,
      category: uploadForm.category,
      fileName: uploadForm.file.name,
      fileSize: `${(uploadForm.file.size / (1024 * 1024)).toFixed(1)} MB`,
      uploadedBy: user?.name || 'Unknown',
      uploadDate: new Date().toISOString().split('T')[0],
      downloads: 0
    };

    setNotes([newNote, ...notes]);
    setShowUploadModal(false);
    setUploadForm({
      title: '',
      description: '',
      category: 'study-material',
      file: null
    });
  };

  const handleDownload = (noteId) => {
    // Mock download - replace with actual download logic
    setNotes(notes.map(note => 
      note.id === noteId 
        ? { ...note, downloads: note.downloads + 1 }
        : note
    ));
    alert('Download started!');
  };

  const handleDelete = (noteId) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      setNotes(notes.filter(note => note.id !== noteId));
    }
  };

  const canUpload = user && (user.role === 'admin' || user.role === 'teacher');
  const canDelete = user && user.role === 'admin';

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-primary-900 mb-2">Resource Library</h1>
              <p className="text-secondary-600">Access study materials, assignments, and class recordings</p>
            </div>
            {canUpload && (
              <button
                onClick={() => setShowUploadModal(true)}
                className="bg-accent-500 text-black px-6 py-3 rounded-lg font-medium hover:bg-accent-600 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-5 h-5" />
                <span>Upload Note</span>
              </button>
            )}
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search notes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="md:w-64">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400 w-5 h-5" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent appearance-none"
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

        {/* Notes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNotes.map((note) => (
            <div key={note.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-accent-100 to-accent-200 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-accent-800" />
                  </div>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    note.category === 'study-material' ? 'bg-primary-100 text-primary-800' :
                    note.category === 'assignments' ? 'bg-accent-100 text-accent-800' :
                    note.category === 'recordings' ? 'bg-purple-100 text-purple-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {categories.find(cat => cat.value === note.category)?.label}
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-secondary-900 mb-2">{note.title}</h3>
                <p className="text-sm text-secondary-600 mb-4 line-clamp-2">{note.description}</p>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-xs text-secondary-500">
                    <FileText className="w-3 h-3 mr-1" />
                    <span>{note.fileName} ({note.fileSize})</span>
                  </div>
                  <div className="flex items-center text-xs text-secondary-500">
                    <User className="w-3 h-3 mr-1" />
                    <span>By {note.uploadedBy}</span>
                  </div>
                  <div className="flex items-center text-xs text-secondary-500">
                    <Calendar className="w-3 h-3 mr-1" />
                    <span>{note.uploadDate}</span>
                  </div>
                  <div className="flex items-center text-xs text-secondary-500">
                    <Download className="w-3 h-3 mr-1" />
                    <span>{note.downloads} downloads</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleDownload(note.id)}
                      className="bg-primary-500 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors flex items-center space-x-1"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download</span>
                    </button>
                    <button className="bg-secondary-100 text-secondary-600 px-3 py-2 rounded-lg text-sm font-medium hover:bg-secondary-200 transition-colors">
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                  {canDelete && (
                    <button
                      onClick={() => handleDelete(note.id)}
                      className="text-red-500 hover:text-red-700 p-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredNotes.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-secondary-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-secondary-900 mb-2">No notes found</h3>
            <p className="text-secondary-600">Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-secondary-900 mb-4">Upload New Note</h3>
              <form onSubmit={handleFileUpload} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={uploadForm.title}
                    onChange={(e) => setUploadForm({...uploadForm, title: e.target.value})}
                    className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500"
                    placeholder="Enter note title"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Description</label>
                  <textarea
                    value={uploadForm.description}
                    onChange={(e) => setUploadForm({...uploadForm, description: e.target.value})}
                    className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500"
                    rows="3"
                    placeholder="Enter description"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Category</label>
                  <select
                    value={uploadForm.category}
                    onChange={(e) => setUploadForm({...uploadForm, category: e.target.value})}
                    className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500"
                  >
                    {categories.slice(1).map(category => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">File</label>
                  <input
                    type="file"
                    required
                    onChange={(e) => setUploadForm({...uploadForm, file: e.target.files[0]})}
                    className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.mp4,.mp3,.zip"
                  />
                </div>
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowUploadModal(false)}
                    className="px-4 py-2 text-secondary-600 hover:text-secondary-800 font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-accent-500 text-black px-6 py-2 rounded-lg font-medium hover:bg-accent-600 transition-colors"
                  >
                    Upload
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

export default Notes;
