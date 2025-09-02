import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { donationsAPI } from '../../services/api';
import { 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  MessageSquare, 
  RefreshCw,
  User,
  Calendar,
  Phone,
  Mail,
  DollarSign,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'react-toastify';

const DonationsList = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  
  const navigate = useNavigate();
  const perPage = 10;

  useEffect(() => {
    fetchDonations();
  }, [currentPage, searchTerm]);

  const fetchDonations = async () => {
    try {
      setLoading(true);
      const response = await donationsAPI.getAll(currentPage, perPage, searchTerm);
      setDonations(response.donations);
      setPagination(response.pagination);
    } catch (error) {
      toast.error('Failed to load donations');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset to first page when searching
  };

  const handleResendSMS = async (donationId) => {
    try {
      setActionLoading(donationId);
      await donationsAPI.resendSMS(donationId);
      toast.success('SMS sent successfully');
      fetchDonations(); // Refresh the list
    } catch (error) {
      toast.error('Failed to send SMS');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async () => {
    if (!selectedDonation) return;
    
    try {
      setActionLoading(selectedDonation.id);
      await donationsAPI.delete(selectedDonation.id);
      toast.success('Donation deleted successfully');
      setShowDeleteModal(false);
      setSelectedDonation(null);
      fetchDonations(); // Refresh the list
    } catch (error) {
      toast.error('Failed to delete donation');
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (dateString) => {
    return format(new Date(dateString), 'MMM dd, yyyy HH:mm');
  };

  const formatCurrency = (amount) => {
    return `₹${parseFloat(amount).toLocaleString('en-IN')}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-3 sm:space-y-0">
        <div>
          <h1 className="mobile-header font-bold text-gray-900">All Donations</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            Manage and view all donations with audit information
          </p>
        </div>
        <button
          onClick={() => navigate('/donations/add')}
          className="btn-primary flex items-center justify-center space-x-2 w-full sm:w-auto"
        >
          <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
          <span className="text-sm sm:text-base">Add Donation</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="card-body">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by donor name, phone, or email..."
                  className="input-field pl-9 sm:pl-10 text-sm sm:text-base"
                  value={searchTerm}
                  onChange={handleSearch}
                />
              </div>
            </div>
            <button
              onClick={fetchDonations}
              className="btn-secondary flex items-center justify-center space-x-2"
            >
              <RefreshCw className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="text-sm sm:text-base">Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Donations Table */}
      <div className="card">
        <div className="card-body p-0">
          {donations.length > 0 ? (
            <>
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="table-header">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Donor Details
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount & Payment
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        SMS Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Audit Information
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {donations.map((donation) => (
                      <tr key={donation.id} className="table-row">
                        <td className="px-6 py-4">
                          <div className="space-y-1">
                            <div className="flex items-center">
                              <User className="h-4 w-4 text-gray-400 mr-2" />
                              <span className="text-sm font-medium text-gray-900">
                                {donation.donor_name}
                              </span>
                            </div>
                            <div className="flex items-center">
                              <Phone className="h-4 w-4 text-gray-400 mr-2" />
                              <span className="text-sm text-gray-600">
                                {donation.phone_number}
                              </span>
                            </div>
                            {donation.email && (
                              <div className="flex items-center">
                                <Mail className="h-4 w-4 text-gray-400 mr-2" />
                                <span className="text-sm text-gray-600">
                                  {donation.email}
                                </span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-1">
                            <div className="flex items-center">
                              <DollarSign className="h-4 w-4 text-gray-400 mr-2" />
                              <span className="text-sm font-medium text-gray-900">
                                {formatCurrency(donation.donation_amount)}
                              </span>
                            </div>
                            <div className="text-sm text-gray-600 capitalize">
                              {donation.payment_method}
                            </div>
                            <div className="flex items-center">
                              <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                              <span className="text-sm text-gray-600">
                                {formatDate(donation.donation_date)}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-2">
                            <span className={`badge ${donation.sms_sent ? 'badge-success' : 'badge-warning'}`}>
                              {donation.sms_sent ? 'Sent' : 'Pending'}
                            </span>
                            {!donation.sms_sent && (
                              <button
                                onClick={() => handleResendSMS(donation.id)}
                                disabled={actionLoading === donation.id}
                                className="flex items-center space-x-1 text-xs text-blue-600 hover:text-blue-700 disabled:opacity-50"
                              >
                                {actionLoading === donation.id ? (
                                  <div className="loading-spinner w-3 h-3"></div>
                                ) : (
                                  <MessageSquare className="h-3 w-3" />
                                )}
                                <span>Send SMS</span>
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-1 text-xs text-gray-600">
                            <div>
                              <span className="font-medium">Added by:</span> {donation.creator_name}
                            </div>
                            <div>
                              <span className="font-medium">Created:</span> {formatDate(donation.created_at)}
                            </div>
                            {donation.updated_at !== donation.created_at && (
                              <>
                                <div>
                                  <span className="font-medium">Updated by:</span> {donation.updater_name}
                                </div>
                                <div>
                                  <span className="font-medium">Updated:</span> {formatDate(donation.updated_at)}
                                </div>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => navigate(`/donations/edit/${donation.id}`)}
                              className="p-1 text-blue-600 hover:text-blue-700 rounded"
                              title="Edit donation"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedDonation(donation);
                                setShowDeleteModal(true);
                              }}
                              className="p-1 text-red-600 hover:text-red-700 rounded"
                              title="Delete donation"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Compact List View */}
              <div className="md:hidden divide-y divide-gray-200">
                {donations.map((donation) => (
                  <div key={donation.id} className="p-3 hover:bg-gray-50">
                    {/* Main Row */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-semibold text-gray-900 truncate">
                            {donation.donor_name}
                          </span>
                          <span className={`badge text-xs ${donation.sms_sent ? 'badge-success' : 'badge-warning'}`}>
                            {donation.sms_sent ? 'SMS ✓' : 'SMS ⏳'}
                          </span>
                        </div>
                        <div className="flex items-center space-x-3 mt-1">
                          <span className="text-xs text-gray-600">
                            {donation.phone_number}
                          </span>
                          <span className="text-sm font-semibold text-green-600">
                            {formatCurrency(donation.donation_amount)}
                          </span>
                        </div>
                      </div>
                      
                      {/* Actions */}
                      <div className="flex items-center space-x-1 ml-2">
                        {!donation.sms_sent && (
                          <button
                            onClick={() => handleResendSMS(donation.id)}
                            disabled={actionLoading === donation.id}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                            title="Send SMS"
                          >
                            {actionLoading === donation.id ? (
                              <div className="loading-spinner w-3 h-3"></div>
                            ) : (
                              <MessageSquare className="h-3 w-3" />
                            )}
                          </button>
                        )}
                        <button
                          onClick={() => navigate(`/donations/edit/${donation.id}`)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                          title="Edit"
                        >
                          <Edit className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedDonation(donation);
                            setShowDeleteModal(true);
                          }}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                          title="Delete"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    {/* Secondary Info */}
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center space-x-3">
                        <span className="capitalize">{donation.payment_method}</span>
                        <span>{formatDate(donation.donation_date)}</span>
                      </div>
                      <span>by {donation.creator_name}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {pagination && pagination.pages > 1 && (
                <div className="px-3 sm:px-6 py-3 sm:py-4 border-t border-gray-200">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
                    <div className="text-xs sm:text-sm text-gray-700 text-center sm:text-left">
                      Showing {((currentPage - 1) * perPage) + 1} to {Math.min(currentPage * perPage, pagination.total)} of {pagination.total} donations
                    </div>
                    <div className="flex items-center justify-center space-x-2">
                      <button
                        onClick={() => setCurrentPage(currentPage - 1)}
                        disabled={!pagination.has_prev}
                        className="p-2 rounded border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm">
                        Page {currentPage} of {pagination.pages}
                      </span>
                      <button
                        onClick={() => setCurrentPage(currentPage + 1)}
                        disabled={!pagination.has_next}
                        className="p-2 rounded border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-8 sm:py-12 px-4">
              <User className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No donations found</h3>
              <p className="mt-1 text-xs sm:text-sm text-gray-500">
                {searchTerm ? 'Try adjusting your search terms.' : 'Get started by adding the first donation.'}
              </p>
              <div className="mt-4 sm:mt-6">
                <button
                  onClick={() => navigate('/donations/add')}
                  className="btn-primary flex items-center justify-center space-x-2"
                >
                  <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="text-sm sm:text-base">Add Donation</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedDonation && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 p-4">
          <div className="relative top-10 sm:top-20 mx-auto p-4 sm:p-5 border w-full max-w-sm sm:max-w-md shadow-lg rounded-lg bg-white">
            <div className="mt-2 sm:mt-3 text-center">
              <div className="mx-auto flex items-center justify-center h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-red-100">
                <Trash2 className="h-5 w-5 sm:h-6 sm:w-6 text-red-600" />
              </div>
              <h3 className="text-base sm:text-lg font-medium text-gray-900 mt-3 sm:mt-4">Delete Donation</h3>
              <div className="mt-2 px-2 sm:px-7 py-2 sm:py-3">
                <p className="text-xs sm:text-sm text-gray-500">
                  Are you sure you want to delete the donation from <strong>{selectedDonation.donor_name}</strong>
                  of <strong>{formatCurrency(selectedDonation.donation_amount)}</strong>?
                  This action cannot be undone.
                </p>
              </div>
              <div className="items-center px-2 sm:px-4 py-3">
                <div className="flex space-x-3 sm:space-x-4">
                  <button
                    onClick={() => {
                      setShowDeleteModal(false);
                      setSelectedDonation(null);
                    }}
                    className="btn-secondary flex-1 text-sm sm:text-base"
                    disabled={actionLoading}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={actionLoading}
                    className="btn-danger flex-1 flex items-center justify-center space-x-2 text-sm sm:text-base"
                  >
                    {actionLoading ? (
                      <div className="loading-spinner"></div>
                    ) : (
                      <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                    )}
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DonationsList;