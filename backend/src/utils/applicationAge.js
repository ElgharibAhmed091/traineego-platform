/**
 * Application age calculation and status utilities
 */

/**
 * Calculate application age in days
 */
const calculateApplicationAge = (appliedAt) => {
  const now = new Date();
  const applied = new Date(appliedAt);
  const diffTime = Math.abs(now - applied);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

/**
 * Get age status with color coding and labels
 * Based on the specification:
 * - New (≤2 days): Green
 * - Pending (3-6 days): Yellow
 * - Urgent (7-9 days): Orange
 * - Critical (10-13 days): Red
 * - Auto-rejected (≥14 days): Grey
 */
const getAgeStatus = (ageInDays) => {
  if (ageInDays <= 2) {
    return {
      label: 'New',
      color: 'green',
      level: 'new',
      description: `Applied ${ageInDays} ${ageInDays === 1 ? 'day' : 'days'} ago – New (≤ 2 days)`
    };
  } else if (ageInDays <= 6) {
    return {
      label: 'Pending',
      color: 'yellow',
      level: 'pending',
      description: `Applied ${ageInDays} days ago – Pending (3–6 days)`
    };
  } else if (ageInDays <= 9) {
    return {
      label: 'Urgent',
      color: 'orange',
      level: 'urgent',
      description: `Applied ${ageInDays} days ago – Urgent (7–9 days)`
    };
  } else if (ageInDays <= 13) {
    return {
      label: 'Critical',
      color: 'red',
      level: 'critical',
      description: `Applied ${ageInDays} days ago – Critical (10–13 days). Will auto-reject in ${14 - ageInDays} ${14 - ageInDays === 1 ? 'day' : 'days'}`
    };
  } else {
    return {
      label: 'Auto-rejected',
      color: 'grey',
      level: 'auto_rejected',
      description: `Applied ${ageInDays} days ago – Auto-rejected (≥ 14 days)`
    };
  }
};

/**
 * Calculate auto-reject date (14 days from application date)
 */
const calculateAutoRejectDate = (appliedAt) => {
  const applied = new Date(appliedAt);
  const autoRejectDate = new Date(applied);
  autoRejectDate.setDate(applied.getDate() + 14);
  return autoRejectDate;
};

/**
 * Add age metadata to application object
 */
const enrichApplicationWithAge = (application) => {
  const ageInDays = calculateApplicationAge(application.applied_at);
  const ageStatus = getAgeStatus(ageInDays);
  const autoRejectDate = calculateAutoRejectDate(application.applied_at);

  return {
    ...application,
    age_in_days: ageInDays,
    age_status: ageStatus,
    auto_reject_date: autoRejectDate
  };
};

module.exports = {
  calculateApplicationAge,
  getAgeStatus,
  calculateAutoRejectDate,
  enrichApplicationWithAge
};
