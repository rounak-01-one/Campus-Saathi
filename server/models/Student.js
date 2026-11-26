const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true, unique: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    branch: { type: String, required: true },
    year: { type: Number, required: true, min: 1, max: 4 },
    semester: { type: Number, required: true, min: 1, max: 8 },
    section: { type: String, required: true },
    cgpa: { type: Number, default: 0.0, min: 0, max: 10 },
    sgpa: { type: Number, default: 0.0, min: 0, max: 10 },
    busRoute: { type: mongoose.Schema.Types.ObjectId, ref: 'BusRoute', default: null },
    hostelName: { type: String, default: '' },
    phone: { type: String, default: '' },
    avatar: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema);
