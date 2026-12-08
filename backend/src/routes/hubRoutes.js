import express from 'express';
import { Hub } from '../models/Hub.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const filter = req.query.all === 'true' ? {} : { isOperational: true };
    const hubs = await Hub.find(filter).sort({ name: 1 });
    return res.json({ hubs });
  } catch (err) {
    return next(err);
  }
});

export default router;
