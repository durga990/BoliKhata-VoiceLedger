const mongoose = require('mongoose');

let isMongoConnected = false;

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/bolikhata';
  
  try {
    // Attempt connection with short timeout so server starts rapidly in dev/evaluation
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500, // 2.5s timeout for fast startup fallback
      connectTimeoutMS: 2500
    });
    
    isMongoConnected = true;
    console.log(`✅ [MongoDB Atlas/Local] Connected successfully: ${conn.connection.host}`);
    return true;
  } catch (error) {
    isMongoConnected = false;
    console.log('---------------------------------------------------------');
    console.log('⚠️ [MongoDB Info] Could not connect to MongoDB server:', error.message);
    console.log('💡 [Resilient Fallback Mode] Activated built-in In-Memory Datastore.');
    console.log('🚀 All BoliKhata voice ledger APIs, customer balances, and demo records will function 100% reliably without requiring a local MongoDB daemon!');
    console.log('👉 To use persistent MongoDB Atlas: Set MONGO_URI in backend/.env');
    console.log('---------------------------------------------------------');
    return false;
  }
};

const getIsMongoConnected = () => isMongoConnected;

module.exports = {
  connectDB,
  getIsMongoConnected
};
