import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuthStore } from '../stores/authStore';

const Register = () => {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { register: registerUser } = useAuthStore();

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const response = await axios.post('/api/auth/register', data);
      if (response.data.success) {
        // Send real email using EmailJS
        const { sendOTPEmail } = await import('../utils/emailService');
        await sendOTPEmail(response.data.email, response.data.otp, response.data.name);
        
        toast.success('Registration successful! Check your email for OTP.');
        navigate('/verify-email', { 
          state: { phone: data.phone }
        });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '80vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center' 
    }}>
      <div className="card" style={{ width: '100%', maxWidth: '500px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Create Account</h2>
        
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-input"
              {...register('name', { required: 'Name is required' })}
              placeholder="Enter your full name"
            />
            {errors.name && <div className="form-error">{errors.name.message}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Mobile Number</label>
            <input
              type="tel"
              className="form-input"
              {...register('phone', {
                required: 'Mobile number is required',
                pattern: {
                  value: /^[+]?[0-9]{10,15}$/,
                  message: 'Enter valid mobile number (10-15 digits)'
                }
              })}
              placeholder="Enter your mobile number (+1234567890)"
            />
            {errors.phone && <div className="form-error">{errors.phone.message}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Role</label>
            <select
              className="form-input"
              {...register('role', { required: 'Role is required' })}
            >
              <option value="">Select your role</option>
              <option value="student">Student</option>
              <option value="faculty">Faculty</option>
              <option value="staff">Staff</option>
            </select>
            {errors.role && <div className="form-error">{errors.role.message}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">ID Number</label>
            <input
              type="text"
              className="form-input"
              {...register('idNumber', { required: 'ID number is required' })}
              placeholder="Enter your ID number"
            />
            {errors.idNumber && <div className="form-error">{errors.idNumber.message}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              {...register('password', { 
                required: 'Password is required',
                minLength: { value: 6, message: 'Password must be at least 6 characters' }
              })}
              placeholder="Create a password"
            />
            {errors.password && <div className="form-error">{errors.password.message}</div>}
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginBottom: '1rem' }}
            disabled={isLoading}
          >
            {isLoading ? <span className="spinner"></span> : 'Create Account'}
          </button>
        </form>

        <div style={{ textAlign: 'center' }}>
          <p>Already have an account? <Link to="/login">Sign in here</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Register;