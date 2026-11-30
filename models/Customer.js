const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      index: true
    },
    phone: {
      type: String,
      trim: true,
      default: ''
    },
    // Positive balance = Udhaar / Customer owes shopkeeper money
    // Zero = All clear / Hisaab barabar
    // Negative balance = Advance payment / Shopkeeper owes customer
    currentBalance: {
      type: Number,
      default: 0
    },
    totalCreditGiven: {
      type: Number,
      default: 0
    },
    totalPaymentReceived: {
      type: Number,
      default: 0
    },
    languagePreference: {
      type: String,
      enum: ['hi', 'te', 'en'],
      default: 'hi'
    },
    notes: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Virtual index for searching
customerSchema.index({ name: 'text', phone: 'text' });

module.exports = mongoose.model('Customer', customerSchema);
