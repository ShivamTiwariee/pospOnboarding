import React from 'react';

export const PospDetailsView = ({ profile, getDocLink }) => {
  return (
    <div className="d-flex flex-column gap-4">
      {/* EDUCATIONAL DETAILS */}
      <div className="card shadow-sm border-0 rounded overflow-hidden">
        <div className="p-2 text-white fw-bold font-heading text-center" style={{ backgroundColor: '#0b306b', fontSize: '13px' }}>
          EDUCATIONAL DETAILS
        </div>
        <div className="table-responsive">
          <table className="table table-bordered text-center mb-0 align-middle">
            <thead className="table-light text-secondary" style={{ fontSize: '11px' }}>
              <tr>
                <th>QUALIFICATION</th>
                <th>PAN NO</th>
                <th>YEAR OF PASSING</th>
                <th>DATE OF BIRTH</th>
              </tr>
            </thead>
            <tbody style={{ fontSize: '13px' }}>
              <tr>
                <td>{profile.qualification || 'N/A'}</td>
                <td>{profile.panNumber || 'N/A'}</td>
                <td>{profile.passingYear || 'N/A'}</td>
                <td>{profile.dob || 'N/A'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* BANK AND OTHER DETAILS */}
      <div className="card shadow-sm border-0 rounded overflow-hidden">
        <div className="p-2 text-white fw-bold font-heading text-center" style={{ backgroundColor: '#0b306b', fontSize: '13px' }}>
          FAMILY AND OTHER DETAILS
        </div>
        <div className="table-responsive">
          <table className="table table-bordered text-center mb-0 align-middle">
            <thead className="table-light text-secondary" style={{ fontSize: '11px' }}>
              <tr>
                <th>FATHER'S NAME</th>
                <th>MOTHER'S NAME</th>
                <th>PINCODE</th>
                <th>SUBMITTED DATE</th>
              </tr>
            </thead>
            <tbody style={{ fontSize: '13px' }}>
              <tr>
                <td>{profile.fatherName || 'N/A'}</td>
                <td>{profile.motherName || 'N/A'}</td>
                <td>{profile.pincode || 'N/A'}</td>
                <td>{profile.createdAt ? new Date(profile.createdAt).toLocaleString() : 'N/A'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* DOCUMENTS */}
      <div className="card shadow-sm border-0 rounded overflow-hidden">
        <div className="p-2 text-white fw-bold font-heading text-center" style={{ backgroundColor: '#0b306b', fontSize: '13px' }}>
          DOCUMENTS
        </div>
        <div className="table-responsive">
          <table className="table table-bordered text-center mb-0 align-middle">
            <thead className="table-light text-secondary" style={{ fontSize: '11px' }}>
              <tr>
                <th>CANCELLED CHEQUE</th>
                <th>AADHAAR</th>
                <th>PAN</th>
                <th>EDUCATIONAL CERT.</th>
              </tr>
            </thead>
            <tbody style={{ fontSize: '13px' }}>
              <tr>
                <td>{getDocLink('Cheque')}</td>
                <td>{getDocLink('Aadhaar')}</td>
                <td>{getDocLink('PAN')}</td>
                <td>{getDocLink('Certificate')}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* BANK DETAILS */}
      <div className="card shadow-sm border-0 rounded overflow-hidden">
        <div className="p-2 text-white fw-bold font-heading text-center" style={{ backgroundColor: '#0b306b', fontSize: '13px' }}>
          BANK DETAILS
        </div>
        <div className="table-responsive">
          <table className="table table-bordered text-center mb-0 align-middle">
            <thead className="table-light text-secondary" style={{ fontSize: '11px' }}>
              <tr>
                <th>BANK NAME</th>
                <th>ACCOUNT NO</th>
                <th>IFSC</th>
                <th>ACC NAME</th>
              </tr>
            </thead>
            <tbody style={{ fontSize: '13px' }}>
              <tr>
                <td>{profile.bankName || 'N/A'}</td>
                <td>{profile.accountNumber || 'N/A'}</td>
                <td>{profile.ifsc || 'N/A'}</td>
                <td>{profile.accountHolder || 'N/A'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PospDetailsView;
