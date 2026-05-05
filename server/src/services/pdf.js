const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const NAVY = '#0D1B2A';
const YELLOW = '#FFD60A';
const LIGHT_GREY = '#F5F7FA';
const MID_GREY = '#8492A6';

function verdictColor(verdict) {
  if (verdict === 'GREEN') return '#16a34a';
  if (verdict === 'AMBER') return '#d97706';
  return '#dc2626';
}

function verdictLabel(verdict) {
  if (verdict === 'GREEN') return 'ELIGIBLE – HIGH CONFIDENCE';
  if (verdict === 'AMBER') return 'POTENTIALLY ELIGIBLE – REVIEW REQUIRED';
  return 'INELIGIBLE';
}

async function generateReferralPDF(referral, introducer) {
  return new Promise((resolve, reject) => {
    const pdfsDir = path.join(__dirname, '../../pdfs');
    if (!fs.existsSync(pdfsDir)) fs.mkdirSync(pdfsDir, { recursive: true });

    const filePath = path.join(pdfsDir, `${referral.referralId}.pdf`);
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const stream = fs.createWriteStream(filePath);

    doc.pipe(stream);

    // ── Header bar ──────────────────────────────────────────────────────────
    doc.rect(0, 0, doc.page.width, 80).fill(NAVY);
    doc.fontSize(26).fillColor(YELLOW).font('Helvetica-Bold').text('HIRE HERO', 50, 24);
    doc.fontSize(10).fillColor('#ffffff').font('Helvetica').text('Credit Hire Referral Pack', 50, 52);
    doc.fillColor('#aaaaaa').text(`Ref: ${referral.referralId}  |  Generated: ${new Date(referral.createdAt).toLocaleDateString('en-GB')}`, 50, 64);

    let y = 100;

    // ── Eligibility Verdict Banner ───────────────────────────────────────────
    const vColor = verdictColor(referral.eligibilityVerdict);
    doc.rect(50, y, doc.page.width - 100, 44).fill(vColor);
    doc.fontSize(13).fillColor('#ffffff').font('Helvetica-Bold')
      .text(`ELIGIBILITY: ${verdictLabel(referral.eligibilityVerdict)}`, 66, y + 8);
    doc.fontSize(11).fillColor('#ffffff').font('Helvetica')
      .text(`Score: ${referral.eligibilityScore} / 100`, 66, y + 26);
    y += 60;

    // ── Helper functions ─────────────────────────────────────────────────────
    function sectionHeader(title) {
      doc.rect(50, y, doc.page.width - 100, 26).fill(NAVY);
      doc.fontSize(11).fillColor(YELLOW).font('Helvetica-Bold').text(title, 60, y + 7);
      y += 34;
    }

    function row(label, value, shade) {
      if (shade) doc.rect(50, y, doc.page.width - 100, 20).fill(LIGHT_GREY);
      doc.fontSize(9).fillColor(MID_GREY).font('Helvetica').text(label, 60, y + 5, { width: 160 });
      doc.fontSize(9).fillColor(NAVY).font('Helvetica-Bold').text(String(value ?? '—'), 230, y + 5, { width: 310 });
      y += 20;
    }

    function yesNo(val) { return val ? 'Yes' : 'No'; }

    // ── Introducer Details ───────────────────────────────────────────────────
    sectionHeader('INTRODUCER DETAILS');
    row('Business Name', introducer.businessName, false);
    row('Contact Name', introducer.contactName, true);
    row('Email', introducer.email, false);
    row('Phone', introducer.phone, true);
    row('Business Type', introducer.businessType, false);
    y += 8;

    // ── Accident Details ─────────────────────────────────────────────────────
    sectionHeader('ACCIDENT DETAILS');
    row('Date of Accident', referral.accidentDate, false);
    row('Client At Fault', yesNo(referral.clientAtFault), true);
    row('Third Party Reg', referral.thirdPartyReg || '—', false);
    row('Third Party Insurer', referral.thirdPartyInsurer || '—', true);
    row('Police Report', yesNo(referral.policeReport), false);
    if (referral.policeRef) row('Police Reference', referral.policeRef, true);
    y += 4;
    doc.fontSize(9).fillColor(MID_GREY).font('Helvetica').text('Accident Description:', 60, y);
    y += 14;
    doc.fontSize(9).fillColor(NAVY).font('Helvetica').text(referral.accidentDescription, 60, y, { width: doc.page.width - 120 });
    y += doc.heightOfString(referral.accidentDescription, { width: doc.page.width - 120 }) + 12;

    // ── Client Details ───────────────────────────────────────────────────────
    sectionHeader('CLIENT DETAILS');
    row('Full Name', referral.clientName, false);
    row('Date of Birth', referral.clientDob, true);
    row('Address', referral.clientAddress, false);
    row('Phone', referral.clientPhone, true);
    row('Email', referral.clientEmail, false);
    row('Has a Vehicle', yesNo(referral.hasVehicle), true);
    row('Vehicle Driveable', yesNo(referral.vehicleDriveable), false);
    row('Comprehensive Insurance', yesNo(referral.hasComprehensive), true);
    row('Courtesy Car Provided', yesNo(referral.hasCourtesyCar), false);
    y += 8;

    // ── Vehicle Details ──────────────────────────────────────────────────────
    sectionHeader('VEHICLE DETAILS');
    row('Registration', referral.vehicleReg, false);
    row('Make', referral.vehicleMake, true);
    row('Model', referral.vehicleModel, false);
    row('Year', referral.vehicleYear, true);
    row('Vehicle Recovered', yesNo(referral.vehicleRecovered), false);
    y += 4;
    doc.fontSize(9).fillColor(MID_GREY).font('Helvetica').text('Damage Description:', 60, y);
    y += 14;
    doc.fontSize(9).fillColor(NAVY).font('Helvetica').text(referral.damageDescription, 60, y, { width: doc.page.width - 120 });
    y += doc.heightOfString(referral.damageDescription, { width: doc.page.width - 120 }) + 16;

    // ── Footer ───────────────────────────────────────────────────────────────
    const footerY = doc.page.height - 50;
    doc.rect(0, footerY - 10, doc.page.width, 60).fill(NAVY);
    doc.fontSize(8).fillColor('#aaaaaa').font('Helvetica')
      .text('Hire Hero is a trading name registered in England & Wales. This document is confidential and intended solely for the named recipient.', 50, footerY, { width: doc.page.width - 100, align: 'center' });
    doc.fillColor(YELLOW).text('www.hirehero.co.uk', 50, footerY + 14, { width: doc.page.width - 100, align: 'center' });

    doc.end();

    stream.on('finish', () => resolve(filePath));
    stream.on('error', reject);
  });
}

module.exports = { generateReferralPDF };
