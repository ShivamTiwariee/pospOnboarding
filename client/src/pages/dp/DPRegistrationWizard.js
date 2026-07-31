import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { FaFilePdf } from 'react-icons/fa';
import './DPRegistrationWizard.css';

export const DPRegistrationWizard = () => {
  const navigate = useNavigate();
  const { user } = useSelector(state => state.auth);
  const [activeTab, setActiveTab] = useState('basic');
  const [documents, setDocuments] = useState([]);
  const [msg, setMsg] = useState('');
  
  const { register, handleSubmit, setValue, watch } = useForm();
  const pincode = watch('pincode');

  useEffect(() => {
    if (pincode && /^\d{6}$/.test(pincode)) {
      fetch(`https://api.postalpincode.in/pincode/${pincode}`)
        .then(res => res.json())
        .then(data => {
          if (data && data[0] && data[0].Status === 'Success') {
            const office = data[0].PostOffice?.[0];
            if (office) {
              setValue('city', office.District);
              setValue('state', office.State);
            }
          }
        }).catch(err => console.error(err));
    }
  }, [pincode, setValue]);

  useEffect(() => {
    API.get('/posp/profile').then(res => {
      if (res.data.profile) {
        Object.keys(res.data.profile).forEach(key => setValue(key, res.data.profile[key]));
      }
      if (res.data.documents) setDocuments(res.data.documents);
    }).catch(err => console.error(err));
  }, [setValue]);

  const handleFileUpload = (type, file) => {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('documentType', type);
    API.post('/posp/upload-document', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then(res => {
        setDocuments(prev => [...prev.filter(d => d.documentType !== type), res.data.document]);
        setMsg(`${type} uploaded successfully!`);
      }).catch(err => setMsg(err.response?.data?.message || 'Upload failed'));
  };

  const getDocStatus = (type) => {
    const doc = documents.find(d => d.documentType === type);
    if (!doc) return { text: 'Not Uploaded', badge: 'bg-secondary' };
    if (doc.status === 'approved') return { text: 'Verified', badge: 'bg-success' };
    if (doc.status === 'rejected') return { text: `Rejected: ${doc.remarks || ''}`, badge: 'bg-danger' };
    return { text: 'Pending', badge: 'bg-warning text-dark' };
  };

  const onSubmit = (data, isFinal) => {
    setMsg('');
    API.put('/posp/profile', { profileData: data, isFinalSubmit: isFinal })
      .then(() => {
        if (isFinal) {
          if (window.Swal) {
            window.Swal.fire({
              icon: 'success',
              title: 'Application Submitted',
              text: 'Your registration details have been submitted successfully!',
              confirmButtonColor: '#0d6efd'
            }).then(() => {
              navigate('/dp/dashboard');
            });
          } else {
            navigate('/dp/dashboard');
          }
        } else {
          if (window.Swal) {
            window.Swal.fire({
              icon: 'success',
              title: 'Draft Saved',
              text: 'Your registration draft has been saved successfully.',
              confirmButtonColor: '#0d6efd',
              timer: 2000,
              showConfirmButton: false
            });
          } else {
            setMsg('Draft saved successfully!');
          }
        }
      }).catch(err => {
        const errorMsg = err.response?.data?.message || 'Submission failed';
        if (window.Swal) {
          window.Swal.fire({
            icon: 'error',
            title: 'Submission Failed',
            text: errorMsg,
            confirmButtonColor: '#d33'
          });
        } else {
          setMsg(errorMsg);
        }
      });
  };

  const docFile = documents.find(d => d.documentType === 'DP_Application');

  return (
    <div className="w-100 mt-2">
      <div className="d-flex align-items-center justify-content-between mb-1">
        <h3 className="fw-bold mb-0 text-dark font-heading">APPLICATION FORM: (DP)</h3>
        <span className="badge bg-secondary font-heading fs-6 px-3 py-2">MISP CODE : GIIB-MISP-06</span>
      </div>
      <p className="text-muted small mb-4">Complete Designated Person registration details</p>
      {msg && <div className="alert alert-info py-2 small">{msg}</div>}

      <div className="card dp-wizard-card mt-3">
        <div className="card-header bg-light border-0 d-flex p-0">
          {[{ id: 'basic', label: 'BASIC DETAILS' }, { id: 'edu', label: 'EDUCATIONAL DETAILS' }, { id: 'docs', label: 'DP DOCUMENT UPLOADS' }].map(tab => (
            <button key={tab.id} type="button" className={`dp-wizard-tab-btn flex-fill text-center ${activeTab === tab.id ? 'active' : ''}`} onClick={() => setActiveTab(tab.id)}>
              {tab.label}
            </button>
          ))}
        </div>

        <form className="card-body p-4" onSubmit={handleSubmit(d => onSubmit(d, true))}>
          <div className={activeTab === 'basic' ? '' : 'd-none'}>
            <div className="row g-3 small">
              <div className="col-md-2"><label className="form-label">Salutation *</label><select className="form-select" {...register('salutation')}><option value="Mr">Mr</option><option value="Mrs">Mrs</option><option value="Ms">Ms</option></select></div>
              <div className="col-md-3"><label className="form-label">First Name *</label><input type="text" className="form-control" {...register('firstName')} /></div>
              <div className="col-md-3"><label className="form-label">Middle Name</label><input type="text" className="form-control" {...register('middleName')} /></div>
              <div className="col-md-4"><label className="form-label">Last Name *</label><input type="text" className="form-control" {...register('lastName')} /></div>
              <div className="col-md-4"><label className="form-label">Father Name *</label><input type="text" className="form-control" {...register('fatherName')} /></div>
              <div className="col-md-4"><label className="form-label">Mother Name *</label><input type="text" className="form-control" {...register('motherName')} /></div>
              <div className="col-md-4"><label className="form-label d-block">Gender *</label>
                <div className="form-check form-check-inline mt-2"><input className="form-check-input" type="radio" value="Male" {...register('gender')} id="gM" /><label className="form-check-label" htmlFor="gM">Male</label></div>
                <div className="form-check form-check-inline mt-2"><input className="form-check-input" type="radio" value="Female" {...register('gender')} id="gF" /><label className="form-check-label" htmlFor="gF">Female</label></div>
              </div>
              <div className="col-md-4"><label className="form-label">Date of Birth *</label><input type="date" className="form-control" {...register('dob')} /></div>
              <div className="col-md-4"><label className="form-label">Mobile No. *</label><input type="text" className="form-control bg-light" value={user?.mobile || ''} disabled /></div>
              <div className="col-md-4"><label className="form-label">Email *</label><input type="email" className="form-control bg-light" value={user?.email || ''} disabled /></div>
              <div className="col-md-12 mt-4"><h6 className="fw-bold border-bottom pb-2 mb-3 text-primary">Address Details (As in AADHAAR)</h6></div>
              <div className="col-md-3"><label className="form-label">House/Plot No. *</label><input type="text" className="form-control" {...register('houseNo')} /></div>
              <div className="col-md-3"><label className="form-label">Street Name *</label><input type="text" className="form-control" {...register('streetName')} /></div>
              <div className="col-md-3"><label className="form-label">Area Location *</label><input type="text" className="form-control" {...register('areaLocation')} /></div>
              <div className="col-md-3"><label className="form-label">Pincode *</label><input type="text" className="form-control" {...register('pincode')} /></div>
              <div className="col-md-6"><label className="form-label">City *</label><input type="text" className="form-control" {...register('city')} /></div>
              <div className="col-md-6"><label className="form-label">State *</label><input type="text" className="form-control" {...register('state')} /></div>
            </div>
          </div>

          <div className={activeTab === 'edu' ? '' : 'd-none'}>
            <div className="row g-3 small">
              <div className="col-md-6"><label className="form-label">Qualification *</label><select className="form-select" {...register('qualification')}><option value="">--Select One--</option><option value="BE">BE</option><option value="B.TECH">B.TECH</option><option value="B.Com">B.Com</option><option value="M.Com">M.Com</option><option value="B.Sc">B.Sc</option><option value="M.Sc">M.Sc</option></select></div>
              <div className="col-md-6"><label className="form-label">Year of Passing *</label><input type="text" className="form-control" {...register('passingYear')} /></div>
            </div>
          </div>

          <div className={activeTab === 'docs' ? '' : 'd-none'}>
            <div>
              <h6 className="fw-bold border-bottom pb-2 mb-3 text-primary">PAN Details</h6>
              <div className="row g-3 mb-4 small">
                <div className="col-md-6"><label className="form-label">PAN Number *</label><input type="text" className="form-control" {...register('panNumber')} /></div>
              </div>
              <div className="row g-3 mb-4">
                <div className="col-md-6">
                  <div className="p-3 border rounded bg-light d-flex flex-column gap-2 small">
                    <div className="d-flex align-items-center justify-content-between"><span className="fw-semibold">Upload PAN Copy *</span><span className={`badge ${getDocStatus('PAN').badge}`}>{getDocStatus('PAN').text}</span></div>
                    <input type="file" className="form-control form-control-sm" onChange={e => handleFileUpload('PAN', e.target.files[0])} />
                    {documents.find(d => d.documentType === 'PAN') && (
                      <div className="text-muted text-truncate mt-1" style={{ fontSize: '11px' }}>
                        File: {documents.find(d => d.documentType === 'PAN').fileName}
                      </div>
                    )}
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-3 border rounded bg-light d-flex flex-column gap-2 small">
                    <div className="d-flex align-items-center justify-content-between"><span className="fw-semibold">Upload DP Application *</span><span className={`badge ${getDocStatus('DP_Application').badge}`}>{getDocStatus('DP_Application').text}</span></div>
                    <button type="button" className="btn btn-sm btn-dark text-white fw-bold d-flex align-items-center gap-2 mb-1 w-fit" onClick={() => window.open('/uploads/training/mod1.pdf', '_blank')}><FaFilePdf /> DOWNLOAD DP APPLICATION</button>
                    <input type="file" className="form-control form-control-sm" onChange={e => handleFileUpload('DP_Application', e.target.files[0])} />
                    {documents.find(d => d.documentType === 'DP_Application') && (
                      <div className="text-muted text-truncate mt-1" style={{ fontSize: '11px' }}>
                        File: {documents.find(d => d.documentType === 'DP_Application').fileName}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="d-flex flex-column gap-2 small border-top pt-3 mt-4">
                <div className="form-check"><input className="form-check-input" type="checkbox" id="d1" {...register('notEngaged')} /><label className="form-check-label text-muted" htmlFor="d1">I hereby declare that I am not engaged with any other insurer or intermediary for sale of Insurance products.</label></div>
                <div className="form-check"><input className="form-check-input" type="checkbox" id="d2" {...register('detailsTrue')} /><label className="form-check-label text-muted" htmlFor="d2">I hereby declare that the details submitted by me in this DP application form are true to the best of my knowledge and belief.</label></div>
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-between mt-4 pt-3 border-top">
            {activeTab === 'basic' && (
              <>
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handleSubmit(d => onSubmit(d, false))}>Save Draft</button>
                <button type="button" className="btn btn-primary btn-sm px-4" onClick={() => setActiveTab('edu')}>NEXT</button>
              </>
            )}
            {activeTab === 'edu' && (
              <>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setActiveTab('basic')}>BACK</button>
                <button type="button" className="btn btn-primary btn-sm px-4" onClick={() => setActiveTab('docs')}>NEXT</button>
              </>
            )}
            {activeTab === 'docs' && (
              <>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setActiveTab('edu')}>BACK</button>
                <button type="submit" className="btn btn-success btn-sm text-white px-4">Submit Registration</button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default DPRegistrationWizard;
