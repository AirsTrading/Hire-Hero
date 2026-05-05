/**
 * Calculates a credit hire eligibility score (0-100).
 * Returns { score, verdict: 'GREEN' | 'AMBER' | 'RED', reasons[] }
 */
function calculateEligibility(data) {
  const reasons = [];

  // Immediate disqualifier
  if (data.clientAtFault) {
    return {
      score: 0,
      verdict: 'RED',
      reasons: ['Client was at fault – ineligible for credit hire'],
    };
  }

  let score = 0;

  if (data.hasVehicle) {
    score += 20;
    reasons.push('Client has a vehicle (+20)');
  }
  if (!data.vehicleDriveable) {
    score += 20;
    reasons.push('Vehicle is not driveable – hire immediately needed (+20)');
  }
  if (!data.hasComprehensive) {
    score += 20;
    reasons.push('No comprehensive cover – credit hire is primary route (+20)');
  }
  if (!data.hasCourtesyCar) {
    score += 20;
    reasons.push('No courtesy car provided (+20)');
  }
  if (data.policeReport) {
    score += 10;
    reasons.push('Police report filed – adds credibility (+10)');
  }
  if (data.vehicleRecovered) {
    score += 10;
    reasons.push('Vehicle has been recovered (+10)');
  }

  let verdict;
  if (score >= 70) verdict = 'GREEN';
  else if (score >= 40) verdict = 'AMBER';
  else verdict = 'RED';

  return { score, verdict, reasons };
}

module.exports = { calculateEligibility };
