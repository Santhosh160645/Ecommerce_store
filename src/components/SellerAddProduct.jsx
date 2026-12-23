import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { createSellerProduct, updateSellerProduct, fetchSellerProduct, uploadSellerImage } from '../api';

export default function SellerAddProduct() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const [form, setForm] = useState({
    brand: '', name: '', price: '', oldPrice: '', description: '',
    processor: '', ram: '', storage: '', screen: '', graphics: '',
    battery: '', os: '', weight: '', use: 'General', rating: 4.5,
    stock: 10, lowStockThreshold: 5, sku: '', coupon: '',
    image: '', images: [], status: 'pending',
    discountPercentage: 0, availabilityStatus: 'In Stock',
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [imageUploading, setImageUploading] = useState(false);

  const loadProduct = async (id) => {
    setLoading(true);
    try {
      const data = await fetchSellerProduct(id);
      const p = data.product;
      setForm({
        brand: p.brand || '',
        name: p.name || '',
        price: p.price || '',
        oldPrice: p.old_price || p.oldPrice || '',
        description: p.description || '',
        processor: p.processor || '',
        ram: p.ram || '',
        storage: p.storage || '',
        screen: p.screen || '',
        graphics: p.graphics || '',
        battery: p.battery || '',
        os: p.os || '',
        weight: p.weight || '',
        use: p.use_type || p.use || 'General',
        rating: p.rating || 4.5,
        stock: p.stock ?? 10,
        lowStockThreshold: p.low_stock_threshold || p.lowStockThreshold || 5,
        sku: p.sku || '',
        coupon: p.coupon || '',
        image: p.image || '',
        images: p.images || [],
        status: p.status || 'pending',
        discountPercentage: p.discount_percentage || p.discountPercentage || 0,
        availabilityStatus: p.availability_status || p.availabilityStatus || 'In Stock',
      });
    } catch (err) {
      setError(err.message || 'Failed to load product.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (editId) {
      loadProduct(editId);
    }
  }, [editId]);

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageUploading(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result;
        const { url } = await uploadSellerImage(base64);
        setForm((prev) => ({ ...prev, image: url, images: [...prev.images, url] }));
        setImageUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setError(err.message || 'Image upload failed.');
      setImageUploading(false);
    }
  };

  const removeImage = (idx) => {
    setForm((prev) => {
      const newImages = prev.images.filter((_, i) => i !== idx);
      return { ...prev, images: newImages, image: newImages[0] || '' };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.brand.trim()) return setError('Brand is required.');
    if (!form.name.trim()) return setError('Product name is required.');
    if (!form.processor.trim()) return setError('Processor is required.');
    if (!form.ram.trim()) return setError('RAM is required.');
    if (!form.storage.trim()) return setError('Storage is required.');
    if (!form.screen.trim()) return setError('Screen is required.');
    if (!form.use.trim()) return setError('Category/use type is required.');
    if (!form.image) return setError('At least one product image is required.');
    if (!Number(form.price) || Number(form.price) <= 0) return setError('Valid price is required.');

    setSaving(true);
    try {
      const payload = {
        brand: form.brand,
        name: form.name,
        price: Number(form.price),
        oldPrice: Number(form.oldPrice || form.price),
        description: form.description,
        processor: form.processor,
        ram: form.ram,
        storage: form.storage,
        screen: form.screen,
        graphics: form.graphics,
        battery: form.battery,
        os: form.os,
        weight: form.weight,
        use: form.use,
        rating: Number(form.rating),
        stock: Number(form.stock),
        lowStockThreshold: Number(form.lowStockThreshold),
        sku: form.sku,
        coupon: form.coupon,
        image: form.image,
        images: form.images,
        status: form.status,
        discountPercentage: Number(form.discountPercentage),
        availabilityStatus: form.availabilityStatus,
      };

      if (editId) {
        await updateSellerProduct(editId, payload);
      } else {
        await createSellerProduct(payload);
      }
      navigate('/seller/products');
    } catch (err) {
      setError(err.message || 'Failed to save product.');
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
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {editId ? 'Edit Product' : 'Add New Product'}
        </h1>
        <Link to="/seller/products" className="text-amber-600 font-medium hover:text-amber-700">
          ← Back to Products
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border p-6 space-y-6">
        {/* Basic Info */}
        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Brand *</label>
            <input
              type="text"
              value={form.brand}
              onChange={handleChange('brand')}
              placeholder="e.g. Dell, Apple, HP"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={handleChange('name')}
              placeholder="e.g. Dell XPS 15"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            value={form.description}
            onChange={handleChange('description')}
            placeholder="Product description"
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
          />
        </div>

        {/* Pricing */}
        <div className="grid md:grid-cols-3 gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Selling Price (₹) *</label>
            <input
              type="number"
              value={form.price}
              onChange={handleChange('price')}
              placeholder="0"
              min="0"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Original Price (₹)</label>
            <input
              type="number"
              value={form.oldPrice}
              onChange={handleChange('oldPrice')}
              placeholder="0"
              min="0"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Discount %</label>
            <input
              type="number"
              value={form.discountPercentage}
              onChange={handleChange('discountPercentage')}
              placeholder="0"
              min="0"
              max="100"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
            />
          </div>
        </div>

        {/* Specs */}
        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Processor *</label>
            <input
              type="text"
              value={form.processor}
              onChange={handleChange('processor')}
              placeholder="e.g. Intel Core i7"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">RAM *</label>
            <input
              type="text"
              value={form.ram}
              onChange={handleChange('ram')}
              placeholder="e.g. 16GB"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Storage *</label>
            <input
              type="text"
              value={form.storage}
              onChange={handleChange('storage')}
              placeholder="e.g. 512GB SSD"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Screen *</label>
            <input
              type="text"
              value={form.screen}
              onChange={handleChange('screen')}
              placeholder="e.g. 15.6 inch FHD"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Graphics</label>
            <input
              type="text"
              value={form.graphics}
              onChange={handleChange('graphics')}
              placeholder="e.g. NVIDIA RTX 3050"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">OS</label>
            <input
              type="text"
              value={form.os}
              onChange={handleChange('os')}
              placeholder="e.g. Windows 11"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Weight</label>
            <input
              type="text"
              value={form.weight}
              onChange={handleChange('weight')}
              placeholder="e.g. 1.8kg"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category / Use Type *</label>
            <select
              value={form.use}
              onChange={handleChange('use')}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
              required
            >
              <option value="General">General</option>
              <option value="Gaming">Gaming</option>
              <option value="Business">Business</option>
              <option value="Creative">Creative</option>
              <option value="Student">Student</option>
              <option value="Budget">Budget</option>
            </select>
          </div>
        </div>

        {/* Inventory */}
        <div className="grid md:grid-cols-3 gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stock Quantity</label>
            <input
              type="number"
              value={form.stock}
              onChange={handleChange('stock')}
              min="0"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Low Stock Threshold</label>
            <input
              type="number"
              value={form.lowStockThreshold}
              onChange={handleChange('lowStockThreshold')}
              min="0"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">SKU</label>
            <input
              type="text"
              value={form.sku}
              onChange={handleChange('sku')}
              placeholder="e.g. LAP-001"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
            />
          </div>
        </div>

        {/* Images */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Product Images</label>
          <div className="flex flex-wrap gap-3 mb-3">
            {form.images.map((img, idx) => (
              <div key={idx} className="relative group">
                <img src={img} alt={`Product ${idx + 1}`} className="w-24 h-24 object-cover rounded-lg border" />
                <button
                  type="button"
                  onClick={() => removeImage(idx)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-200 transition text-sm font-medium text-gray-700">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageUpload}
              disabled={imageUploading}
              className="hidden"
            />
            {imageUploading ? 'Uploading...' : '📷 Upload Image'}
          </label>
          <p className="text-xs text-gray-500 mt-2">JPEG, PNG, or WebP. Max 4MB per image.</p>
        </div>

        {/* Status + Coupon */}
        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product Status</label>
            <select
              value={form.status}
              onChange={handleChange('status')}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
            >
              <option value="draft">Draft (not visible)</option>
              <option value="pending">Pending Approval (submit for review)</option>
              <option value="published">Published (live)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Coupon Code (optional)</label>
            <input
              type="text"
              value={form.coupon}
              onChange={handleChange('coupon')}
              placeholder="e.g. SAVE10"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-4 pt-4 border-t">
          <button
            type="submit"
            disabled={saving}
            className="bg-amber-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-amber-700 disabled:opacity-60 transition"
          >
            {saving ? 'Saving...' : editId ? 'Update Product' : 'Create Product'}
          </button>
          <Link
            to="/seller/products"
            className="text-gray-600 hover:text-gray-800 font-medium"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
