const { PrismaClient } = require('@prisma/client');
const { generateReferralPDF } = require('../services/pdfService');
const { sendReferralConfirmationEmail } = require('../services/emailService');
const { calculateEligibility } = require('../utils/eligibility');

const prisma = new PrismaClient();

const generateReferralNumber = () => {
  const prefix = 'ACB';
  const timestamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substr(2, 4).toUpperCase();
  return `${prefix}-${timestamp}-${rand}`;
};

const createReferral = async (req, res) => {
  const introducer = await prisma.introducer.findUnique({ where: { userId: req.user.id } });
  if (!introducer) return res.status(404).json({ error: 'Introducer profile not found' });

  const {
    accidentDate, clientAtFault, thirdPartyReg, thirdPartyInsurer,
    policeReport, policeReference, accidentDescription,
    clientFullName, clientDob, clientAddress, clientPhone, clientEmail,
    hasVehicle, vehicleDriveable, hasComprehensive, hasCourtesyCar,
    vehicleReg, vehicleMake, vehicleModel, vehicleYear,
    damageDescription, vehicleRecovered,
  } = req.body;

  const { score, verdict } = calculateEligibility({
    clientAtFault, hasVehicle, vehicleDriveable, hasCourtesyCar,
    hasComprehensive, thirdPartyReg, policeReport,
  });

  const referralNumber = generateReferralNumber();

  const referral = await prisma.referral.create({
    data: {
      referralNumber,
      introducerId: introducer.id,
      status: verdict === 'Qualified' ? 'Qualified' : verdict === 'Ineligible' ? 'Rejected' : 'Pending',
      accidentDate,
      clientAtFault: Boolean(clientAtFault),
      thirdPartyReg: thirdPartyReg || null,
      thirdPartyInsurer: thirdPartyInsurer || null,
      policeReport: Boolean(policeReport),
      policeReference: policeReference || null,
      accidentDescription,
      clientFullName,
      clientDob,
      clientAddress,
      clientPhone,
      clientEmail,
      hasVehicle: Boolean(hasVehicle),
      vehicleDriveable: Boolean(vehicleDriveable),
      hasComprehensive: Boolean(hasComprehensive),
      hasCourtesyCar: Boolean(hasCourtesyCar),
      vehicleReg,
      vehicleMake,
      vehicleModel,
      vehicleYear,
      damageDescription,
      vehicleRecovered: Boolean(vehicleRecovered),
      eligibilityScore: score,
      eligibilityVerdict: verdict,
    },
  });

  // Generate PDF
  try {
    const fullIntroducer = await prisma.introducer.findUnique({
      where: { id: introducer.id },
      include: { user: true },
    });
    const { filename } = await generateReferralPDF(referral, fullIntroducer);
    await prisma.referral.update({ where: { id: referral.id }, data: { pdfPath: filename } });
    referral.pdfPath = filename;
  } catch (e) {
    console.error('PDF generation failed:', e.message);
  }

  // Send confirmation email
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    await sendReferralConfirmationEmail(user.email, introducer.contactName, referralNumber, verdict);
  } catch (e) {
    console.error('Confirmation email failed:', e.message);
  }

  res.status(201).json({ referral, eligibilityScore: score, eligibilityVerdict: verdict });
};

const getMyReferrals = async (req, res) => {
  const introducer = await prisma.introducer.findUnique({ where: { userId: req.user.id } });
  if (!introducer) return res.status(404).json({ error: 'Introducer not found' });

  const referrals = await prisma.referral.findMany({
    where: { introducerId: introducer.id },
    orderBy: { createdAt: 'desc' },
  });
  res.json(referrals);
};

const getReferralById = async (req, res) => {
  const introducer = await prisma.introducer.findUnique({ where: { userId: req.user.id } });
  const referral = await prisma.referral.findFirst({
    where: { id: req.params.id, introducerId: introducer?.id },
  });
  if (!referral) return res.status(404).json({ error: 'Referral not found' });
  res.json(referral);
};

const previewEligibility = async (req, res) => {
  const { score, verdict } = calculateEligibility(req.body);
  res.json({ score, verdict });
};

module.exports = { createReferral, getMyReferrals, getReferralById, previewEligibility };
