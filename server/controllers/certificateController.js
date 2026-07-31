const { Certificate, AssessmentAttempt, POSPProfile, User } = require('../models');
const { generateCertificatePDF } = require('../services/pdfService');
const { sendEmail } = require('../services/emailService');
const { logActivity } = require('../services/auditService');
const path = require('path');
const fs = require('fs');

const issueCertificate = async (req, res, next) => {
  try {
    const passed = await AssessmentAttempt.findOne({ where: { userId: req.user.id, passed: true } });
    if (!passed) return res.status(403).json({ message: 'You must pass the assessment to receive a certificate' });

    let certificate = await Certificate.findOne({ where: { userId: req.user.id } });
    const profile = await POSPProfile.findOne({ where: { userId: req.user.id } });
    const userName = profile ? profile.fullName : 'POSP Candidate';

    if (!certificate) {
      const certificateNumber = `CERT-POSP-${Date.now()}`;
      const relativePath = `uploads/certificates/cert-${req.user.uuid}.pdf`;
      const filePath = path.join(__dirname, '..', relativePath);
      const dateStr = new Date().toLocaleDateString();

      await generateCertificatePDF(userName, certificateNumber, dateStr, filePath);

      certificate = await Certificate.create({
        userId: req.user.id, certificateNumber, pdfPath: relativePath, qrCodeData: `https://insuranceportal.com/verify-certificate/${req.user.uuid}`,
        issuedAt: new Date(), createdBy: req.user.id
      });

      await logActivity({
        userId: req.user.id, action: 'CERTIFICATE_GENERATED',
        entity: 'certificates', entityId: certificate.id, ipAddress: req.ip
      });
    }

    return res.status(200).json(certificate);
  } catch (error) {
    next(error);
  }
};

const downloadCertificate = async (req, res, next) => {
  try {
    const certificate = await Certificate.findOne({ where: { userId: req.user.id } });
    if (!certificate) return res.status(404).json({ message: 'Certificate not generated yet' });

    const filePath = path.join(__dirname, '..', certificate.pdfPath);
    if (!fs.existsSync(filePath)) return res.status(404).json({ message: 'Certificate file not found on server' });

    return res.download(filePath, `DP-Certificate-${certificate.certificateNumber}.pdf`);
  } catch (error) {
    next(error);
  }
};

const emailCertificate = async (req, res, next) => {
  try {
    const certificate = await Certificate.findOne({ where: { userId: req.user.id } });
    if (!certificate) return res.status(404).json({ message: 'Certificate not generated yet' });

    const filePath = path.join(__dirname, '..', certificate.pdfPath);
    await sendEmail({
      to: req.user.email, subject: 'Your POSP Training Certificate',
      html: `<p>Dear candidate, please find attached your official POSP training certificate.</p>`,
      attachments: [{ filename: 'POSP-Certificate.pdf', path: filePath }]
    });

    return res.status(200).json({ message: 'Certificate emailed successfully' });
  } catch (error) {
    next(error);
  }
};

const verifyCertificate = async (req, res, next) => {
  try {
    const { uuid } = req.params;
    const certificate = await Certificate.findOne({
      include: [{ model: User, as: 'user', attributes: ['email', 'uuid'], include: [{ model: POSPProfile, as: 'pospProfile', attributes: ['fullName'] }] }],
      where: { '$user.uuid$': uuid }
    });

    if (!certificate) return res.status(404).json({ message: 'Invalid or non-existent certificate token' });
    return res.status(200).json({
      verified: true, candidateName: certificate.user.pospProfile.fullName,
      certificateNumber: certificate.certificateNumber, issuedAt: certificate.issuedAt
    });
  } catch (error) {
    next(error);
  }
};

const downloadCertificatePublic = async (req, res, next) => {
  try {
    const { uuid } = req.params;
    const user = await User.findOne({ where: { uuid } });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const certificate = await Certificate.findOne({ where: { userId: user.id } });
    if (!certificate) return res.status(404).json({ message: 'Certificate not generated yet' });

    const filePath = path.join(__dirname, '..', certificate.pdfPath);
    if (!fs.existsSync(filePath)) return res.status(404).json({ message: 'Certificate file not found on server' });

    return res.download(filePath, `DP-Certificate-${certificate.certificateNumber}.pdf`);
  } catch (error) {
    next(error);
  }
};

module.exports = { 
  issueCertificate, 
  downloadCertificate, 
  emailCertificate, 
  verifyCertificate, 
  downloadCertificatePublic 
};
