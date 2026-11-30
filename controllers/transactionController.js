const Transaction = require('../models/Transaction');
const Customer = require('../models/Customer');
const memoryStore = require('../services/memoryStore');
const { getIsMongoConnected } = require('../config/db');

// @desc    Record new Credit or Payment transaction
// @route   POST /api/transactions
exports.createTransaction = async (req, res) => {
  try {
    const { customerId, type, amount, description = '', voiceRecordedText = '', language = 'hi', date } = req.body;

    if (!customerId) {
      return res.status(400).json({ success: false, message: 'Customer ID is required' });
    }

    if (!type || !['credit', 'payment'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Valid type (credit or payment) is required' });
    }

    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Valid amount greater than 0 is required' });
    }

    // Resilient memory store handling
    if (!getIsMongoConnected()) {
      const result = memoryStore.createTransaction({
        customerId,
        type,
        amount: numAmount,
        description,
        voiceRecordedText,
        language,
        date
      });
      return res.status(201).json({
        success: true,
        message: type === 'credit' ? 'Udhaar recorded successfully' : 'Payment recorded successfully',
        data: result.transaction,
        customer: result.customer
      });
    }

    // MongoDB Mongoose atomic update
    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    let newBalance = customer.currentBalance;
    let newCreditGiven = customer.totalCreditGiven || 0;
    let newPaymentReceived = customer.totalPaymentReceived || 0;

    if (type === 'credit') {
      newBalance += numAmount;
      newCreditGiven += numAmount;
    } else if (type === 'payment') {
      newBalance -= numAmount;
      newPaymentReceived += numAmount;
    }

    customer.currentBalance = newBalance;
    customer.totalCreditGiven = newCreditGiven;
    customer.totalPaymentReceived = newPaymentReceived;
    await customer.save();

    const newTx = new Transaction({
      customerId: customer._id,
      customerName: customer.name,
      type,
      amount: numAmount,
      balanceAfter: newBalance,
      description: description || (type === 'credit' ? 'Udhaar' : 'Payment received'),
      voiceRecordedText,
      language,
      date: date ? new Date(date) : new Date()
    });

    const savedTx = await newTx.save();

    res.status(201).json({
      success: true,
      message: type === 'credit' ? 'Udhaar recorded successfully' : 'Payment recorded successfully',
      data: savedTx,
      customer
    });
  } catch (error) {
    console.error('Error creating transaction:', error);
    res.status(500).json({ success: false, message: 'Server error creating transaction', error: error.message });
  }
};

// @desc    Get all recent transactions
// @route   GET /api/transactions
exports.getAllTransactions = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 20;

    if (!getIsMongoConnected()) {
      const txs = memoryStore.getAllTransactions(limit);
      return res.json({ success: true, count: txs.length, data: txs });
    }

    const txs = await Transaction.find().sort({ date: -1 }).limit(limit);
    res.json({ success: true, count: txs.length, data: txs });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ success: false, message: 'Server error fetching transactions', error: error.message });
  }
};

// @desc    Delete/Void transaction and revert balance
// @route   DELETE /api/transactions/:id
exports.deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    if (!getIsMongoConnected()) {
      const ok = memoryStore.deleteTransaction(id);
      if (!ok) {
        return res.status(404).json({ success: false, message: 'Transaction not found' });
      }
      return res.json({ success: true, message: 'Transaction voided and balance reverted' });
    }

    const tx = await Transaction.findById(id);
    if (!tx) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    const customer = await Customer.findById(tx.customerId);
    if (customer) {
      if (tx.type === 'credit') {
        customer.currentBalance -= tx.amount;
        customer.totalCreditGiven -= tx.amount;
      } else if (tx.type === 'payment') {
        customer.currentBalance += tx.amount;
        customer.totalPaymentReceived -= tx.amount;
      }
      await customer.save();
    }

    await Transaction.findByIdAndDelete(id);

    res.json({ success: true, message: 'Transaction voided and balance reverted' });
  } catch (error) {
    console.error('Error deleting transaction:', error);
    res.status(500).json({ success: false, message: 'Server error deleting transaction', error: error.message });
  }
};

// @desc    Get Daily Summary (Today's credit, payments, total outstanding)
// @route   GET /api/ledger/daily-summary
exports.getDailySummary = async (req, res) => {
  try {
    const { date } = req.query;

    if (!getIsMongoConnected()) {
      const summary = memoryStore.getDailySummary(date);
      return res.json({ success: true, data: summary });
    }

    const targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
    const endOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 23, 59, 59, 999);

    const todayTxs = await Transaction.find({
      date: { $gte: startOfDay, $lte: endOfDay }
    });

    let todayCredit = 0;
    let todayPayment = 0;
    let todayCreditCount = 0;
    let todayPaymentCount = 0;

    todayTxs.forEach(t => {
      if (t.type === 'credit') {
        todayCredit += t.amount;
        todayCreditCount++;
      } else if (t.type === 'payment') {
        todayPayment += t.amount;
        todayPaymentCount++;
      }
    });

    const customers = await Customer.find();
    const totalCustomers = customers.length;
    const totalOutstandingUdhaar = customers.reduce((sum, c) => sum + (c.currentBalance > 0 ? c.currentBalance : 0), 0);
    const totalAdvanceReceived = customers.reduce((sum, c) => sum + (c.currentBalance < 0 ? Math.abs(c.currentBalance) : 0), 0);

    const recentTransactions = await Transaction.find().sort({ date: -1 }).limit(8);

    res.json({
      success: true,
      data: {
        date: startOfDay.toISOString(),
        todayCredit,
        todayPayment,
        todayTransactionsCount: todayTxs.length,
        todayCreditCount,
        todayPaymentCount,
        totalCustomers,
        totalOutstandingUdhaar,
        totalAdvanceReceived,
        recentTransactions
      }
    });
  } catch (error) {
    console.error('Error getting daily summary:', error);
    res.status(500).json({ success: false, message: 'Server error getting daily summary', error: error.message });
  }
};
