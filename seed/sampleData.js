require('dotenv').config();
const mongoose = require('mongoose');
const Customer = require('../models/Customer');
const Transaction = require('../models/Transaction');

const sampleCustomers = [
  {
    name: 'Ramesh Kumar',
    phone: '9876543210',
    currentBalance: 750,
    totalCreditGiven: 1250,
    totalPaymentReceived: 500,
    languagePreference: 'hi',
    notes: 'Regular customer for monthly groceries'
  },
  {
    name: 'Suresh Patel',
    phone: '9848012345',
    currentBalance: 200,
    totalCreditGiven: 700,
    totalPaymentReceived: 500,
    languagePreference: 'hi',
    notes: 'Dairy & snacks daily'
  },
  {
    name: 'Venkatesh Rao',
    phone: '9988776655',
    currentBalance: 1200,
    totalCreditGiven: 2000,
    totalPaymentReceived: 800,
    languagePreference: 'te',
    notes: 'Rice bags and oil tins'
  },
  {
    name: 'Priya Sharma',
    phone: '9123456780',
    currentBalance: 0,
    totalCreditGiven: 450,
    totalPaymentReceived: 450,
    languagePreference: 'en',
    notes: 'Paid in full via UPI'
  },
  {
    name: 'Ramu',
    phone: '9876501234',
    currentBalance: 500,
    totalCreditGiven: 500,
    totalPaymentReceived: 0,
    languagePreference: 'te',
    notes: 'Kirana customer - monthly buyer'
  }
];

async function seed() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/bolikhata';
  try {
    console.log('Connecting to MongoDB for seeding:', uri);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log('MongoDB Connected. Clearing existing collections...');

    await Customer.deleteMany({});
    await Transaction.deleteMany({});

    console.log('Inserting sample customers...');
    const createdCustomers = await Customer.insertMany(sampleCustomers);
    console.log(`Inserted ${createdCustomers.length} customers.`);

    // Insert sample transactions
    const ramesh = createdCustomers.find(c => c.name === 'Ramesh Kumar');
    const suresh = createdCustomers.find(c => c.name === 'Suresh Patel');
    const venkatesh = createdCustomers.find(c => c.name === 'Venkatesh Rao');

    const sampleTransactions = [
      {
        customerId: ramesh._id,
        customerName: ramesh.name,
        type: 'credit',
        amount: 1000,
        balanceAfter: 1000,
        description: 'Atta, Daal, Mustard Oil udhaar',
        voiceRecordedText: 'Ramesh ki 1000 rupaye udhaar likho',
        language: 'hi',
        date: new Date(Date.now() - 6 * 86400000)
      },
      {
        customerId: ramesh._id,
        customerName: ramesh.name,
        type: 'payment',
        amount: 500,
        balanceAfter: 500,
        description: 'Cash payment received',
        voiceRecordedText: 'Ramesh ne 500 rupaye diye',
        language: 'hi',
        date: new Date(Date.now() - 4 * 86400000)
      },
      {
        customerId: ramesh._id,
        customerName: ramesh.name,
        type: 'credit',
        amount: 250,
        balanceAfter: 750,
        description: 'Biscuits and Tea powder',
        voiceRecordedText: 'Ramesh ki 250 rupaye udhaar likho',
        language: 'hi',
        date: new Date()
      },
      {
        customerId: suresh._id,
        customerName: suresh.name,
        type: 'credit',
        amount: 700,
        balanceAfter: 700,
        description: 'Grocery items',
        voiceRecordedText: 'Suresh ki 700 udhaar',
        language: 'hi',
        date: new Date(Date.now() - 2 * 86400000)
      },
      {
        customerId: suresh._id,
        customerName: suresh.name,
        type: 'payment',
        amount: 500,
        balanceAfter: 200,
        description: 'UPI payment received',
        voiceRecordedText: 'Suresh ne 500 rupaye diye',
        language: 'hi',
        date: new Date()
      },
      {
        customerId: venkatesh._id,
        customerName: venkatesh.name,
        type: 'credit',
        amount: 1200,
        balanceAfter: 1200,
        description: 'Rice bag 25kg udhaar',
        voiceRecordedText: 'Venkatesh ki 1200 rupayala udhaar rayi',
        language: 'te',
        date: new Date()
      }
    ];

    await Transaction.insertMany(sampleTransactions);
    console.log(`Inserted ${sampleTransactions.length} sample transactions.`);
    console.log('✅ Seeding completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  seed();
}

module.exports = { sampleCustomers };
