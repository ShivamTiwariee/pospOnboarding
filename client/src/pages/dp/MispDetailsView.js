import React from 'react';

export const MispDetailsView = ({ profile, getDocLink }) => {
  let dp = {};
  try {
    if (profile.dpDetails) dp = JSON.parse(profile.dpDetails);
  } catch (e) {
    console.error('Failed to parse DP details:', e);
  }

  return (
    <div className="d-flex flex-column gap-4">
      {/* MISP BUSINESS DETAILS */}
      <div className="card shadow-sm border-0 rounded overflow-hidden">
        <div className="p-2 text-white fw-bold font-heading text-center" style={{ backgroundColor: '#0b306b', fontSize: '13px' }}>
          MISP BUSINESS DETAILS
        </div>
        <div className="table-responsive">
          <table className="table table-bordered text-center mb-0 align-middle">
            <thead className="table-light text-secondary" style={{ fontSize: '11px' }}>
              <tr>
                <th>BUSINESS NAME</th>
                <th>BUSINESS TYPE</th>
                <th>PAN NO</th>
                <th>GST NO</th>
                <th>VEHICLE TYPE</th>
              </tr>
            </thead>
            <tbody style={{ fontSize: '13px' }}>
              <tr>
                <td>{profile.businessName || 'N/A'}</td>
                <td>{profile.businessType || 'N/A'}</td>
                <td>{profile.panNumber || 'N/A'}</td>
                <td>{profile.gstNumber || 'N/A'}</td>
                <td>{profile.vehicleType || 'N/A'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* DESIGNATED PERSON DETAILS */}
      <div className="card shadow-sm border-0 rounded overflow-hidden">
        <div className="p-2 text-white fw-bold font-heading text-center" style={{ backgroundColor: '#0b306b', fontSize: '13px' }}>
          DESIGNATED PERSON (REPRESENTATIVE) DETAILS
        </div>
        <div className="table-responsive">
          <table className="table table-bordered text-center mb-0 align-middle">
            <thead className="table-light text-secondary" style={{ fontSize: '11px' }}>
              <tr>
                <th>DP NAME</th>
                <th>DP EMAIL</th>
                <th>DP CONTACT NO</th>
              </tr>
            </thead>
            <tbody style={{ fontSize: '13px' }}>
              <tr>
                <td>{dp.dpName || 'N/A'}</td>
                <td>{dp.dpEmail || 'N/A'}</td>
                <td>{dp.dpMobile || 'N/A'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* MISP DOCUMENTS */}
      <div className="card shadow-sm border-0 rounded overflow-hidden">
        <div className="p-2 text-white fw-bold font-heading text-center" style={{ backgroundColor: '#0b306b', fontSize: '13px' }}>
          MISP DOCUMENT ATTACHMENTS
        </div>
        <div className="table-responsive">
          <table className="table table-bordered text-center mb-0 align-middle">
            <thead className="table-light text-secondary" style={{ fontSize: '11px' }}>
              <tr>
                <th>PAN COPY</th>
                <th>GST COPY</th>
                <th>ADDRESS PROOF</th>
                <th>LOI</th>
                <th>CIN</th>
                <th>CHEQUE</th>
                <th>MSME CERT</th>
                <th>MOA/DEED</th>
                <th>AGREEMENT</th>
              </tr>
            </thead>
            <tbody style={{ fontSize: '13px' }}>
              <tr>
                <td>{getDocLink('PANUpload')}</td>
                <td>{getDocLink('GSTUpload')}</td>
                <td>{getDocLink('AddressProof')}</td>
                <td>{getDocLink('LOI')}</td>
                <td>{getDocLink('CIN')}</td>
                <td>{getDocLink('CancelledCheque')}</td>
                <td>{getDocLink('MSMECertificate')}</td>
                <td>{getDocLink('DeclarationDeed')}</td>
                <td>{getDocLink('AgreementUpload')}</td>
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

export default MispDetailsView;
