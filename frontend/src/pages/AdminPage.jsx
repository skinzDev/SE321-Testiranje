import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function AdminPage() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ username:'',password:'',email:'',phone:'',firstName:'',lastName:'' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAdmin()) { navigate('/'); return; }
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try { setEmployees(await adminApi.getEmployees()); } catch {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      await adminApi.createEmployee(form);
      toast.success('Zaposleni uspešno kreiran!');
      setForm({ username:'',password:'',email:'',phone:'',firstName:'',lastName:'' });
      loadEmployees();
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Obrisati zaposlenog "${name}"?`)) return;
    try { await adminApi.deleteEmployee(id); toast.success('Zaposleni obrisan!'); loadEmployees(); }
    catch (err) { toast.error(err.message); }
  };

  const handleChange = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  return (
    <div>
      <div className="page-header"><h1>Administracija</h1><p>Upravljanje zaposlenima</p></div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'32px' }}>
        {/* Add Employee Form */}
        <div className="card">
          <h2 style={{ marginBottom:'16px', fontSize:'1.2rem' }}>Dodaj novog zaposlenog</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group"><label>Korisničko ime *</label>
              <input type="text" className="form-control" value={form.username} onChange={e=>handleChange('username',e.target.value)} required/>
            </div>
            <div className="form-group"><label>Lozinka *</label>
              <input type="password" className="form-control" value={form.password} onChange={e=>handleChange('password',e.target.value)} required/>
            </div>
            <div style={{display:'flex',gap:'16px'}}>
              <div className="form-group" style={{flex:1}}><label>Ime</label>
                <input type="text" className="form-control" value={form.firstName} onChange={e=>handleChange('firstName',e.target.value)}/>
              </div>
              <div className="form-group" style={{flex:1}}><label>Prezime</label>
                <input type="text" className="form-control" value={form.lastName} onChange={e=>handleChange('lastName',e.target.value)}/>
              </div>
            </div>
            <div className="form-group"><label>Email</label>
              <input type="email" className="form-control" value={form.email} onChange={e=>handleChange('email',e.target.value)}/>
            </div>
            <div className="form-group"><label>Telefon</label>
              <input type="tel" className="form-control" value={form.phone} onChange={e=>handleChange('phone',e.target.value)}/>
            </div>
            <button type="submit" className="btn btn-primary" style={{width:'100%'}} disabled={loading}>
              {loading ? 'Kreiranje...' : 'Kreiraj zaposlenog'}
            </button>
          </form>
        </div>

        {/* Employees List */}
        <div>
          <h2 style={{ marginBottom:'16px', fontSize:'1.2rem' }}>Postojeći zaposleni ({employees.length})</h2>
          {employees.length === 0 ? (
            <p style={{color:'var(--color-text-secondary)'}}>Nema zaposlenih.</p>
          ) : (
            <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
              {employees.map(emp => (
                <div key={emp.id} className="card" style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'16px'}}>
                  <div>
                    <div style={{fontWeight:600}}>{emp.firstName} {emp.lastName}</div>
                    <div style={{fontSize:'0.85rem',color:'var(--color-text-secondary)'}}>@{emp.username} | {emp.email}</div>
                  </div>
                  <button className="btn btn-danger btn-sm" onClick={()=>handleDelete(emp.id,emp.username)}>Obriši</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminPage;
