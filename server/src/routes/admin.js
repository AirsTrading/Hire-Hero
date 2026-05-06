const express = require('express');
const { authenticate, requireAdmin } = require('../middleware/auth');
const {
  getAllReferrals,
  updateReferral,
  getAllIntroducers,
  getStats,
  regeneratePdf,
} = require('../controllers/adminController');

const router = express.Router();

router.use(authenticate, requireAdmin);

router.get('/stats', getStats);
router.get('/referrals', getAllReferrals);
router.put('/referrals/:id', updateReferral);
router.post('/referrals/:id/pdf', regeneratePdf);
router.get('/introducers', getAllIntroducers);

module.exports = router;
