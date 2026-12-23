import { useState, useEffect } from 'react';
import { getSellerProfile, saveSellerProfile } from '../auth';

export default function SellerSettings() {
  const [form, setForm] = useState({
    storeName: '', storeDescription: '', logoUrl: '', bannerUrl: '',
    supportEmail: '', supportPhone: '', businessAddress: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError('');
      const profile = await getSellerProfile();
      if (profile) {
        setForm({
          storeName: profile.store_name || profile.storeName || '',
          storeDescription: profile.store_description || profile.storeDescription || '',
          logoUrl: profile.logo_url || profile.logoUrl || '',
          bannerUrl: profile.banner_url || profile.bannerUrl || '',
          supportEmail: profile.support_email || profile.supportEmail || '',
          supportPhone: profile.support_phone || profile.supportPhone || '',
          businessAddress: profile.business_address || profile.businessAddress || '',
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await saveSellerProfile(form);
      setSuccess('Store settings saved successfully.');
    } catch (err) {
      setError(err.message || 'Failed to save settings.');
    } finally {
      setSaving(false);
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
    <div className="max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Store Settings</h1>
        <p className="text-gray-600">Manage your store profile and preferences</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mt-4">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm mt-4">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border p-6 mt-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Store Name</label>
          <input type="text" value={form.storeName} onChange={handleChange('storeName')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Store Description</label>
          <textarea value={form.storeDescription} onChange={handleChange('storeDescription')} rows={3} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Logo URL</label>
          <input type="text" value={form.logoUrl} onChange={handleChange('logoUrl')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Banner URL</label>
          <input type="text" value={form.bannerUrl} onChange={handleChange('bannerUrl')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" />
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Support Email</label>
            <input type="email" value={form.supportEmail} onChange={handleChange('supportEmail')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Support Phone</label>
            <input type="tel" value={form.supportPhone} onChange={handleChange('supportPhone')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Business Address</label>
          <textarea value={form.businessAddress} onChange={handleChange('businessAddress')} rows={2} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="bg-amber-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-amber-700 disabled:opacity-60 transition"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
