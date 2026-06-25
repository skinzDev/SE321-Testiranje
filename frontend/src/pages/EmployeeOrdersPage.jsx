import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderApi, specialOrderApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function EmployeeOrdersPage() {
  const { isEmployee } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('CREATED');
  const [orders, setOrders] = useState([]);
  const [specialOrders, setSpecialOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSpecial, setShowSpecial] = useState(false);
  const [respondModal, setRespondModal] = useState(null);
  const [respondForm, setRespondForm] = useState({
    status: 'APPROVED',
    adminResponse: '',
    estimatedDelivery: '',
    pickupLocation: '',
  });

  useEffect(() => {
    if (!isEmployee()) {
      navigate('/');
      return;
    }
    loadOrders();
    loadSpecialOrders();
  }, []);

  useEffect(() => {
    loadOrders();
  }, [activeTab]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await orderApi.getAll(activeTab);
      setOrders(data);
    } catch (err) {
      toast.error('Greška pri učitavanju porudžbina');
    } finally {
      setLoading(false);
    }
  };

  const loadSpecialOrders = async () => {
    try {
      const data = await specialOrderApi.getAll();
      setSpecialOrders(data);
    } catch (err) {
      // Non-critical
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await orderApi.updateStatus(orderId, newStatus);
      toast.success(`Status porudžbine ažuriran na: ${getStatusLabel(newStatus)}`);
      loadOrders();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRespondSpecial = async () => {
    try {
      await specialOrderApi.respond(respondModal.id, respondForm);
      toast.success('Odgovor na specijalni zahtev je poslat!');
      setRespondModal(null);
      loadSpecialOrders();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'CREATED': return 'Kreirano';
      case 'PROCESSING': return 'U obradi';
      case 'SHIPPED': return 'Poslato';
      case 'DELIVERED': return 'Isporučeno';
      case 'CANCELLED': return 'Poništeno';
      default: return status;
    }
  };

  const getPaymentLabel = (method) => {
    return method === 'CARD' ? 'Kartica' : 'Pouzeće';
  };

  return (
    <div>
      <div className="page-header">
        <h1>Pregled Porudžbina</h1>
        <p>Upravljajte porudžbinama i specijalnim zahtevima</p>
      </div>

      {/* Toggle: Regular Orders vs Special Orders */}
      <div className="tabs" style={{ marginBottom: '24px' }}>
        <button
          className={`tab ${!showSpecial ? 'active' : ''}`}
          onClick={() => setShowSpecial(false)}
        >
          Porudžbine
        </button>
        <button
          className={`tab ${showSpecial ? 'active' : ''}`}
          onClick={() => setShowSpecial(true)}
        >
          Specijalni Zahtevi ({specialOrders.filter(so => so.status === 'PENDING').length})
        </button>
      </div>

      {!showSpecial ? (
        <>
          {/* Order Status Tabs */}
          <div className="tabs">
            {['CREATED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map(status => (
              <button
                key={status}
                className={`tab ${activeTab === status ? 'active' : ''}`}
                onClick={() => setActiveTab(status)}
              >
                {getStatusLabel(status)}
              </button>
            ))}
          </div>

          {/* Orders Table */}
          {loading ? (
            <p style={{ color: 'var(--color-text-secondary)' }}>Učitavanje...</p>
          ) : orders.length === 0 ? (
            <p style={{ color: 'var(--color-text-secondary)' }}>Nema porudžbina sa ovim statusom.</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Kupac</th>
                  <th>Artikli</th>
                  <th>Ukupno</th>
                  <th>Plaćanje</th>
                  <th>Datum</th>
                  <th>Akcije</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>
                      {order.user ?
                        `${order.user.firstName || ''} ${order.user.lastName || ''} (${order.user.username})` :
                        order.guestName || order.guestEmail || 'Gost'
                      }
                    </td>
                    <td>
                      {order.items?.map(item => (
                        <div key={item.id} style={{ fontSize: '0.85rem' }}>
                          {item.product?.name} x{item.quantity}
                        </div>
                      ))}
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--color-accent)' }}>
                      {order.totalPrice?.toLocaleString('sr-RS')} RSD
                    </td>
                    <td>{getPaymentLabel(order.paymentMethod)}</td>
                    <td style={{ fontSize: '0.85rem' }}>
                      {order.createdAt ? new Date(order.createdAt).toLocaleDateString('sr-RS') : '-'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        {activeTab === 'CREATED' && (
                          <>
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => handleStatusChange(order.id, 'PROCESSING')}
                            >
                              Obradi
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleStatusChange(order.id, 'CANCELLED')}
                            >
                              Poništi
                            </button>
                          </>
                        )}
                        {activeTab === 'PROCESSING' && (
                          <>
                            <button
                              className="btn btn-warning btn-sm"
                              onClick={() => handleStatusChange(order.id, 'SHIPPED')}
                            >
                              Pošalji
                            </button>
                          </>
                        )}
                        {activeTab === 'SHIPPED' && (
                          <>
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() => handleStatusChange(order.id, 'DELIVERED')}
                            >
                              Isporuči
                            </button>
                          </>
                        )}
                        {activeTab === 'DELIVERED' && (
                          <span className="status-badge status-delivered">Isporučeno</span>
                        )}
                        {activeTab === 'CANCELLED' && (
                          <span className="status-badge status-cancelled">Poništeno</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      ) : (
        <>
          {/* Special Orders */}
          {specialOrders.length === 0 ? (
            <p style={{ color: 'var(--color-text-secondary)' }}>Nema specijalnih zahteva.</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Klijent</th>
                  <th>Automobil</th>
                  <th>Opis dela</th>
                  <th>Status</th>
                  <th>Akcije</th>
                </tr>
              </thead>
              <tbody>
                {specialOrders.map(so => (
                  <tr key={so.id}>
                    <td>#{so.id}</td>
                    <td>
                      {so.user ?
                        `${so.user.firstName || ''} ${so.user.lastName || ''}` :
                        so.guestName || so.guestEmail || 'Gost'
                      }
                    </td>
                    <td>{so.carBrand} {so.carModel} {so.carYear}</td>
                    <td style={{ maxWidth: '300px' }}>{so.partDescription}</td>
                    <td>
                      <span className={`status-badge status-${so.status?.toLowerCase()}`}>
                        {so.status === 'PENDING' ? 'Na čekanju' : so.status === 'APPROVED' ? 'Odobreno' : 'Odbijeno'}
                      </span>
                    </td>
                    <td>
                      {so.status === 'PENDING' && (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setRespondModal(so);
                            setRespondForm({
                              status: 'APPROVED',
                              adminResponse: '',
                              estimatedDelivery: '',
                              pickupLocation: '',
                            });
                          }}
                        >
                          Odgovori
                        </button>
                      )}
                      {so.status !== 'PENDING' && so.adminResponse && (
                        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                          {so.adminResponse}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

      {/* Respond to Special Order Modal */}
      {respondModal && (
        <div className="modal-overlay" onClick={() => setRespondModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Odgovor na specijalni zahtev</h2>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '16px' }}>
              <strong>{respondModal.carBrand} {respondModal.carModel}</strong>: {respondModal.partDescription}
            </p>

            <div className="form-group">
              <label>Odluka</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  className={`btn btn-sm ${respondForm.status === 'APPROVED' ? 'btn-success' : 'btn-outline'}`}
                  onClick={() => setRespondForm(prev => ({ ...prev, status: 'APPROVED' }))}
                  type="button"
                >
                  Odobri
                </button>
                <button
                  className={`btn btn-sm ${respondForm.status === 'REJECTED' ? 'btn-danger' : 'btn-outline'}`}
                  onClick={() => setRespondForm(prev => ({ ...prev, status: 'REJECTED' }))}
                  type="button"
                >
                  Odbij
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="respond-message">Poruka klijentu</label>
              <textarea
                id="respond-message"
                className="form-control"
                placeholder="Napišite odgovor klijentu..."
                value={respondForm.adminResponse}
                onChange={(e) => setRespondForm(prev => ({ ...prev, adminResponse: e.target.value }))}
                rows={3}
              />
            </div>

            {respondForm.status === 'APPROVED' && (
              <>
                <div className="form-group">
                  <label htmlFor="respond-delivery">Procenjeni rok isporuke</label>
                  <input
                    id="respond-delivery"
                    type="text"
                    className="form-control"
                    placeholder="npr. 7-10 radnih dana"
                    value={respondForm.estimatedDelivery}
                    onChange={(e) => setRespondForm(prev => ({ ...prev, estimatedDelivery: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="respond-pickup">Mesto preuzimanja</label>
                  <input
                    id="respond-pickup"
                    type="text"
                    className="form-control"
                    placeholder="npr. Prodavnica - Bulevar Kralja Aleksandra 100"
                    value={respondForm.pickupLocation}
                    onChange={(e) => setRespondForm(prev => ({ ...prev, pickupLocation: e.target.value }))}
                  />
                </div>
              </>
            )}

            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setRespondModal(null)}>Otkaži</button>
              <button className="btn btn-primary" onClick={handleRespondSpecial}>Pošalji odgovor</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeOrdersPage;
