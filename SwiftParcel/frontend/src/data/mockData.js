export const HUBS = [
  {
    _id: 'hub-amd-01',
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    _id: 'hub-srt-02',
    name: 'Surat South Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true,
  },
  {
    _id: 'hub-bdq-03',
    name: 'Vadodara Express Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    _id: 'hub-raj-04',
    name: 'Rajkot West Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: true,
  },
  {
    _id: 'hub-bom-05',
    name: 'Mumbai Metro Hub',
    city: 'Mumbai',
    pincode: '400001',
    isOperational: false,
  },
];

/**
 * Charge rule: ₹50 + ₹20 * weightKg; multiply by 1.5 for express; round to nearest rupee.
 */
export function calculateParcelCharge(weightKg, serviceType) {
  const weight = Number(weightKg);
  if (!Number.isFinite(weight) || weight <= 0) {
    return 0;
  }
  const base = 50 + 20 * weight;
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  return Math.round(base * multiplier);
}

export const INITIAL_PARCELS = [
  {
    trackingId: 'SP-2026-1041',
    originHubId: 'hub-amd-01',
    originHubName: 'Ahmedabad Central Hub',
    destinationCity: 'Surat',
    weightKg: 2,
    serviceType: 'express',
    charge: 135,
    status: 'booked',
  },
  {
    trackingId: 'SP-2026-1038',
    originHubId: 'hub-srt-02',
    originHubName: 'Surat South Hub',
    destinationCity: 'Vadodara',
    weightKg: 3.5,
    serviceType: 'standard',
    charge: 120,
    status: 'in-transit',
  },
  {
    trackingId: 'SP-2026-1032',
    originHubId: 'hub-bdq-03',
    originHubName: 'Vadodara Express Hub',
    destinationCity: 'Rajkot',
    weightKg: 1.5,
    serviceType: 'express',
    charge: 120,
    status: 'out-for-delivery',
  },
  {
    trackingId: 'SP-2026-1025',
    originHubId: 'hub-raj-04',
    originHubName: 'Rajkot West Hub',
    destinationCity: 'Ahmedabad',
    weightKg: 5,
    serviceType: 'standard',
    charge: 150,
    status: 'delivered',
  },
  {
    trackingId: 'SP-2026-1019',
    originHubId: 'hub-amd-01',
    originHubName: 'Ahmedabad Central Hub',
    destinationCity: 'Gandhinagar',
    weightKg: 1,
    serviceType: 'standard',
    charge: 70,
    status: 'cancelled',
  },
];
