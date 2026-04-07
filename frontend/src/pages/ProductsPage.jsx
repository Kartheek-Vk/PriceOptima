import { useCallback, useEffect, useMemo, useState } from 'react';
import SectionCard from '../components/ui/SectionCard.jsx';
import DataTable from '../components/ui/DataTable.jsx';
import { apiClient } from '../services/api.js';
import { currency, fullDate } from '../utils/formatters.js';

const emptyForm = {
  name: '',
  category: 'Beverages',
  sku: '',
  costPrice: 0,
  sellingPrice: 0,
  stock: 0,
  reorderLevel: 10,
  expiryDate: '',
  region: 'north'
};

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadProducts = useCallback(async () => {
    const response = await apiClient.products.list({ page: 1, limit: 50, sort: '-createdAt' });
    setProducts(response.data.data);
  }, []);

  useEffect(() => {
    loadProducts().catch(() => undefined);
  }, [loadProducts]);

  const categories = useMemo(() => [...new Set(products.map((item) => item.category))], [products]);

  const submit = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      costPrice: Number(form.costPrice),
      sellingPrice: Number(form.sellingPrice),
      stock: Number(form.stock),
      reorderLevel: Number(form.reorderLevel),
      expiryDate: form.expiryDate ? new Date(form.expiryDate).toISOString() : null
    };

    if (editingId) {
      await apiClient.products.update(editingId, payload);
    } else {
      await apiClient.products.create(payload);
    }

    setEditingId(null);
    setForm(emptyForm);
    await loadProducts();
  };

  const edit = (product) => {
    setEditingId(product._id);
    setForm({
      ...product,
      expiryDate: product.expiryDate ? product.expiryDate.slice(0, 10) : ''
    });
  };

  const remove = async (id) => {
    await apiClient.products.remove(id);
    await loadProducts();
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
      <SectionCard title={editingId ? 'Edit Product' : 'New Product'} subtitle="Manage tenant-scoped catalog and stock levels.">
        <form className="grid gap-3" onSubmit={submit}>
          <input className="field" placeholder="Product name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          <div className="grid gap-3 md:grid-cols-2">
            <input className="field" placeholder="Category" list="category-options" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} />
            <input className="field" placeholder="SKU" value={form.sku} onChange={(event) => setForm({ ...form, sku: event.target.value })} />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <input className="field" placeholder="Cost price" type="number" step="0.01" value={form.costPrice} onChange={(event) => setForm({ ...form, costPrice: event.target.value })} />
            <input className="field" placeholder="Selling price" type="number" step="0.01" value={form.sellingPrice} onChange={(event) => setForm({ ...form, sellingPrice: event.target.value })} />
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <input className="field" placeholder="Stock" type="number" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} />
            <input className="field" placeholder="Reorder level" type="number" value={form.reorderLevel} onChange={(event) => setForm({ ...form, reorderLevel: event.target.value })} />
            <input className="field" placeholder="Region" value={form.region} onChange={(event) => setForm({ ...form, region: event.target.value })} />
          </div>
          <input className="field" type="date" value={form.expiryDate} onChange={(event) => setForm({ ...form, expiryDate: event.target.value })} />
          <div className="flex gap-3">
            <button className="btn-primary" type="submit">
              {editingId ? 'Update Product' : 'Create Product'}
            </button>
            <button className="btn-secondary" type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }}>
              Clear
            </button>
          </div>
        </form>
        <datalist id="category-options">
          {categories.map((category) => (
            <option key={category} value={category} />
          ))}
        </datalist>
      </SectionCard>

      <SectionCard title="Catalog" subtitle="Products are scoped to the signed-in organization.">
        <DataTable
          columns={[
            { key: 'name', label: 'Name' },
            { key: 'category', label: 'Category' },
            { key: 'sellingPrice', label: 'Price', render: (row) => currency(row.sellingPrice) },
            { key: 'stock', label: 'Stock' },
            { key: 'expiryDate', label: 'Expiry', render: (row) => (row.expiryDate ? fullDate(row.expiryDate) : 'N/A') },
            {
              key: 'actions',
              label: 'Actions',
              render: (row) => (
                <div className="flex gap-2">
                  <button className="btn-secondary px-3 py-1" type="button" onClick={() => edit(row)}>
                    Edit
                  </button>
                  <button className="btn-secondary px-3 py-1" type="button" onClick={() => remove(row._id)}>
                    Delete
                  </button>
                </div>
              )
            }
          ]}
          rows={products}
        />
      </SectionCard>
    </div>
  );
}
