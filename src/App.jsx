import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Header from './components/Header';
import Landing from './pages/Landing';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import LiveFeed from './pages/LiveFeed';
import Library from './pages/Library';
import Leaderboard from './pages/Leaderboard';
import CampusBuzz from './pages/CampusBuzz';
import Canteen from './pages/Canteen';
import Academics from './pages/Academics';
import Consensus from './pages/Consensus';
import EventHub from './pages/EventHub';
import RobotMascot from './components/RobotMascot';
import DynamicBackground from './components/DynamicBackground';
import Footer from './components/Footer';
import './App.css';
import { AuthProvider, useAuth } from './context/AuthContext';

function AppContent() {
  const { currentUser, mascotMessage } = useAuth();

  return (
    <Router>
      <DynamicBackground />
      <Toaster position="top-right" toastOptions={{
        style: {
          background: 'rgba(20, 20, 30, 0.8)',
          color: '#fff',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }
      }} />
      
      {currentUser && <Header />}

      <Routes>
        <Route path="/" element={!currentUser ? <Landing /> : <Navigate to={currentUser.role === 'admin' ? '/admin' : '/student'} />} />

        <Route path="/student" element={currentUser?.role === 'student' ? <StudentDashboard /> : <Navigate to="/" />} />
        <Route path="/admin" element={currentUser?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/" />} />
        <Route path="/feed" element={currentUser ? <LiveFeed /> : <Navigate to="/" />} />
        <Route path="/library" element={currentUser ? <Library /> : <Navigate to="/" />} />
        <Route path="/leaderboard" element={currentUser ? <Leaderboard /> : <Navigate to="/" />} />
        <Route path="/buzz" element={currentUser ? <CampusBuzz /> : <Navigate to="/" />} />
        <Route path="/canteen" element={currentUser ? <Canteen /> : <Navigate to="/" />} />
        <Route path="/academics" element={currentUser ? <Academics /> : <Navigate to="/" />} />
        <Route path="/consensus" element={currentUser ? <Consensus /> : <Navigate to="/" />} />
        <Route path="/events" element={currentUser ? <EventHub /> : <Navigate to="/" />} />
      </Routes>

      {currentUser && <RobotMascot mode="floating" message={mascotMessage} />}
      <Footer />
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;

