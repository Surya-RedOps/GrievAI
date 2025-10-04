import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const SubmitGrievance = () => {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  const categories = [
    { value: 'academic', label: 'Academic Issues' },
    { value: 'administrative', label: 'Administrative Issues' },
    { value: 'harassment', label: 'Harassment' },
    { value: 'infrastructure', label: 'Infrastructure' },
    { value: 'financial', label: 'Financial Issues' },
    { value: 'other', label: 'Other' }
  ];

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const response = await axios.post('/api/grievances', data);
      if (response.data.success) {
        toast.success(`Grievance submitted! Tracking ID: ${response.data.data.grievance.trackingId}`);
        reset();
        navigate('/dashboard');
      }
    } catch (error) {
      toast.error('Failed to submit grievance');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container" style={{ maxWidth: '800px' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1>Submit New Grievance</h1>
          <p style={{ color: '#6b7280' }}>
            Report your concern and we'll work to resolve it promptly
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input
                type="text"
                className="form-input"
                {...register('title', {
                  required: 'Title is required',
                  minLength: { value: 5, message: 'Title must be at least 5 characters' }
                })}
                placeholder="Brief title of your grievance"
              />
              {errors.title && <div className="form-error">{errors.title.message}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                className="form-input"
                {...register('category', { required: 'Category is required' })}
              >
                <option value="">Select a category</option>
                {categories.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
              {errors.category && <div className="form-error">{errors.category.message}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Urgency Level</label>
              <select className="form-input" {...register('urgency')}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea
                className="form-input"
                rows={6}
                {...register('description', {
                  required: 'Description is required',
                  minLength: { value: 10, message: 'Description must be at least 10 characters' }
                })}
                placeholder="Provide detailed information about your grievance..."
              />
              {errors.description && <div className="form-error">{errors.description.message}</div>}
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => reset()}
                className="btn btn-secondary"
              >
                Reset
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isLoading}
              >
                {isLoading ? <span className="spinner"></span> : 'Submit Grievance'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SubmitGrievance;