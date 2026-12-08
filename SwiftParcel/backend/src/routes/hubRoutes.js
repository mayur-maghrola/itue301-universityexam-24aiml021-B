import express from 'express';
import mongoose from 'mongoose';
import { hubCache, HUBS_CACHE_KEY } from '../cache/hubCache.js';
import { authGuard } from '../middleware/authGuard.js';
import { authorize } from '../middleware/authorize.js';
import { Hub } from '../models/Hub.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    let allHubs = hubCache.get(HUBS_CACHE_KEY);
    if (allHubs) {
      res.set('X-Cache', 'HIT');
    } else {
      allHubs = await Hub.find().sort({ name: 1 }).lean();
      hubCache.set(HUBS_CACHE_KEY, allHubs);
      res.set('X-Cache', 'MISS');
    }

    const hubs =
      req.query.all === 'true'
        ? allHubs
        : allHubs.filter((hub) => hub.isOperational);

    return res.status(200).json({
      success: true,
      hubs,
    });
  } catch (err) {
    return next(err);
  }
});

// Toggle isOperational for a hub (Agent only) and invalidate cache
router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid hub ID',
      });
    }

    const hub = await Hub.findById(id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();
    hubCache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
