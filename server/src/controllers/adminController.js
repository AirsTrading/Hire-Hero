const { PrismaClient } = require('@prisma/client');
const { generateReferralPDF } = require('../services/pdfService');

const prisma = new PrismaClient();

const getAllReferrals = async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const where = status ? { status } : {};
  const [referrals, total] = await Promise.all([
    prisma.referral.findMany({
      where,
      include: { introducer: { include: { user: { select: { email: true } } } } },
      orderBy: { createdAt: 'desc' },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit),
    }),
    prisma.referral.count({ where }),
  ]);
  res.json({ referrals, total, page: parseInt(page), limit: parseInt(limit) });
};

const updateReferral = async (req, res) => {
  const { id } = req.params;
  const { status, internalNotes, feeAmount } = req.body;

  const referral = await prisma.referral.findUnique({ where: { id } });
  if (!referral) return res.status(404).json({ error: 'Referral not found' });

  const updated = await prisma.referral.update({
    where: { id },
    data: {
      ...(status && { status }),
      ...(internalNotes !== undefined && { internalNotes }),
      ...(feeAmount !== undefined && { feeAmount: parseFloat(feeAmount) }),
    },
    include: { introducer: { include: { user: { select: { email: true } } } } },
  });

  // Update introducer total earnings if marked as converted
  if (status === 'Converted' && feeAmount) {
    const currentTotal = updated.introducer.totalEarnings || 0;
    const previousFee = referral.feeAmount || 0;
    await prisma.introducer.update({
      where: { id: updated.introducerId },
      data: { totalEarnings: currentTotal - previousFee + parseFloat(feeAmount) },
    });
  }

  res.json(updated);
};

const getAllIntroducers = async (req, res) => {
  const introducers = await prisma.introducer.findMany({
    include: {
      user: { select: { email: true, createdAt: true } },
      _count: { select: { referrals: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(introducers);
};

const getStats = async (req, res) => {
  const [totalReferrals, qualifiedCount, convertedCount, totalIntroducers] = await Promise.all([
    prisma.referral.count(),
    prisma.referral.count({ where: { status: 'Qualified' } }),
    prisma.referral.count({ where: { status: 'Converted' } }),
    prisma.introducer.count(),
  ]);

  const earningsAgg = await prisma.referral.aggregate({
    where: { status: 'Converted' },
    _sum: { feeAmount: true },
  });

  res.json({
    totalReferrals,
    qualifiedCount,
    convertedCount,
    totalIntroducers,
    totalEarnings: earningsAgg._sum.feeAmount || 0,
  });
};

const regeneratePdf = async (req, res) => {
  const { id } = req.params;
  const referral = await prisma.referral.findUnique({
    where: { id },
    include: { introducer: { include: { user: true } } },
  });
  if (!referral) return res.status(404).json({ error: 'Referral not found' });

  const { filename } = await generateReferralPDF(referral, referral.introducer);
  await prisma.referral.update({ where: { id }, data: { pdfPath: filename } });
  res.json({ message: 'PDF regenerated', filename });
};

module.exports = { getAllReferrals, updateReferral, getAllIntroducers, getStats, regeneratePdf };
