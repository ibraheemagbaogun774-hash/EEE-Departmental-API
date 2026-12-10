
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

// STUDENT REGISTRATION
export const register = async (req, res) => {
  try {
    const {
      fullName,
      email,
      password,
      matricNumber,
      level,
    } = req.body;

    // Check required fields
    if (!fullName || !email || !password || !matricNumber || !level) {
      return res.status(400).json({
        message: 'Please provide all required fields.',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedMatric = matricNumber.trim();

    // Check whether email or matric number already exists
    const existingUser = await User.findOne({
      where: {
        email: normalizedEmail,
      },
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'Email is already registered.',
      });
    }

    const existingMatric = await User.findOne({
      where: {
        matricNumber: normalizedMatric,
      },
    });

    if (existingMatric) {
      return res.status(409).json({
        message: 'Matric number is already registered.',
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create student account
    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      matricNumber: normalizedMatric,
      level,
      role: 'student',
    });

    return res.status(201).json({
      message: 'Registration successful.',
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        matricNumber: user.matricNumber,
        level: user.level,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);

    return res.status(500).json({
      message: 'Something went wrong during registration.',
    });
  }
};


// USER LOGIN
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required.',
      });
    }

    const user = await User.findOne({
      where: {
        email: email.trim().toLowerCase(),
      },
    });

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    // Compare entered password with stored hash
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    // Generate JWT
    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || '1d',
      }
    );

    return res.status(200).json({
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        matricNumber: user.matricNumber,
        level: user.level,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);

    return res.status(500).json({
      message: 'Something went wrong during login.',
    });
  }
};
