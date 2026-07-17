// frontend/src/context/AuthContext.jsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('edupath_token');
    const storedUser = localStorage.getItem('edupath_user');
    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, motDePasse) => {
    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', { email, motDePasse });
      const { token, user } = response.data;
      localStorage.setItem('edupath_token', token);
      localStorage.setItem('edupath_user', JSON.stringify(user));
      setUser(user);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Erreur de connexion'
      };
    }
  };

  const register = async (nom, email, motDePasse, role) => {
    try {
      await axios.post('http://localhost:5000/api/auth/register', { nom, email, motDePasse, role });
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Erreur d'inscription"
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('edupath_token');
    localStorage.removeItem('edupath_user');
    setUser(null);
  };

  /**
   * Update logged-in user's profile/password.
   * Calls PUT /api/auth/me and syncs localStorage.
   */
  const updateMe = async (payload) => {
    try {
      const token = localStorage.getItem('edupath_token');
      const res = await axios.put('http://localhost:5000/api/auth/me', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const updated = res.data;
      const merged = { ...user, ...updated };
      setUser(merged);
      localStorage.setItem('edupath_user', JSON.stringify(merged));
      return { success: true, user: merged };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Erreur de mise à jour.'
      };
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateMe, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);