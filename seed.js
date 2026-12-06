// Run: npm run seed  (clears the database and inserts sample data)
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Item = require('./models/Item');
const Claim = require('./models/Claim');

const daysAgo = n => new Date(Date.now() - n * 86400000);

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany(), Item.deleteMany(), Claim.deleteMany()]);
  const [admin, student, other] = await User.insertMany([
    { name: 'Portal Admin', email: 'admin@sai.edu', password: await bcrypt.hash('Admin@123', 10), role: 'admin' },
    { name: 'Asha Student', email: 'student@sai.edu', password: await bcrypt.hash('Student@123', 10) },
    { name: 'Ravi Kumar', email: 'ravi@sai.edu', password: await bcrypt.hash('Student@123', 10) }
  ]);
  const items = await Item.insertMany([
    { title: 'Black Dell laptop bag', category: 'Bags', description: 'Black backpack with Dell logo, contains a charger.', location: 'Library', date: daysAgo(1), type: 'lost', reporter: student._id },
    { title: 'Casio scientific calculator', category: 'Electronics', description: 'FX-991EX, name written inside the cover.', location: 'Block A', date: daysAgo(2), type: 'found', reporter: other._id },
    { title: 'Student ID card', category: 'ID & Cards', description: 'Sai University ID card, B.Tech CSE.', location: 'Cafeteria', date: daysAgo(3), type: 'found', reporter: other._id },
    { title: 'Blue water bottle', category: 'Accessories', description: 'Milton steel bottle with a dent on the side.', location: 'Sports Ground', date: daysAgo(4), type: 'lost', reporter: student._id },
    { title: 'Hostel room keys', category: 'Keys', description: 'Three keys on a red keychain.', location: 'Hostel Block B', date: daysAgo(5), type: 'lost', reporter: other._id },
    { title: 'Grey hoodie', category: 'Clothing', description: 'Grey zip hoodie, size M.', location: 'Auditorium', date: daysAgo(6), type: 'found', reporter: student._id },
    { title: 'Wireless earbuds', category: 'Electronics', description: 'White earbuds in a charging case.', location: 'Block B', date: daysAgo(7), type: 'lost', reporter: other._id },
    { title: 'Data Structures textbook', category: 'Books & Stationery', description: 'Thick textbook with yellow sticky notes.', location: 'Library', date: daysAgo(8), type: 'found', reporter: student._id },
    { title: 'Prescription glasses', category: 'Accessories', description: 'Black rectangular frame in a brown case.', location: 'Block C', date: daysAgo(9), type: 'lost', reporter: student._id },
    { title: 'Silver wrist watch', category: 'Accessories', description: 'Analog watch with a leather strap.', location: 'Gym', date: daysAgo(10), type: 'found', reporter: other._id },
    { title: 'Black umbrella', category: 'Other', description: 'Foldable umbrella with a wooden handle.', location: 'Main Gate', date: daysAgo(11), type: 'found', reporter: admin._id },
    { title: 'Pen drive 32GB', category: 'Electronics', description: 'SanDisk red pen drive with project files.', location: 'Computer Lab', date: daysAgo(12), type: 'lost', reporter: other._id }
  ]);
  await Claim.insertMany([
    { item: items[1]._id, claimant: student._id, message: 'It is mine, my name is on the inside cover.' },
    { item: items[0]._id, claimant: other._id, message: 'I found a similar bag, can I verify the contents?' }
  ]);
  console.log(`Seeded ${items.length} items.\nAdmin: admin@sai.edu / Admin@123\nUser:  student@sai.edu / Student@123`);
  await mongoose.disconnect();
})();
