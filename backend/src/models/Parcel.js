import mongoose from 'mongoose';

const parcelSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: [true, 'Tracking ID is required'],
      unique: true,
      trim: true,
      match: [/^SP-\d{4}-\d{4,6}$/, 'Tracking ID must match SP-YYYY-XXXX format'],
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer reference is required'],
    },
    originHubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hub',
      required: [true, 'Origin hub reference is required'],
    },
    destinationCity: {
      type: String,
      required: [true, 'Destination city is required'],
      trim: true,
      minlength: [2, 'Destination city must be at least 2 characters'],
      maxlength: [80, 'Destination city cannot exceed 80 characters'],
    },
    weightKg: {
      type: Number,
      required: [true, 'Weight in kg is required'],
      min: [0.1, 'Minimum parcel weight is 0.1 kg'],
      max: [100, 'Maximum parcel weight is 100 kg'],
    },
    serviceType: {
      type: String,
      enum: {
        values: ['standard', 'express'],
        message: 'Service type must be standard or express',
      },
      required: [true, 'Service type is required'],
      default: 'standard',
    },
    charge: {
      type: Number,
      required: [true, 'Charge is required'],
      min: [50, 'Charge cannot be less than ₹50'],
    },
    status: {
      type: String,
      enum: {
        values: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
        message: 'Invalid parcel status',
      },
      default: 'booked',
      required: true,
    },
  },
  {
    timestamps: true,
    collection: 'Parcel',
  }
);

export const Parcel = mongoose.model('Parcel', parcelSchema, 'Parcel');
