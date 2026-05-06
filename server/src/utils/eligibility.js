/**
 * Calculates eligibility score (0-10) for a credit hire referral.
 * Higher score = more likely to qualify.
 */
const calculateEligibility = (data) => {
  let score = 0;

  // Immediate disqualifier
  if (data.clientAtFault) {
    return { score: 0, verdict: 'Ineligible' };
  }

  // Non-fault — base points
  score += 3;

  // Has a vehicle
  if (data.hasVehicle) score += 1;

  // Vehicle not driveable (needs credit hire)
  if (!data.vehicleDriveable) score += 2;

  // No courtesy car from insurer (stronger need)
  if (!data.hasCourtesyCar) score += 1;

  // No comprehensive insurance (less likely to get insurer replacement)
  if (!data.hasComprehensive) score += 1;

  // Third party details known
  if (data.thirdPartyReg) score += 1;

  // Police report filed
  if (data.policeReport) score += 1;

  const verdict = score >= 7 ? 'Qualified' : score >= 4 ? 'Review Required' : 'Ineligible';
  return { score: Math.min(score, 10), verdict };
};

module.exports = { calculateEligibility };
