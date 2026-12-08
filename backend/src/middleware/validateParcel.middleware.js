const AppError = require('../utils/AppError');

const VALID_SERVICE_TYPES = ['standard', 'express'];

const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return next(new AppError('destinationCity is required', 400));
  }

  const parsedWeight = Number(weightKg);
  if (
    weightKg === undefined ||
    weightKg === null ||
    weightKg === '' ||
    !Number.isFinite(parsedWeight) ||
    parsedWeight < 0.1 ||
    parsedWeight > 30
  ) {
    return next(
      new AppError('weightKg must be a valid number between 0.1 and 30', 400)
    );
  }

  if (serviceType !== undefined && !VALID_SERVICE_TYPES.includes(serviceType)) {
    return next(
      new AppError("serviceType must be either 'standard' or 'express'", 400)
    );
  }

  next();
};

module.exports = validateParcel;
