const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  subjectCode: { type: String, required: true, unique: true, uppercase: true },
  subjectName: { type: String, required: true, trim: true },
  branch: { type: String, required: true },
  semester: { type: Number, required: true, min: 1, max: 8 },
  credits: { type: Number, default: 3 },
  facultyName: { type: String, default: '' },
});

module.exports = mongoose.model('Subject', subjectSchema);
