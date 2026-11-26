require('../models'); // Register all models for populate
const User = require('../models/User');
const Student = require('../models/Student');
const generateToken = require('../utils/generateToken');

// @desc    Register a new student
// @route   POST /api/auth/register
// @access  Public (Strictly student role only — privilege elevation defense)
const register = async (req, res, next) => {
  try {
    const { name, email, password, branch, year, semester, section, phone } = req.body;

    // Basic validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    // Generate unique student ID code (e.g., CS20241234)
    const branchPrefix = (branch || 'CS').toUpperCase().slice(0, 2);
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const generatedStudentId = `${branchPrefix}${new Date().getFullYear()}${randomSuffix}`;

    // SECURITY: strictly force 'student' role. Ignore any role or isAdmin from req.body
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash: password, // pre-save hook in User model hashes this
      role: 'student',
    });

    // Create linked student profile
    const student = await Student.create({
      studentId: generatedStudentId,
      userId: user._id,
      name: user.name,
      email: user.email,
      branch: branch || 'CSE',
      year: Number(year) || 1,
      semester: Number(semester) || 1,
      section: (section || 'A').toUpperCase(),
      phone: phone || '',
      cgpa: 0.0,
      sgpa: 0.0,
    });

    // Link student profile back to user
    user.studentId = student._id;
    await user.save();

    // Generate JWT token
    const token = generateToken(user._id, user.role);

    res.status(201).json({
      success: true,
      message: 'Registration successful! Welcome to CampusSaathi.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentProfile: student,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    // Auto-seed if database is completely empty (e.g. fresh Vercel / MongoDB Atlas deployment)
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('🌱 Empty database detected in login handler. Running auto-seeder...');
      try {
        const seed = require('../seed/seedData');
        await seed();
      } catch (seedErr) {
        console.error('Auto-seed attempt failed:', seedErr.message);
      }
    }

    // Find user and explicitly select passwordHash (which is select: false by default)
    const user = await User.findOne({ email: email.toLowerCase().trim() })
      .select('+passwordHash')
      .populate('studentId');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Verify password using bcrypt method on model
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Generate JWT
    const token = generateToken(user._id, user.role);

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentProfile: user.studentId || null,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current authenticated user profile
// @route   GET /api/auth/me
// @access  Private (JWT protected)
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'studentId',
      populate: { path: 'busRoute', select: 'routeName routeNumber startTime returnTime' },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentProfile: user.studentId || null,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user password
// @route   PUT /api/auth/update-password
// @access  Private
const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both current and new passwords.',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.',
      });
    }

    const user = await User.findById(req.user._id).select('+passwordHash');
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    user.passwordHash = newPassword; // pre-save hook will hash
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update student profile details (phone, hostelName, name)
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, hostelName } = req.body;

    if (name) {
      await User.findByIdAndUpdate(req.user._id, { name: name.trim() });
    }

    if (req.user.studentId) {
      const updateData = {};
      if (phone !== undefined) updateData.phone = phone.trim();
      if (hostelName !== undefined) updateData.hostelName = hostelName.trim();
      if (name) updateData.name = name.trim();

      await Student.findByIdAndUpdate(req.user.studentId, updateData, { new: true });
    }

    const updatedUser = await User.findById(req.user._id).populate({
      path: 'studentId',
      populate: { path: 'busRoute', select: 'routeName routeNumber startTime returnTime' },
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        studentProfile: updatedUser.studentId || null,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updatePassword,
  updateProfile,
};
