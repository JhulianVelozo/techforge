import React, { useState, useEffect } from 'react';
import { PlusCircle, Edit3, Trash2, RotateCcw } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { api } from '../services/api.js';
import { formatBRL } from '../utils/formatters.js';

export default function AdminPage() {
  const { products, categories, refreshCatalog } = useStore();
  const [editingId, setEditingId] = useState(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    brand: '',
    price: '',
    stock: 10,
    specs: '',
    imageUrl: '',
    categoryId: ''
  });

  useEffect(() => {
    if (categories.length > 0 && !prodForm.categoryId) {
      setProdForm((prev) => ({ ...prev, categoryId: categories[0].id }));
    }
  }, [categories]);

  async function handleSaveProduct(e) {
    e.preventDefault();
    try {
      if (editingId) {
        await api.updateProduct(editingId, prodForm);
        alert('Hardware atualizado com sucesso!');
      } else {
        await api.createProduct(prodForm);
        alert('Hardware cadastrado com sucesso!');
      }
      setEditingId(null);
      setProdForm({
        name: '',
        brand: '',
        price: '',
        stock: 10,
        specs: '',
        imageUrl: '',
        categoryId: categories[0]?.id || ''
      });
      await refreshCatalog();
    } catch (err) {
      alert(err.message);
    }
  }

  function handleEditClick(prod) {
    setEditingId(prod.id);
    setProdForm({
      name: prod.name,
      brand: prod.brand,
      price: prod.price,
      stock: prod.stock,
      specs: prod.specs,
      imageUrl: prod.imageUrl,
      categoryId: prod.categoryId
    });
  }

  async function handleDeleteProduct(id) {
    if (!confirm('Deseja realmente excluir este item do catálogo?')) return;
    try {
      await api.deleteProduct(id);
      await refreshCatalog();
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleResetSeed() {
    if (!confirm('Restaurar os 6 produtos iniciais de hardware/periféricos?')) return;
    try {
      await api.resetSeed();
      await refreshCatalog();
      alert('Catálogo inicial restaurado!');
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="panel-box">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h2>{editingId ? 'Editar Hardware / Periférico' : 'Cadastrar Novo Hardware / Periférico'}</h2>
        <button className="btn btn-primary" onClick={handleResetSeed}>
          <RotateCcw size={16} /> Restaurar Catálogo Inicial
        </button>
      </div>

      <form onSubmit={handleSaveProduct} className="form-grid">
        <input
          className="input"
          placeholder="Nome do Produto (ex: RTX 4080)"
          value={prodForm.name}
          onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
          required
        />
        <input
          className="input"
          placeholder="Marca (ex: ASUS, Corsair)"
          value={prodForm.brand}
          onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })}
          required
        />
        <input
          className="input"
          type="number"
          step="0.01"
          placeholder="Preço Cheio (R$)"
          value={prodForm.price}
          onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
          required
        />
        <select
          className="input"
          value={prodForm.categoryId}
          onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <input
          className="input"
          placeholder="Especificações Técnicas"
          value={prodForm.specs}
          onChange={(e) => setProdForm({ ...prodForm, specs: e.target.value })}
          required
        />
        <input
          className="input"
          placeholder="URL da Imagem"
          value={prodForm.imageUrl}
          onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })}
        />
        <button type="submit" className="btn btn-primary">
          <PlusCircle size={16} /> {editingId ? 'Salvar Alterações' : 'Cadastrar Item'}
        </button>
      </form>

      <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>
        Catálogo no Banco de Dados ({products.length} itens)
      </h3>
      {products.map((p) => (
        <div
          key={p.id}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.75rem',
            borderBottom: '1px solid var(--border)'
          }}
        >
          <div>
            <strong>{p.name}</strong> — {formatBRL(p.price)} ({p.Category?.name})
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              className="btn btn-ghost"
              style={{ color: 'var(--text-main)' }}
              onClick={() => handleEditClick(p)}
            >
              <Edit3 size={16} /> Editar
            </button>
            <button className="btn btn-danger" onClick={() => handleDeleteProduct(p.id)}>
              <Trash2 size={16} /> Excluir
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
