import bcrypt from 'bcryptjs';
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { Customer } from './models/Customer.js';
import { Hub } from './models/Hub.js';
import { Parcel } from './models/Parcel.js';

const DEFAULT_HUBS = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat South Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true,
  },
  {
    name: 'Vadodara Express Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Rajkot West Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: true,
  },
  {
    name: 'Mumbai Metro Hub',
    city: 'Mumbai',
    pincode: '400001',
    isOperational: false,
  },
];

export async function ensureSeedData() {
  const hubCount = await Hub.countDocuments();
  let hubs;
  if (hubCount === 0) {
    hubs = await Hub.insertMany(DEFAULT_HUBS);
    console.log(`Seeded ${hubs.length} hubs in Hub collection`);
  } else {
    hubs = await Hub.find();
  }

  const customerCount = await Customer.countDocuments();
  let demoCustomer;
  if (customerCount === 0) {
    const [customerHash, agentHash, adminHash] = await Promise.all([
      bcrypt.hash('Customer@123', 10),
      bcrypt.hash('Agent@123', 10),
      bcrypt.hash('Admin@123', 10),
    ]);

    const createdUsers = await Customer.insertMany([
      {
        name: 'Aarav Patel',
        email: 'customer@swiftparcel.in',
        password: customerHash,
        phone: '9876543210',
        role: 'customer',
      },
      {
        name: 'Riya Shah',
        email: 'agent@swiftparcel.in',
        password: agentHash,
        phone: '9876543211',
        role: 'agent',
      },
      {
        name: 'Kabir Mehta',
        email: 'admin@swiftparcel.in',
        password: adminHash,
        phone: '9876543212',
        role: 'admin',
      },
    ]);
    demoCustomer = createdUsers[0];
    console.log(`Seeded ${createdUsers.length} users in Customer collection`);
  } else {
    demoCustomer = await Customer.findOne({ role: 'customer' });
  }

  const parcelCount = await Parcel.countDocuments();
  if (parcelCount === 0 && demoCustomer && hubs.length >= 4) {
    const sampleParcels = [
      {
        trackingId: 'SP-2026-1041',
        customerId: demoCustomer._id,
        originHubId: hubs[0]._id,
        destinationCity: 'Surat',
        weightKg: 2,
        serviceType: 'express',
        charge: 135,
        status: 'booked',
      },
      {
        trackingId: 'SP-2026-1038',
        customerId: demoCustomer._id,
        originHubId: hubs[1]._id,
        destinationCity: 'Vadodara',
        weightKg: 3.5,
        serviceType: 'standard',
        charge: 120,
        status: 'in-transit',
      },
      {
        trackingId: 'SP-2026-1032',
        customerId: demoCustomer._id,
        originHubId: hubs[2]._id,
        destinationCity: 'Rajkot',
        weightKg: 1.5,
        serviceType: 'express',
        charge: 120,
        status: 'out-for-delivery',
      },
      {
        trackingId: 'SP-2026-1025',
        customerId: demoCustomer._id,
        originHubId: hubs[3]._id,
        destinationCity: 'Ahmedabad',
        weightKg: 5,
        serviceType: 'standard',
        charge: 150,
        status: 'delivered',
      },
      {
        trackingId: 'SP-2026-1019',
        customerId: demoCustomer._id,
        originHubId: hubs[0]._id,
        destinationCity: 'Gandhinagar',
        weightKg: 1,
        serviceType: 'standard',
        charge: 70,
        status: 'cancelled',
      },
    ];
    await Parcel.insertMany(sampleParcels);
    console.log(`Seeded ${sampleParcels.length} parcels in Parcel collection`);
  }
}

// Allow running directly via `npm run seed`
const isDirectRun =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop());

if (isDirectRun) {
  connectDB()
    .then(() => ensureSeedData())
    .then(() => {
      console.log('Seed completed successfully.');
      return mongoose.disconnect();
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
