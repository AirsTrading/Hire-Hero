const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { sendWelcomeEmail } = require('../services/emailService');

const prisma = new PrismaClient();

const signToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const register = async (req, res) => {
  const { email, password, businessName, contactName, phone, businessType } = req.body;

  if (!email || !password || !businessName || !contactName || !phone || !businessType) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: 'Email already registered' });

  const hashed = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: {
      email,
      password: hashed,
      role: 'introducer',
      introducer: {
        create: { businessName, contactName, phone, businessType, termsAccepted: true },
      },
    },
    include: { introducer: true },
  });

  try {
    await sendWelcomeEmail(email, contactName, businessName);
  } catch (e) {
    console.error('Welcome email failed:', e.message);
  }

  const token = signToken(user.id);
  res.status(201).json({
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      introducer: user.introducer,
    },
  });
};

const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

  const user = await prisma.user.findUnique({
    where: { email },
    include: { introducer: true },
  });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

  const token = signToken(user.id);
  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      introducer: user.introducer,
    },
  });
};

const me = async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: { introducer: true },
  });
  res.json({
    id: user.id,
    email: user.email,
    role: user.role,
    introducer: user.introducer,
  });
};

module.exports = { register, login, me };
