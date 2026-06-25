import { useState } from 'react';
import { specialOrderApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function SpecialOrderPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    carBrand: '',
    carModel: '',
    carYear: '',
    partDescription: '',
    guestName: user?.firstName ? `${user.firstName} ${user.lastName || ''}` : '',
    guestEmail: user?.email || '',
    guestPhone: user?.phone || '',
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = { ...form };
      if (user) {
        data.userId = user.id;
      }
      await specialOrderApi.create(data);
      toast.success('Zahtev za specijalno poručivanje je uspešno poslat!');
      setSubmitted(true);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="auth-container">
        <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
          <h2 style={{ marginBottom: '16px', color: 'var(--color-success)' }}>Zahtev poslat!</h2>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '24px' }}>
            Vaš zahtev za specijalno poručivanje je primljen. Prodavnica će proveriti dostupnost
            sa glavnim dobavljačem i kontaktirati Vas putem emaila sa informacijama o roku isporuke
            i mestu preuzimanja.
          </p>
          <button className="btn btn-primary" onClick={() => setSubmitted(false)}>
            Pošalji novi zahtev
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container" style={{ maxWidth: '560px' }}>
      <div className="page-header">
        <h1>Specijalno Poručivanje</h1>
        <p>Ne možete pronaći deo koji Vam treba? Pišite nam direktno!</p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <h3 style={{ marginBottom: '16px' }}>Informacije o automobilu</h3>
          <div className="form-group">
            <label htmlFor="so-car-brand">Marka automobila *</label>
            <input
              id="so-car-brand"
              type="text"
              className="form-control"
              placeholder="npr. Volkswagen, BMW, Audi..."
              value={form.carBrand}
              onChange={(e) => handleChange('carBrand', e.target.value)}
              required
            />
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label htmlFor="so-car-model">Model *</label>
              <input
                id="so-car-model"
                type="text"
                className="form-control"
                placeholder="npr. Golf 7, Serija 3..."
                value={form.carModel}
                onChange={(e) => handleChange('carModel', e.target.value)}
                required
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label htmlFor="so-car-year">Godište</label>
              <input
                id="so-car-year"
                type="text"
                className="form-control"
                placeholder="npr. 2018"
                value={form.carYear}
                onChange={(e) => handleChange('carYear', e.target.value)}
              />
            </div>
          </div>

          <h3 style={{ marginBottom: '16px', marginTop: '8px' }}>Opis potrebnog dela</h3>
          <div className="form-group">
            <label htmlFor="so-part-desc">Opišite deo(delove) koji su Vam potrebni *</label>
            <textarea
              id="so-part-desc"
              className="form-control"
              placeholder="Detaljno opišite koji deo Vam treba, količinu, i sve dodatne informacije koje mogu pomoći..."
              value={form.partDescription}
              onChange={(e) => handleChange('partDescription', e.target.value)}
              required
              rows={4}
            />
          </div>

          {!user && (
            <>
              <h3 style={{ marginBottom: '16px', marginTop: '8px' }}>Vaši kontakt podaci</h3>
              <div className="form-group">
                <label htmlFor="so-name">Ime i prezime</label>
                <input
                  id="so-name"
                  type="text"
                  className="form-control"
                  value={form.guestName}
                  onChange={(e) => handleChange('guestName', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="so-email">Email *</label>
                <input
                  id="so-email"
                  type="email"
                  className="form-control"
                  placeholder="vas@email.com"
                  value={form.guestEmail}
                  onChange={(e) => handleChange('guestEmail', e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="so-phone">Telefon</label>
                <input
                  id="so-phone"
                  type="tel"
                  className="form-control"
                  placeholder="06X XXX XXXX"
                  value={form.guestPhone}
                  onChange={(e) => handleChange('guestPhone', e.target.value)}
                />
              </div>
            </>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '8px' }}
            disabled={loading}
          >
            {loading ? 'Slanje...' : 'Pošalji zahtev'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default SpecialOrderPage;
