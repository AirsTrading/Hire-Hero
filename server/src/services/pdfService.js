const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const NAVY = '#0D1B2A';
const YELLOW = '#FFD60A';

const ensurePdfDir = () => {
  const dir = path.join(__dirname, '../../pdfs');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
};

const drawDivider = (doc, y) => {
  doc.moveTo(50, y).lineTo(545, y).strokeColor('#e2e8f0').lineWidth(1).stroke();
};

const labelValue = (doc, label, value, x, y) => {
  doc.font('Helvetica-Bold').fontSize(8).fillColor('#64748b').text(label.toUpperCase(), x, y);
  doc.font('Helvetica').fontSize(10).fillColor('#1e293b').text(value || 'N/A', x, y + 12);
};

const generateReferralPDF = (referral, introducer) => {
  return new Promise((resolve, reject) => {
    const pdfDir = ensurePdfDir();
    const filename = `referral-${referral.referralNumber}.pdf`;
    const filePath = path.join(pdfDir, filename);

    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Header background
    doc.rect(0, 0, 595, 90).fill(NAVY);

    // Company name
    doc.font('Helvetica-Bold').fontSize(22).fillColor(YELLOW).text('AutoClaimBridge', 50, 25);
    doc.font('Helvetica').fontSize(10).fillColor('#ffffff').text('Connecting Trade to Claims', 50, 52);

    // Referral ID badge
    doc.roundedRect(400, 20, 145, 50, 6).fill(YELLOW);
    doc.font('Helvetica-Bold').fontSize(7).fillColor(NAVY).text('REFERRAL ID', 415, 28);
    doc.font('Helvetica-Bold').fontSize(11).fillColor(NAVY).text(referral.referralNumber, 415, 40);

    // Title
    doc.font('Helvetica-Bold').fontSize(16).fillColor(NAVY).text('Accident Referral Report', 50, 108);

    const now = new Date(referral.createdAt);
    doc.font('Helvetica').fontSize(9).fillColor('#64748b').text(
      `Generated: ${now.toLocaleDateString('en-GB')} at ${now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`,
      50, 128
    );

    // Verdict badge
    const verdictColor = referral.eligibilityVerdict === 'Qualified' ? '#16a34a'
      : referral.eligibilityVerdict === 'Ineligible' ? '#dc2626' : '#d97706';
    const verdictBg = referral.eligibilityVerdict === 'Qualified' ? '#dcfce7'
      : referral.eligibilityVerdict === 'Ineligible' ? '#fee2e2' : '#fef3c7';
    doc.roundedRect(400, 108, 145, 32, 6).fill(verdictBg);
    doc.font('Helvetica-Bold').fontSize(8).fillColor(verdictColor)
      .text('ELIGIBILITY VERDICT', 415, 115);
    doc.font('Helvetica-Bold').fontSize(11).fillColor(verdictColor)
      .text(referral.eligibilityVerdict, 415, 126);

    drawDivider(doc, 150);

    // Introducer Section
    doc.font('Helvetica-Bold').fontSize(11).fillColor(NAVY).text('INTRODUCER DETAILS', 50, 162);
    doc.rect(50, 178, 495, 1).fill('#FFD60A');

    labelValue(doc, 'Business Name', introducer.businessName, 50, 186);
    labelValue(doc, 'Contact Name', introducer.contactName, 220, 186);
    labelValue(doc, 'Business Type', introducer.businessType.charAt(0).toUpperCase() + introducer.businessType.slice(1), 390, 186);
    labelValue(doc, 'Phone', introducer.phone, 50, 214);
    labelValue(doc, 'Email', introducer.user?.email || 'N/A', 220, 214);

    drawDivider(doc, 244);

    // Accident Details
    doc.font('Helvetica-Bold').fontSize(11).fillColor(NAVY).text('ACCIDENT DETAILS', 50, 256);
    doc.rect(50, 272, 495, 1).fill('#FFD60A');

    labelValue(doc, 'Date of Accident', new Date(referral.accidentDate).toLocaleDateString('en-GB'), 50, 280);
    labelValue(doc, 'Client At Fault', referral.clientAtFault ? 'Yes' : 'No', 220, 280);
    labelValue(doc, 'Police Report', referral.policeReport ? 'Yes' : 'No', 390, 280);
    if (referral.policeReference) labelValue(doc, 'Police Reference', referral.policeReference, 50, 308);
    labelValue(doc, 'Third Party Reg', referral.thirdPartyReg, 220, 308);
    labelValue(doc, 'Third Party Insurer', referral.thirdPartyInsurer, 390, 308);

    doc.font('Helvetica-Bold').fontSize(8).fillColor('#64748b').text('ACCIDENT DESCRIPTION', 50, 336);
    doc.font('Helvetica').fontSize(9).fillColor('#1e293b')
      .text(referral.accidentDescription, 50, 350, { width: 495, height: 45 });

    drawDivider(doc, 404);

    // Client Details
    doc.font('Helvetica-Bold').fontSize(11).fillColor(NAVY).text('CLIENT DETAILS', 50, 416);
    doc.rect(50, 432, 495, 1).fill('#FFD60A');

    labelValue(doc, 'Full Name', referral.clientFullName, 50, 440);
    labelValue(doc, 'Date of Birth', new Date(referral.clientDob).toLocaleDateString('en-GB'), 220, 440);
    labelValue(doc, 'Phone', referral.clientPhone, 390, 440);
    labelValue(doc, 'Email', referral.clientEmail, 50, 468);
    labelValue(doc, 'Address', referral.clientAddress, 220, 468);

    labelValue(doc, 'Has Vehicle', referral.hasVehicle ? 'Yes' : 'No', 50, 496);
    labelValue(doc, 'Driveable', referral.vehicleDriveable ? 'Yes' : 'No', 180, 496);
    labelValue(doc, 'Comprehensive Insurance', referral.hasComprehensive ? 'Yes' : 'No', 310, 496);
    labelValue(doc, 'Courtesy Car', referral.hasCourtesyCar ? 'Yes' : 'No', 460, 496);

    // Add a new page for vehicle details
    doc.addPage();

    // Repeat header on second page
    doc.rect(0, 0, 595, 70).fill(NAVY);
    doc.font('Helvetica-Bold').fontSize(18).fillColor(YELLOW).text('AutoClaimBridge', 50, 22);
    doc.font('Helvetica').fontSize(9).fillColor('#ffffff').text('Connecting Trade to Claims', 50, 46);
    doc.font('Helvetica').fontSize(9).fillColor('#aaa').text(`Referral: ${referral.referralNumber}`, 400, 35);

    // Vehicle Details
    doc.font('Helvetica-Bold').fontSize(11).fillColor(NAVY).text('VEHICLE DETAILS', 50, 88);
    doc.rect(50, 104, 495, 1).fill('#FFD60A');

    labelValue(doc, 'Registration', referral.vehicleReg, 50, 112);
    labelValue(doc, 'Make', referral.vehicleMake, 220, 112);
    labelValue(doc, 'Model', referral.vehicleModel, 330, 112);
    labelValue(doc, 'Year', referral.vehicleYear, 460, 112);
    labelValue(doc, 'Vehicle Recovered', referral.vehicleRecovered ? 'Yes' : 'No', 50, 140);

    doc.font('Helvetica-Bold').fontSize(8).fillColor('#64748b').text('DAMAGE DESCRIPTION', 50, 168);
    doc.font('Helvetica').fontSize(9).fillColor('#1e293b')
      .text(referral.damageDescription, 50, 182, { width: 495, height: 45 });

    drawDivider(doc, 236);

    // Eligibility Summary
    doc.font('Helvetica-Bold').fontSize(11).fillColor(NAVY).text('ELIGIBILITY ASSESSMENT', 50, 248);
    doc.rect(50, 264, 495, 1).fill('#FFD60A');

    const score = referral.eligibilityScore;
    const barWidth = Math.min((score / 10) * 390, 390);
    const barColor = score >= 7 ? '#16a34a' : score >= 4 ? '#d97706' : '#dc2626';

    doc.font('Helvetica-Bold').fontSize(9).fillColor('#64748b').text('ELIGIBILITY SCORE', 50, 272);
    doc.font('Helvetica-Bold').fontSize(20).fillColor(barColor).text(`${score}/10`, 50, 285);

    doc.rect(130, 292, 390, 12).fill('#e2e8f0');
    if (barWidth > 0) doc.rect(130, 292, barWidth, 12).fill(barColor);

    // Summary box
    const summaryBg = referral.eligibilityVerdict === 'Qualified' ? '#dcfce7'
      : referral.eligibilityVerdict === 'Ineligible' ? '#fee2e2' : '#fef3c7';
    const summaryBorder = referral.eligibilityVerdict === 'Qualified' ? '#86efac'
      : referral.eligibilityVerdict === 'Ineligible' ? '#fca5a5' : '#fde68a';

    doc.roundedRect(50, 316, 495, 60, 6).fill(summaryBg).strokeColor(summaryBorder).lineWidth(1).stroke();
    doc.font('Helvetica-Bold').fontSize(12).fillColor(verdictColor).text(
      `Verdict: ${referral.eligibilityVerdict}`, 66, 330
    );

    const summaryText = referral.eligibilityVerdict === 'Qualified'
      ? 'This referral meets the eligibility criteria for credit hire. The case has been forwarded for case handler review.'
      : referral.eligibilityVerdict === 'Ineligible'
      ? 'This referral does not meet the eligibility criteria for credit hire based on the information provided.'
      : 'This referral requires further review. A case handler will assess the additional circumstances.';

    doc.font('Helvetica').fontSize(9).fillColor('#374151').text(summaryText, 66, 348, { width: 465 });

    // Footer
    doc.rect(0, 762, 595, 80).fill('#f8fafc').strokeColor('#e2e8f0').lineWidth(1).stroke();
    doc.font('Helvetica').fontSize(8).fillColor('#94a3b8')
      .text('AutoClaimBridge | www.autoclaimbridge.co.uk | FCA Compliant | GDPR Registered', 50, 775, { align: 'center', width: 495 });
    doc.font('Helvetica').fontSize(7).fillColor('#cbd5e1')
      .text('This document is confidential and intended solely for the named recipient. AutoClaimBridge is a trading name registered in England & Wales.', 50, 792, { align: 'center', width: 495 });

    doc.end();
    stream.on('finish', () => resolve({ filePath, filename }));
    stream.on('error', reject);
  });
};

module.exports = { generateReferralPDF };
