import React from 'react';

export const Step3Education = ({ register, errors }) => {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 30 }, (_, i) => currentYear - i);

  return (
    <div className="card shadow-sm p-4 border-0 bg-white">
      <h5 className="fw-bold text-dark mb-4">Step 3: Educational Qualifications</h5>
      
      <div className="row g-3">
        <div className="col-md-4">
          <label className="form-label small fw-semibold">Highest Qualification</label>
          <select className={`form-select small ${errors.qualification ? 'is-invalid' : ''}`} {...register('qualification')}>
            <option value="">Select Qualification</option>
            <option value="10th Pass">Secondary (10th Pass)</option>
            <option value="12th Pass">Higher Secondary (12th Pass)</option>
            <option value="Graduate">Graduate</option>
            <option value="Post Graduate">Post Graduate</option>
          </select>
          {errors.qualification && <div className="invalid-feedback">{errors.qualification.message}</div>}
        </div>

        <div className="col-md-4">
          <label className="form-label small fw-semibold">Year of Passing</label>
          <select className={`form-select small ${errors.passingYear ? 'is-invalid' : ''}`} {...register('passingYear')}>
            <option value="">Select Passing Year</option>
            {years.map(yr => (
              <option key={yr} value={yr}>{yr}</option>
            ))}
          </select>
          {errors.passingYear && <div className="invalid-feedback">{errors.passingYear.message}</div>}
        </div>

        <div className="col-md-4">
          <label className="form-label small fw-semibold">Board / University / Institute</label>
          <input type="text" className={`form-control small ${errors.institute ? 'is-invalid' : ''}`} placeholder="e.g. CBSE or University of Mumbai" {...register('institute')} />
          {errors.institute && <div className="invalid-feedback">{errors.institute.message}</div>}
        </div>
      </div>
    </div>
  );
};

export default Step3Education;
