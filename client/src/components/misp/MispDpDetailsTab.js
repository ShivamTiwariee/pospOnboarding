import React from 'react';

export const MispDpDetailsTab = ({ register }) => {
  return (
    <div className="p-3 bg-white">
      <h6 className="fw-bold border-bottom pb-2 mb-3 text-primary">Designated Person Details</h6>
      <p className="text-muted small mb-4">Note: Designated person details filled here will be used to sign-in on the DP Portal.</p>

      <div className="row g-3 small">
        <div className="col-md-6">
          <label className="form-label small fw-semibold">Designated Person Name *</label>
          <input type="text" className="form-control form-control-sm" {...register('dpName')} />
        </div>
        <div className="col-md-6">
          <label className="form-label small fw-semibold">Email *</label>
          <input type="email" className="form-control form-control-sm" {...register('dpEmail')} />
        </div>
        <div className="col-md-4">
          <label className="form-label small fw-semibold">Mobile *</label>
          <input type="text" className="form-control form-control-sm" {...register('dpMobile')} />
        </div>
        <div className="col-md-4">
          <label className="form-label small fw-semibold">EMP Code *</label>
          <input type="text" className="form-control form-control-sm" {...register('dpEmpCode')} />
        </div>
        <div className="col-md-4">
          <label className="form-label small fw-semibold">PAN *</label>
          <input type="text" className="form-control form-control-sm" {...register('dpPan')} />
        </div>
      </div>
    </div>
  );
};

export default MispDpDetailsTab;
