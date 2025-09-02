import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { donationsAPI } from '../../services/api';
import { ArrowLeft, Save, MessageSquare, AlertCircle, Gift, Crown, Sparkles, Heart } from 'lucide-react';
import { toast } from 'react-toastify';

const AddDonation = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [smsStatus, setSmsStatus] = useState(null);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    defaultValues: {
      payment_method: 'cash',
    },
  });

  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true);
      setSmsStatus(null);

      // Automatically prepend +91 to phone number if not already present
      const formattedData = {
        ...data,
        phone_number: data.phone_number.startsWith('+91')
          ? data.phone_number
          : `+91${data.phone_number}`
      };

      const response = await donationsAPI.create(formattedData);
      
      // Show success message
      toast.success('Donation added successfully!');
      
      // Set SMS status
      if (response.sms_sent) {
        setSmsStatus({ success: true, message: 'Thank you SMS sent successfully' });
      } else if (response.sms_error) {
        setSmsStatus({ success: false, message: response.sms_error });
      }

      // Reset form
      reset();

      // Navigate to donations list after a short delay
      setTimeout(() => {
        navigate('/donations');
      }, 2000);

    } catch (error) {
      toast.error('Failed to add donation');
    } finally {
      setIsSubmitting(false);
    }
  };

  const donationAmount = watch('donation_amount');

  return (
    <div className="space-y-6 sm:space-y-10">
      {/* Header */}
      <div className="enhanced-card mobile-padding">
        <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-2 sm:p-3 rounded-lg sm:rounded-xl border-2 border-orange-300 hover:bg-orange-50 transition-all duration-200 hover:shadow-md self-start"
          >
            <ArrowLeft className="h-5 w-5 sm:h-6 sm:w-6 text-orange-600" />
          </button>
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="h-12 w-12 sm:h-16 sm:w-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-xl">
              <Gift className="h-7 w-7 sm:h-10 sm:w-10 text-yellow-100" />
            </div>
            <div>
              <h1 className="mobile-header font-bold text-gray-900">Record Sacred Offering</h1>
              <p className="mobile-subheader text-orange-700 font-medium mt-1">
                Balapur Ganesh Utsav Samithi
              </p>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                New Devotee Contribution
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* SMS Status Alert */}
      {smsStatus && (
        <div className={`p-6 rounded-2xl border-2 ${
          smsStatus.success
            ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-300 text-green-800'
            : 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-300 text-yellow-800'
        } shadow-lg`}>
          <div className="flex items-center">
            <div className={`p-2 rounded-xl ${smsStatus.success ? 'bg-green-200' : 'bg-yellow-200'}`}>
              <MessageSquare className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <span className="font-bold text-lg">Gratitude Message Status:</span>
              <p className="mt-1 font-medium">{smsStatus.message}</p>
            </div>
          </div>
        </div>
      )}

      {/* Form */}
      <div className="enhanced-card max-w-4xl mx-auto">
        <div className="card-header">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="h-10 w-10 sm:h-12 sm:w-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg">
              <Heart className="h-5 w-5 sm:h-7 sm:w-7 text-white" />
            </div>
            <div>
              <h2 className="text-lg sm:text-2xl font-bold text-gray-900">Devotee Offering Details</h2>
              <p className="text-xs sm:text-sm text-orange-600 font-medium mt-1">
                Complete the sacred contribution information below
              </p>
            </div>
          </div>
        </div>
        
        <div className="card-body">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
            {/* Donor Name */}
            <div>
              <label htmlFor="donor_name" className="block text-base sm:text-lg font-bold text-gray-800 mb-2 sm:mb-3">
                Devotee Name *
              </label>
              <input
                id="donor_name"
                type="text"
                className={`enhanced-input ${errors.donor_name ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="Enter devotee's full name"
                {...register('donor_name', {
                  required: 'Devotee name is required',
                  minLength: {
                    value: 2,
                    message: 'Name must be at least 2 characters',
                  },
                })}
              />
              {errors.donor_name && (
                <p className="mt-1 sm:mt-2 text-sm text-red-600 font-medium">{errors.donor_name.message}</p>
              )}
            </div>

            {/* Phone Number */}
            <div>
              <label htmlFor="phone_number" className="block text-base sm:text-lg font-bold text-gray-800 mb-2 sm:mb-3">
                Mobile Number *
              </label>
              <div className="relative">
                <span className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-orange-600 font-bold text-sm sm:text-lg">+91</span>
                <input
                  id="phone_number"
                  type="tel"
                  className={`enhanced-input pl-12 sm:pl-16 ${errors.phone_number ? 'border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="Enter 10-digit mobile number"
                  {...register('phone_number', {
                    required: 'Phone number is required',
                    pattern: {
                      value: /^[6-9]\d{9}$/,
                      message: 'Please enter a valid 10-digit Indian mobile number',
                    },
                  })}
                />
              </div>
              {errors.phone_number && (
                <p className="mt-1 sm:mt-2 text-sm text-red-600 font-medium">{errors.phone_number.message}</p>
              )}
              <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-orange-600 font-medium">
                Gratitude message will be sent to +91{watch('phone_number') || 'XXXXXXXXXX'}
              </p>
            </div>

            {/* Email (Optional) */}
            <div>
              <label htmlFor="email" className="block text-base sm:text-lg font-bold text-gray-800 mb-2 sm:mb-3">
                Email Address (Optional)
              </label>
              <input
                id="email"
                type="email"
                className={`input-field ${errors.email ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="Enter email address (optional)"
                {...register('email', {
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Please enter a valid email address',
                  },
                })}
              />
              {errors.email && (
                <p className="mt-1 sm:mt-2 text-sm text-red-600 font-medium">{errors.email.message}</p>
              )}
            </div>

            {/* Donation Amount */}
            <div>
              <label htmlFor="donation_amount" className="block text-base sm:text-lg font-bold text-gray-800 mb-2 sm:mb-3">
                Sacred Offering Amount (₹) *
              </label>
              <div className="relative">
                <span className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-green-600 font-bold text-lg sm:text-xl">₹</span>
                <input
                  id="donation_amount"
                  type="number"
                  step="0.01"
                  min="1"
                  className={`enhanced-input pl-10 sm:pl-12 font-semibold ${errors.donation_amount ? 'border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="0.00"
                  {...register('donation_amount', {
                    required: 'Offering amount is required',
                    min: {
                      value: 1,
                      message: 'Offering amount must be at least ₹1',
                    },
                    max: {
                      value: 1000000,
                      message: 'Offering amount cannot exceed ₹10,00,000',
                    },
                  })}
                />
              </div>
              {errors.donation_amount && (
                <p className="mt-1 sm:mt-2 text-sm text-red-600 font-medium">{errors.donation_amount.message}</p>
              )}
              {donationAmount && !errors.donation_amount && (
                <p className="mt-1 sm:mt-2 text-sm text-green-700 font-bold">
                  Blessed Amount: ₹{parseFloat(donationAmount).toLocaleString('en-IN')}
                </p>
              )}
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-base sm:text-lg font-bold text-gray-800 mb-3 sm:mb-4">
                Offering Method *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <label className="flex items-center p-3 sm:p-4 border-2 border-orange-200 rounded-lg sm:rounded-xl hover:bg-orange-50 cursor-pointer transition-all duration-200">
                  <input
                    type="radio"
                    value="cash"
                    className="h-4 w-4 sm:h-5 sm:w-5 text-orange-600 focus:ring-orange-500 border-gray-300"
                    {...register('payment_method', { required: 'Payment method is required' })}
                  />
                  <span className="ml-2 sm:ml-3 text-base sm:text-lg font-semibold text-gray-700">Cash</span>
                </label>
                <label className="flex items-center p-3 sm:p-4 border-2 border-orange-200 rounded-lg sm:rounded-xl hover:bg-orange-50 cursor-pointer transition-all duration-200">
                  <input
                    type="radio"
                    value="cheque"
                    className="h-4 w-4 sm:h-5 sm:w-5 text-orange-600 focus:ring-orange-500 border-gray-300"
                    {...register('payment_method', { required: 'Payment method is required' })}
                  />
                  <span className="ml-2 sm:ml-3 text-base sm:text-lg font-semibold text-gray-700">Cheque</span>
                </label>
              </div>
              {errors.payment_method && (
                <p className="mt-1 sm:mt-2 text-sm text-red-600 font-medium">{errors.payment_method.message}</p>
              )}
            </div>

            {/* SMS Notice */}
            <div className="devotee-info-card">
              <div className="flex items-start">
                <div className="p-2 sm:p-3 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg sm:rounded-xl shadow-lg">
                  <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <div className="ml-3 sm:ml-4">
                  <h4 className="text-base sm:text-lg font-bold text-blue-800">Blessed Gratitude Message</h4>
                  <p className="text-xs sm:text-sm text-blue-700 mt-1 sm:mt-2 font-medium">
                    A sacred thank you message will be automatically sent to the devotee's mobile number
                    after recording this offering, spreading divine blessings.
                  </p>
                </div>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-6 pt-6 sm:pt-8 border-t-2 border-orange-200">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="enhanced-secondary-button w-full sm:w-auto"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="enhanced-button flex items-center justify-center space-x-2 sm:space-x-3 w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="loading-spinner"></div>
                ) : (
                  <Crown className="h-5 w-5 sm:h-6 sm:w-6" />
                )}
                <span className="text-sm sm:text-base">{isSubmitting ? 'Recording Sacred Offering...' : 'Record Sacred Offering'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddDonation;