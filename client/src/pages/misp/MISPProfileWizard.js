import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import MispDetailsTab from '../../components/misp/MispDetailsTab';
import MispDpDetailsTab from '../../components/misp/MispDpDetailsTab';
import MispDocumentsTab from '../../components/misp/MispDocumentsTab';
import './MISPProfileWizard.css';

export const MISPProfileWizard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('details');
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
            const postOffice = data[0].PostOffice?.[0];
            if (postOffice) {
              setValue('city', postOffice.District || postOffice.Block);
              setValue('state', postOffice.State);
            }
          }
        })
        .catch(err => console.error('Pincode API failed:', err));
    }
  }, [pincode, setValue]);

  useEffect(() => {
    API.get('/misp/profile').then(res => {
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
    
    API.post('/misp/upload-document', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then(res => {
        setDocuments(prev => [...prev.filter(d => d.documentType !== type), res.data.document]);
        setMsg(`${type} uploaded successfully!`);
      })
      .catch(err => setMsg(err.response?.data?.message || 'Upload failed'));
  };

  const onSubmit = (data, isFinal) => {
    setMsg('');
    API.put('/misp/profile', { profileData: data, isFinalSubmit: isFinal })
      .then(() => {
        if (isFinal) {
          if (window.Swal) {
            window.Swal.fire({
              icon: 'success',
              title: 'Application Submitted',
              text: 'Your MISP onboarding application has been submitted successfully!',
              confirmButtonColor: '#0d6efd'
            }).then(() => {
              navigate('/misp/dashboard');
            });
          } else {
            navigate('/misp/dashboard');
          }
        } else {
          if (window.Swal) {
            window.Swal.fire({
              icon: 'success',
              title: 'Draft Saved',
              text: 'Your MISP registration draft has been saved successfully.',
              confirmButtonColor: '#0d6efd',
              timer: 2000,
              showConfirmButton: false
            });
          } else {
            setMsg('Draft saved successfully!');
          }
        }
      })
      .catch(err => {
        const errorMsg = err.response?.data?.message || 'Error occurred during submission';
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

  return (
    <div className="w-100 mt-2">
      <h3 className="fw-bold mb-1 text-dark font-heading">MISP Onboarding</h3>
      <p className="text-muted small">Update corporate registration and designate agents</p>
      {msg && <div className="alert alert-info py-2 small">{msg}</div>}

      <div className="card misp-wizard-card mt-3">
        {/* Tab Headers */}
        <div className="card-header bg-light border-0 d-flex p-0">
          {[
            { id: 'details', label: 'MISP DETAILS' },
            { id: 'dp', label: 'DESIGNATED PERSON DETAILS' },
            { id: 'docs', label: 'MISP DOCUMENT UPLOADS' }
          ].map(tab => (
            <button key={tab.id} type="button" className={`misp-wizard-tab-btn flex-fill text-center ${activeTab === tab.id ? 'active' : ''}`} onClick={() => setActiveTab(tab.id)}>
              {tab.label}
            </button>
          ))}
        </div>

        <form className="card-body p-4" onSubmit={handleSubmit(d => onSubmit(d, true))}>
          <div className={activeTab === 'details' ? '' : 'd-none'}>
            <MispDetailsTab register={register} />
          </div>
          <div className={activeTab === 'dp' ? '' : 'd-none'}>
            <MispDpDetailsTab register={register} />
          </div>
          <div className={activeTab === 'docs' ? '' : 'd-none'}>
            <MispDocumentsTab register={register} documents={documents} onFileChange={handleFileUpload} watch={watch} />
          </div>

          {/* Precise Back & Next Buttons as per PDF pages */}
          <div className="d-flex justify-content-between mt-4 pt-3 border-top">
            {activeTab === 'details' && (
              <>
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handleSubmit(d => onSubmit(d, false))}>Save Draft</button>
                <button type="button" className="btn btn-primary btn-sm px-4" onClick={() => setActiveTab('dp')}>NEXT</button>
              </>
            )}

            {activeTab === 'dp' && (
              <>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setActiveTab('details')}>BACK</button>
                <div className="d-flex gap-2">
                  <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handleSubmit(d => onSubmit(d, false))}>Save Draft</button>
                  <button type="button" className="btn btn-primary btn-sm px-4" onClick={() => setActiveTab('docs')}>NEXT</button>
                </div>
              </>
            )}

            {activeTab === 'docs' && (
              <>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setActiveTab('dp')}>BACK</button>
                <div className="d-flex gap-2">
                  <button type="button" className="btn btn-outline-primary btn-sm" onClick={handleSubmit(d => onSubmit(d, false))}>Save Draft</button>
                  <button type="submit" className="btn btn-success btn-sm text-white px-4">Submit Registration</button>
                </div>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default MISPProfileWizard;
