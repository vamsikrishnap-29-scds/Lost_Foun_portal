const mongoose = require('mongoose');
const CATEGORIES = ['Electronics', 'Books & Stationery', 'ID & Cards', 'Clothing', 'Accessories', 'Keys', 'Bags', 'Other'];
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  category: { type: String, required: true, enum: CATEGORIES },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  location: { type: String, required: true, trim: true, maxlength: 100 },
  date: { type: Date, required: true },
  type: { type: String, required: true, enum: ['lost', 'found'] },
  imageUrl: { type: String },
  status: { type: String, enum: ['open', 'returned', 'closed'], default: 'open' },
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
const Item = mongoose.model('Item', schema);
Item.CATEGORIES = CATEGORIES;
module.exports = Item;
