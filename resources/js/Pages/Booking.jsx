import React, { useState, useMemo, useEffect } from 'react';
import { MainLayout } from '../sidebar/Sidebar';
import { ChevronLeft, ChevronRight, Search, Filter, Download, Pencil } from 'lucide-react';
import { apiFetch } from '../lib/api';
import {EditBookingModal } from './BookingModal/EditBookingModal'

export const Booking = () => {
    //pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const itemsPerPage = 10;

  const[allBookings, setAllBookings] = useState([]);
  const[loading, setLoading] = useState();
  const[error, setError] = useState();
  // Booking data from backend
  function toArray(payload) {
    if(Array.isArray(payload)) return payload;
    if(Array.isArray(payload.data)) return payload.data;
  }
 useEffect(() => {
  async function loadBookings() {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/bookings'); 
      setAllBookings(toArray(data));
    } catch (e) {
      setError(e.message || 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  }
  loadBookings();
}, []);
  

  // Filter bookings based on search
const filteredBookings = useMemo(() => {
  return allBookings.filter((booking) =>
    String(booking.client_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    String(booking.reference_code || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    String(booking.status || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    String(booking.client_email || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
    String(booking.status || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    String(booking.payment || '').toLowerCase().includes(searchTerm.toLowerCase()) 


  );
}, [allBookings, searchTerm]);

  // Pagination
  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const currentBookings = filteredBookings.slice(startIdx, startIdx + itemsPerPage);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-green-100 text-green-700 border-green-300';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'Cancelled':
        return 'bg-red-100 text-red-700 border-red-300';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getPaymentColor = (payment) => {
    switch (payment) {
      case 'Paid':
        return 'bg-green-50 text-green-700';
      case 'Pending':
        return 'bg-yellow-50 text-yellow-700';
      case 'Refunded':
        return 'bg-red-50 text-red-700';
      default:
        return 'bg-gray-50 text-gray-700';
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-amber-950 mb-2">Bookings</h1>
            <p className="text-amber-700">Manage all clinic appointments and reservations</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-600 to-orange-500 text-white rounded-lg font-medium hover:shadow-lg transition-shadow">
            <Download size={18} />
            Export
          </button>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white rounded-2xl p-6 shadow-md border border-amber-100">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 text-amber-600" size={20} />
              <input
                type="text"
                placeholder="Search by patient, service, or doctor..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-10 pr-4 py-2 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              />
            </div>
            <button className="flex items-center gap-2 px-4 py-2 border border-amber-200 text-amber-900 rounded-lg hover:bg-amber-50 transition-colors">
              <Filter size={18} />
              Filter
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-md border border-amber-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-200">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-bold text-amber-950">Reference Code</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-amber-950">Client Name</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-amber-950">Email</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-amber-950">Doctor</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-amber-950">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-amber-950">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-100">
                {currentBookings.map((booking, idx) => (
                  <tr
                    key={booking.id}
                    className="hover:bg-amber-50 transition-colors"
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-amber-950">{booking.reference_code}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-amber-950">{booking.client_name}</p>
                    </td>
                     <td className="px-6 py-4">
                      <p className="font-semibold text-amber-950">{booking.client_email}</p>
                    </td>
                   <td className="px-6 py-4">
                    <p className="text-amber-700">{booking.doctor?.name || `#${booking.doctor_id || '-'}`}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
                          booking.status
                        )}`}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                    {/*  testing on edit to check id  onClick={() => console.log('Edit booking:', booking.id)} */}
                      <button
                        onClick={() => console.log('Edit booking:', booking.id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-amber-200 px-3 py-1.5 text-sm font-medium text-amber-700 hover:bg-amber-50 hover:text-amber-900"
                        >
                        <Pencil size={14} />
                        Edit
                        </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-t border-amber-200 px-6 py-4 flex items-center justify-between">
            <div className="text-sm text-amber-700">
              Showing <span className="font-semibold">{startIdx + 1}</span> to{' '}
              <span className="font-semibold">{Math.min(startIdx + itemsPerPage, filteredBookings.length)}</span> of{' '}
              <span className="font-semibold">{filteredBookings.length}</span> bookings
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                  currentPage === 1
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-white text-amber-900 border border-amber-200 hover:bg-amber-50'
                }`}
              >
                <ChevronLeft size={18} />
                Previous
              </button>

              <div className="flex items-center gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-10 h-10 rounded-lg font-semibold transition-all ${
                      currentPage === page
                        ? 'bg-gradient-to-r from-amber-600 to-orange-500 text-white shadow-md'
                        : 'bg-white text-amber-900 border border-amber-200 hover:bg-amber-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                  currentPage === totalPages
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-white text-amber-900 border border-amber-200 hover:bg-amber-50'
                }`}
              >
                Next
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Booking;