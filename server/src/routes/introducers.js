const express = require('express');
const { authenticate, requireIntroducer } = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

router.get('/me', authenticate, requireIntroducer, async (req, res) => {
  const introducer = await prisma.introducer.findUnique({
    where: { userId: req.user.id },
    include: { _count: { select: { referrals: true } } },
  });
  if (!introducer) return res.status(404).json({ error: 'Introducer not found' });
  res.json(introducer);
});

router.put('/me', authenticate, requireIntroducer, async (req, res) => {
  const { businessName, contactName, phone } = req.body;
  const updated = await prisma.introducer.update({
    where: { userId: req.user.id },
    data: { businessName, contactName, phone },
  });
  res.json(updated);
});

module.exports = router;
