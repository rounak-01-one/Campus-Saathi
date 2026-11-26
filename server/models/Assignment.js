const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema(
  {
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    dueDate: { type: Date, required: true },
    targetBranch: { type: String, required: true },
    targetSection: { type: String, required: true },
    targetSemester: { type: Number, required: true },
    maxMarks: { type: Number, default: 10 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Assignment', assignmentSchema);
