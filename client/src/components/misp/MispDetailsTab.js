import React from 'react';

export const MispDetailsTab = ({ register, errors }) => {
  return (
    <div className="p-3 bg-white">
      <h6 className="fw-bold border-bottom pb-2 mb-3 text-primary">MISP Details</h6>
      
      <div className="row g-3 small">
        <div className="col-md-4">
          <label className="form-label small fw-semibold">MISP Name *</label>
          <input type="text" className="form-control form-control-sm" {...register('businessName')} />
        </div>
        <div className="col-md-4">
          <label className="form-label small fw-semibold">Business Type *</label>
          <select className="form-select form-select-sm" {...register('businessType')}>
            <option value="">--Select Business Type--</option>
            <option value="LLP">LLP</option>
            <option value="COMPANY">COMPANY</option>
            <option value="PARTNERSHIP FIRM">PARTNERSHIP FIRM</option>
            <option value="PROPRIETOR FIRM">PROPRIETOR FIRM</option>
            <option value="HUF">HUF</option>
          </select>
        </div>
        <div className="col-md-4">
          <label className="form-label small fw-semibold">Vehicle Type *</label>
          <select className="form-select form-select-sm" {...register('vehicleType')}>
            <option value="">--Select Vehicle Type--</option>
            <option value="2 WHEELER">2 WHEELER</option>
            <option value="3 WHEELER">3 WHEELER</option>
            <option value="4 WHEELER">4 WHEELER</option>
            <option value="Commercial">Commercial</option>
          </select>
        </div>

        <div className="col-md-4">
          <label className="form-label small fw-semibold">Dealer Code *</label>
          <input type="text" className="form-control form-control-sm" {...register('dealerCode')} />
        </div>
        <div className="col-md-4">
          <label className="form-label small fw-semibold">Primary Contact *</label>
          <input type="text" className="form-control form-control-sm" {...register('primaryContact')} />
        </div>
        <div className="col-md-4">
          <label className="form-label small fw-semibold">Primary Email *</label>
          <input type="email" className="form-control form-control-sm" {...register('email')} />
        </div>

        <div className="col-md-4">
          <label className="form-label small fw-semibold">Telephone No. with STD Code</label>
          <input type="text" className="form-control form-control-sm" {...register('telNo')} />
        </div>
        <div className="col-md-4">
          <label className="form-label small fw-semibold">Secondary Contact *</label>
          <input type="text" className="form-control form-control-sm" {...register('secondaryContact')} />
        </div>
        <div className="col-md-4">
          <label className="form-label small fw-semibold">Account's Email *</label>
          <input type="email" className="form-control form-control-sm" {...register('accountsEmail')} />
        </div>

        <div className="col-md-4">
          <label className="form-label small fw-semibold">Dealer's Principle Name *</label>
          <input type="text" className="form-control form-control-sm" {...register('dealerPrincipleName')} />
        </div>
        <div className="col-md-4">
          <label className="form-label small fw-semibold">Dealer's Email *</label>
          <input type="email" className="form-control form-control-sm" {...register('dealerEmail')} />
        </div>
        <div className="col-md-4">
          <label className="form-label small fw-semibold">Manufacturer Name *</label>
          <input type="text" className="form-control form-control-sm" {...register('manufacturerName')} />
        </div>
      </div>

      <h6 className="fw-bold border-bottom pb-2 mt-4 mb-3 text-primary">Address Details</h6>
      <div className="row g-3 small">
        <div className="col-md-3">
          <label className="form-label small">House/Plot No. *</label>
          <input type="text" className="form-control form-control-sm" {...register('houseNo')} />
        </div>
        <div className="col-md-3">
          <label className="form-label small">Street Name *</label>
          <input type="text" className="form-control form-control-sm" {...register('streetName')} />
        </div>
        <div className="col-md-3">
          <label className="form-label small">Area Location *</label>
          <input type="text" className="form-control form-control-sm" {...register('areaLocation')} />
        </div>
        <div className="col-md-3">
          <label className="form-label small">Pincode *</label>
          <input type="text" className="form-control form-control-sm" {...register('pincode')} />
        </div>
        <div className="col-md-3">
          <label className="form-label small">City *</label>
          <input type="text" className="form-control form-control-sm" {...register('city')} />
        </div>
        <div className="col-md-3">
          <label className="form-label small">State *</label>
          <input type="text" className="form-control form-control-sm" {...register('state')} />
        </div>
      </div>
    </div>
  );
};

export default MispDetailsTab;
