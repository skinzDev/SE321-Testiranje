import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function CartPage() {
  const { items, removeFromCart, updateQuantity, getTotal } = useCart();

  if (items.length === 0) {
    return (
      <div className="cart-empty">
        <h2>Vaša korpa je prazna</h2>
        <p>Dodajte artikle iz naše ponude.</p>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '16px', display: 'inline-block' }}>
          Pregledaj artikle
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1>Korpa</h1>
        <p>{items.length} {items.length === 1 ? 'artikal' : 'artikla'} u korpi</p>
      </div>

      <div className="cart-items">
        {items.map(item => (
          <div key={item.product.id} className="cart-item">
            <img
              src={item.product.imageUrl || 'https://placehold.co/80x80?text=Deo'}
              alt={item.product.name}
              className="cart-item-image"
            />
            <div className="cart-item-info">
              <h3>{item.product.name}</h3>
              <p>{item.product.brand} | {item.product.carBrand} {item.product.carModel}</p>
            </div>
            <div className="cart-item-quantity">
              <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)}>-</button>
              <span style={{ fontWeight: 600, minWidth: '24px', textAlign: 'center' }}>{item.quantity}</span>
              <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)}>+</button>
            </div>
            <div className="cart-item-price">
              {(item.product.price * item.quantity).toLocaleString('sr-RS')} RSD
            </div>
            <button
              className="btn btn-danger btn-sm"
              onClick={() => removeFromCart(item.product.id)}
            >
              Ukloni
            </button>
          </div>
        ))}
      </div>

      <div className="cart-summary">
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Ukupno:</p>
        <p className="total">{getTotal().toLocaleString('sr-RS')} RSD</p>
        <Link to="/checkout" className="btn btn-primary btn-lg" style={{ marginTop: '16px', display: 'inline-block' }}>
          Nastavi na plaćanje
        </Link>
      </div>
    </div>
  );
}

export default CartPage;
