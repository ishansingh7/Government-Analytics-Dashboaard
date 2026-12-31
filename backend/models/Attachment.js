const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  owner: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
  mime: { type: String, required: true },
  data: { type: Buffer, required: true, select: false },
}, { timestamps: true });

module.exports = mongoose.model('Attachment', schema);
