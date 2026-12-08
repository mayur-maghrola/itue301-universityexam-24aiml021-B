import bcrypt from 'bcryptjs';
import express from 'express';
import jwt from 'jsonwebtoken';
import { authGuard } from '../middleware/authGuard.js';
import { Customer } from '../models/Customer.js';

const router = express.Router();

function signToken(customer) {
  const secret = process.env.JWT_SECRET || 'swiftparcel_exam_jwt_secret_2026';
  return jwt.sign(
    {
      id: customer._id.toString(),
      email: customer.email,
      role: customer.role,
      name: customer.name,
    },
    secret,
    { expiresIn: '7d' }
  );
}

function sanitizeCustomer(customer) {
  return {
    _id: customer._id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    role: customer.role,
  };
}

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone, role } = req.body;
    if (!password || String(password).length < 6) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 6 characters' });
    }

    const existing = await Customer.findOne({ email: String(email || '').toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);
    const customer = await Customer.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: role || 'customer',
    });

    const token = signToken(customer);
    return res.status(201).json({
      customer: sanitizeCustomer(customer),
      token,
      role: customer.role,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const customer = await Customer.findOne({
      email: String(email).toLowerCase().trim(),
    });
    if (!customer) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(String(password), customer.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(customer);
    return res.json({
      customer: sanitizeCustomer(customer),
      token,
      role: customer.role,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', authGuard, async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.user._id).select('-password');
    if (!customer) {
      return res.status(404).json({ message: 'Account not found' });
    }
    return res.json({ customer });
  } catch (err) {
    return next(err);
  }
});

export default router;
