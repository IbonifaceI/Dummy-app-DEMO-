import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export type Product = {
  id: number;
  title: string;
  price: number;
  brand: string;
  rating: number;
};

type SortField = 'price' | 'rating' | null;
type SortDirection = 'asc' | 'desc';

export const ProductsList: React.FC = () => {
  const { token, logout } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [sortField, setSortField] = useState<SortField>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchTimer, setSearchTimer] = useState<NodeJS.Timeout | null>(null);
  const { showToast } = useToast();
  const [addMode, setAddMode] = useState(false);

  const fetchProducts = async (search = '', sortF: SortField = null, sortDir: SortDirection = 'asc') => {
    if (!token) return;
    setLoading(true);
    try {
      let url = 'https://dummyjson.com/products';
      if (search.trim()) {
        url = `https://dummyjson.com/products/search?q=${encodeURIComponent(search.trim())}`;
      }
      const res = await fetch(url);
      const data = await res.json();
      let items: Product[] = data.products.map((p: any) => ({
        id: p.id,
        title: p.title,
        price: p.price,
        brand: p.brand,
        rating: p.rating,
      }));

      if (sortF) {
        items = items.sort((a, b) => {
          if (a[sortF] < b[sortF]) return sortDir === 'asc' ? -1 : 1;
          if (a[sortF] > b[sortF]) return sortDir === 'asc' ? 1 : -1;
          return 0;
        });
      }
      setProducts(items);
    } catch (e) {
      console.error('Ошибка загрузки товаров', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(searchTerm, sortField, sortDirection);
  }, [searchTerm, sortField, sortDirection, token]);

  const onSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (searchTimer) clearTimeout(searchTimer);
    const val = e.target.value;
    setSearchTimer(setTimeout(() => setSearchTerm(val), 400) as unknown as NodeJS.Timeout);
  };

  const AddProductForm: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const [title, setTitle] = useState('');
    const [price, setPrice] = useState('');
    const [brand, setBrand] = useState('');
    const [id, setId] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleAdd = (e: React.FormEvent) => {
      e.preventDefault();
      if (!title.trim() || !price.trim() || !brand.trim() || !id.trim()) {
        setError('Все поля обязательны');
        return;
      }
      if (isNaN(Number(price))) {
        setError('Цена должна быть числом');
        return;
      }
      if (isNaN(Number(id))) {
        setError('Артикул должен быть числом');
        return;
      }
      const newProduct: Product = {
        id: Number(id),
        title: title.trim(),
        price: Number(price),
        brand: brand.trim(),
        rating: 0,
      };
      setProducts(prev => [newProduct, ...prev]);
      showToast('Товар успешно добавлен');
      onClose();
    };

    return (
      <div
        style={{
          position: 'fixed',
          top: 0, right: 0, bottom: 0, left: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          zIndex: 1000,
        }}
      >
        <form
          onSubmit={handleAdd}
          style={{
            backgroundColor: 'white', padding: 20, borderRadius: 8, width: 320,
            display: 'flex', flexDirection: 'column',
          }}
        >
          <h3>Добавить товар</h3>
          <input
            placeholder="Наименование"
            value={title}
            onChange={e => setTitle(e.target.value)}
            style={{ marginBottom: 8, padding: 6 }}
            required
          />
          <input
            placeholder="Цена"
            value={price}
            onChange={e => setPrice(e.target.value)}
            style={{ marginBottom: 8, padding: 6 }}
            required
          />
          <input
            placeholder="Вендор"
            value={brand}
            onChange={e => setBrand(e.target.value)}
            style={{ marginBottom: 8, padding: 6 }}
            required
          />
          <input
            placeholder="Артикул"
            value={id}
            onChange={e => setId(e.target.value)}
            style={{ marginBottom: 8, padding: 6 }}
            required
          />
          {error && <div style={{ color: 'red', marginBottom: 8 }}>{error}</div>}
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button type="button" onClick={onClose} style={{ padding: '6px 12px' }}>Отмена</button>
            <button type="submit" style={{ padding: '6px 12px' }}>Добавить</button>
          </div>
        </form>
      </div>
    );
  };

  if (!token) return <div>Нет авторизации</div>;

  return (
    <div style={{ maxWidth: 900, margin: '20px auto' }}>
      <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'space-between' }}>
        <input
          type="text"
          placeholder="Поиск товаров"
          onChange={handleSearchChange}
          style={{ width: 300, padding: 6 }}
        />
        <button onClick={() => setAddMode(true)} style={{ padding: '6px 14px' }}>
          Добавить
        </button>
        <button onClick={logout} style={{ padding: '6px 14px', background: 'red', color: 'white' }}>
          Выйти
        </button>
      </div>

      {loading && (
        <div style={{ marginBottom: 12 }}>
          <progress max={100} />
        </div>
      )}

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>Артикул</th>
            <th>Вендор</th>
            <th>Наименование</th>
            <th style={{ cursor: 'pointer' }} onClick={() => onSort('price')}>
              Цена {sortField === 'price' ? (sortDirection === 'asc' ? '▲' : '▼') : ''}
            </th>
            <th style={{ cursor: 'pointer' }} onClick={() => onSort('rating')}>
              Рейтинг {sortField === 'rating' ? (sortDirection === 'asc' ? '▲' : '▼') : ''}
            </th>
          </tr>
        </thead>
        <tbody>
          {products.map(p => (
            <tr key={p.id} style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: 8 }}>{p.id}</td>
              <td style={{ padding: 8 }}>{p.brand}</td>
              <td style={{ padding: 8 }}>{p.title}</td>
              <td style={{ padding: 8 }}>{p.price} ₽</td>
              <td
                style={{
                  padding: 8,
                  color: p.rating < 3 ? 'red' : 'inherit',
                  fontWeight: p.rating < 3 ? 'bold' : 'normal',
                }}
              >
                {p.rating.toFixed(1)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {addMode && <AddProductForm onClose={() => setAddMode(false)} />}
    </div>
  );
};