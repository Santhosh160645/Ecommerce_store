import { useState, useEffect } from 'react';
import { fetchSellerProducts, updateSellerProduct } from '../api';

export default function SellerInventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchSellerProducts(1, 100, 'all', '');
      setProducts(data.products || []);
    } catch (err) {
      setError(err.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  const updateStock = async (product, newStock) => {
    setSaving(product.id);
    try {
      await updateSellerProduct(product.id, { ...product, stock: newStock });
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, stock: newStock } : p))
      );
    } catch (err) {
      setError(err.message || 'Failed to update stock.');
    } finally {
      setSaving(null);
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
        <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
        <p className="text-gray-600">Manage stock levels for your products</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Product</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Current Stock</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Low Stock Alert</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Update Stock</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-b hover:bg-gray-50 transition">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900 truncate max-w-[200px]">{product.name}</p>
                    <p className="text-xs text-gray-500">{product.sku || 'No SKU'}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-bold ${Number(product.stock) <= (product.low_stock_threshold || 5) ? 'text-red-600' : 'text-gray-900'}`}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{product.low_stock_threshold || 5}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      Number(product.stock) <= 0 ? 'bg-red-100 text-red-700' :
                      Number(product.stock) <= (product.low_stock_threshold || 5) ? 'bg-amber-100 text-amber-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {Number(product.stock) <= 0 ? 'Out of Stock' :
                       Number(product.stock) <= (product.low_stock_threshold || 5) ? 'Low Stock' : 'In Stock'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        defaultValue={product.stock}
                        min="0"
                        className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            updateStock(product, Number(e.target.value));
                          }
                        }}
                      />
                      <button
                        onClick={(e) => {
                          const input = e.target.previousSibling;
                          updateStock(product, Number(input.value));
                        }}
                        disabled={saving === product.id}
                        className="text-amber-600 hover:text-amber-700 text-sm font-medium disabled:opacity-50"
                      >
                        {saving === product.id ? '...' : 'Update'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
