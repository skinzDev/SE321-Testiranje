import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderApi, specialOrderApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function ClientProfilePage() {
  const { user, isClient } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('ORDERS');
  const [orders, setOrders] = useState([]);
  const [specialOrders, setSpecialOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !isClient()) {
      navigate('/');
      return;
    }
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [ordersData, specialOrdersData] = await Promise.all([
        orderApi.getMyOrders(user.id),
        specialOrderApi.getMySpecialOrders(user.id)
      ]);
      setOrders(ordersData);
      setSpecialOrders(specialOrdersData);
    } catch (err) {
      toast.error('Greška pri učitavanju Vaših podataka');
    } finally {
      setLoading(false);
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'CREATED': return 'Kreirano';
      case 'PROCESSING': return 'U obradi';
      case 'SHIPPED': return 'Poslato';
      case 'DELIVERED': return 'Isporučeno';
      case 'CANCELLED': return 'Poništeno';
      case 'APPROVED': return 'Odobreno';
      case 'REJECTED': return 'Odbijeno';
      default: return status;
    }
  };

  const getPaymentLabel = (method) => {
    return method === 'CARD' ? 'Kartica' : 'Pouzeće';
  };

  return (
    <div>
      <div className="page-header">
        <h1>Moj Profil</h1>
        <p>Pregled Vaših porudžbina i specijalnih zahteva</p>
      </div>

      <div className="tabs" style={{ marginBottom: '24px' }}>
        <button
          className={`tab ${activeTab === 'ORDERS' ? 'active' : ''}`}
          onClick={() => setActiveTab('ORDERS')}
        >
          Moje Porudžbine
        </button>
        <button
          className={`tab ${activeTab === 'SPECIAL' ? 'active' : ''}`}
          onClick={() => setActiveTab('SPECIAL')}
        >
          Moji Specijalni Zahtevi
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--color-text-secondary)' }}>Učitavanje podataka...</p>
      ) : activeTab === 'ORDERS' ? (
        <>
          {orders.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: '16px' }}>Nemate nijednu porudžbinu.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {orders.map(order => (
                <div key={order.id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--color-border)', paddingBottom: '16px', marginBottom: '16px' }}>
                    <div>
                      <h3 style={{ marginBottom: '8px' }}>Porudžbina #{order.id}</h3>
                      <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                        Datum: {new Date(order.createdAt).toLocaleDateString('sr-RS')} | Način plaćanja: {getPaymentLabel(order.paymentMethod)}
                      </p>
                    </div>
                    <div>
                      <span className={`status-badge status-${order.status.toLowerCase()}`}>
                        {getStatusLabel(order.status)}
                      </span>
                    </div>
                  </div>
                  <div>
                    {order.items.map(item => (
                      <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                        <span>{item.product.name} (x{item.quantity})</span>
                        <span>{(item.product.price * item.quantity).toLocaleString('sr-RS')} RSD</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '16px', marginTop: '16px', borderTop: '1px solid var(--color-border)' }}>
                    <strong>Ukupno: <span style={{ color: 'var(--color-accent)' }}>{order.totalPrice.toLocaleString('sr-RS')} RSD</span></strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          {specialOrders.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: '16px' }}>Nemate nijedan specijalni zahtev.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {specialOrders.map(so => (
                <div key={so.id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--color-border)', paddingBottom: '16px', marginBottom: '16px' }}>
                    <div>
                      <h3 style={{ marginBottom: '8px' }}>Zahtev #{so.id}: {so.carBrand} {so.carModel}</h3>
                      <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                        Datum: {new Date(so.createdAt).toLocaleDateString('sr-RS')}
                      </p>
                    </div>
                    <div>
                      <span className={`status-badge status-${so.status.toLowerCase()}`}>
                        {getStatusLabel(so.status)}
                      </span>
                    </div>
                  </div>
                  
                  <div style={{ marginBottom: '16px' }}>
                    <p style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>Vaš opis dela:</p>
                    <p style={{ backgroundColor: 'var(--color-bg-secondary)', padding: '12px', borderRadius: '4px', marginTop: '8px' }}>
                      {so.partDescription}
                    </p>
                  </div>

                  {so.status !== 'PENDING' && (
                    <div style={{ 
                      backgroundColor: so.status === 'APPROVED' ? 'rgba(76, 175, 80, 0.1)' : 'rgba(244, 67, 54, 0.1)', 
                      padding: '16px', 
                      borderRadius: '8px',
                      borderLeft: `4px solid ${so.status === 'APPROVED' ? 'var(--color-success)' : 'var(--color-danger)'}`
                    }}>
                      <h4 style={{ color: so.status === 'APPROVED' ? 'var(--color-success)' : 'var(--color-danger)', marginBottom: '8px' }}>
                        Odgovor prodavnice:
                      </h4>
                      <p>{so.adminResponse || 'Nema dodatne poruke.'}</p>
                      
                      {so.status === 'APPROVED' && (
                        <div style={{ marginTop: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                          <div>
                            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Procenjeni rok isporuke:</p>
                            <p style={{ fontWeight: 600 }}>{so.estimatedDelivery || 'Nije definisano'}</p>
                          </div>
                          <div>
                            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Mesto preuzimanja:</p>
                            <p style={{ fontWeight: 600 }}>{so.pickupLocation || 'Nije definisano'}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default ClientProfilePage;
