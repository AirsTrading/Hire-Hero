const express = require('express');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth');
const { calculateEligibility } = require('../services/eligibility');
const { generateReferralPDF } = require('../services/pdf');
const { sendNewReferralNotification } = require('../services/email');

const router = express.Router();
const prisma = new PrismaClient();

function generateReferralId() {
  const year = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `HH-${year}-${rand}`;
}

// POST /api/referrals – submit new referral
router.post('/', authenticateToken, async (req, res) => {
  try {
    const data = req.body;
    const { score, verdict } = calculateEligibility(data);

    const referralId = generateReferralId();

    const referral = await prisma.referral.create({
      data: {
        referralId,
        introducerId: req.user.id,
        eligibilityScore: score,
        eligibilityVerdict: verdict,
        status: verdict === 'GREEN' ? 'QUALIFIED' : 'PENDING',

        accidentDate: data.accidentDate,
        clientAtFault: Boolean(data.clientAtFault),
        thirdPartyReg: data.thirdPartyReg || null,
        thirdPartyInsurer: data.thirdPartyInsurer || null,
        policeReport: Boolean(data.policeReport),
        policeRef: data.policeRef || null,
        accidentDescription: data.accidentDescription,

        clientName: data.clientName,
        clientDob: data.clientDob,
        clientAddress: data.clientAddress,
        clientPhone: data.clientPhone,
        clientEmail: data.clientEmail,
        hasVehicle: Boolean(data.hasVehicle),
        vehicleDriveable: Boolean(data.vehicleDriveable),
        hasComprehensive: Boolean(data.hasComprehensive),
        hasCourtesyCar: Boolean(data.hasCourtesyCar),

        vehicleReg: data.vehicleReg,
        vehicleMake: data.vehicleMake,
        vehicleModel: data.vehicleModel,
        vehicleYear: parseInt(data.vehicleYear),
        damageDescription: data.damageDescription,
        vehicleRecovered: Boolean(data.vehicleRecovered),
      },
    });

    // Generate PDF and update record
    const introducer = await prisma.user.findUnique({ where: { id: req.user.id } });
    generateReferralPDF(referral, introducer)
      .then(async (filePath) => {
        const pdfPath = `/pdfs/${path.basename(filePath)}`;
        await prisma.referral.update({ where: { id: referral.id }, data: { pdfPath } });
      })
      .catch(console.error);

    sendNewReferralNotification(referral, introducer).catch(console.error);

    res.status(201).json({ ...referral, pdfPath: `/pdfs/${referralId}.pdf` });
  } catch (err) {
    console.error('Create referral error:', err);
    res.status(500).json({ error: 'Failed to create referral' });
  }
});

// GET /api/referrals – list referrals for current introducer
router.get('/', authenticateToken, async (req, res) => {
  try {
    const referrals = await prisma.referral.findMany({
      where: { introducerId: req.user.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json(referrals);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch referrals' });
  }
});

// GET /api/referrals/stats – earnings and counts for current introducer
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const all = await prisma.referral.findMany({ where: { introducerId: req.user.id } });
    const total = all.length;
    const pending = all.filter((r) => r.status === 'PENDING').length;
    const qualified = all.filter((r) => r.status === 'QUALIFIED').length;
    const converted = all.filter((r) => r.status === 'CONVERTED').length;
    const rejected = all.filter((r) => r.status === 'REJECTED').length;
    const earnings = all
      .filter((r) => r.status === 'CONVERTED' && r.feeAmount)
      .reduce((sum, r) => sum + r.feeAmount, 0);
    res.json({ total, pending, qualified, converted, rejected, earnings });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// GET /api/referrals/:id – get single referral (owned by user)
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const referral = await prisma.referral.findFirst({
      where: { id: req.params.id, introducerId: req.user.id },
    });
    if (!referral) return res.status(404).json({ error: 'Not found' });
    res.json(referral);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch referral' });
  }
});

module.exports = router;
