import { Edit2, PackagePlus, RefreshCw, Save, Trash2, X } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const emptyForm = {
  name: "",
  quantity: "",
  price: "",
  category: ""
};

function App() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const totalValue = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity * item.price, 0),
    [items]
  );

  const loadItems = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch(`${API_URL}/items`);

      if (!response.ok) {
        throw new Error("Could not load items");
      }

      const data = await response.json();
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      name: form.name.trim(),
      quantity: Number(form.quantity),
      price: Number(form.price),
      category: form.category.trim()
    };

    try {
      const endpoint = editingId ? `${API_URL}/items/${editingId}` : `${API_URL}/items`;
      const response = await fetch(endpoint, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Could not save item");
      }

      await loadItems();
      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setForm({
      name: item.name,
      quantity: String(item.quantity),
      price: String(item.price),
      category: item.category
    });
  };

  const handleDelete = async (id) => {
    try {
      setError("");
      const response = await fetch(`${API_URL}/items/${id}`, { method: "DELETE" });

      if (!response.ok) {
        throw new Error("Could not delete item");
      }

      setItems((current) => current.filter((item) => item._id !== id));
      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="app-shell">
      <section className="workspace">
        <div className="header-row">
          <div>
            <p className="eyebrow">MERN lab simulation</p>
            <h1>Item Manager</h1>
          </div>
          <button className="icon-button" type="button" onClick={loadItems} aria-label="Refresh items">
            <RefreshCw size={20} />
          </button>
        </div>

        <div className="stats-grid">
          <article>
            <span>Total items</span>
            <strong>{items.length}</strong>
          </article>
          <article>
            <span>Inventory value</span>
            <strong>Rs. {totalValue.toFixed(2)}</strong>
          </article>
        </div>

        <form className="item-form" onSubmit={handleSubmit}>
          <div className="form-title">
            <PackagePlus size={22} />
            <h2>{editingId ? "Update item" : "Add item"}</h2>
          </div>

          <label>
            Item name
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Wireless mouse"
              required
            />
          </label>

          <div className="form-grid">
            <label>
              Quantity
              <input
                min="0"
                name="quantity"
                type="number"
                value={form.quantity}
                onChange={handleChange}
                placeholder="5"
                required
              />
            </label>
            <label>
              Price
              <input
                min="0"
                name="price"
                step="0.01"
                type="number"
                value={form.price}
                onChange={handleChange}
                placeholder="2500"
                required
              />
            </label>
          </div>

          <label>
            Category
            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              placeholder="Accessories"
              required
            />
          </label>

          {error && <p className="error-message">{error}</p>}

          <div className="form-actions">
            <button className="primary-button" type="submit" disabled={saving}>
              <Save size={18} />
              {saving ? "Saving" : editingId ? "Update" : "Save"}
            </button>
            {editingId && (
              <button className="secondary-button" type="button" onClick={resetForm}>
                <X size={18} />
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="list-panel">
        <div className="list-heading">
          <h2>Items</h2>
          <span>{loading ? "Loading" : `${items.length} records`}</span>
        </div>

        <div className="items-list">
          {!loading && items.length === 0 && (
            <div className="empty-state">No items yet. Add your first item using the form.</div>
          )}

          {items.map((item) => (
            <article className="item-card" key={item._id}>
              <div>
                <h3>{item.name}</h3>
                <p>{item.category}</p>
              </div>
              <dl>
                <div>
                  <dt>Qty</dt>
                  <dd>{item.quantity}</dd>
                </div>
                <div>
                  <dt>Price</dt>
                  <dd>Rs. {Number(item.price).toFixed(2)}</dd>
                </div>
              </dl>
              <div className="card-actions">
                <button type="button" onClick={() => handleEdit(item)} aria-label={`Edit ${item.name}`}>
                  <Edit2 size={18} />
                </button>
                <button type="button" onClick={() => handleDelete(item._id)} aria-label={`Delete ${item.name}`}>
                  <Trash2 size={18} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default App;
