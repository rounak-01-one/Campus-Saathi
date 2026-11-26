const mongoose = require('mongoose');

const marksSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  examType: {
    type: String,
    enum: ['Internal 1', 'Internal 2', 'Assignment', 'External', 'Final'],
    required: true,
  },
  marksObtained: { type: Number, required: true, min: 0 },
  maximumMarks: { type: Number, required: true, min: 1 },
  semester: { type: Number, required: true },
});

marksSchema.index({ studentId: 1, subjectId: 1, examType: 1 }, { unique: true });

module.exports = mongoose.model('Marks', marksSchema);
