require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const Product = require('../src/models/Product');

const main = async () => {
  await connectDB();
  const result = await Product.deleteMany({
    name: { $in: ['JavaScript: The Good Parts', "System Design Interview \u2014 An Insider's Guide"] }
  });
  console.log('Deleted:', result.deletedCount);
  await mongoose.disconnect();
  process.exit(0);
};

main().catch(err => { console.error(err); process.exit(1); });
