const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    resourceType: {
      type: String,
      enum: ['Notes', 'Syllabus', 'Question Paper', 'Book', 'Video', 'Code', 'Other'],
      required: true,
    },
    url: { type: String, required: true },
    branch: { type: String, required: true },
    semester: { type: Number, required: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', default: null },
    tags: { type: [String], default: [] },
    uploadedBy: { type: String, default: 'Admin' },
  },
  { timestamps: true }
);

resourceSchema.index({ branch: 1, semester: 1 });

module.exports = mongoose.model('Resource', resourceSchema);
