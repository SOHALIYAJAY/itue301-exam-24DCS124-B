const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const AppError = require('../utils/AppError');
const {
  calculateCharge,
  generateTrackingId,
  getExpectedNextStatus,
} = require('../services/parcel.service');

const createParcel = async (req, res, next) => {
  try {
    // Explicitly ignore any client-supplied charge, trackingId, status, or customerId
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!originHubId) {
      return next(new AppError('Origin hub ID is required', 400));
    }

    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return next(new AppError('Selected origin hub does not exist', 404));
    }

    if (!hub.isOperational) {
      return next(new AppError('Selected origin hub is not operational', 400));
    }

    const normalizedService = serviceType || 'standard';
    const numericWeight = Number(weightKg);
    const computedCharge =
      weightKg !== undefined && weightKg !== null && Number.isFinite(numericWeight)
        ? calculateCharge(numericWeight, normalizedService)
        : undefined;

    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity,
      weightKg,
      serviceType: normalizedService,
      charge: computedCharge,
    });

    await parcel.populate('originHubId', 'name city');

    res.status(201).json({
      success: true,
      parcel,
    });
  } catch (error) {
    next(error);
  }
};

const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    res.status(200).json({
      success: true,
      count: parcels.length,
      parcels,
    });
  } catch (error) {
    next(error);
  }
};

const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return next(new AppError('Parcel not found', 404));
    }

    if (
      req.user.role === 'customer' &&
      parcel.customerId.toString() !== req.user.id.toString()
    ) {
      return next(new AppError('Not authorized to cancel this parcel', 403));
    }

    if (parcel.status !== 'booked') {
      return next(
        new AppError("Only parcels with status 'booked' can be cancelled", 400)
      );
    }

    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    res.status(200).json({
      success: true,
      parcel,
    });
  } catch (error) {
    next(error);
  }
};

const updateParcelStatus = async (req, res, next) => {
  try {
    const { status: nextStatus } = req.body;
    if (!nextStatus) {
      return next(new AppError('Target status is required', 400));
    }

    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return next(new AppError('Parcel not found', 404));
    }

    const expectedNext = getExpectedNextStatus(parcel.status);
    if (!expectedNext || expectedNext !== nextStatus) {
      return next(
        new AppError(
          `Invalid status transition from '${parcel.status}' to '${nextStatus}'`,
          400
        )
      );
    }

    parcel.status = nextStatus;
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    res.status(200).json({
      success: true,
      parcel,
    });
  } catch (error) {
    next(error);
  }
};

const getAllParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')
      .populate('customerId', 'name email');

    res.status(200).json({
      success: true,
      count: parcels.length,
      parcels,
    });
  } catch (error) {
    next(error);
  }
};

const trackParcel = async (req, res, next) => {
  try {
    const trackingId = String(req.params.trackingId || '').toUpperCase().trim();
    const parcel = await Parcel.findOne({ trackingId }).populate(
      'originHubId',
      'name city'
    );

    if (!parcel) {
      return next(new AppError('Parcel not found for this tracking ID', 404));
    }

    res.status(200).json({
      success: true,
      parcel,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
  getAllParcels,
  trackParcel,
};
