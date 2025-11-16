import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import Navbar from './components/Layout/Navbar';
import Sidebar from './components/Layout/Sidebar';
import LoadingSpinner from './components/UI/LoadingSpinner';

// Pages
import Home from './pages/Home';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Dashboard from './pages/Dashboard';
import ClassRoom from './pages/ClassRoom';
import Classes from './pages/Classes';
import CreateClass from './pages/CreateClass';
import Profile from './pages/Profile';
import Teachers from './pages/Teachers';
import NotFound from './pages/NotFound';
import AdminLogin from './pages/Admin/AdminLogin';
import AdminRegister from './pages/Admin/AdminRegister';
import AdminDashboard from './pages/Admin/AdminDashboard';
import Notes from './pages/Notes';
import Contact from './pages/Contact';
import Courses from './pages/Courses';
import Tests from './pages/Tests';
import TeacherLogin from './pages/Teacher/TeacherLogin';
import TeacherRegister from './pages/Teacher/TeacherRegister';
import TeacherDashboard from './pages/Teacher/TeacherDashboard';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  return user ? children : <Navigate to="/login" />;
};

// Admin Route Component
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  return user && user.role === 'admin' ? children : <Navigate to="/admin/login" />;
};

// Teacher Route Component
const TeacherRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  return user && user.role === 'teacher' ? children : <Navigate to="/teacher/login" />;
};

// Public Route Component (redirect if authenticated)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  return !user ? children : <Navigate to="/dashboard" />;
};

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      {user && <Navbar />}
      
      <div className="flex">
        {user && <Sidebar />}
        
        <main className={`flex-1 ${user ? 'ml-64' : ''} transition-all duration-300`}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } />
            <Route path="/register" element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            } />
            <Route path="/classes" element={<Classes />} />
            <Route path="/teachers" element={<Teachers />} />
            
            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/register" element={<AdminRegister />} />
            <Route path="/admin/dashboard" element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            } />
            
            {/* Teacher Routes */}
            <Route path="/teacher/login" element={<TeacherLogin />} />
            <Route path="/teacher/register" element={<TeacherRegister />} />
            <Route path="/teacher/dashboard" element={
              <TeacherRoute>
                <TeacherDashboard />
              </TeacherRoute>
            } />
            
            {/* Notes Route - accessible to all users */}
            <Route path="/notes" element={<Notes />} />
            
            {/* Contact Route - accessible to all users */}
            <Route path="/contact" element={<Contact />} />
            
            {/* Courses Route - accessible to all users */}
            <Route path="/courses" element={<Courses />} />
            
            {/* Tests Route - accessible to all users */}
            <Route path="/tests" element={<Tests />} />
            
            {/* Protected Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/classroom/:classId" element={
              <ProtectedRoute>
                <ClassRoom />
              </ProtectedRoute>
            } />
            <Route path="/create-class" element={
              <ProtectedRoute>
                <CreateClass />
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />
            
            {/* 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
