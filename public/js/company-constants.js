/**
 * Shared constants for company forms
 * Used in both registration and profile pages
 */

const COMPANY_CONSTANTS = {
  INDUSTRIES: [
    'Technology',
    'Finance',
    'Healthcare',
    'Marketing',
    'Education',
    'Retail',
    'Manufacturing',
    'Consulting'
  ],
  
  COMPANY_SIZES: [
    '1-10 employees',
    '11-50 employees',
    '51-200 employees',
    '201-500 employees',
    '501+ employees'
  ]
};

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = COMPANY_CONSTANTS;
}
