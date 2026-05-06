const express = require('express');
const { authenticate, requireIntroducer } = require('../middleware/auth');
const {
  createReferral,
  getMyReferrals,
  getReferralById,
  previewEligibility,
} = require('../controllers/referralController');

const router = express.Router();

router.use(authenticate, requireIntroducer);

router.post('/', createReferral);
router.get('/', getMyReferrals);
router.get('/:id', getReferralById);
router.post('/preview-eligibility', previewEligibility);

module.exports = router;
