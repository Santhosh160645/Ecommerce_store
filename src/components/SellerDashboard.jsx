import { useState, useEffect } from 'react';
import { getSellerProfile, saveSellerProfile } from '../auth';
import {
  fetchSellerDashboardStats,
  fetchSellerAnalytics,
  fetchSellerOrders,
  fetchSellerNotifications,
} from '../api';

const statCards = [
  { label: 'Total Revenue', value: '₹0', delta: '+0%', trend: 'up', color: 'text-green-600', bg: 'bg-green-50' },
  { label: 'Total Orders', value: '0', delta: '+0%', trend: 'up', color: 'text-blue-600', bg: 'bg-blue-50' },
  { label: 'Total Products', value: '0', delta: '+0%', trend: 'up', color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { label: 'Low Stock Items', value: '0', delta: '0', trend: 'neutral', color: 'text-amber-600', bg: 'bg-amber-50' },
];

export default function SellerDashboard() {
  const [stats, setStats] = useState(statCards.map((s) => ({ ...s })));
  const [analytics, setAnalytics] = useState([]);
  [0];
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [statsRes, analyticsRes, ordersRes, notificationsRes, profileRes] = await Promise.all([
        fetchSellerDashboardStats().catch(() => ({})),
        fetchSellerAnalytics().catch(() => ({})),
        fetchSellerOrders().catch(() => ({})),
        fetchSellerNotifications().catch(() => ({})),
        getSellerProfile().catch(() => ({})),
      ]);

      if (statsRes.totalRevenue !== undefined) {
        setStats([
          { ...statCards[0], value: `₹${Number(statsRes.totalRevenue || 0).toLocaleString()}`, delta: statsRes.revenueDelta || '+0%' },
          { ...statCards[1], value: String(statsRes.totalOrders || 0), delta: statsRes.ordersDelta || '+0%' },
          { ...statCards[2], value: String(statsRes.totalProducts || 0), delta: statsRes.productsDelta || '+0%' },
          { ...statCards[3], value: String(statsRes.lowStockItems || 0) },
        ]);
      }

      setAnalytics(Array.isArray(analyticsRes?.salesTrend) ? analyticsRes.salesTrend : []);
      setRecentOrders(Array.isArray(ordersRes?.orders) ? ordersRes.orders : []);
      setLowStock(Array.isArray(statsRes?.lowStockItemsList) ? statsRes.lowStockItemsList : []);
      if (profileRes.profile) setProfile(profileRes.profile);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profile) return;
    try {
      await saveSellerProfile(profile);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to save profile.');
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
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Seller Dashboard</h1>
          <p className="text-gray-600">
            Welcome back{profile ? `, ${profile.store_name || 'Seller'}` : ''}.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className={`bg-white p-6 rounded-xl shadow-sm border ${stat.bg}`}>
            <p className="text-sm font-medium text-gray-600">{stat.label}</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
            <p className={`text-xs font-medium mt-2 ${stat.color}`}>
              {stat.delta}
            </p>
          </div>
        ))}
      </div>

      {/* Analytics chart placeholder */}
      <div className="bg-white p-6 rounded-xl shadow-sm border">
        <h2 className="text-lg font-bold text-gray-900 mb-6">Sales Analytics</h2>
        <div className="h-64 flex items-center justify-center text-gray-400">
          Analytics charts coming in next phase.
        </div>
      </div>

      {/* Recent Orders + Low Stock side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-gray-900">Recent Orders</h2>
            <Link
              to="/seller/orders"
              className="text-sm font-medium text-amber-600 hover:text-amber-700"
            >
              View all →
            </Link>
          </div>
          <div className="space-y-4">
            {recentOrders.length > 0 ? (
              recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-3 border rounded-lg bg-gray-50">
                  <div>
                    <p className="text-sm font-medium text-gray-900">#{order.id}</p>
                    <p className="text-xs text-gray-500">{order.customer_name || 'Customer'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">₹{Number(order.total || 0).toLocaleString()}</p>
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded-full ${
                        order.status === 'Delivered'
                          ? 'bg-green-100 text-green-700'
                          : order.status === 'Cancelled'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm text-center">No recent orders.</p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-gray-900">Low Stock Alerts</h2>
            <Link
              to="/seller/inventory"
              className="text-sm font-medium text-amber-600 hover:text-amber-700"
            >
              Manage inventory →
            </Link>
          </div>
          <div className="space-y-4">
            {lowStock.length > 0 ? (
              lowStock.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg bg-amber-50">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{item.name || 'Product'}</p>
                    <p className="text-xs text-gray-500">SKU: {item.sku || 'N/A'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-red-600">
                      {item.stock} left
                    </p>
                    <span className="text-xs font-medium bg-red-100 text-red-700 px-2 py-1 rounded">
                      Low Stock
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm text-center">No low stock alerts.</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-xl shadow-sm border">
        <h2 className="text-lg font-bold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Add New Product', path: '/seller/add-product', icon: '➕' },
            { label: 'Manage Orders', path: '/seller/orders', icon: '🛒' },
            { label: 'Update Inventory', path: '/seller/inventory', icon: '📋' },
            { label: 'View Earnings', path: '/seller/earnings', icon: '💰' },
          ].map((action) => (
            <Link
              key={action.label}
              to={action.path}
              onClick={() => navigate(action.path, { replace: true })}
              className="flex flex-col items-center gap-2 px-4 py-4 bg-amber-50 border border-amber-100 rounded-xl text-sm font-medium text-amber-700 hover:bg-amber-100 hover:text-amber-800 transition"
            >
              <span className="text-2xl">{action.icon}</span>
              <span>{action.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Store Profile Edit (collapsed by default) */}
      {profile && (
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Store Profile</h2>
          <form onSubmit={handleSaveProfile} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Store name</label>
              <input
                type="text"
                value={profile.store_name || ''}
                onChange={(e) => setProfile({ ...profile, store_name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Store description</label>
              <textarea
                value={profile.store_description || ''}
                onChange={(e) => setProfile({ ...profile, store_description: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                className="bg-amber-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-amber-700 transition"
              >
                Save Profile
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
