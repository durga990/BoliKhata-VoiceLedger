// Resilient in-memory datastore for smooth evaluation & offline demo capability
let customers = [];
let transactions = [];
let idCounter = 100;

const seedDefaultData = () => {
  customers = [
    {
      _id: 'cust_1',
      name: 'Ramesh Kumar',
      phone: '9876543210',
      currentBalance: 750,
      totalCreditGiven: 1250,
      totalPaymentReceived: 500,
      languagePreference: 'hi',
      notes: 'Kirana regular customer - monthly settlement',
      createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: 'cust_2',
      name: 'Suresh Patel',
      phone: '9848012345',
      currentBalance: 200,
      totalCreditGiven: 700,
      totalPaymentReceived: 500,
      languagePreference: 'hi',
      notes: 'Milk & grocery daily buyer',
      createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: 'cust_3',
      name: 'Venkatesh Rao',
      phone: '9988776655',
      currentBalance: 1200,
      totalCreditGiven: 2000,
      totalPaymentReceived: 800,
      languagePreference: 'te',
      notes: 'Grains & spices bulk customer',
      createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: 'cust_4',
      name: 'Priya Sharma',
      phone: '9123456780',
      currentBalance: 0,
      totalCreditGiven: 450,
      totalPaymentReceived: 450,
      languagePreference: 'en',
      notes: 'Cleared all dues yesterday',
      createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: 'cust_5',
      name: 'Ramu',
      phone: '9876501234',
      currentBalance: 500,
      totalCreditGiven: 500,
      totalPaymentReceived: 0,
      languagePreference: 'te',
      notes: 'Kirana regular customer',
      createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  transactions = [
    {
      _id: 'tx_1',
      customerId: 'cust_1',
      customerName: 'Ramesh Kumar',
      type: 'credit',
      amount: 1000,
      balanceAfter: 1000,
      description: 'Atta, Daal, Mustard Oil udhaar',
      voiceRecordedText: 'Ramesh ki 1000 rupaye udhaar likho',
      language: 'hi',
      date: new Date(Date.now() - 6 * 86400000).toISOString(),
      createdAt: new Date(Date.now() - 6 * 86400000).toISOString()
    },
    {
      _id: 'tx_2',
      customerId: 'cust_1',
      customerName: 'Ramesh Kumar',
      type: 'payment',
      amount: 500,
      balanceAfter: 500,
      description: 'Cash payment received',
      voiceRecordedText: 'Ramesh ne 500 rupaye diye',
      language: 'hi',
      date: new Date(Date.now() - 4 * 86400000).toISOString(),
      createdAt: new Date(Date.now() - 4 * 86400000).toISOString()
    },
    {
      _id: 'tx_3',
      customerId: 'cust_1',
      customerName: 'Ramesh Kumar',
      type: 'credit',
      amount: 250,
      balanceAfter: 750,
      description: 'Biscuits and Tea powder',
      voiceRecordedText: 'Ramesh ki 250 rupaye udhaar likho',
      language: 'hi',
      date: new Date().toISOString(),
      createdAt: new Date().toISOString()
    },
    {
      _id: 'tx_4',
      customerId: 'cust_2',
      customerName: 'Suresh Patel',
      type: 'credit',
      amount: 700,
      balanceAfter: 700,
      description: 'Grocery items',
      voiceRecordedText: 'Suresh ki 700 udhaar',
      language: 'hi',
      date: new Date(Date.now() - 2 * 86400000).toISOString(),
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString()
    },
    {
      _id: 'tx_5',
      customerId: 'cust_2',
      customerName: 'Suresh Patel',
      type: 'payment',
      amount: 500,
      balanceAfter: 200,
      description: 'UPI payment received',
      voiceRecordedText: 'Suresh ne 500 rupaye diye',
      language: 'hi',
      date: new Date().toISOString(),
      createdAt: new Date().toISOString()
    },
    {
      _id: 'tx_6',
      customerId: 'cust_3',
      customerName: 'Venkatesh Rao',
      type: 'credit',
      amount: 1200,
      balanceAfter: 1200,
      description: 'Rice bag 25kg udhaar',
      voiceRecordedText: 'Venkatesh ki 1200 rupayala udhaar rayi',
      language: 'te',
      date: new Date().toISOString(),
      createdAt: new Date().toISOString()
    }
  ];
};

// Initialize seed data
seedDefaultData();

const memoryStore = {
  resetAndSeed: () => {
    seedDefaultData();
    return { customersCount: customers.length, transactionsCount: transactions.length };
  },

  // Customer Operations
  getCustomers: (search = '', filter = 'all') => {
    let result = [...customers];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        c => c.name.toLowerCase().includes(q) || (c.phone && c.phone.includes(q))
      );
    }
    if (filter === 'due') {
      result = result.filter(c => c.currentBalance > 0);
    } else if (filter === 'clear') {
      result = result.filter(c => c.currentBalance === 0);
    } else if (filter === 'advance') {
      result = result.filter(c => c.currentBalance < 0);
    }
    // Sort by recent update
    return result.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  },

  getCustomerById: (id) => {
    return customers.find(c => c._id === id || String(c._id) === String(id)) || null;
  },

  getCustomerByName: (name) => {
    if (!name) return null;
    const raw = name.trim();
    const cleanName = raw.toLowerCase();

    // Cross-script transliteration dictionary
    const transliterations = {
      'రాము': 'ramu',
      'రాముడు': 'ramu',
      'रामू': 'ramu',
      'ramu': 'ramu',
      'రమేష్': 'ramesh',
      'రమేష్ కుమార్': 'ramesh kumar',
      'रमेश': 'ramesh',
      'रमेश कुमार': 'ramesh kumar',
      'సురేష్': 'suresh',
      'सुरेश': 'suresh',
      'వెంకటేష్': 'venkatesh',
      'वेंकटेश': 'venkatesh',
      'ప్రియా': 'priya',
      'प्रिया': 'priya'
    };

    const lookup = transliterations[raw] || cleanName;

    // 1. Exact match (original or transliterated)
    let match = customers.find(c => {
      const cLower = c.name.toLowerCase();
      return cLower === cleanName || cLower === lookup || c.name === raw;
    });
    if (match) return match;

    // 2. Starts with or includes
    match = customers.find(c => {
      const cName = c.name.toLowerCase();
      return cName.includes(lookup) || lookup.includes(cName.split(' ')[0]) ||
             cName.includes(cleanName) || cleanName.includes(cName.split(' ')[0]);
    });
    return match || null;
  },

  createCustomer: (data) => {
    idCounter++;
    const newCustomer = {
      _id: `cust_${idCounter}`,
      name: data.name.trim(),
      phone: data.phone ? data.phone.trim() : '',
      currentBalance: Number(data.initialBalance || 0),
      totalCreditGiven: Number(data.initialBalance > 0 ? data.initialBalance : 0),
      totalPaymentReceived: 0,
      languagePreference: data.languagePreference || 'hi',
      notes: data.notes || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    customers.unshift(newCustomer);
    return newCustomer;
  },

  updateCustomer: (id, updateData) => {
    const idx = customers.findIndex(c => c._id === id || String(c._id) === String(id));
    if (idx === -1) return null;
    customers[idx] = {
      ...customers[idx],
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    return customers[idx];
  },

  deleteCustomer: (id) => {
    const idx = customers.findIndex(c => c._id === id || String(c._id) === String(id));
    if (idx === -1) return false;
    customers.splice(idx, 1);
    // Also remove related transactions
    transactions = transactions.filter(t => t.customerId !== id && String(t.customerId) !== String(id));
    return true;
  },

  // Transaction Operations
  createTransaction: (data) => {
    const customer = memoryStore.getCustomerById(data.customerId);
    if (!customer) {
      throw new Error('Customer not found for transaction');
    }

    const amount = Number(data.amount);
    let newBalance = customer.currentBalance;
    let newCreditGiven = customer.totalCreditGiven || 0;
    let newPaymentReceived = customer.totalPaymentReceived || 0;

    if (data.type === 'credit') {
      newBalance += amount;
      newCreditGiven += amount;
    } else if (data.type === 'payment') {
      newBalance -= amount;
      newPaymentReceived += amount;
    }

    // Update customer atomically
    customer.currentBalance = newBalance;
    customer.totalCreditGiven = newCreditGiven;
    customer.totalPaymentReceived = newPaymentReceived;
    customer.updatedAt = new Date().toISOString();

    idCounter++;
    const newTx = {
      _id: `tx_${idCounter}`,
      customerId: customer._id,
      customerName: customer.name,
      type: data.type,
      amount: amount,
      balanceAfter: newBalance,
      description: data.description || '',
      voiceRecordedText: data.voiceRecordedText || '',
      language: data.language || 'hi',
      date: data.date ? new Date(data.date).toISOString() : new Date().toISOString(),
      createdAt: new Date().toISOString()
    };

    transactions.unshift(newTx);
    return { transaction: newTx, customer };
  },

  deleteTransaction: (txId) => {
    const idx = transactions.findIndex(t => t._id === txId || String(t._id) === String(txId));
    if (idx === -1) return false;
    const tx = transactions[idx];
    const customer = memoryStore.getCustomerById(tx.customerId);
    
    if (customer) {
      // Revert balance
      if (tx.type === 'credit') {
        customer.currentBalance -= tx.amount;
        customer.totalCreditGiven -= tx.amount;
      } else if (tx.type === 'payment') {
        customer.currentBalance += tx.amount;
        customer.totalPaymentReceived -= tx.amount;
      }
      customer.updatedAt = new Date().toISOString();
    }

    transactions.splice(idx, 1);
    return true;
  },

  getTransactionsByCustomer: (customerId, limit = 50) => {
    return transactions
      .filter(t => t.customerId === customerId || String(t.customerId) === String(customerId))
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, limit);
  },

  getAllTransactions: (limit = 20) => {
    return [...transactions]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, limit);
  },

  // Daily Summary & Dashboard Metrics
  getDailySummary: (dateStr) => {
    const targetDate = dateStr ? new Date(dateStr) : new Date();
    const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
    const endOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 23, 59, 59, 999);

    const todayTxs = transactions.filter(t => {
      const d = new Date(t.date);
      return d >= startOfDay && d <= endOfDay;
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

    // Total outstanding balance across all customers (where balance > 0)
    const totalOutstandingUdhaar = customers.reduce((sum, c) => sum + (c.currentBalance > 0 ? c.currentBalance : 0), 0);
    const totalAdvanceReceived = customers.reduce((sum, c) => sum + (c.currentBalance < 0 ? Math.abs(c.currentBalance) : 0), 0);

    return {
      date: startOfDay.toISOString(),
      todayCredit,
      todayPayment,
      todayTransactionsCount: todayTxs.length,
      todayCreditCount,
      todayPaymentCount,
      totalCustomers: customers.length,
      totalOutstandingUdhaar,
      totalAdvanceReceived,
      recentTransactions: transactions.slice(0, 8)
    };
  }
};

module.exports = memoryStore;
