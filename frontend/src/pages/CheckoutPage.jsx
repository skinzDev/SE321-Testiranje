import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderApi } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function CheckoutPage() {
  const { items, getTotal, clearCart } = useCart();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState('CASH_ON_DELIVERY');
  const [guestInfo, setGuestInfo] = useState({
    guestName: '',
    guestEmail: '',
    guestPhone: '',
    guestAddress: '',
  });
  const [shippingAddress, setShippingAddress] = useState(user?.address || '');
  const [cardInfo, setCardInfo] = useState({ number: '', expiry: '', cvv: '' });
  const [loading, setLoading] = useState(false);

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const orderData = {
        paymentMethod,
        items: items.map(item => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      };

      if (user) {
        orderData.userId = user.id;
        orderData.shippingAddress = shippingAddress;
      } else {
        orderData.guestName = guestInfo.guestName;
        orderData.guestEmail = guestInfo.guestEmail;
        orderData.guestPhone = guestInfo.guestPhone;
        orderData.guestAddress = guestInfo.guestAddress;
      }

      await orderApi.create(orderData);
      clearCart();
      toast.success('Porudžbina je uspešno kreirana!');
      navigate('/');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-container">
      <div className="page-header">
        <h1>Plaćanje</h1>
        <p>Ukupno: <strong style={{ color: 'var(--color-accent)' }}>{getTotal().toLocaleString('sr-RS')} RSD</strong></p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Guest Info */}
        {!user && (
          <div className="card" style={{ marginBottom: '24px' }}>
            <h3 style={{ marginBottom: '16px' }}>Vaši podaci</h3>
            <div className="form-group">
              <label htmlFor="checkout-name">Ime i prezime *</label>
              <input
                id="checkout-name"
                type="text"
                className="form-control"
                value={guestInfo.guestName}
                onChange={(e) => setGuestInfo(prev => ({ ...prev, guestName: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="checkout-email">Email *</label>
              <input
                id="checkout-email"
                type="email"
                className="form-control"
                value={guestInfo.guestEmail}
                onChange={(e) => setGuestInfo(prev => ({ ...prev, guestEmail: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="checkout-phone">Telefon</label>
              <input
                id="checkout-phone"
                type="tel"
                className="form-control"
                value={guestInfo.guestPhone}
                onChange={(e) => setGuestInfo(prev => ({ ...prev, guestPhone: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label htmlFor="checkout-address">Adresa za dostavu *</label>
              <input
                id="checkout-address"
                type="text"
                className="form-control"
                value={guestInfo.guestAddress}
                onChange={(e) => setGuestInfo(prev => ({ ...prev, guestAddress: e.target.value }))}
                required
              />
            </div>
          </div>
        )}

        {/* Shipping Address for logged-in user */}
        {user && (
          <div className="card" style={{ marginBottom: '24px' }}>
            <h3 style={{ marginBottom: '16px' }}>Adresa za dostavu</h3>
            <div className="form-group">
              <label htmlFor="checkout-shipping">Adresa</label>
              <input
                id="checkout-shipping"
                type="text"
                className="form-control"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Unesite adresu za dostavu"
              />
            </div>
          </div>
        )}

        {/* Payment Method */}
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3 style={{ marginBottom: '16px' }}>Način plaćanja</h3>
          <div className="payment-methods">
            <div
              className={`payment-method ${paymentMethod === 'CASH_ON_DELIVERY' ? 'selected' : ''}`}
              onClick={() => setPaymentMethod('CASH_ON_DELIVERY')}
            >
              <h3>Pouzeće</h3>
              <p>Plaćanje prilikom dostave</p>
            </div>
            <div
              className={`payment-method ${paymentMethod === 'CARD' ? 'selected' : ''}`}
              onClick={() => setPaymentMethod('CARD')}
            >
              <h3>Kartica</h3>
              <p>Visa, Mastercard, Dina</p>
            </div>
          </div>

          {/* Mock card form */}
          {paymentMethod === 'CARD' && (
            <div>
              <div className="form-group">
                <label htmlFor="card-number">Broj kartice</label>
                <input
                  id="card-number"
                  type="text"
                  className="form-control"
                  placeholder="XXXX XXXX XXXX XXXX"
                  value={cardInfo.number}
                  onChange={(e) => setCardInfo(prev => ({ ...prev, number: e.target.value }))}
                  maxLength={19}
                />
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label htmlFor="card-expiry">Datum isteka</label>
                  <input
                    id="card-expiry"
                    type="text"
                    className="form-control"
                    placeholder="MM/GG"
                    value={cardInfo.expiry}
                    onChange={(e) => setCardInfo(prev => ({ ...prev, expiry: e.target.value }))}
                    maxLength={5}
                  />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label htmlFor="card-cvv">CVV</label>
                  <input
                    id="card-cvv"
                    type="text"
                    className="form-control"
                    placeholder="XXX"
                    value={cardInfo.cvv}
                    onChange={(e) => setCardInfo(prev => ({ ...prev, cvv: e.target.value }))}
                    maxLength={3}
                  />
                </div>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
                * Ovo je simulacija plaćanja. Podaci se ne čuvaju.
              </p>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3 style={{ marginBottom: '16px' }}>Pregled porudžbine</h3>
          {items.map(item => (
            <div key={item.product.id} style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '8px 0',
              borderBottom: '1px solid var(--color-border)',
            }}>
              <span>{item.product.name} x{item.quantity}</span>
              <span style={{ color: 'var(--color-accent)', fontWeight: 600 }}>
                {(item.product.price * item.quantity).toLocaleString('sr-RS')} RSD
              </span>
            </div>
          ))}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: '16px 0 0',
            fontWeight: 800,
            fontSize: '1.1rem',
          }}>
            <span>Ukupno</span>
            <span style={{ color: 'var(--color-accent)' }}>{getTotal().toLocaleString('sr-RS')} RSD</span>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-success btn-lg"
          style={{ width: '100%' }}
          disabled={loading}
        >
          {loading ? 'Obrada...' : 'Potvrdi porudžbinu'}
        </button>
      </form>
    </div>
  );
}

export default CheckoutPage;
