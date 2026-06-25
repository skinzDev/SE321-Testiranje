import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function RegisterPage() {
  const [form, setForm] = useState({
    username: '',
    password: '',
    email: '',
    phone: '',
    firstName: '',
    lastName: '',
    address: '',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await authApi.register(form);
      login(data);
      toast.success('Uspešna registracija!');
      navigate('/');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Registracija</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="reg-username">Korisničko ime *</label>
            <input
              id="reg-username"
              type="text"
              className="form-control"
              placeholder="Odaberite korisničko ime"
              value={form.username}
              onChange={(e) => handleChange('username', e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="reg-password">Lozinka *</label>
            <input
              id="reg-password"
              type="password"
              className="form-control"
              placeholder="Odaberite lozinku"
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="reg-email">Email</label>
            <input
              id="reg-email"
              type="email"
              className="form-control"
              placeholder="vas@email.com"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="reg-phone">Telefon</label>
            <input
              id="reg-phone"
              type="tel"
              className="form-control"
              placeholder="06X XXX XXXX"
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label htmlFor="reg-firstname">Ime</label>
              <input
                id="reg-firstname"
                type="text"
                className="form-control"
                placeholder="Vaše ime"
                value={form.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label htmlFor="reg-lastname">Prezime</label>
              <input
                id="reg-lastname"
                type="text"
                className="form-control"
                placeholder="Vaše prezime"
                value={form.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="reg-address">Adresa</label>
            <input
              id="reg-address"
              type="text"
              className="form-control"
              placeholder="Vaša adresa za dostavu"
              value={form.address}
              onChange={(e) => handleChange('address', e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? 'Registracija...' : 'Registruj se'}
          </button>
        </form>
        <div className="auth-footer">
          Već imate nalog? <Link to="/login">Prijavite se</Link>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
