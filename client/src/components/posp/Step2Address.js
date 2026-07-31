import React from 'react';

export const Step2Address = ({ register, errors, setValue, watch }) => {
  const currentAddress = watch('currentAddress');

  const handleCheckboxChange = (e) => {
    if (e.target.checked) {
      setValue('permanentAddress', currentAddress);
    } else {
      setValue('permanentAddress', '');
    }
  };

  return (
    <div className="card shadow-sm p-4 border-0 bg-white">
      <h5 className="fw-bold text-dark mb-4">Step 2: Address Information</h5>
      
      <div className="row g-3">
        <div className="col-12">
          <label className="form-label small fw-semibold">Current Address</label>
          <textarea rows="2" className={`form-control small ${errors.currentAddress ? 'is-invalid' : ''}`} {...register('currentAddress')} />
          {errors.currentAddress && <div className="invalid-feedback">{errors.currentAddress.message}</div>}
        </div>

        <div className="col-12">
          <div className="form-check my-2">
            <input className="form-check-input" type="checkbox" id="sameAddress" onChange={handleCheckboxChange} />
            <label className="form-check-label small text-muted" htmlFor="sameAddress">
              Permanent address is same as current address
            </label>
          </div>
        </div>

        <div className="col-12">
          <label className="form-label small fw-semibold">Permanent Address</label>
          <textarea rows="2" className={`form-control small ${errors.permanentAddress ? 'is-invalid' : ''}`} {...register('permanentAddress')} />
          {errors.permanentAddress && <div className="invalid-feedback">{errors.permanentAddress.message}</div>}
        </div>

        <div className="col-md-3">
          <label className="form-label small fw-semibold">State</label>
          <input type="text" className={`form-control small ${errors.state ? 'is-invalid' : ''}`} placeholder="e.g. Maharashtra" {...register('state')} />
          {errors.state && <div className="invalid-feedback">{errors.state.message}</div>}
        </div>

        <div className="col-md-3">
          <label className="form-label small fw-semibold">District</label>
          <input type="text" className={`form-control small ${errors.district ? 'is-invalid' : ''}`} placeholder="e.g. Pune" {...register('district')} />
          {errors.district && <div className="invalid-feedback">{errors.district.message}</div>}
        </div>

        <div className="col-md-3">
          <label className="form-label small fw-semibold">City</label>
          <input type="text" className={`form-control small ${errors.city ? 'is-invalid' : ''}`} placeholder="e.g. Pune" {...register('city')} />
          {errors.city && <div className="invalid-feedback">{errors.city.message}</div>}
        </div>

        <div className="col-md-3">
          <label className="form-label small fw-semibold">Pincode</label>
          <input type="text" className={`form-control small ${errors.pincode ? 'is-invalid' : ''}`} placeholder="6-digit pincode" {...register('pincode')} />
          {errors.pincode && <div className="invalid-feedback">{errors.pincode.message}</div>}
        </div>
      </div>
    </div>
  );
};

export default Step2Address;
