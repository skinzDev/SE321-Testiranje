import { useState, useEffect } from 'react';
import { productApi, notificationApi } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function HomePage() {
  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState({ search: '', category: '', brand: '', carBrand: '' });
  const [filterOptions, setFilterOptions] = useState({ categories: [], brands: [], carBrands: [] });
  const [loading, setLoading] = useState(true);
  const [notifyModal, setNotifyModal] = useState(null);
  const [notifyForm, setNotifyForm] = useState({ contactMethod: 'EMAIL', guestContact: '' });

  const { addToCart } = useCart();
  const { user, isEmployee, isAdmin } = useAuth();
  const toast = useToast();

  useEffect(() => {
    loadProducts();
    loadFilterOptions();
  }, []);

  const loadProducts = async (activeFilters = {}) => {
    try {
      setLoading(true);
      const data = await productApi.getAll(activeFilters);
      setProducts(data);
    } catch (err) {
      toast.error('Greška pri učitavanju artikala');
    } finally {
      setLoading(false);
    }
  };

  const loadFilterOptions = async () => {
    try {
      const data = await productApi.getFilters();
      setFilterOptions(data);
    } catch (err) {
      // Filter options are not critical
    }
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
  };

  const applyFilters = () => {
    const activeFilters = {};
    if (filters.search) activeFilters.search = filters.search;
    if (filters.category) activeFilters.category = filters.category;
    if (filters.brand) activeFilters.brand = filters.brand;
    if (filters.carBrand) activeFilters.carBrand = filters.carBrand;
    loadProducts(activeFilters);
  };

  const clearFilters = () => {
    setFilters({ search: '', category: '', brand: '', carBrand: '' });
    loadProducts();
  };

  const handleAddToCart = (product) => {
    if (product.stockQuantity <= 0) {
      toast.error('Artikal nije na stanju');
      return;
    }
    addToCart(product);
    toast.success(`"${product.name}" dodat u korpu`);
  };

  const handleNotifyMe = (product) => {
    setNotifyModal(product);
    setNotifyForm({ contactMethod: 'EMAIL', guestContact: '' });
  };

  const submitNotification = async () => {
    try {
      const data = {
        productId: notifyModal.id,
        contactMethod: notifyForm.contactMethod,
      };
      if (user) {
        data.userId = user.id;
      } else {
        data.guestContact = notifyForm.guestContact;
      }
      await notificationApi.create(data);
      toast.success('Uspešno ste se prijavili za obaveštenje!');
      setNotifyModal(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const isShopUser = !isEmployee() && !isAdmin();

  return (
    <div>
      <div className="page-header">
        <h1>Auto Delovi</h1>
        <p>Pronađite pravi deo za Vaš automobil</p>
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="form-group">
          <label htmlFor="search-input">Pretraga</label>
          <input
            id="search-input"
            type="text"
            className="form-control"
            placeholder="Pretražite artikle..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
          />
        </div>
        <div className="form-group">
          <label htmlFor="category-filter">Kategorija</label>
          <select
            id="category-filter"
            className="form-control"
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
          >
            <option value="">Sve kategorije</option>
            {filterOptions.categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="brand-filter">Proizvođač</label>
          <select
            id="brand-filter"
            className="form-control"
            value={filters.brand}
            onChange={(e) => handleFilterChange('brand', e.target.value)}
          >
            <option value="">Svi proizvođači</option>
            {filterOptions.brands.map(b => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="car-brand-filter">Marka automobila</label>
          <select
            id="car-brand-filter"
            className="form-control"
            value={filters.carBrand}
            onChange={(e) => handleFilterChange('carBrand', e.target.value)}
          >
            <option value="">Sve marke</option>
            {filterOptions.carBrands.map(cb => (
              <option key={cb} value={cb}>{cb}</option>
            ))}
          </select>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-primary" onClick={applyFilters}>Pretraži</button>
          <button className="btn btn-outline" onClick={clearFilters}>Poništi</button>
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)' }}>Učitavanje...</p>
      ) : products.length === 0 ? (
        <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)' }}>Nema pronađenih artikala.</p>
      ) : (
        <div className="products-grid">
          {products.map(product => (
            <div key={product.id} className="product-card">
              <img
                src={product.imageUrl || 'https://placehold.co/400x300?text=Auto+Deo'}
                alt={product.name}
                className="product-card-image"
              />
              <div className="product-card-body">
                <div className="product-card-category">{product.category}</div>
                <h3 className="product-card-title">{product.name}</h3>
                <p className="product-card-brand">{product.brand}</p>
                {product.carBrand && (
                  <p className="product-card-car">
                    {product.carBrand} {product.carModel}
                  </p>
                )}
                <div className="product-card-price">{product.price?.toLocaleString('sr-RS')} RSD</div>
                <div className={`product-card-stock ${product.stockQuantity > 0 ? 'stock-available' : 'stock-unavailable'}`}>
                  {product.stockQuantity > 0 ? `Na stanju (${product.stockQuantity})` : 'Nije na stanju'}
                </div>

                {isShopUser && (
                  <div className="product-card-actions">
                    {product.stockQuantity > 0 ? (
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => handleAddToCart(product)}
                      >
                        Dodaj u korpu
                      </button>
                    ) : (
                      <button
                        className="btn btn-warning btn-sm"
                        onClick={() => handleNotifyMe(product)}
                      >
                        Obavesti me
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Notify Me Modal */}
      {notifyModal && (
        <div className="modal-overlay" onClick={() => setNotifyModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Obavesti me</h2>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '16px' }}>
              Prijavite se da budete obavešteni kada <strong>{notifyModal.name}</strong> ponovo bude na stanju.
            </p>

            <div className="notify-options">
              <div
                className={`notify-option ${notifyForm.contactMethod === 'EMAIL' ? 'selected' : ''}`}
                onClick={() => setNotifyForm(prev => ({ ...prev, contactMethod: 'EMAIL' }))}
              >
                Email
              </div>
              <div
                className={`notify-option ${notifyForm.contactMethod === 'PHONE' ? 'selected' : ''}`}
                onClick={() => setNotifyForm(prev => ({ ...prev, contactMethod: 'PHONE' }))}
              >
                Telefon
              </div>
            </div>

            {!user && (
              <div className="form-group">
                <label htmlFor="notify-contact">
                  {notifyForm.contactMethod === 'EMAIL' ? 'Email adresa' : 'Broj telefona'}
                </label>
                <input
                  id="notify-contact"
                  type={notifyForm.contactMethod === 'EMAIL' ? 'email' : 'tel'}
                  className="form-control"
                  placeholder={notifyForm.contactMethod === 'EMAIL' ? 'vas@email.com' : '06X XXX XXXX'}
                  value={notifyForm.guestContact}
                  onChange={(e) => setNotifyForm(prev => ({ ...prev, guestContact: e.target.value }))}
                />
              </div>
            )}

            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setNotifyModal(null)}>Otkaži</button>
              <button
                className="btn btn-primary"
                onClick={submitNotification}
                disabled={!user && !notifyForm.guestContact}
              >
                Prijavi se
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HomePage;
