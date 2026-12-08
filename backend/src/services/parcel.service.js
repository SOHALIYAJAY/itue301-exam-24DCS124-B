const NEXT_STATUS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

/**
 * Computes parcel charge strictly on the server.
 * Formula: 50 + (20 * weightKg), multiplied by 1.5 for express, rounded to nearest rupee.
 */
const calculateCharge = (weightKg, serviceType = 'standard') => {
  let charge = 50 + 20 * weightKg;
  if (serviceType === 'express') {
    charge *= 1.5;
  }
  return Math.round(charge);
};

/**
 * Generates a unique tracking ID: SP + timestamp + 4 random digits.
 */
const generateTrackingId = () => {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SP${Date.now()}${randomDigits}`;
};

/**
 * Validates forward-only agent status transitions.
 */
const getExpectedNextStatus = (currentStatus) => {
  return NEXT_STATUS[currentStatus] || null;
};

module.exports = {
  calculateCharge,
  generateTrackingId,
  getExpectedNextStatus,
};
