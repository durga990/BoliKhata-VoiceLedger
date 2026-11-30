const Customer = require('../models/Customer');
const Transaction = require('../models/Transaction');
const memoryStore = require('../services/memoryStore');
const { getIsMongoConnected } = require('../config/db');

// @desc    Get all customers with search and balance filter
// @route   GET /api/customers
exports.getCustomers = async (req, res) => {
  try {
    const { search = '', filter = 'all' } = req.query;

    if (!getIsMongoConnected()) {
      const customers = memoryStore.getCustomers(search, filter);
      return res.json({ success: true, count: customers.length, data: customers });
    }

    let query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    if (filter === 'due') {
      query.currentBalance = { $gt: 0 };
    } else if (filter === 'clear') {
      query.currentBalance = 0;
    } else if (filter === 'advance') {
      query.currentBalance = { $lt: 0 };
    }

    const customers = await Customer.find(query).sort({ updatedAt: -1 });
    res.json({ success: true, count: customers.length, data: customers });
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({ success: false, message: 'Server error fetching customers', error: error.message });
  }
};

// @desc    Get single customer by ID
// @route   GET /api/customers/:id
exports.getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!getIsMongoConnected()) {
      const customer = memoryStore.getCustomerById(id);
      if (!customer) {
        return res.status(404).json({ success: false, message: 'Customer not found' });
      }
      return res.json({ success: true, data: customer });
    }

    const customer = await Customer.findById(id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    res.json({ success: true, data: customer });
  } catch (error) {
    console.error('Error fetching customer by id:', error);
    res.status(500).json({ success: false, message: 'Server error fetching customer', error: error.message });
  }
};

// @desc    Create new customer
// @route   POST /api/customers
exports.createCustomer = async (req, res) => {
  try {
    const { name, phone = '', initialBalance = 0, languagePreference = 'hi', notes = '' } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Customer name is required' });
    }

    const initBal = Number(initialBalance) || 0;

    if (!getIsMongoConnected()) {
      const customer = memoryStore.createCustomer({
        name,
        phone,
        initialBalance: initBal,
        languagePreference,
        notes
      });
      return res.status(201).json({ success: true, data: customer });
    }

    const newCustomer = new Customer({
      name: name.trim(),
      phone: phone ? phone.trim() : '',
      currentBalance: initBal,
      totalCreditGiven: initBal > 0 ? initBal : 0,
      totalPaymentReceived: 0,
      languagePreference,
      notes
    });

    const saved = await newCustomer.save();
    res.status(201).json({ success: true, data: saved });
  } catch (error) {
    console.error('Error creating customer:', error);
    res.status(500).json({ success: false, message: 'Server error creating customer', error: error.message });
  }
};

// @desc    Update customer
// @route   PUT /api/customers/:id
exports.updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, languagePreference, notes } = req.body;

    if (!getIsMongoConnected()) {
      const updated = memoryStore.updateCustomer(id, { name, phone, languagePreference, notes });
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Customer not found' });
      }
      return res.json({ success: true, data: updated });
    }

    const customer = await Customer.findByIdAndUpdate(
      id,
      { $set: { name, phone, languagePreference, notes } },
      { new: true, runValidators: true }
    );

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    res.json({ success: true, data: customer });
  } catch (error) {
    console.error('Error updating customer:', error);
    res.status(500).json({ success: false, message: 'Server error updating customer', error: error.message });
  }
};

// @desc    Delete customer and associated transactions
// @route   DELETE /api/customers/:id
exports.deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    if (!getIsMongoConnected()) {
      const success = memoryStore.deleteCustomer(id);
      if (!success) {
        return res.status(404).json({ success: false, message: 'Customer not found' });
      }
      return res.json({ success: true, message: 'Customer deleted successfully' });
    }

    const customer = await Customer.findByIdAndDelete(id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    // Also remove transactions
    await Transaction.deleteMany({ customerId: id });

    res.json({ success: true, message: 'Customer and transactions deleted successfully' });
  } catch (error) {
    console.error('Error deleting customer:', error);
    res.status(500).json({ success: false, message: 'Server error deleting customer', error: error.message });
  }
};

// @desc    Get ledger transactions for a customer
// @route   GET /api/customers/:id/transactions
exports.getCustomerTransactions = async (req, res) => {
  try {
    const { id } = req.params;

    if (!getIsMongoConnected()) {
      const customer = memoryStore.getCustomerById(id);
      if (!customer) {
        return res.status(404).json({ success: false, message: 'Customer not found' });
      }
      const transactions = memoryStore.getTransactionsByCustomer(id);
      return res.json({
        success: true,
        customer,
        count: transactions.length,
        data: transactions
      });
    }

    const customer = await Customer.findById(id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const transactions = await Transaction.find({ customerId: id }).sort({ date: -1 });

    res.json({
      success: true,
      customer,
      count: transactions.length,
      data: transactions
    });
  } catch (error) {
    console.error('Error getting customer transactions:', error);
    res.status(500).json({ success: false, message: 'Server error fetching customer transactions', error: error.message });
  }
};
