import React, { useState } from 'react';
import './Admin.css';

export const RmRegister = () => {
  const [rms, setRms] = useState([
    { id: 1, empCode: 'RM101', name: 'Alok Sharma', email: 'alok@insureportal.com', region: 'North', phone: '9876543210' },
    { id: 2, empCode: 'RM102', name: 'Sneha Rao', email: 'sneha@insureportal.com', region: 'South', phone: '8765432109' }
  ]);

  const [form, setForm] = useState({ empCode: '', name: '', email: '', region: 'North', phone: '' });
  const [msg, setMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setRms(prev => [...prev, { id: prev.length + 1, ...form }]);
    setForm({ empCode: '', name: '', email: '', region: 'North', phone: '' });
    setMsg('Relationship Manager registered successfully!');
    setTimeout(() => setMsg(''), 4000);
  };

  return (
    <div className="card shadow-sm border-0 p-4 bg-white rounded">
      <h4 className="fw-bold mb-1 text-dark font-heading">RM Register Desk</h4>
      <p className="text-muted small mb-4">Register and configure Relationship Managers assigned to POSP and MISP channels.</p>

      {msg && <div className="alert alert-success py-2 small mb-3">{msg}</div>}

      <div className="row g-4 mb-4">
        {/* Form Registration */}
        <div className="col-md-4">
          <form onSubmit={handleSubmit} className="p-3 border rounded bg-light small">
            <h6 className="fw-bold mb-3">Register New RM</h6>
            <div className="mb-2">
              <label className="form-label mb-1">Employee Code</label>
              <input type="text" className="form-control form-control-sm" value={form.empCode} onChange={e => setForm(p => ({ ...p, empCode: e.target.value }))} required />
            </div>
            <div className="mb-2">
              <label className="form-label mb-1">Full Name</label>
              <input type="text" className="form-control form-control-sm" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
            </div>
            <div className="mb-2">
              <label className="form-label mb-1">Email ID</label>
              <input type="email" className="form-control form-control-sm" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
            </div>
            <div className="mb-2">
              <label className="form-label mb-1">Mobile No</label>
              <input type="tel" className="form-control form-control-sm" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} required />
            </div>
            <div className="mb-3">
              <label className="form-label mb-1">Region</label>
              <select className="form-select form-select-sm" value={form.region} onChange={e => setForm(p => ({ ...p, region: e.target.value }))}>
                <option value="North">North</option>
                <option value="South">South</option>
                <option value="East">East</option>
                <option value="West">West</option>
              </select>
            </div>
            <button type="submit" className="btn btn-sm btn-primary text-white w-100 fw-bold py-2">
              REGISTER MANAGER
            </button>
          </form>
        </div>

        {/* RMs Table */}
        <div className="col-md-8">
          <div className="table-responsive small">
            <table className="table table-bordered table-hover align-middle mb-0 text-center">
              <thead className="table-light">
                <tr>
                  <th>Emp Code</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Region</th>
                </tr>
              </thead>
              <tbody>
                {rms.map(r => (
                  <tr key={r.id}>
                    <td><strong>{r.empCode}</strong></td>
                    <td className="text-start">{r.name}</td>
                    <td className="text-start">{r.email}</td>
                    <td>{r.phone}</td>
                    <td>{r.region}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RmRegister;
