import React, { createContext, useState, useEffect, useContext } from 'react';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [mascotMessage, setMascotMessage] = useState('');
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('FixIt_theme') || 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('FixIt_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    if (currentUser) {
      const tips = [
        "Welcome to FixIt! I'm here to help.",
        "Check the Canteen for today's specials!",
        "Don't forget to return your library books on time.",
        "Use the Consensus section to vote on campus issues!",
        "Earn Neural Credits by reporting campus anomalies."
      ];
      const interval = setInterval(() => {
        setMascotMessage(tips[Math.floor(Math.random() * tips.length)]);
      }, 30000); // New tip every 30 seconds
      return () => clearInterval(interval);
    }
  }, [currentUser]);

  useEffect(() => {
    const stored = localStorage.getItem('FixIt_user');
    if (stored) {
      setCurrentUser(JSON.parse(stored));
    }
  }, []);

  const login = (user) => {
    localStorage.setItem('FixIt_user', JSON.stringify(user));
    setCurrentUser(user);
  };

  const logout = () => {
    localStorage.removeItem('FixIt_user');
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, setCurrentUser, theme, toggleTheme, mascotMessage, setMascotMessage }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
