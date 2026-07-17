// frontend/src/pages/Dashboard.jsx
import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <div style={{ padding: '2rem' }}>
      <div className="glass-panel" style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
        <h1>🎓 Bienvenue, {user?.nom || 'Étudiant'} ! | Welcome!</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
          Rôle : {user?.role === 'teacher' ? 'Professeur' : user?.role === 'admin' ? 'Administrateur' : 'Étudiant'}
        </p>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          
            <button onClick={() => navigate('/workspace')} style={{ padding: '10px 20px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                Aller à l'espace de travail | Go to Workspace
            </button>
          <button onClick={handleLogout} style={{ padding: '10px 20px', background: 'var(--accent)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
            Se déconnecter | Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;