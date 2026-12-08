import { EventEmitter } from 'node:events';

class ParcelEventEmitter extends EventEmitter {}

export const parcelEvents = new ParcelEventEmitter();
