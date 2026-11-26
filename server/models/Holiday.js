const mongoose = require('mongoose');

const holidaySchema = new mongoose.Schema({
  date: { type: Date, required: true, unique: true },
  name: { type: String, required: true, trim: true },
  holidayType: {
    type: String,
    enum: ['National', 'Gazetted', 'Academic', 'Observance', 'College'],
    default: 'Gazetted',
  },
  description: { type: String, default: '' },
});

module.exports = mongoose.model('Holiday', holidaySchema);
