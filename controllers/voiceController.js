const { parseCommand, generateSpeechResponse } = require('../services/nlpService');
const Customer = require('../models/Customer');
const Transaction = require('../models/Transaction');
const memoryStore = require('../services/memoryStore');
const { getIsMongoConnected } = require('../config/db');

// Cross-script transliteration dictionary for Indian names
const nameTransliterations = {
  'రాము': 'Ramu',
  'రాముడు': 'Ramu',
  'रामू': 'Ramu',
  'ramu': 'Ramu',
  'రమేష్': 'Ramesh Kumar',
  'రమేష్ కుమార్': 'Ramesh Kumar',
  'रमेश': 'Ramesh Kumar',
  'रमेश कुमार': 'Ramesh Kumar',
  'సురేష్': 'Suresh Patel',
  'సురేష్ పటేల్': 'Suresh Patel',
  'सुरेश': 'Suresh Patel',
  'सुरेश पटेल': 'Suresh Patel',
  'వెంకటేష్': 'Venkatesh Rao',
  'वेंकटेश': 'Venkatesh Rao',
  'ప్రియా': 'Priya Sharma',
  'प्रिया': 'Priya Sharma'
};

// Helper to find customer by name (Mongoose or Memory)
async function findCustomerByName(name) {
  if (!name) return null;
  const cleanName = name.trim();
  const lookupName = nameTransliterations[cleanName] || cleanName;

  if (!getIsMongoConnected()) {
    let cust = memoryStore.getCustomerByName(cleanName);
    if (!cust && lookupName !== cleanName) {
      cust = memoryStore.getCustomerByName(lookupName);
    }
    return cust;
  }

  // Mongoose: 1. Case-insensitive exact match
  let customer = await Customer.findOne({
    $or: [
      { name: { $regex: new RegExp(`^${cleanName}$`, 'i') } },
      { name: { $regex: new RegExp(`^${lookupName}$`, 'i') } }
    ]
  });
  if (customer) return customer;

  // 2. Starts with / contains first token
  const firstToken = lookupName.split(' ')[0];
  customer = await Customer.findOne({ name: { $regex: new RegExp(firstToken, 'i') } });
  return customer;
}

// @desc    Transcribe audio using OpenAI Whisper API
// @route   POST /api/voice/transcribe
exports.transcribeAudio = async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        success: false,
        message: 'No audio recording file provided in request'
      });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey || apiKey.trim() === '' || apiKey.includes('your_openai_api_key')) {
      return res.status(200).json({
        success: false,
        message: 'OpenAI API key is not configured in backend/.env. Browser speech recognition or text input will be used.',
        missingKey: true
      });
    }

    const language = req.body.language || 'hi';
    let whisperLang = 'hi';
    if (language === 'te' || language.startsWith('te')) {
      whisperLang = 'te';
    } else if (language === 'en' || language.startsWith('en')) {
      whisperLang = 'en';
    }

    console.log(`🎙️ [Whisper STT] Received audio (${req.file.size} bytes, mimetype: ${req.file.mimetype || 'audio/webm'}, lang: ${whisperLang})`);

    // Prepare multipart form for OpenAI Whisper API
    const formData = new FormData();
    const audioBlob = new Blob([req.file.buffer], {
      type: req.file.mimetype || 'audio/webm'
    });

    const filename = req.file.originalname || `recording_${Date.now()}.webm`;
    formData.append('file', audioBlob, filename);
    formData.append('model', 'whisper-1');
    formData.append('language', whisperLang);
    formData.append('prompt', 'BoliKhata, Ramu, Ramesh, Suresh, Venkatesh, Priya, udhaar, jama, rupees, 500, balance, hisaab, collection, appu, vasulu, baki, తీసుకున్నాను, ఇచ్చారు, రూపాయలు, రామూ, రాము, प्राप्त हुए');

    const whisperResponse = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey.trim()}`
      },
      body: formData
    });

    const data = await whisperResponse.json();

    if (!whisperResponse.ok) {
      console.error('❌ [Whisper STT] OpenAI Whisper API error:', data);
      return res.status(whisperResponse.status).json({
        success: false,
        message: data.error?.message || 'Failed to transcribe audio via OpenAI Whisper API',
        error: data.error
      });
    }

    const transcribedText = (data.text || '').trim();
    console.log(`✅ [Whisper STT] Transcribed successfully: "${transcribedText}"`);

    return res.json({
      success: true,
      text: transcribedText,
      language: whisperLang
    });
  } catch (error) {
    console.error('❌ [Whisper STT] Server error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error transcribing audio: ' + error.message,
      error: error.message
    });
  }
};

// @desc    Process voice command & either preview or execute action
// @route   POST /api/voice/process
exports.processVoiceCommand = async (req, res) => {
  try {
    const { voiceText, language = 'hi', autoExecute = false } = req.body;

    if (!voiceText || !voiceText.trim()) {
      return res.status(400).json({
        success: false,
        message: 'No voice command text provided'
      });
    }

    const parsed = parseCommand(voiceText, language);
    const lang = parsed.language || language || 'hi';

    if (!parsed.success || parsed.intent === 'UNKNOWN') {
      const errorMsg = lang === 'te' 
        ? 'ఆదేశం అర్థం కాలేదు. దయచేసి మళ్లీ ప్రయత్నించండి.' 
        : lang === 'en' 
        ? 'Could not understand voice command. Please try again.' 
        : 'आदेश समझ नहीं आया। कृपया दोबारा बोलें।';

      return res.json({
        success: false,
        intent: 'UNKNOWN',
        spokenResponse: errorMsg,
        parsed
      });
    }

    // 1. DAILY SUMMARY
    if (parsed.intent === 'DAILY_SUMMARY') {
      let summaryData;
      if (!getIsMongoConnected()) {
        summaryData = memoryStore.getDailySummary();
      } else {
        const today = new Date();
        const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const end = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999);
        const txs = await Transaction.find({ date: { $gte: start, $lte: end } });
        let todayCredit = 0;
        let todayPayment = 0;
        txs.forEach(t => {
          if (t.type === 'credit') todayCredit += t.amount;
          if (t.type === 'payment') todayPayment += t.amount;
        });
        summaryData = { todayCredit, todayPayment };
      }

      const spokenResponse = generateSpeechResponse('DAILY_SUMMARY', {
        todayCredit: summaryData.todayCredit,
        todayPayment: summaryData.todayPayment
      }, lang);

      return res.json({
        success: true,
        intent: 'DAILY_SUMMARY',
        data: summaryData,
        spokenResponse
      });
    }

    // Lookup customer for customer-dependent intents
    const customer = await findCustomerByName(parsed.customerName);

    // 2. GET_BALANCE
    if (parsed.intent === 'GET_BALANCE') {
      if (!customer) {
        const notFoundMsg = lang === 'te'
          ? `${parsed.customerName || 'ఖాతాదారు'} పేరు కనబడలేదు.`
          : lang === 'en'
          ? `Customer ${parsed.customerName || ''} not found in records.`
          : `${parsed.customerName || 'ग्राहक'} का नाम नहीं मिला।`;
        return res.json({
          success: false,
          intent: 'GET_BALANCE',
          customerFound: false,
          spokenResponse: notFoundMsg,
          parsed
        });
      }

      const spokenResponse = generateSpeechResponse('GET_BALANCE', {
        customerName: customer.name,
        currentBalance: customer.currentBalance
      }, lang);

      return res.json({
        success: true,
        intent: 'GET_BALANCE',
        customer,
        spokenResponse
      });
    }

    // 3. SHOW_LEDGER
    if (parsed.intent === 'SHOW_LEDGER') {
      if (!customer) {
        const notFoundMsg = lang === 'te'
          ? `${parsed.customerName || 'ఖాతాదారు'} రికార్డులలో లేరు.`
          : lang === 'en'
          ? `Customer ${parsed.customerName || ''} not found.`
          : `${parsed.customerName || 'ग्राहक'} का खाता नहीं मिला।`;
        return res.json({
          success: false,
          intent: 'SHOW_LEDGER',
          customerFound: false,
          spokenResponse: notFoundMsg,
          parsed
        });
      }

      const spokenResponse = generateSpeechResponse('SHOW_LEDGER', {
        customerName: customer.name,
        currentBalance: customer.currentBalance
      }, lang);

      return res.json({
        success: true,
        intent: 'SHOW_LEDGER',
        customer,
        spokenResponse
      });
    }

    // 4. ADD_CREDIT or ADD_PAYMENT
    if (parsed.intent === 'ADD_CREDIT' || parsed.intent === 'ADD_PAYMENT') {
      const type = parsed.intent === 'ADD_CREDIT' ? 'credit' : 'payment';
      const amount = parsed.amount;

      if (!amount || amount <= 0) {
        const noAmountMsg = lang === 'te'
          ? 'మొత్తం (Amount) చెప్పండి.'
          : lang === 'en'
          ? 'Please specify an amount.'
          : 'कृपया राशि (amount) भी बताएं।';
        return res.json({
          success: false,
          intent: parsed.intent,
          missingAmount: true,
          spokenResponse: noAmountMsg,
          parsed
        });
      }

      // If customer not found, inform or allow creating customer
      if (!customer) {
        return res.json({
          success: true,
          intent: parsed.intent,
          type,
          amount,
          customerFound: false,
          suggestedCustomerName: parsed.customerName,
          requiresCustomerCreation: true,
          spokenResponse: lang === 'te'
            ? `${parsed.customerName} పేరుతో కొత్త కస్టమర్ రికార్డు సృష్టించాలా?`
            : lang === 'en'
            ? `Customer ${parsed.customerName} does not exist. Create new customer?`
            : `${parsed.customerName} नाम से नया ग्राहक जोड़ना है?`,
          parsed
        });
      }

      // Calculate projected balance
      const projectedBalance = type === 'credit'
        ? customer.currentBalance + amount
        : customer.currentBalance - amount;

      // If autoExecute requested, save directly
      if (autoExecute) {
        let savedTx;
        let updatedCustomer;

        if (!getIsMongoConnected()) {
          const result = memoryStore.createTransaction({
            customerId: customer._id,
            type,
            amount,
            voiceRecordedText: voiceText || parsed.rawText || '',
            language: lang
          });
          savedTx = result.transaction;
          updatedCustomer = result.customer;
        } else {
          customer.currentBalance = projectedBalance;
          if (type === 'credit') {
            customer.totalCreditGiven = (customer.totalCreditGiven || 0) + amount;
          } else {
            customer.totalPaymentReceived = (customer.totalPaymentReceived || 0) + amount;
          }
          await customer.save();

          savedTx = await Transaction.create({
            customerId: customer._id,
            customerName: customer.name,
            type,
            amount,
            balanceAfter: projectedBalance,
            description: type === 'credit' ? 'Udhaar' : 'Payment received',
            voiceRecordedText: voiceText || parsed.rawText || '',
            language: lang,
            date: new Date()
          });
          updatedCustomer = customer;
        }

        const spokenResponse = generateSpeechResponse(parsed.intent, {
          customerName: customer.name,
          amount,
          currentBalance: projectedBalance
        }, lang);

        return res.json({
          success: true,
          executed: true,
          intent: parsed.intent,
          type,
          amount,
          customer: updatedCustomer,
          transaction: savedTx,
          spokenResponse
        });
      }

      // If not autoExecute, return confirmation details
      const confirmPrompt = generateSpeechResponse(parsed.intent, {
        customerName: customer.name,
        amount,
        currentBalance: projectedBalance
      }, lang);

      return res.json({
        success: true,
        executed: false,
        readyForConfirmation: true,
        intent: parsed.intent,
        type,
        amount,
        customer,
        projectedBalance,
        spokenResponse: confirmPrompt,
        parsed
      });
    }

    res.json({
      success: false,
      message: 'Unhandled intent',
      parsed
    });
  } catch (error) {
    console.error('Error processing voice command:', error);
    res.status(500).json({
      success: false,
      message: 'Server error processing voice command',
      error: error.message
    });
  }
};
