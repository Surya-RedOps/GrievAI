import React, { useState } from 'react';
import axios from 'axios';

const TrackGrievance = () => {
  const [trackingId, setTrackingId] = useState('');
  const [grievance, setGrievance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!trackingId.trim()) return;

    setLoading(true);
    setError('');
    setGrievance(null);

    try {
      const response = await axios.get(`/api/grievances/track/${trackingId}`);
      setGrievance(response.data.data.grievance);
    } catch (err) {
      setError('Grievance not found. Please check the tracking ID.');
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
      <div className="container" style={{ maxWidth: '800px' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h1>Track Your Grievance</h1>
          <p style={{ color: '#6b7280', fontSize: '1.1rem' }}>
            Enter your tracking ID to check the status of your grievance
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem' }}>
            <input
              type="text"
              value={trackingId}
              onChange={(e) => setTrackingId(e.target.value)}
              placeholder="Enter tracking ID (e.g., GRV2024000001)"
              className="form-input"
              style={{ flex: 1 }}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? <span className="spinner"></span> : 'Track'}
            </button>
          </form>
        </div>

        {error && (
          <div style={{
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#dc2626',
            padding: '1rem',
            borderRadius: '8px',
            marginTop: '1rem'
          }}>
            {error}
          </div>
        )}

        {grievance && (
          <div className="card" style={{ marginTop: '2rem' }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'flex-start',
              marginBottom: '2rem'
            }}>
              <div>
                <h2 style={{ margin: 0, marginBottom: '0.5rem' }}>{grievance.title}</h2>
                <p style={{ margin: 0, color: '#6b7280' }}>
                  Tracking ID: {grievance.trackingId}
                </p>
              </div>
              <span className={`status-badge ${getStatusClass(grievance.status)}`}>
                {grievance.status.replace('_', ' ')}
              </span>
            </div>

            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '2rem'
            }}>
              <div>
                <h3>Grievance Details</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div>
                    <strong>Category:</strong> {grievance.category}
                  </div>
                  <div>
                    <strong>Urgency:</strong> {grievance.urgency}
                  </div>
                  <div>
                    <strong>Submitted:</strong> {new Date(grievance.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>

              <div>
                <h3>Status Timeline</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {grievance.statusHistory?.map((status, index) => (
                    <div key={index} style={{ 
                      display: 'flex', 
                      alignItems: 'flex-start',
                      gap: '0.75rem'
                    }}>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        background: '#3b82f6',
                        borderRadius: '50%',
                        marginTop: '0.5rem',
                        flexShrink: 0
                      }}></div>
                      <div>
                        <div style={{ fontWeight: '500' }}>
                          {status.status.replace('_', ' ').toUpperCase()}
                        </div>
                        <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                          {new Date(status.timestamp).toLocaleString()}
                        </div>
                        {status.comment && (
                          <div style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                            {status.comment}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ marginTop: '2rem', padding: '1rem', background: '#f9fafb', borderRadius: '8px' }}>
              <h4>Description:</h4>
              <p style={{ margin: 0 }}>{grievance.description}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackGrievance;