import { useEffect, useState } from 'react';
import {
  createLaptop,
  deleteLaptop,
  fetchLiveLaptops,
  updateLaptop,
} from '../api';

const emptyLaptop = {
  id: '',
  brand: '',
  name: '',
  price: '',
  oldPrice: '',
  processor: '',
  ram: '',
  storage: '',
  screen: '',
  rating: '',
  use: 'laptops',
  image: '',
};

export default function AdminPanel() {
  const [laptops, setLaptops] = useState([]);
  const [form, setForm] = useState(emptyLaptop);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState(null);

  const load = () => {
    fetchLiveLaptops()
      .then(setLaptops)
      .catch((error) => setMessage({ type: 'error', text: error.message }));
  };

  useEffect(load, []);

  const change = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const save = async (event) => {
    event.preventDefault();
    setMessage(null);
    const laptop = {
      ...form,
      price: Number(form.price),
      oldPrice: Number(form.oldPrice),
      rating: Number(form.rating),
    };

    try {
      if (editingId) {
        await updateLaptop(editingId, laptop);
      } else {
        await createLaptop(laptop);
      }
      setForm(emptyLaptop);
      setEditingId(null);
      setMessage({ type: 'ok', text: 'Laptop saved.' });
      load();
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    }
  };

  const edit = (laptop) => {
    setEditingId(laptop.id);
    setForm(laptop);
    setMessage(null);
  };

  const remove = async (id) => {
    try {
      await deleteLaptop(id);
      setMessage({ type: 'ok', text: 'Laptop deleted.' });
      load();
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    }
  };

  return (
    <section className="admin-panel">
      <h1>Manage products</h1>
      {message && <p className={message.type === 'ok' ? 'auth-ok' : 'auth-error'}>{message.text}</p>}
      <form className="admin-form" onSubmit={save}>
        <label>ID (optional)<input value={form.id} onChange={change('id')} disabled={!!editingId} /></label>
        <label>Brand<input value={form.brand} onChange={change('brand')} required /></label>
        <label>Name<input value={form.name} onChange={change('name')} required /></label>
        <label>Price<input type="number" value={form.price} onChange={change('price')} required /></label>
        <label>Old price<input type="number" value={form.oldPrice} onChange={change('oldPrice')} required /></label>
        <label>Processor<input value={form.processor} onChange={change('processor')} required /></label>
        <label>RAM<input value={form.ram} onChange={change('ram')} required /></label>
        <label>Storage<input value={form.storage} onChange={change('storage')} required /></label>
        <label>Screen<input value={form.screen} onChange={change('screen')} required /></label>
        <label>Rating<input type="number" step="0.1" value={form.rating} onChange={change('rating')} required /></label>
        <label>Use<input value={form.use} onChange={change('use')} required /></label>
        <label>Image URL<input value={form.image} onChange={change('image')} required /></label>
        <button className="btn">{editingId ? 'Update product' : 'Create product'}</button>
      </form>

      <div className="admin-list">
        {laptops.map((laptop) => (
          <div className="admin-row" key={laptop.id}>
            <span>{laptop.brand} — {laptop.name}</span>
            <div>
              <button className="link-btn" onClick={() => edit(laptop)}>Edit</button>
              <button className="link-btn danger" onClick={() => remove(laptop.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
