import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, minlength: 1, maxlength: 160 },
  body: { type: String, default: '', maxlength: 4000 },
  status: { type: String, enum: ['open', 'done'], default: 'open', required: true },
}, { timestamps: true });

noteSchema.index({ owner: 1, createdAt: -1, _id: -1 });

export const Note = mongoose.model('Note', noteSchema);
