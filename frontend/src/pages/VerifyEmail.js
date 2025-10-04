import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import toast from 'react-hot-toast';

const VerifyEmail = () => {
  const [isLoading, setIsLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const phone = location.state?.phone;

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const response = await axios.post('/api/auth/verify-otp', {
        phone,
        otp: data.otp
      });
      
      if (response.data.success) {
        toast.success('OTP verified successfully!');
        navigate('/login');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  if (!phone) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h1>Invalid Access</h1>
        <p>Please register first</p>
      </div>
    );
  }

  return (
    <div style={{ 
      minHeight: '80vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center' 
    }}>
      <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '1rem' }}>Verify Your Phone</h2>
        <p style={{ textAlign: 'center', color: '#6b7280', marginBottom: '2rem' }}>
          We've sent a 6-digit OTP to <strong>{phone}</strong>
        </p>


        
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-group">
            <label className="form-label">Enter OTP</label>
            <input
              type="text"
              className="form-input"
              {...register('otp', { 
                required: 'OTP is required',
                pattern: {
                  value: /^\d{6}$/,
                  message: 'OTP must be 6 digits'
                }
              })}
              placeholder="Enter 6-digit OTP"
              maxLength={6}
              style={{ textAlign: 'center', fontSize: '1.2rem', letterSpacing: '0.2em' }}
            />
            {errors.otp && <div className="form-error">{errors.otp.message}</div>}
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginBottom: '1rem' }}
            disabled={isLoading}
          >
            {isLoading ? <span className="spinner"></span> : 'Verify OTP'}
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: '0.9rem', color: '#6b7280' }}>
          <p>Didn't receive the OTP? Check your spam folder or try registering again.</p>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;