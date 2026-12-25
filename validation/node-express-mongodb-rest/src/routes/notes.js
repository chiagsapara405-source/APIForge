import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { AppError } from '../errors.js';
import { authenticate, requireRole } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { Note } from '../models/note.js';

const router = Router();
const idSchema = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, 'Must be a MongoDB ObjectId') }).strict();
const createSchema = z.object({
  title: z.string().trim().min(1).max(160),
  body: z.string().max(4000).optional().default(''),
  status: z.enum(['open', 'done']).optional().default('open'),
}).strict();
const patchSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  body: z.string().max(4000).optional(),
  status: z.enum(['open', 'done']).optional(),
}).strict().refine((value) => Object.keys(value).length > 0, 'Provide at least one field');
const listSchema = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(['open', 'done']).optional(),
  q: z.string().trim().min(1).max(80).optional(),
  sort: z.enum(['newest', 'oldest']).default('newest'),
}).strict();

function ownerFilter(req) {
  return req.auth.role === 'admin' ? {} : { owner: req.auth.sub };
}

function responseData(note) {
  return {
    id: note.id ?? String(note._id),
    title: note.title,
    body: note.body,
    status: note.status,
    owner: String(note.owner),
    createdAt: note.createdAt,
    updatedAt: note.updatedAt,
  };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

router.use(authenticate);

router.post('/', validate(createSchema), async (req, res) => {
  const note = await Note.create({ ...req.validatedBody, owner: req.auth.sub });
  res.location(`/api/v1/notes/${note.id}`).status(201).json({ data: responseData(note) });
});

router.get('/', validate(listSchema, 'query'), async (req, res) => {
  const { page, limit, status, q, sort } = req.validatedQuery;
  const filter = ownerFilter(req);
  if (status) filter.status = status;
  if (q) filter.title = { $regex: escapeRegex(q), $options: 'i' };
  const direction = sort === 'oldest' ? 1 : -1;
  const [notes, total] = await Promise.all([
    Note.find(filter).sort({ createdAt: direction, _id: direction }).skip((page - 1) * limit).limit(limit).lean(),
    Note.countDocuments(filter),
  ]);
  res.json({ data: notes.map(responseData), pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

router.get('/:id', validate(idSchema, 'params'), async (req, res) => {
  const note = await Note.findOne({ _id: req.validatedParams.id, ...ownerFilter(req) });
  if (!note) throw new AppError(404, 'NOTE_NOT_FOUND', 'Note not found');
  res.json({ data: responseData(note) });
});

router.patch('/:id', validate(idSchema, 'params'), validate(patchSchema), async (req, res) => {
  const note = await Note.findOneAndUpdate(
    { _id: req.validatedParams.id, ...ownerFilter(req) },
    { $set: req.validatedBody },
    { new: true, runValidators: true },
  );
  if (!note) throw new AppError(404, 'NOTE_NOT_FOUND', 'Note not found');
  res.json({ data: responseData(note) });
});

router.delete('/:id', validate(idSchema, 'params'), async (req, res) => {
  const note = await Note.findOneAndDelete({ _id: req.validatedParams.id, ...ownerFilter(req) });
  if (!note) throw new AppError(404, 'NOTE_NOT_FOUND', 'Note not found');
  res.status(204).end();
});

router.get('/admin/all', requireRole('admin'), validate(listSchema, 'query'), async (req, res) => {
  const { page, limit } = req.validatedQuery;
  const [notes, total] = await Promise.all([
    Note.find().sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Note.countDocuments(),
  ]);
  res.json({ data: notes.map(responseData), pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

export { router as notesRouter, createSchema, patchSchema, listSchema };
