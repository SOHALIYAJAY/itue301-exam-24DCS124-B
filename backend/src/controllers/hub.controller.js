const Hub = require('../models/Hub');
const AppError = require('../utils/AppError');
const { cache, HUBS_CACHE_KEY } = require('../config/cache');

const getHubs = async (req, res, next) => {
  try {
    const cachedHubs = cache.get(HUBS_CACHE_KEY);

    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        count: cachedHubs.length,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    cache.set(HUBS_CACHE_KEY, hubs);

    res.set('X-Cache', 'MISS');
    res.status(200).json({
      success: true,
      count: hubs.length,
      hubs,
    });
  } catch (error) {
    next(error);
  }
};

const updateHub = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'city', 'pincode', 'isOperational'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return next(new AppError('No valid hub fields provided for update', 400));
    }

    const hub = await Hub.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!hub) {
      return next(new AppError('Hub not found', 404));
    }

    // Invalidate hubs:all cache key after update
    cache.del(HUBS_CACHE_KEY);

    res.status(200).json({
      success: true,
      hub,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getHubs, updateHub };
