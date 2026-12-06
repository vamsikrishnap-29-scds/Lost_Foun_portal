const router = require('express').Router();
const mongoose = require('mongoose');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const upload = require('../middleware/upload');
const { auth, wrap, httpError } = require('../middleware/auth');

const esc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const FIELDS = ['title', 'category', 'description', 'location', 'date', 'type'];

router.param('id', (req, res, next, id) =>
  mongoose.isValidObjectId(id) ? next() : next(httpError(400, 'Invalid item id')));

// List + search + filters + date sorting + pagination
router.get('/', wrap(async (req, res) => {
  const { q, category, location, type, status, sort } = req.query;
  const filter = {};
  if (q) { const r = new RegExp(esc(String(q).slice(0, 50)), 'i'); filter.$or = [{ title: r }, { description: r }]; }
  if (Item.CATEGORIES.includes(category)) filter.category = category;
  if (location) filter.location = new RegExp(esc(String(location).slice(0, 50)), 'i');
  if (['lost', 'found'].includes(type)) filter.type = type;
  if (['open', 'returned', 'closed'].includes(status)) filter.status = status;
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 12));
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const order = sort === 'oldest' ? { date: 1 } : { date: -1, createdAt: -1 };
  const [items, total] = await Promise.all([
    Item.find(filter).sort(order).skip((page - 1) * limit).limit(limit).populate('reporter', 'name'),
    Item.countDocuments(filter)
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) || 1 });
}));

router.get('/mine', auth, wrap(async (req, res) => {
  res.json({ items: await Item.find({ reporter: req.user._id }).sort('-createdAt') });
}));

// Custom feature: duplicate-item alert
router.get('/similar', wrap(async (req, res) => {
  const words = String(req.query.title || '').toLowerCase().split(/\W+/).filter(w => w.length > 2).slice(0, 5);
  if (!words.length || !Item.CATEGORIES.includes(req.query.category)) return res.json({ items: [] });
  const items = await Item.find({
    status: 'open', category: req.query.category,
    title: new RegExp(words.map(esc).join('|'), 'i')
  }).sort('-createdAt').limit(5).select('title type location date');
  res.json({ items });
}));

router.get('/:id', wrap(async (req, res) => {
  const item = await Item.findById(req.params.id).populate('reporter', 'name');
  if (!item) throw httpError(404, 'Item not found');
  res.json({ item });
}));

router.post('/', auth, upload.single('image'), wrap(async (req, res) => {
  const data = {};
  FIELDS.forEach(f => { if (req.body[f] !== undefined) data[f] = String(req.body[f]); });
  if (data.date && new Date(data.date) > new Date()) throw httpError(400, 'Date cannot be in the future');
  if (req.file) data.imageUrl = '/uploads/' + req.file.filename;
  const item = await Item.create({ ...data, reporter: req.user._id });
  res.status(201).json({ item });
}));

router.put('/:id', auth, wrap(async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) throw httpError(404, 'Item not found');
  if (String(item.reporter) !== String(req.user._id) && req.user.role !== 'admin')
    throw httpError(403, 'You can only edit your own listings');
  [...FIELDS, 'status'].forEach(f => { if (req.body[f] !== undefined) item[f] = String(req.body[f]); });
  await item.save();
  res.json({ item });
}));

router.delete('/:id', auth, wrap(async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) throw httpError(404, 'Item not found');
  if (String(item.reporter) !== String(req.user._id) && req.user.role !== 'admin')
    throw httpError(403, 'You can only delete your own listings');
  await Promise.all([item.deleteOne(), Claim.deleteMany({ item: item._id })]);
  res.json({ message: 'Item deleted' });
}));

module.exports = router;
