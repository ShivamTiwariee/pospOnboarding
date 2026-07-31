import React from 'react';

export const Step1Details = ({ register, errors }) => {
  return (
    <div className="card shadow-sm p-4 border-0 bg-white">
      <h5 className="fw-bold text-dark mb-4">Step 1: Personal Details</h5>
      
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label small fw-semibold">Full Name (As in PAN)</label>
          <input type="text" className={`form-control small ${errors.fullName ? 'is-invalid' : ''}`} {...register('fullName')} />
          {errors.fullName && <div className="invalid-feedback">{errors.fullName.message}</div>}
        </div>

        <div className="col-md-6">
          <label className="form-label small fw-semibold">Father's Name</label>
          <input type="text" className={`form-control small ${errors.fatherName ? 'is-invalid' : ''}`} {...register('fatherName')} />
          {errors.fatherName && <div className="invalid-feedback">{errors.fatherName.message}</div>}
        </div>

        <div className="col-md-6">
          <label className="form-label small fw-semibold">Mother's Name</label>
          <input type="text" className={`form-control small ${errors.motherName ? 'is-invalid' : ''}`} {...register('motherName')} />
          {errors.motherName && <div className="invalid-feedback">{errors.motherName.message}</div>}
        </div>

        <div className="col-md-3">
          <label className="form-label small fw-semibold">Date of Birth</label>
          <input type="date" className={`form-control small ${errors.dob ? 'is-invalid' : ''}`} {...register('dob')} />
          {errors.dob && <div className="invalid-feedback">{errors.dob.message}</div>}
        </div>

        <div className="col-md-3">
          <label className="form-label small fw-semibold">Gender</label>
          <select className={`form-select small ${errors.gender ? 'is-invalid' : ''}`} {...register('gender')}>
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
          {errors.gender && <div className="invalid-feedback">{errors.gender.message}</div>}
        </div>
      </div>
    </div>
  );
};

export default Step1Details;
