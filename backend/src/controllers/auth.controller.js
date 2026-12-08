const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const AppError = require('../utils/AppError');

const signToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
};

const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!password || String(password).length < 6) {
      return next(new AppError('Password must be at least 6 characters long', 400));
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);

    // Always assign 'customer' role on public registration
    const customer = await Customer.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: 'customer',
    });

    const token = signToken(customer);

    res.status(201).json({
      success: true,
      token,
      user: customer.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError('Email and password are required', 400));
    }

    const customer = await Customer.findOne({
      email: String(email).toLowerCase().trim(),
    }).select('+password');

    if (!customer || !(await bcrypt.compare(String(password), customer.password))) {
      return next(new AppError('Invalid email or password', 401));
    }

    const token = signToken(customer);

    res.status(200).json({
      success: true,
      token,
      user: customer.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await Customer.findById(req.user.id);
    if (!user) {
      return next(new AppError('User not found', 404));
    }
    res.status(200).json({
      success: true,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe };
