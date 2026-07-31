import React from 'react';

export const Step5Bank = ({ register, errors }) => {
  return (
    <div className="card shadow-sm p-4 border-0 bg-white">
      <h5 className="fw-bold text-dark mb-4">Step 5: Bank Details</h5>
      
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label small fw-semibold">Bank Name</label>
          <input type="text" className={`form-control small ${errors.bankName ? 'is-invalid' : ''}`} placeholder="e.g. State Bank of India" {...register('bankName')} />
          {errors.bankName && <div className="invalid-feedback">{errors.bankName.message}</div>}
        </div>

        <div className="col-md-6">
          <label className="form-label small fw-semibold">Branch Name</label>
          <input type="text" className={`form-control small ${errors.branch ? 'is-invalid' : ''}`} placeholder="e.g. Bandra West" {...register('branch')} />
          {errors.branch && <div className="invalid-feedback">{errors.branch.message}</div>}
        </div>

        <div className="col-md-4">
          <label className="form-label small fw-semibold">IFSC Code</label>
          <input type="text" className={`form-control small ${errors.ifsc ? 'is-invalid' : ''}`} placeholder="11-digit IFSC code" {...register('ifsc')} />
          {errors.ifsc && <div className="invalid-feedback">{errors.ifsc.message}</div>}
        </div>

        <div className="col-md-4">
          <label className="form-label small fw-semibold">Account Holder Name</label>
          <input type="text" className={`form-control small ${errors.accountHolder ? 'is-invalid' : ''}`} placeholder="As in Bank Account" {...register('accountHolder')} />
          {errors.accountHolder && <div className="invalid-feedback">{errors.accountHolder.message}</div>}
        </div>

        <div className="col-md-4">
          <label className="form-label small fw-semibold">Account Number</label>
          <input type="text" className={`form-control small ${errors.accountNumber ? 'is-invalid' : ''}`} placeholder="Bank account number" {...register('accountNumber')} />
          {errors.accountNumber && <div className="invalid-feedback">{errors.accountNumber.message}</div>}
        </div>
      </div>
    </div>
  );
};

export default Step5Bank;
