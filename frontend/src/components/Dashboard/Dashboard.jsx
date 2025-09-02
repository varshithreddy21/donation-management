import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { donationsAPI } from '../../services/api';
import {
  Heart,
  Users,
  DollarSign,
  MessageSquare,
  Plus,
  TrendingUp,
  Calendar,
  Clock,
  Crown,
  Sparkles,
  Gift,
  Star
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentDonations, setRecentDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch statistics
      const statsResponse = await donationsAPI.getStats();
      setStats(statsResponse);
      
      // Fetch recent donations
      const donationsResponse = await donationsAPI.getAll(1, 5);
      setRecentDonations(donationsResponse.donations);
      
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Devotees',
      value: stats?.total_donations || 0,
      subtitle: 'Blessed Contributors',
      icon: Heart,
      gradient: 'from-pink-500 to-rose-500',
      bgGradient: 'from-pink-50 to-rose-50',
    },
    {
      title: 'Total Offerings',
      value: `₹${(stats?.total_amount || 0).toLocaleString('en-IN')}`,
      subtitle: 'Sacred Contributions',
      icon: Crown,
      gradient: 'from-yellow-500 to-orange-500',
      bgGradient: 'from-yellow-50 to-orange-50',
    },
    {
      title: 'Recent Blessings',
      value: stats?.recent_donations || 0,
      subtitle: 'Last 7 days',
      icon: Sparkles,
      gradient: 'from-blue-500 to-indigo-500',
      bgGradient: 'from-blue-50 to-indigo-50',
    },
    {
      title: 'Thank You Messages',
      value: stats?.sms_sent || 0,
      subtitle: `${stats?.sms_pending || 0} pending`,
      icon: MessageSquare,
      gradient: 'from-green-500 to-emerald-500',
      bgGradient: 'from-green-50 to-emerald-50',
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-10">
      {/* Header */}
      <div className="enhanced-card mobile-padding">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="h-12 w-12 sm:h-16 sm:w-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-xl">
              <Crown className="h-7 w-7 sm:h-10 sm:w-10 text-yellow-100" />
            </div>
            <div>
              <h1 className="mobile-header font-bold text-gray-900 mb-1 sm:mb-2">Festival Dashboard</h1>
              <p className="mobile-subheader text-orange-700 font-medium">
                Balapur Ganesh Utsav Samithi
              </p>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                Managing Sacred Contributions
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/donations/add')}
            className="enhanced-button flex items-center justify-center space-x-2 sm:space-x-3 w-full sm:w-auto"
          >
            <Gift className="h-5 w-5 sm:h-6 sm:w-6" />
            <span className="text-sm sm:text-base">Record New Offering</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="enhanced-card overflow-hidden">
              <div className={`h-1 sm:h-2 bg-gradient-to-r ${stat.gradient}`}></div>
              <div className="p-4 sm:p-6">
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <div className={`p-2 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-br ${stat.gradient} shadow-lg`}>
                    <Icon className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                  </div>
                  <Star className="h-4 w-4 sm:h-6 sm:w-6 text-yellow-400" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-gray-600 uppercase tracking-wide">{stat.title}</p>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mt-1 sm:mt-2">{stat.value}</p>
                  {stat.subtitle && (
                    <p className="text-xs sm:text-sm text-orange-600 font-medium mt-1">{stat.subtitle}</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Donations */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
        {/* Recent Donations Table */}
        <div className="festival-card">
          <div className="card-header">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-3 sm:space-y-0">
              <div className="flex items-center space-x-2 sm:space-x-3">
                <div className="h-8 w-8 sm:h-10 sm:w-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg sm:rounded-xl flex items-center justify-center">
                  <Heart className="h-4 w-4 sm:h-6 sm:w-6 text-white" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-900">Recent Sacred Offerings</h3>
              </div>
              <button
                onClick={() => navigate('/donations')}
                className="text-orange-600 hover:text-orange-700 text-xs sm:text-sm font-semibold bg-orange-100 hover:bg-orange-200 px-3 py-2 sm:px-4 sm:py-2 rounded-lg transition-all duration-200 w-full sm:w-auto text-center"
              >
                View All Offerings
              </button>
            </div>
          </div>
          <div className="card-body p-0">
            {recentDonations.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-orange-200">
                  <thead className="table-header">
                    <tr>
                      <th className="px-3 py-3 sm:px-6 sm:py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                        Devotee Details
                      </th>
                      <th className="px-3 py-3 sm:px-6 sm:py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                        Sacred Offering
                      </th>
                      <th className="px-3 py-3 sm:px-6 sm:py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-orange-100">
                    {recentDonations.map((donation) => (
                      <tr key={donation.id} className="table-row hover:bg-orange-50">
                        <td className="px-3 py-3 sm:px-6 sm:py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2 sm:space-x-3">
                            <div className="h-8 w-8 sm:h-10 sm:w-10 bg-gradient-to-br from-orange-400 to-red-400 rounded-full flex items-center justify-center">
                              <span className="text-white font-bold text-xs sm:text-sm">
                                {donation.donor_name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <div className="text-xs sm:text-sm font-bold text-gray-900">
                                {donation.donor_name}
                              </div>
                              <div className="text-xs sm:text-sm text-orange-600 font-medium">
                                {donation.phone_number}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 sm:px-6 sm:py-4 whitespace-nowrap">
                          <div className="text-sm sm:text-lg font-bold text-green-700">
                            ₹{donation.donation_amount.toLocaleString('en-IN')}
                          </div>
                          <div className="text-xs sm:text-sm text-gray-600 font-medium capitalize">
                            {donation.payment_method}
                          </div>
                        </td>
                        <td className="px-3 py-3 sm:px-6 sm:py-4 whitespace-nowrap">
                          <span className={`badge text-xs ${donation.sms_sent ? 'badge-success' : 'badge-warning'}`}>
                            {donation.sms_sent ? '✓ Blessed' : '⏳ Pending'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="h-20 w-20 bg-gradient-to-br from-orange-400 to-red-400 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No Sacred Offerings Yet</h3>
                <p className="text-gray-600 mb-6">
                  Begin the blessed journey by recording the first devotee contribution.
                </p>
                <button
                  onClick={() => navigate('/donations/add')}
                  className="btn-primary"
                >
                  <Gift className="h-5 w-5 mr-2" />
                  Record First Offering
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="festival-card">
          <div className="card-header">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="h-8 w-8 sm:h-10 sm:w-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg sm:rounded-xl flex items-center justify-center">
                <Sparkles className="h-4 w-4 sm:h-6 sm:w-6 text-white" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900">Festival Actions</h3>
            </div>
          </div>
          <div className="card-body">
            <div className="space-y-3 sm:space-y-4">
              <button
                onClick={() => navigate('/donations/add')}
                className="w-full flex items-center justify-between p-4 sm:p-6 border-2 border-orange-200 rounded-xl sm:rounded-2xl hover:bg-gradient-to-r hover:from-orange-50 hover:to-red-50 hover:border-orange-300 transition-all duration-300 hover:shadow-lg"
              >
                <div className="flex items-center">
                  <div className="p-2 sm:p-3 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg sm:rounded-xl shadow-lg">
                    <Gift className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                  </div>
                  <div className="ml-3 sm:ml-4 text-left">
                    <p className="text-sm sm:text-lg font-bold text-gray-900">Record New Offering</p>
                    <p className="text-xs sm:text-sm text-orange-600 font-medium">Add devotee contribution</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => navigate('/donations')}
                className="w-full flex items-center justify-between p-4 sm:p-6 border-2 border-blue-200 rounded-xl sm:rounded-2xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:border-blue-300 transition-all duration-300 hover:shadow-lg"
              >
                <div className="flex items-center">
                  <div className="p-2 sm:p-3 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg sm:rounded-xl shadow-lg">
                    <Users className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                  </div>
                  <div className="ml-3 sm:ml-4 text-left">
                    <p className="text-sm sm:text-lg font-bold text-gray-900">View All Offerings</p>
                    <p className="text-xs sm:text-sm text-blue-600 font-medium">Browse sacred contributions</p>
                  </div>
                </div>
              </button>

              <div className="p-4 sm:p-6 bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-xl sm:rounded-2xl">
                <div className="flex items-center">
                  <div className="p-2 sm:p-3 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-lg sm:rounded-xl shadow-lg">
                    <Calendar className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                  </div>
                  <div className="ml-3 sm:ml-4">
                    <p className="text-sm sm:text-lg font-bold text-gray-900">Festival Date</p>
                    <p className="text-xs sm:text-sm text-orange-700 font-semibold">
                      {format(new Date(), 'EEEE, MMMM do, yyyy')}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">Auspicious day for offerings</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;