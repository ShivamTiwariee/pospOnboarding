import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { FaBuilding, FaExclamationTriangle, FaUserCheck, FaHourglassHalf } from 'react-icons/fa';

export const MISPDashboard = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [dps, setDps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/misp/profile')
      .then(res => {
        setProfile(res.data.profile);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-5 text-center"><div className="spinner-border text-primary" /></div>;

  const status = profile?.status || 'draft';

  // 1. Submitted / Pending Verification State (Page 15)
  if (status === 'submitted' || status === 'pending_verification') {
    return (
      <div className="max-width-800 text-center mt-5 bg-white p-5 border rounded shadow-sm">
        <FaHourglassHalf className="text-warning fs-1 mb-4" />
        <h4 className="fw-bold mb-3 font-heading">Application Under Review</h4>
        <div className="alert alert-info py-3 small mb-0">
          Your Application for MISP ON-boarding is successfully Submitted and the Verification is in process.<br />
          You will be notified via SMS / E-mail on further proceedings.
        </div>
      </div>
    );
  }

  // 2. Referred Back State (Page 16)
  if (status === 'referred_back') {
    return (
      <div className="max-width-800 text-center mt-5 bg-white p-5 border rounded shadow-sm">
        <FaExclamationTriangle className="text-danger fs-1 mb-4" />
        <h4 className="fw-bold mb-3 text-danger font-heading">Referred Back Application</h4>
        <p className="text-muted small">Your MISP onboarding Application has been referred back with a Query.</p>
        <div className="alert alert-warning py-3 small mb-4 text-start">
          <strong>Verifier Remarks:</strong> {profile.remarks || 'Please check and re-upload correct copies of documents.'}
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/misp/profile')}>UPDATE APPLICATION</button>
      </div>
    );
  }

  // 3. Approved State (Page 18 & 19)
  if (status === 'approved' || status === 'active') {
    const dpObj = profile.dpDetails ? JSON.parse(profile.dpDetails) : null;
    const addressObj = (() => {
      try {
        return profile.address ? JSON.parse(profile.address) : {};
      } catch (e) {
        return {};
      }
    })();

    return (
      <div className="w-100 mt-2 small">
        <h3 className="fw-bold mb-4 text-dark font-heading">Dashboard</h3>

        {/* Available DPs Grid Table */}
        <div className="card shadow-sm border-0 p-4 bg-white mb-4 rounded">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold text-dark mb-0 font-heading">Available DP</h5>
          </div>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3 small">
            <div className="d-flex align-items-center gap-2">
              <span>Show</span>
              <select className="form-select form-select-sm" style={{ width: '80px' }} defaultValue="10">
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
              </select>
              <span>entries</span>
            </div>
            <div className="d-flex align-items-center gap-2">
              <span>Search:</span>
              <input type="search" className="form-control form-control-sm" style={{ width: '220px' }} />
            </div>
          </div>

          <div className="table-responsive small">
            <table className="table table-bordered table-hover align-middle mb-0 text-center">
              <thead className="table-light text-secondary">
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Mobile Number</th>
                  <th>Application Status</th>
                  <th>Business Status</th>
                </tr>
              </thead>
              <tbody>
                {dpObj ? (
                  <tr>
                    <td className="fw-semibold">{dpObj.dpName}</td>
                    <td>{dpObj.dpEmail}</td>
                    <td>{dpObj.dpMobile}</td>
                    <td><span className="badge bg-success px-3 py-1">Approved</span></td>
                    <td><span className="badge bg-success px-3 py-1">Active</span></td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center text-muted py-3">No active Designated Persons assigned</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="d-flex justify-content-between align-items-center mt-3 small">
            <div>Showing {dpObj ? '1 to 1 of 1' : '0 to 0 of 0'} entries</div>
            <div className="d-flex gap-1">
              <button className="btn btn-sm btn-outline-secondary" disabled>Previous</button>
              <span className="btn btn-sm btn-primary text-white px-3">1</span>
              <button className="btn btn-sm btn-outline-secondary" disabled>Next</button>
            </div>
          </div>
        </div>

        {/* MISP Details Bordered Table */}
        <div className="card shadow-sm border-0 rounded overflow-hidden mb-4">
          <div className="p-2 text-white fw-bold font-heading text-center" style={{ backgroundColor: '#e53935', fontSize: '13px' }}>
            MISP DETAILS
          </div>
          <div className="table-responsive">
            <table className="table table-bordered text-center mb-0 align-middle small">
              {/* Row 1 */}
              <thead className="table-light text-secondary" style={{ fontSize: '11px' }}>
                <tr>
                  <th>NAME</th>
                  <th>BUSINESS TYPE</th>
                  <th>PRI. EMAIL</th>
                  <th>SEC. EMAIL</th>
                  <th>PRI. CONTACT</th>
                  <th>SEC. CONTACT</th>
                  <th>TELEPHONE</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="fw-semibold text-uppercase">{profile.businessName}</td>
                  <td>{profile.businessType || 'COMPANY'}</td>
                  <td>{profile.email || 'N/A'}</td>
                  <td>{profile.accountsEmail || 'N/A'}</td>
                  <td>{profile.primaryContact || 'N/A'}</td>
                  <td>{profile.secondaryContact || 'N/A'}</td>
                  <td>{profile.telNo || 'N/A'}</td>
                </tr>
              </tbody>

              {/* Row 2 */}
              <thead className="table-light text-secondary" style={{ fontSize: '11px' }}>
                <tr>
                  <th>ADDRESS 1</th>
                  <th>ADDRESS 2</th>
                  <th>ADDRESS 3</th>
                  <th>CITY</th>
                  <th>STATE</th>
                  <th>PINCODE</th>
                  <th>-</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{addressObj.houseNo || '102'}</td>
                  <td>{addressObj.streetName || 'BABA HOUSE'}</td>
                  <td>{addressObj.areaLocation || 'ANDHERI'}</td>
                  <td>{addressObj.city || 'NIL'}</td>
                  <td>{addressObj.state || 'NIL'}</td>
                  <td>{addressObj.pincode || '400093'}</td>
                  <td>-</td>
                </tr>
              </tbody>

              {/* Row 3 */}
              <thead className="table-light text-secondary" style={{ fontSize: '11px' }}>
                <tr>
                  <th>DEALER</th>
                  <th>DEALER CODE</th>
                  <th>DEALER EMAIL</th>
                  <th>OEM</th>
                  <th>VEHICLE TYPE</th>
                  <th>RESIGNATION DATE</th>
                  <th>APPROVED DATE</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{profile.dealerPrincipleName || 'TESTING'}</td>
                  <td>{profile.dealerCode || '91534'}</td>
                  <td>{profile.dealerEmail || 'TEST@GMAIL.COM'}</td>
                  <td>{profile.manufacturerName || 'ISUZU'}</td>
                  <td>{profile.vehicleType || '2 WHEELER'}</td>
                  <td>NIL</td>
                  <td>{profile.updatedAt ? new Date(profile.updatedAt).toLocaleDateString() : 'N/A'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Bank & Other Details Bordered Table */}
        <div className="card shadow-sm border-0 rounded overflow-hidden mb-4">
          <div className="p-2 text-white fw-bold font-heading text-center" style={{ backgroundColor: '#e53935', fontSize: '13px' }}>
            BANK AND OTHER DETAILS
          </div>
          <div className="table-responsive">
            <table className="table table-bordered text-center mb-0 align-middle small">
              <thead className="table-light text-secondary" style={{ fontSize: '11px' }}>
                <tr>
                  <th>ACCOUNT TYPE</th>
                  <th>ACCOUNT NO</th>
                  <th>IFSC CODE</th>
                  <th>BANK NAME</th>
                  <th>BRANCH NAME</th>
                  <th>MICR CODE</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{profile.accountType || 'CURRENT'}</td>
                  <td>{profile.accountNumber || '124q332'}</td>
                  <td>{profile.ifsc || 'ubini0541176'}</td>
                  <td>{profile.bankName || 'union bank'}</td>
                  <td>{profile.branch || 'ewew'}</td>
                  <td>{profile.micr || 'N/A'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // 4. Default Draft / Empty State
  return (
    <div className="max-width-800 text-center mt-5 bg-white p-5 border rounded shadow-sm">
      <FaBuilding className="text-secondary fs-1 mb-4" />
      <h4 className="fw-bold mb-2 font-heading">Complete your Registration</h4>
      <p className="text-muted small mb-4">Please submit your business and designated partner details to begin validation.</p>
      <button className="btn btn-primary" onClick={() => navigate('/misp/profile')}>Start Profile Wizard</button>
    </div>
  );
};

export default MISPDashboard;
