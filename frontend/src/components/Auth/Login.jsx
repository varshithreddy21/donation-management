import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../contexts/AuthContext';
import { Eye, EyeOff, LogIn, Heart, Crown, Sparkles, Star } from 'lucide-react';

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { login, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  // Redirect if already authenticated
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = async (data) => {
    const result = await login(data.email, data.password);
    if (result.success) {
      navigate('/dashboard');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center ganesh-pattern">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center ganesh-pattern py-6 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg w-full space-y-6 sm:space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto h-16 w-16 sm:h-24 sm:w-24 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl sm:rounded-3xl flex items-center justify-center mb-4 sm:mb-6 shadow-2xl">
            <Crown className="h-9 w-9 sm:h-14 sm:w-14 text-yellow-100" />
          </div>
          <div className="enhanced-card mobile-padding mb-6 sm:mb-8">
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-3 mb-3 sm:mb-4">
              <Star className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-500" />
              <h2 className="mobile-header font-bold text-gray-900 text-center">
                Balapur Ganesh Utsav Samithi
              </h2>
              <Star className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-500" />
            </div>
            <p className="mobile-subheader text-orange-700 font-bold mb-2">
              Sacred Donation Management Portal
            </p>
            <p className="text-xs sm:text-sm text-gray-600">
              Managing devotee contributions with divine blessings
            </p>
          </div>
        </div>

        {/* Login Form */}
        <div className="festival-card">
          <div className="card-header">
            <div className="flex items-center justify-center space-x-2 sm:space-x-3">
              <div className="h-8 w-8 sm:h-10 sm:w-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg sm:rounded-xl flex items-center justify-center">
                <Sparkles className="h-4 w-4 sm:h-6 sm:w-6 text-white" />
              </div>
              <h3 className="text-lg sm:text-2xl font-bold text-gray-900">Administrator Access</h3>
            </div>
          </div>
          <div className="card-body">
            <form className="space-y-6 sm:space-y-8" onSubmit={handleSubmit(onSubmit)}>
              <div>
                <label htmlFor="email" className="block text-base sm:text-lg font-bold text-gray-800 mb-2 sm:mb-3">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  className={`input-field ${errors.email ? 'border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="Enter your administrative email"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address',
                    },
                  })}
                />
                {errors.email && (
                  <p className="mt-1 sm:mt-2 text-sm text-red-600 font-medium">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="password" className="block text-base sm:text-lg font-bold text-gray-800 mb-2 sm:mb-3">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className={`input-field pr-12 ${errors.password ? 'border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="Enter your secure password"
                    {...register('password', {
                      required: 'Password is required',
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters',
                      },
                    })}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 sm:pr-4 flex items-center hover:bg-gray-100 rounded-r-xl transition-colors duration-200"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 sm:h-6 sm:w-6 text-gray-500" />
                    ) : (
                      <Eye className="h-5 w-5 sm:h-6 sm:w-6 text-gray-500" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 sm:mt-2 text-sm text-red-600 font-medium">{errors.password.message}</p>
                )}
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full btn-primary flex items-center justify-center space-x-2 sm:space-x-3 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <div className="loading-spinner"></div>
                  ) : (
                    <>
                      <Crown className="h-5 w-5 sm:h-6 sm:w-6" />
                      <span className="text-base sm:text-lg">Enter Sacred Portal</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Default Credentials Info */}
        <div className="festival-card bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200">
          <div className="card-body">
            <div className="flex items-center space-x-2 sm:space-x-3 mb-3 sm:mb-4">
              <div className="h-8 w-8 sm:h-10 sm:w-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg sm:rounded-xl flex items-center justify-center">
                <LogIn className="h-4 w-4 sm:h-6 sm:w-6 text-white" />
              </div>
              <h3 className="text-sm sm:text-lg font-bold text-blue-800">Default Administrative Credentials:</h3>
            </div>
            <div className="text-xs sm:text-sm text-blue-700 space-y-1 sm:space-y-2 bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 border border-blue-200">
              <p className="font-semibold"><strong>Email:</strong> admin@balapurganesh.org</p>
              <p className="font-semibold"><strong>Password:</strong> admin123</p>
            </div>
            <p className="text-xs text-blue-600 mt-2 sm:mt-3 font-medium">
              🔒 Please change the default password after first login for security.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center">
          <div className="festival-card mobile-padding">
            <p className="text-xs sm:text-sm text-gray-600 font-medium">
              © 2024 Balapur Ganesh Utsav Samithi. All rights reserved.
            </p>
            <p className="text-xs text-orange-600 mt-1">
              Sacred technology for divine service
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;