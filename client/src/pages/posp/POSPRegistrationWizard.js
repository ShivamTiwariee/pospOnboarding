import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import API from '../../services/api';
import { Step1Details, Step2Address, Step3Education, Step4Identity, Step5Bank, Step6Declaration } from '../../components/posp';

export const POSPRegistrationWizard = () => {
  const { user } = useSelector(state => state.auth);
  const [activeTab, setActiveTab] = useState('customer');
  const [documents, setDocuments] = useState([]);
  const [msg, setMsg] = useState({ text: '', type: '' });
  
  const { register, handleSubmit, setValue, watch } = useForm();

  const isDp = user?.roleName === 'DP User';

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
        setMsg({ text: `${type} document uploaded!`, type: 'success' });
      })
      .catch(err => setMsg({ text: err.response?.data?.message || 'Upload failed', type: 'danger' }));
  };

  const onSaveDraft = () => {
    const data = watch();
    API.put('/posp/profile', { profileData: data, isFinalSubmit: false })
      .then(() => {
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
          setMsg({ text: 'Draft saved successfully!', type: 'success' });
        }
      })
      .catch(() => {
        if (window.Swal) {
          window.Swal.fire({
            icon: 'error',
            title: 'Save Failed',
            text: 'Failed to save draft.',
            confirmButtonColor: '#d33'
          });
        } else {
          setMsg({ text: 'Failed to save draft.', type: 'danger' });
        }
      });
  };

  const onSubmitForm = (data) => {
    API.put('/posp/profile', { profileData: data, isFinalSubmit: true })
      .then(() => {
        if (window.Swal) {
          window.Swal.fire({
            icon: 'success',
            title: 'Application Submitted',
            text: 'Your registration details have been submitted successfully!',
            confirmButtonColor: '#0d6efd'
          }).then(() => {
            setMsg({ text: 'Application submitted successfully for verification!', type: 'success' });
          });
        } else {
          setMsg({ text: 'Application submitted successfully for verification!', type: 'success' });
        }
      })
      .catch(err => {
        const errorMsg = err.response?.data?.message || 'Submission failed';
        if (window.Swal) {
          window.Swal.fire({
            icon: 'error',
            title: 'Submission Failed',
            text: errorMsg,
            confirmButtonColor: '#d33'
          });
        } else {
          setMsg({ text: errorMsg, type: 'danger' });
        }
      });
  };

  return (
    <div className="w-100 mt-2">
      <div className="d-flex align-items-center justify-content-between mb-1">
        <h3 className="fw-bold mb-0 text-dark font-heading">
          {isDp ? 'APPLICATION FORM: (DP)' : 'POSP Onboarding Wizard'}
        </h3>
        {isDp && <span className="badge bg-secondary font-heading fs-6 px-3 py-2">MISP CODE : GIIB-MISP-06</span>}
      </div>
      <p className="text-muted small mb-4">
        {isDp ? 'Complete Designated Person registration details' : 'Complete all tabs to apply for agent validation'}
      </p>

      {msg.text && <div className={`alert alert-${msg.type} py-2 small`} role="alert">{msg.text}</div>}

      <div className="card misp-wizard-card mt-3">
        {/* Exact Tab Headers as per PDF */}
        <div className="card-header bg-light border-0 d-flex p-0">
          {[
            { id: 'customer', label: 'CUSTOMER DETAILS' },
            { id: 'educational', label: 'EDUCATIONAL DETAILS' },
            { id: 'identification', label: 'IDENTIFICATION DETAILS' }
          ].map(tab => (
            <button key={tab.id} type="button" className={`misp-wizard-tab-btn flex-fill text-center ${activeTab === tab.id ? 'active' : ''}`} onClick={() => setActiveTab(tab.id)}>
              {tab.label}
            </button>
          ))}
        </div>

        <form className="card-body p-4" onSubmit={handleSubmit(onSubmitForm)}>
          <div className={activeTab === 'customer' ? '' : 'd-none'}>
            <Step1Details register={register} errors={{}} />
          </div>
          <div className={activeTab === 'educational' ? '' : 'd-none'}>
            <div className="d-flex flex-column gap-3">
              <Step2Address register={register} errors={{}} setValue={setValue} watch={watch} />
              <Step3Education register={register} errors={{}} />
            </div>
          </div>
          <div className={activeTab === 'identification' ? '' : 'd-none'}>
            <div className="d-flex flex-column gap-3">
              <Step4Identity register={register} errors={{}} documents={documents} onFileChange={handleFileUpload} />
              <Step5Bank register={register} errors={{}} />
              <Step6Declaration register={register} errors={{}} watch={watch} />
            </div>
          </div>

          <div className="d-flex justify-content-between mt-4 pt-3 border-top">
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSaveDraft}>Save Draft</button>
            <button type="submit" className="btn btn-success btn-sm text-white">Submit Registration</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default POSPRegistrationWizard;
