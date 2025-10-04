import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Shield, ArrowLeft } from 'lucide-react';
import { gsap } from 'gsap';

const AuthLayout = ({ children }) => {
  const backgroundRef = useRef(null);

  useEffect(() => {
    // Create floating particles animation
    const particles = [];
    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      particle.className = 'absolute rounded-full bg-primary-200 dark:bg-primary-800 opacity-20';
      particle.style.width = Math.random() * 4 + 2 + 'px';
      particle.style.height = particle.style.width;
      particle.style.left = Math.random() * 100 + '%';
      particle.style.top = Math.random() * 100 + '%';
      
      backgroundRef.current?.appendChild(particle);
      particles.push(particle);
      
      // Animate particles
      gsap.to(particle, {
        y: -100,
        x: Math.random() * 100 - 50,
        duration: Math.random() * 10 + 10,
        repeat: -1,
        ease: 'none',
        delay: Math.random() * 5
      });
    }

    return () => {
      particles.forEach(particle => {
        particle.remove();
      });
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 relative overflow-hidden">
      {/* Animated background */}
      <div ref={backgroundRef} className="absolute inset-0 overflow-hidden pointer-events-none" />
      
      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary-600/10 to-secondary-600/10 dark:from-primary-900/20 dark:to-secondary-900/20" />
      
      {/* Navigation */}
      <nav className="relative z-10 p-6">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <Link to="/" className="flex items-center space-x-3 group">
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
              className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg group-hover:shadow-xl transition-all duration-200"
            >
              <Shield className="h-8 w-8 text-primary-600" />
            </motion.div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                Grievance Cell
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Academic Institution
              </p>
            </div>
          </Link>
          
          <Link
            to="/"
            className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </nav>

      {/* Main content */}
      <div className="relative z-10 flex items-center justify-center min-h-[calc(100vh-120px)] px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/20 p-8"
          >
            {children}
          </motion.div>
        </div>
      </div>

      {/* Decorative elements */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-primary-400 to-secondary-400 rounded-full opacity-10 blur-xl" />
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-r from-secondary-400 to-accent-400 rounded-full opacity-10 blur-xl" />
      <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-gradient-to-r from-accent-400 to-primary-400 rounded-full opacity-10 blur-xl" />
    </div>
  );
};

export default AuthLayout;