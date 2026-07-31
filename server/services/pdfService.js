const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const generateCertificatePDF = (userName, certificateNumber, dateStr, filePath) => {
  return new Promise((resolve, reject) => {
    try {
      // Ensure the certificates directory exists
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const doc = new PDFDocument({
        size: 'A4',
        layout: 'landscape',
        margins: { top: 40, bottom: 40, left: 40, right: 40 }
      });

      const writeStream = fs.createWriteStream(filePath);
      doc.pipe(writeStream);

      // Draw elegant double border
      doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).lineWidth(4).stroke('#0275d8');
      doc.rect(26, 26, doc.page.width - 52, doc.page.height - 52).lineWidth(1).stroke('#f0ad4e');

      // Title & Headers
      doc.moveDown(3);
      doc.fillColor('#333333').fontSize(40).text('CERTIFICATE OF COMPLETION', { align: 'center' });
      doc.moveDown(1);
      doc.fontSize(16).text('This is proudly presented to', { align: 'center' });
      
      // Candidate Name
      doc.moveDown(1);
      doc.fillColor('#0275d8').fontSize(28).text((userName || 'POSP Candidate').toUpperCase(), { align: 'center' });
      
      // Certificate Body
      doc.moveDown(1);
      doc.fillColor('#555555').fontSize(14).text(
        `For successfully completing the 15-Hour POSP Training Course and passing the \n` +
        `required Assessment exam for Insurance Product Marketing.`,
        { align: 'center', lineGap: 6 }
      );

      // Credentials and dates
      doc.moveDown(2.5);
      doc.fontSize(12).fillColor('#333333');
      doc.text(`Certificate Number: ${certificateNumber}`, 60, 420);
      doc.text(`Date of Issue: ${dateStr}`, 60, 440);

      // Signatures
      doc.text('_______________________', 550, 420);
      doc.text('Authorized Signatory', 570, 445);
      doc.text('Insurance Regulator Approved Partner', 530, 465);

      doc.end();

      writeStream.on('finish', () => resolve(true));
      writeStream.on('error', (err) => reject(err));
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { generateCertificatePDF };
