import express from 'express';
import mongoose from 'mongoose';
import { authGuard } from '../middleware/authGuard.js';
import { authorize } from '../middleware/authorize.js';
import { Hub } from '../models/Hub.js';
import { Parcel } from '../models/Parcel.js';

const router = express.Router();

function computeParcelCharge(weightKg, serviceType) {
  const base = 50 + 20 * Number(weightKg);
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  return Math.round(base * multiplier);
}

async function generateUniqueTrackingId() {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const candidate = `SP-${year}-${randomNum}`;
    const exists = await Parcel.exists({ trackingId: candidate });
    if (!exists) return candidate;
  }
  return `SP-${year}-${Date.now().toString().slice(-6)}`;
}

// Get logged-in customer's parcels
router.get('/my', authGuard, async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user._id })
      .populate('originHubId', 'name city pincode')
      .sort({ createdAt: -1 });
    return res.json({ parcels });
  } catch (err) {
    return next(err);
  }
});

// Book a new parcel
router.post('/', authGuard, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!mongoose.isValidObjectId(originHubId)) {
      return res.status(400).json({ message: 'Valid originHubId is required' });
    }

    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res
        .status(400)
        .json({ message: 'Selected origin hub is unavailable or non-operational' });
    }

    const numericWeight = Number(weightKg);
    if (!Number.isFinite(numericWeight) || numericWeight < 0.1 || numericWeight > 100) {
      return res
        .status(400)
        .json({ message: 'weightKg must be between 0.1 and 100' });
    }

    const resolvedServiceType = serviceType || 'standard';
    const charge = computeParcelCharge(numericWeight, resolvedServiceType);
    const trackingId = await generateUniqueTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user._id,
      originHubId: hub._id,
      destinationCity,
      weightKg: numericWeight,
      serviceType: resolvedServiceType,
      charge,
      status: 'booked',
    });

    await parcel.populate('originHubId', 'name city pincode');

    return res.status(201).json({ parcel });
  } catch (err) {
    return next(err);
  }
});

// Cancel a booked parcel (accepts MongoDB _id or trackingId)
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = mongoose.isValidObjectId(id)
      ? { _id: id }
      : { trackingId: id };

    const parcel = await Parcel.findOne(query);
    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found' });
    }

    if (
      parcel.customerId.toString() !== req.user._id &&
      req.user.role !== 'admin'
    ) {
      return res
        .status(403)
        .json({ message: 'You can only cancel your own parcels' });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        message: `Cannot cancel parcel in "${parcel.status}" status`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city pincode');

    return res.json({ parcel });
  } catch (err) {
    return next(err);
  }
});

// List all parcels (Agent / Admin only)
router.get('/', authGuard, authorize('agent', 'admin'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .populate('customerId', 'name email phone')
      .populate('originHubId', 'name city pincode')
      .sort({ createdAt: -1 });
    return res.json({ parcels });
  } catch (err) {
    return next(err);
  }
});

// Update parcel status (Agent / Admin only)
router.patch('/:id/status', authGuard, authorize('agent', 'admin'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const query = mongoose.isValidObjectId(id)
      ? { _id: id }
      : { trackingId: id };

    const parcel = await Parcel.findOneAndUpdate(
      query,
      { status },
      { new: true, runValidators: true }
    )
      .populate('customerId', 'name email phone')
      .populate('originHubId', 'name city pincode');

    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found' });
    }

    return res.json({ parcel });
  } catch (err) {
    return next(err);
  }
});

export default router;
