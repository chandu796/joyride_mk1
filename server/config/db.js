const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/joyride_mk1';
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`⚠️ Warning: Local MongoDB connection failed (${error.message}).`);
    console.warn(`   Make sure MongoDB is running on port 27017 or set MONGODB_URI.`);
  }
};

module.exports = { connectDB };
