import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        
        // Optionally verify token with backend
        try {
          const res = await api.get('/users/profile');
          setUser(res.data);
          localStorage.setItem('user', JSON.stringify(res.data));
        } catch (err) {
          console.warn("Backend profile sync failed, relying on cached session.", err);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, [token]);

  const login = async (username, password) => {
    try {
      const res = await api.post('/auth/login', { username, password });
      const { token: jwt, ...profile } = res.data;
      
      localStorage.setItem('token', jwt);
      localStorage.setItem('user', JSON.stringify(profile));
      setToken(jwt);
      setUser(profile);
      return { success: true };
    } catch (err) {
      console.warn("Backend auth failed, evaluating offline seeder access.", err);
      
      // Fallback offline simulator using localStorage database
      const cachedUsersStr = localStorage.getItem('stocksense_mock_users');
      let cachedUsers = [];
      if (cachedUsersStr) {
        cachedUsers = JSON.parse(cachedUsersStr);
      } else {
        // Seed default accounts
        cachedUsers = [
          {
            id: 2,
            username: 'user',
            email: 'user@stocksense.com',
            password: 'user123',
            firstName: 'Sarah',
            lastName: 'Jenkins',
            roles: ['ROLE_USER'],
            themePreference: 'dark',
            avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
            emailNotificationsEnabled: true,
            securityAlertsEnabled: true
          },
          {
            id: 1,
            username: 'admin',
            email: 'admin@stocksense.com',
            password: 'admin123',
            firstName: 'StockSense',
            lastName: 'Administrator',
            roles: ['ROLE_USER', 'ROLE_ADMIN'],
            themePreference: 'dark',
            avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=120',
            emailNotificationsEnabled: true,
            securityAlertsEnabled: true
          }
        ];
        localStorage.setItem('stocksense_mock_users', JSON.stringify(cachedUsers));
      }

      const matchedUser = cachedUsers.find(u => u.username === username && u.password === password);
      if (matchedUser) {
        const { password: _, ...profile } = matchedUser;
        const offlineToken = 'mock-jwt-token-string-' + username;
        localStorage.setItem('token', offlineToken);
        localStorage.setItem('user', JSON.stringify(profile));
        setToken(offlineToken);
        setUser(profile);
        return { success: true };
      }
      
      const errMsg = err.response?.data?.message || 'Invalid username or password';
      throw new Error(errMsg);
    }
  };

  const register = async (username, email, password, firstName, lastName) => {
    try {
      await api.post('/auth/register', { username, email, password, firstName, lastName });
      return { success: true };
    } catch (err) {
      console.warn("Backend registration failed, running in simulated offline mode.");
      
      // Offline fallback: save registration in localStorage mock list
      if (username && email && password) {
        const cachedUsersStr = localStorage.getItem('stocksense_mock_users');
        let cachedUsers = [];
        if (cachedUsersStr) {
          cachedUsers = JSON.parse(cachedUsersStr);
        } else {
          // Initialize list with seeders
          cachedUsers = [
            {
              id: 2,
              username: 'user',
              email: 'user@stocksense.com',
              password: 'user123',
              firstName: 'Sarah',
              lastName: 'Jenkins',
              roles: ['ROLE_USER'],
              themePreference: 'dark',
              avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
              emailNotificationsEnabled: true,
              securityAlertsEnabled: true
            },
            {
              id: 1,
              username: 'admin',
              email: 'admin@stocksense.com',
              password: 'admin123',
              firstName: 'StockSense',
              lastName: 'Administrator',
              roles: ['ROLE_USER', 'ROLE_ADMIN'],
              themePreference: 'dark',
              avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=120',
              emailNotificationsEnabled: true,
              securityAlertsEnabled: true
            }
          ];
        }

        const userExists = cachedUsers.some(u => u.username === username);
        if (userExists) {
          throw new Error('Username already exists');
        }

        const newUser = {
          id: Date.now(),
          username,
          email,
          password,
          firstName: firstName || username,
          lastName: lastName || '',
          roles: ['ROLE_USER'],
          themePreference: 'dark',
          avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120',
          emailNotificationsEnabled: true,
          securityAlertsEnabled: true
        };

        cachedUsers.push(newUser);
        localStorage.setItem('stocksense_mock_users', JSON.stringify(cachedUsers));
        return { success: true };
      }
      const errMsg = err.response?.data?.message || 'Registration failed';
      throw new Error(errMsg);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (profileData) => {
    try {
      const res = await api.put('/users/profile', profileData);
      setUser(res.data);
      localStorage.setItem('user', JSON.stringify(res.data));
      return res.data;
    } catch (err) {
      console.warn("Backend profile update failed, simulating update locally.", err);
      // Offline update
      const updatedUser = { ...user, ...profileData };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      // Sync in localStorage mock users list
      const cachedUsersStr = localStorage.getItem('stocksense_mock_users');
      if (cachedUsersStr) {
        const cachedUsers = JSON.parse(cachedUsersStr);
        const updatedUsers = cachedUsers.map(u => u.username === user.username ? { ...u, ...profileData } : u);
        localStorage.setItem('stocksense_mock_users', JSON.stringify(updatedUsers));
      }
      
      return updatedUser;
    }
  };

  const changePassword = async (oldPassword, newPassword) => {
    try {
      await api.put('/users/change-password', { oldPassword, newPassword });
    } catch (err) {
      console.warn("Backend password update failed, running in simulated mode.");
      
      const cachedUsersStr = localStorage.getItem('stocksense_mock_users');
      if (cachedUsersStr) {
        const cachedUsers = JSON.parse(cachedUsersStr);
        const matched = cachedUsers.find(u => u.username === user.username && u.password === oldPassword);
        if (matched) {
          const updatedUsers = cachedUsers.map(u => u.username === user.username ? { ...u, password: newPassword } : u);
          localStorage.setItem('stocksense_mock_users', JSON.stringify(updatedUsers));
          return;
        }
      }
      throw new Error(err.response?.data?.message || 'Password update failed. Incorrect current password.');
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateProfile, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
