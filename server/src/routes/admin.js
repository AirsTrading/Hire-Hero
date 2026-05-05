const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { generateReferralPDF } = require('../services/pdf');
const path = require('path');

const router = express.Router();
const prisma = new PrismaClient();

router.use(authenticateToken, requireAdmin);

// GET /api/admin/stats
router.get('/stats', async (_req, res) => {
  try {
    const [referrals, users] = await Promise.all([
      prisma.referral.findMany(),
      prisma.user.findMany({ where: { role: 'INTRODUCER' } }),
    ]);
    const total = referrals.length;
    const pending = referrals.filter((r) => r.status === 'PENDING').length;
    const qualified = referrals.filter((r) => r.status === 'QUALIFIED').length;
    const converted = referrals.filter((r) => r.status === 'CONVERTED').length;
    const rejected = referrals.filter((r) => r.status === 'REJECTED').length;
    const totalFees = referrals
      .filter((r) => r.status === 'CONVERTED' && r.feeAmount)
      .reduce((s, r) => s + r.feeAmount, 0);
    res.json({ total, pending, qualified, converted, rejected, totalFees, introducers: users.length });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// GET /api/admin/referrals – all referrals with introducer info
router.get('/referrals', async (req, res) => {
  try {
    const { status, search } = req.query;
    const where = {};
    if (status && status !== 'ALL') where.status = status;
    if (search) {
      where.OR = [
        { referralId: { contains: search } },
        { clientName: { contains: search } },
        { vehicleReg: { contains: search } },
        { introducer: { businessName: { contains: search } } },
      ];
    }
    const referrals = await prisma.referral.findMany({
      where,
      include: { introducer: { select: { id: true, businessName: true, contactName: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(referrals);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch referrals' });
  }
});

// PATCH /api/admin/referrals/:id – update status, notes, fee
router.patch('/referrals/:id', async (req, res) => {
  try {
    const { status, adminNotes, feeAmount } = req.body;
    const data = {};
    if (status) data.status = status;
    if (adminNotes !== undefined) data.adminNotes = adminNotes;
    if (feeAmount !== undefined) data.feeAmount = feeAmount ? parseFloat(feeAmount) : null;

    const updated = await prisma.referral.update({
      where: { id: req.params.id },
      data,
      include: { introducer: { select: { id: true, businessName: true, contactName: true, email: true } } },
    });

    // Regenerate PDF if status changed
    if (status) {
      generateReferralPDF(updated, updated.introducer)
        .then(async (fp) => {
          const pdfPath = `/pdfs/${path.basename(fp)}`;
          await prisma.referral.update({ where: { id: updated.id }, data: { pdfPath } });
        })
        .catch(console.error);
    }

    res.json(updated);
  } catch (err) {
    console.error('Admin update error:', err);
    res.status(500).json({ error: 'Failed to update referral' });
  }
});

// GET /api/admin/introducers – all introducers with referral counts
router.get('/introducers', async (_req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: { role: 'INTRODUCER' },
      include: {
        referrals: {
          select: { status: true, feeAmount: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    const result = users.map((u) => ({
      id: u.id,
      businessName: u.businessName,
      contactName: u.contactName,
      email: u.email,
      phone: u.phone,
      businessType: u.businessType,
      createdAt: u.createdAt,
      totalReferrals: u.referrals.length,
      converted: u.referrals.filter((r) => r.status === 'CONVERTED').length,
      earnings: u.referrals
        .filter((r) => r.status === 'CONVERTED' && r.feeAmount)
        .reduce((s, r) => s + r.feeAmount, 0),
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch introducers' });
  }
});

module.exports = router;
