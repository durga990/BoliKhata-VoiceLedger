const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer ID is required'],
      index: true
    },
    customerName: {
      type: String,
      required: true,
      trim: true
    },
    // 'credit' = Udhaar given to customer (+ balance)
    // 'payment' = Payment received from customer (- balance)
    type: {
      type: String,
      enum: {
        values: ['credit', 'payment'],
        message: '{VALUE} is not a valid transaction type (use credit or payment)'
      },
      required: true,
      index: true
    },
    amount: {
      type: Number,
      required: [true, 'Transaction amount is required'],
      min: [0.01, 'Amount must be greater than zero']
    },
    balanceAfter: {
      type: Number,
      required: true
    },
    description: {
      type: String,
      default: '',
      trim: true
    },
    voiceRecordedText: {
      type: String,
      default: '',
      trim: true
    },
    language: {
      type: String,
      enum: ['hi', 'te', 'en'],
      default: 'hi'
    },
    date: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Compound index for querying recent transactions per customer
transactionSchema.index({ customerId: 1, date: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);
