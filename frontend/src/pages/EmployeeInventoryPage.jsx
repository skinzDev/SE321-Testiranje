import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { productApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function EmployeeInventoryPage() {
  const { isEmployee } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState({
    name: '', description: '', category: '', brand: '',
    carBrand: '', carModel: '', price: '', stockQuantity: '', imageUrl: '',
  });

  useEffect(() => {
    if (!isEmployee()) { navigate('/'); return; }
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try { setLoading(true); setProducts(await productApi.getAll()); }
    catch { toast.error('Greška pri učitavanju'); }
    finally { setLoading(false); }
  };

  const openAddModal = () => {
    setForm({ name:'',description:'',category:'',brand:'',carBrand:'',carModel:'',price:'',stockQuantity:'',imageUrl:'' });
    setEditProduct(null); setModal('add');
  };

  const openEditModal = (p) => {
    setForm({ name:p.name||'',description:p.description||'',category:p.category||'',brand:p.brand||'',carBrand:p.carBrand||'',carModel:p.carModel||'',price:p.price?.toString()||'',stockQuantity:p.stockQuantity?.toString()||'',imageUrl:p.imageUrl||'' });
    setEditProduct(p); setModal('edit');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...form, price: parseFloat(form.price), stockQuantity: parseInt(form.stockQuantity) };
      if (modal === 'add') { await productApi.create(data); toast.success('Artikal dodat!'); }
      else { await productApi.update(editProduct.id, data); toast.success('Artikal ažuriran!'); }
      setModal(null); loadProducts();
    } catch (err) { toast.error(err.message); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Obrisati "${name}"?`)) return;
    try { await productApi.delete(id); toast.success('Obrisano!'); loadProducts(); }
    catch (err) { toast.error(err.message); }
  };

  const handleChange = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  return (
    <div>
      <div className="page-header" style={{ display:'flex',justifyContent:'space-between',alignItems:'center' }}>
        <div><h1>Upravljanje Artiklima</h1><p>{products.length} artikala</p></div>
        <button className="btn btn-primary" onClick={openAddModal}>+ Dodaj artikal</button>
      </div>
      {loading ? <p style={{color:'var(--color-text-secondary)'}}>Učitavanje...</p> : (
        <table className="data-table">
          <thead><tr><th>ID</th><th>Naziv</th><th>Kategorija</th><th>Proizvođač</th><th>Auto</th><th>Cena</th><th>Stanje</th><th>Akcije</th></tr></thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id}>
                <td>#{p.id}</td><td style={{fontWeight:600}}>{p.name}</td><td>{p.category}</td><td>{p.brand}</td>
                <td>{p.carBrand} {p.carModel}</td>
                <td style={{color:'var(--color-accent)',fontWeight:600}}>{p.price?.toLocaleString('sr-RS')} RSD</td>
                <td><span className={`status-badge ${p.stockQuantity>0?'status-delivered':'status-cancelled'}`}>{p.stockQuantity}</span></td>
                <td><div style={{display:'flex',gap:'4px'}}><button className="btn btn-outline btn-sm" onClick={()=>openEditModal(p)}>Izmeni</button><button className="btn btn-danger btn-sm" onClick={()=>handleDelete(p.id,p.name)}>Obriši</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {modal && (
        <div className="modal-overlay" onClick={()=>setModal(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <h2>{modal==='add'?'Dodaj artikal':'Izmeni artikal'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>Naziv *</label><input type="text" className="form-control" value={form.name} onChange={e=>handleChange('name',e.target.value)} required/></div>
              <div className="form-group"><label>Opis</label><textarea className="form-control" value={form.description} onChange={e=>handleChange('description',e.target.value)} rows={3}/></div>
              <div style={{display:'flex',gap:'16px'}}>
                <div className="form-group" style={{flex:1}}><label>Kategorija</label><input type="text" className="form-control" value={form.category} onChange={e=>handleChange('category',e.target.value)}/></div>
                <div className="form-group" style={{flex:1}}><label>Proizvođač</label><input type="text" className="form-control" value={form.brand} onChange={e=>handleChange('brand',e.target.value)}/></div>
              </div>
              <div style={{display:'flex',gap:'16px'}}>
                <div className="form-group" style={{flex:1}}><label>Marka auta</label><input type="text" className="form-control" value={form.carBrand} onChange={e=>handleChange('carBrand',e.target.value)}/></div>
                <div className="form-group" style={{flex:1}}><label>Model auta</label><input type="text" className="form-control" value={form.carModel} onChange={e=>handleChange('carModel',e.target.value)}/></div>
              </div>
              <div style={{display:'flex',gap:'16px'}}>
                <div className="form-group" style={{flex:1}}><label>Cena (RSD) *</label><input type="number" className="form-control" value={form.price} onChange={e=>handleChange('price',e.target.value)} required min="0" step="0.01"/></div>
                <div className="form-group" style={{flex:1}}><label>Količina *</label><input type="number" className="form-control" value={form.stockQuantity} onChange={e=>handleChange('stockQuantity',e.target.value)} required min="0"/></div>
              </div>
              <div className="form-group"><label>URL slike</label><input type="url" className="form-control" placeholder="https://..." value={form.imageUrl} onChange={e=>handleChange('imageUrl',e.target.value)}/></div>
              <div className="modal-actions"><button type="button" className="btn btn-outline" onClick={()=>setModal(null)}>Otkaži</button><button type="submit" className="btn btn-primary">{modal==='add'?'Dodaj':'Sačuvaj'}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeInventoryPage;
