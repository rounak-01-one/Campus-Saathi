const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema({
  dayOfWeek: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    required: true,
  },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  facultyName: { type: String, required: true },
  room: { type: String, required: true },
  branch: { type: String, required: true },
  section: { type: String, required: true },
  semester: { type: Number, required: true },
});

timetableSchema.index({ branch: 1, section: 1, semester: 1, dayOfWeek: 1 });

module.exports = mongoose.model('Timetable', timetableSchema);
