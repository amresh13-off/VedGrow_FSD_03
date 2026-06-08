const dotenv = require('dotenv');
dotenv.config();

const app = require('./src/app');
const connectDB = require('./src/config/db');
const { configureCloudinary } = require('./src/config/cloudinary');

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  configureCloudinary();

  app.listen(PORT, () => {
    console.log(`\n🚀 Server running in ${process.env.NODE_ENV || 'development'} mode`);
    console.log(`📡 Listening on http://localhost:${PORT}`);
  });
};

start();
