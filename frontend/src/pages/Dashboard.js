import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import axios from 'axios';

const Dashboard = () => {
  const { user } = useAuthStore();
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGrievances();
  }, []);

  const fetchGrievances = async () => {
    try {
      const response = await axios.get('/api/grievances/my');
      setGrievances(response.data.data.grievances);
    } catch (error) {
      console.error('Error fetching grievances:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status) => {
    const classes = {
      submitted: 'status-submitted',
      in_review: 'status-in_review',
      resolved: 'status-resolved'
    };
    return classes[status] || 'status-submitted';
  };

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container">
        <div style={{ marginBottom: '2rem' }}>
          <h1>Welcome, {user?.name}! 👋</h1>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            Here's your grievance dashboard
          </p>
        </div>

        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          marginBottom: '2rem'
        }}>
          <div className="card" style={{ textAlign: 'center' }}>
            <h3 style={{ color: '#3b82f6' }}>Total Grievances</h3>
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{grievances.length}</div>
          </div>
          
          <div className="card" style={{ textAlign: 'center' }}>
            <h3 style={{ color: '#f59e0b' }}>Pending</h3>
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
              {grievances.filter(g => !['resolved', 'closed'].includes(g.status)).length}
            </div>
          </div>
          
          <div className="card" style={{ textAlign: 'center' }}>
            <h3 style={{ color: '#10b981' }}>Resolved</h3>
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
              {grievances.filter(g => ['resolved', 'closed'].includes(g.status)).length}
            </div>
          </div>
        </div>

        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '1fr 2fr',
          gap: '2rem',
          alignItems: 'start'
        }}>
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>Quick Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <Link to="/submit-grievance" className="btn btn-primary">
                📝 Submit New Grievance
              </Link>
              <Link to="/track" className="btn btn-secondary">
                🔍 Track Grievance
              </Link>
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>Recent Grievances</h3>
            {loading ? (
              <div style={{ textAlign: 'center' }}>
                <div className="spinner"></div>
              </div>
            ) : grievances.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#6b7280' }}>
                No grievances submitted yet.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {grievances.slice(0, 5).map((grievance) => (
                  <div key={grievance.id} style={{
                    padding: '1rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <h4 style={{ margin: 0, marginBottom: '0.25rem' }}>
                        {grievance.title}
                      </h4>
                      <p style={{ margin: 0, fontSize: '0.875rem', color: '#6b7280' }}>
                        {grievance.trackingId} • {new Date(grievance.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`status-badge ${getStatusClass(grievance.status)}`}>
                      {grievance.status.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;