import { INITIAL_PARCELS } from '../data/mockData.js';

const PARCELS_STORAGE_KEY = 'swiftparcel_demo_parcels';

export function getStoredParcels() {
  try {
    const raw = localStorage.getItem(PARCELS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(PARCELS_STORAGE_KEY, JSON.stringify(INITIAL_PARCELS));
      return INITIAL_PARCELS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_PARCELS;
  } catch {
    return INITIAL_PARCELS;
  }
}

export function saveStoredParcels(parcels) {
  try {
    localStorage.setItem(PARCELS_STORAGE_KEY, JSON.stringify(parcels));
  } catch {
    // Ignore storage errors
  }
}

export function addStoredParcel(parcel) {
  const current = getStoredParcels();
  const next = [parcel, ...current];
  saveStoredParcels(next);
  return next;
}

export function updateStoredParcelStatus(trackingId, nextStatus) {
  const current = getStoredParcels();
  const next = current.map((parcel) =>
    parcel.trackingId === trackingId ? { ...parcel, status: nextStatus } : parcel
  );
  saveStoredParcels(next);
  return next;
}
