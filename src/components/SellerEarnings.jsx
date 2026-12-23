import { useState, useEffect } from 'react';
import { fetchSellerDashboardStats, fetchSellerAnalytics } from '../api';

export default function SellerEarnings() {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      const [statsRes, analyticsRes] = await Promise.all([
        fetchSellerDashboardStats(),
        fetchSellerAnalytics(),
      ]);
      setStats(statsRes);
      setAnalytics(analyticsRes.analytics || []);
    } catch (err) {
      setError(err.message || 'Failed to load earnings data.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Earnings</h1>
        <p className="text-gray-600">Track your revenue and performance</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm border p-5">
          <p className="text-sm text-gray-500">Total Revenue</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">₹{Number(stats?.revenue || 0).toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border p-5">
          <p className="text-sm text-gray-500">Total Orders</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats?.orderCount || 0}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border p-5">
          <p className="text-sm text-gray-500">Total Products</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats?.productCount || 0}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">30-Day Revenue Trend</h2>
        {analytics.length === 0 ? (
          <p className="text-gray-500 text-sm">No analytics data available yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Revenue</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Orders</th>
                </tr>
              </thead>
              <tbody>
                {analytics.map((row, idx) => (
                  <tr key={idx} className="border-b">
                    <td className="px-4 py-3 text-gray-700">{row.date}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">₹{Number(row.revenue || 0).toLocaleString()}</td>
                    <td className="px-4 py-3 text-gray-700">{row.orders || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
