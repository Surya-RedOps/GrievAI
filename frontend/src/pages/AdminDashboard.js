import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import axios from 'axios';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const { user } = useAuthStore();
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGrievances();
  }, []);

  const fetchGrievances = async () => {
    try {
      const response = await axios.get('/api/admin/grievances');
      setGrievances(response.data.data.grievances);
    } catch (error) {
      toast.error('Failed to fetch grievances');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (grievanceId, newStatus) => {
    try {
      await axios.put(`/api/admin/grievances/${grievanceId}/status`, {
        status: newStatus,
        comment: `Status changed to ${newStatus}`
      });
      toast.success('Status updated successfully');
      fetchGrievances(); // Refresh list
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      submitted: '#3b82f6',
      in_progress: '#f59e0b',
      resolved: '#10b981',
      closed: '#6b7280',
      rejected: '#ef4444'
    };
    return colors[status] || '#6b7280';
  };

  if (user?.role !== 'admin') {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h1>Access Denied</h1>
        <p>Admin access required</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container">
        <h1>Admin Dashboard</h1>
        <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
          Manage all grievances and update their status
        </p>

        {loading ? (
          <div style={{ textAlign: 'center' }}>
            <div className="spinner"></div>
          </div>
        ) : (
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>All Grievances ({grievances.length})</h3>
            
            {grievances.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#6b7280' }}>No grievances found</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Tracking ID</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Title</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Category</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Urgency</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Submitted</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {grievances.map((grievance) => (
                      <tr key={grievance.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                        <td style={{ padding: '12px', fontWeight: '500' }}>
                          {grievance.trackingId}
                        </td>
                        <td style={{ padding: '12px' }}>
                          <div>
                            <div style={{ fontWeight: '500' }}>{grievance.title}</div>
                            <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                              {grievance.description.substring(0, 50)}...
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '12px', textTransform: 'capitalize' }}>
                          {grievance.category}
                        </td>
                        <td style={{ padding: '12px' }}>
                          <span style={{
                            padding: '4px 8px',
                            borderRadius: '12px',
                            fontSize: '0.75rem',
                            fontWeight: '600',
                            background: grievance.urgency === 'high' ? '#fee2e2' : 
                                       grievance.urgency === 'medium' ? '#fef3c7' : '#f0f9ff',
                            color: grievance.urgency === 'high' ? '#dc2626' : 
                                   grievance.urgency === 'medium' ? '#d97706' : '#2563eb'
                          }}>
                            {grievance.urgency}
                          </span>
                        </td>
                        <td style={{ padding: '12px' }}>
                          <span style={{
                            padding: '4px 8px',
                            borderRadius: '12px',
                            fontSize: '0.75rem',
                            fontWeight: '600',
                            background: '#f3f4f6',
                            color: getStatusColor(grievance.status)
                          }}>
                            {grievance.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td style={{ padding: '12px', fontSize: '0.875rem', color: '#6b7280' }}>
                          {new Date(grievance.createdAt).toLocaleDateString()}
                        </td>
                        <td style={{ padding: '12px' }}>
                          <select
                            value={grievance.status}
                            onChange={(e) => updateStatus(grievance.id, e.target.value)}
                            style={{
                              padding: '6px 8px',
                              border: '1px solid #d1d5db',
                              borderRadius: '6px',
                              fontSize: '0.875rem'
                            }}
                          >
                            <option value="submitted">Submitted</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                            <option value="closed">Closed</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;