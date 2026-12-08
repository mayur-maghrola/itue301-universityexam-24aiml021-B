import express from 'express';
import mongoose from 'mongoose';
import { parcelEvents } from '../events/parcelEvents.js';
import { authGuard } from '../middleware/authGuard.js';
import { authorize } from '../middleware/authorize.js';
import { validateParcel } from '../middleware/validateParcel.js';
import { Customer } from '../models/Customer.js';
import { Hub } from '../models/Hub.js';
import { Parcel } from '../models/Parcel.js';

const router = express.Router();

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

function computeParcelCharge(weightKg, serviceType) {
  const base = 50 + 20 * Number(weightKg);
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  return Math.round(base * multiplier);
}

function generateTrackingId() {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `SP${Date.now()}${randomDigits}`;
}

// List the logged-in customer's parcels (newest first, populated originHubId)
router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');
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
        message: 'Origin hub does not exist or is not operational',
      });
    }

    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub does not exist or is not operational',
      });
    }

    const numericWeight = Number(weightKg);
    // Server always computes charge and trackingId, ignoring any client-supplied values
    const charge = computeParcelCharge(numericWeight, serviceType);
    const trackingId = generateTrackingId();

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

    await parcel.populate('originHubId', 'name city');

    let customerEmail = req.user.email;
    if (!customerEmail) {
      const customerDoc = await Customer.findById(req.user.id).select('email').lean();
      customerEmail = customerDoc?.email || 'unknown@swiftparcel.in';
    }

    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customerEmail,
    });

    return res.status(201).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
});

// Cancel own parcel (Owner only, allowed only when status is 'booked')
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
        message: `Cannot cancel parcel in "${parcel.status}" status; only booked parcels can be cancelled`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
});

// Move parcel forward one step along FLOW (Agent only)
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

    const currentIndex = FLOW.indexOf(parcel.status);
    if (currentIndex === -1 || currentIndex === FLOW.length - 1) {
      return res.status(400).json({
        success: false,
        message: `Cannot advance parcel from "${parcel.status}" status`,
      });
    }

    const expectedNext = FLOW[currentIndex + 1];
    const requestedStatus = req.body?.status;

    if (requestedStatus !== undefined) {
      const nextIndex = FLOW.indexOf(requestedStatus);
      if (nextIndex !== currentIndex + 1) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition from "${parcel.status}" to "${requestedStatus}". Allowed next status: "${expectedNext}"`,
        });
      }
    }

    parcel.status = expectedNext;
    await parcel.save();
    await parcel.populate('customerId', 'name email phone');
    await parcel.populate('originHubId', 'name city');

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
      .populate('originHubId', 'name city')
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
