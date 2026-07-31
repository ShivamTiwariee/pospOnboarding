import React from 'react';

export const Step6Declaration = ({ register, errors, watch }) => {
  const values = watch();

  return (
    <div className="card shadow-sm p-4 border-0 bg-white">
      <h5 className="fw-bold text-dark mb-3">Step 6: Review & Declaration</h5>
      
      {/* Short Summary Review */}
      <div className="alert alert-info border-0 p-3 small mb-4">
        <h6 className="fw-bold mb-2">Summary Review</h6>
        <div className="row g-2">
          <div className="col-sm-6"><strong>Name:</strong> {values.fullName || 'Not filled'}</div>
          <div className="col-sm-6"><strong>DOB:</strong> {values.dob || 'Not filled'}</div>
          <div className="col-sm-6"><strong>Highest Qualification:</strong> {values.qualification || 'Not filled'}</div>
          <div className="col-sm-6"><strong>Bank Account:</strong> {values.accountNumber || 'Not filled'}</div>
        </div>
      </div>

      <div className="mb-4">
        <h6 className="fw-bold text-dark">Terms of Declaration</h6>
        <p className="text-muted small" style={{ lineHeight: '1.6' }}>
          I hereby declare that all statements made in this application are true, complete and correct to the best of my knowledge and belief. I understand that in the event of any information being found false or incorrect, my POSP registration is liable to be cancelled immediately without any prior notice.
        </p>
      </div>

      <div className="d-flex flex-column gap-2 mb-3">
        <div className="form-check">
          <input className={`form-check-input ${errors.declarationAccepted ? 'is-invalid' : ''}`} type="checkbox" id="declaration" {...register('declarationAccepted')} />
          <label className="form-check-label small fw-semibold text-dark" htmlFor="declaration">
            I accept the declaration terms.
          </label>
          {errors.declarationAccepted && <div className="invalid-feedback">{errors.declarationAccepted.message}</div>}
        </div>

        <div className="form-check">
          <input className={`form-check-input ${errors.digitalConsent ? 'is-invalid' : ''}`} type="checkbox" id="digitalConsent" {...register('digitalConsent')} />
          <label className="form-check-label small fw-semibold text-dark" htmlFor="digitalConsent">
            I give my consent to sign this agreement digitally and proceed with my online training onboarding.
          </label>
          {errors.digitalConsent && <div className="invalid-feedback">{errors.digitalConsent.message}</div>}
        </div>
      </div>
    </div>
  );
};

export default Step6Declaration;
