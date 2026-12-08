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
    },
    secret,
    { expiresIn: '1h' }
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
    const { name, email, password, phone } = req.body || {};
    if (!password || String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters',
      });
    }

    const normalizedEmail = String(email || '').toLowerCase().trim();
    const existing = await Customer.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered',
      });
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);
    // Role is always forced to 'customer' regardless of any role field in req.body
    const customer = await Customer.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      phone,
      role: 'customer',
    });

    const token = signToken(customer);
    return res.status(201).json({
      success: true,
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
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const customer = await Customer.findOne({
      email: String(email).toLowerCase().trim(),
    }).select('+password');
    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const isMatch = await bcrypt.compare(String(password), customer.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = signToken(customer);
    return res.status(200).json({
      success: true,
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
    const customer = await Customer.findById(req.user.id).select('-password');
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Account not found',
      });
    }
    return res.status(200).json({
      success: true,
      customer,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
