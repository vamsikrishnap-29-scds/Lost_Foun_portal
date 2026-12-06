const router = require('express').Router();
const mongoose = require('mongoose');
const Claim = require('../models/Claim');
const Item = require('../models/Item');
const { auth, wrap, httpError } = require('../middleware/auth');

router.post('/', auth, wrap(async (req, res) => {
  const { itemId } = req.body;
  if (!mongoose.isValidObjectId(itemId)) throw httpError(400, 'Valid itemId is required');
  const item = await Item.findById(itemId);
  if (!item) throw httpError(404, 'Item not found');
  if (item.status !== 'open') throw httpError(400, 'This item is no longer open for claims');
  if (String(item.reporter) === String(req.user._id)) throw httpError(400, 'You cannot claim your own listing');
  if (await Claim.findOne({ item: item._id, claimant: req.user._id })) throw httpError(409, 'You have already submitted a claim for this item');
  const claim = await Claim.create({ item: item._id, claimant: req.user._id, message: String(req.body.message || '') });
  res.status(201).json({ claim });
}));

router.get('/mine', auth, wrap(async (req, res) => {
  res.json({ claims: await Claim.find({ claimant: req.user._id }).sort('-createdAt').populate('item', 'title type status') });
}));

router.get('/received', auth, wrap(async (req, res) => {
  const ids = (await Item.find({ reporter: req.user._id }).select('_id')).map(i => i._id);
  res.json({ claims: await Claim.find({ item: { $in: ids } }).sort('-createdAt')
    .populate('item', 'title type').populate('claimant', 'name email') });
}));

// Approve / reject (listing owner or admin)
router.patch('/:id', auth, wrap(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(400, 'Invalid claim id');
  const { status } = req.body;
  if (!['approved', 'rejected'].includes(status)) throw httpError(400, 'Status must be approved or rejected');
  const claim = await Claim.findById(req.params.id);
  if (!claim) throw httpError(404, 'Claim not found');
  const item = await Item.findById(claim.item);
  if (!item) throw httpError(404, 'Item no longer exists');
  if (String(item.reporter) !== String(req.user._id) && req.user.role !== 'admin')
    throw httpError(403, 'Only the listing owner or an admin can review claims');
  if (claim.status !== 'pending') throw httpError(400, 'This claim has already been reviewed');
  claim.status = status;
  await claim.save();
  if (status === 'approved') {
    item.status = 'returned';
    await item.save();
    await Claim.updateMany({ item: item._id, _id: { $ne: claim._id }, status: 'pending' }, { status: 'rejected' });
  }
  res.json({ claim });
}));

module.exports = router;
