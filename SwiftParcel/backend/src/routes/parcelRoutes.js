import express from 'express';
import mongoose from 'mongoose';
import { authGuard } from '../middleware/authGuard.js';
import { authorize } from '../middleware/authorize.js';
import { validateParcel } from '../middleware/validateParcel.js';
import { Hub } from '../models/Hub.js';
import { Parcel } from '../models/Parcel.js';

const router = express.Router();

const NEXT_STATUS_MAP = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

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

// List the logged-in customer's parcels
router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate('originHubId', 'name city pincode')
      .sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
});

// Book a parcel (Customer)
router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!mongoose.isValidObjectId(originHubId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid originHubId is required',
      });
    }

    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Origin hub not found',
      });
    }
    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Selected origin hub is currently non-operational',
      });
    }

    const numericWeight = Number(weightKg);
    const charge = computeParcelCharge(numericWeight, serviceType);
    const trackingId = await generateUniqueTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg: numericWeight,
      serviceType,
      charge,
      status: 'booked',
    });

    await parcel.populate('originHubId', 'name city pincode');

    return res.status(201).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
});

// Cancel own parcel (Owner only: 403 if not the owner)
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = mongoose.isValidObjectId(id)
      ? { _id: id }
      : { trackingId: id };

    const parcel = await Parcel.findOne(query);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: only the parcel owner can cancel this parcel',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel parcel in "${parcel.status}" status`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city pincode');

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
});

// Move parcel to the next status (Agent only)
router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = mongoose.isValidObjectId(id)
      ? { _id: id }
      : { trackingId: id };

    const parcel = await Parcel.findOne(query);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    const requestedStatus = req.body?.status;
    const nextStatus = requestedStatus || NEXT_STATUS_MAP[parcel.status];

    if (!nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Parcel in "${parcel.status}" status has no next transition`,
      });
    }

    parcel.status = nextStatus;
    await parcel.save();
    await parcel.populate('customerId', 'name email phone');
    await parcel.populate('originHubId', 'name city pincode');

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
});

// List all parcels (Agent / Admin)
router.get('/', authGuard, authorize('agent', 'admin'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .populate('customerId', 'name email phone')
      .populate('originHubId', 'name city pincode')
      .sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
