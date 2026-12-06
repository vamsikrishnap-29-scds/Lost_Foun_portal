const router = require('express').Router();
const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { auth, adminOnly, wrap } = require('../middleware/auth');

router.use(auth, adminOnly);

router.get('/stats', wrap(async (req, res) => {
  const [users, total, lost, found, open, returned, pending, approved, rejected, byCategory] = await Promise.all([
    User.countDocuments(), Item.countDocuments(),
    Item.countDocuments({ type: 'lost' }), Item.countDocuments({ type: 'found' }),
    Item.countDocuments({ status: 'open' }), Item.countDocuments({ status: 'returned' }),
    Claim.countDocuments({ status: 'pending' }), Claim.countDocuments({ status: 'approved' }),
    Claim.countDocuments({ status: 'rejected' }),
    Item.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }])
  ]);
  res.json({ users, items: { total, lost, found, open, returned }, claims: { pending, approved, rejected }, byCategory });
}));

router.get('/claims', wrap(async (req, res) => {
  res.json({ claims: await Claim.find().sort('-createdAt').populate('item', 'title type').populate('claimant', 'name email') });
}));

module.exports = router;
