// BoliKhata NLP Parser Engine (Telugu, Hindi, English)
// Supports Native Script & Romanized Phonetic Transcripts

const wordToNumberMap = {
  // English
  'zero': 0, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
  'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
  'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50,
  'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90,
  'hundred': 100, 'thousand': 1000, 'lakh': 100000,
  
  // Hindi (Romanized & Devanagari)
  'ek': 1, 'do': 2, 'doh': 2, 'teen': 3, 'tin': 3, 'char': 4, 'paanch': 5, 'panch': 5,
  'chhe': 6, 'saat': 7, 'aath': 8, 'nau': 9, 'das': 10,
  'gyarah': 11, 'barah': 12, 'terah': 13, 'chaudah': 14, 'pandrah': 15,
  'solah': 16, 'satrah': 17, 'atharah': 18, 'unnis': 19, 'bees': 20,
  'pachees': 25, 'tees': 30, 'paintees': 35, 'chaalis': 40, 'paintaalis': 45,
  'pachaas': 50, 'pachas': 50, 'saath': 60, 'sattar': 70, 'assi': 80, 'nabbe': 90,
  'sau': 100, 'so': 100, 'hazaar': 1000, 'hazar': 1000, 'lakh': 100000,
  'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पाँच': 5, 'पांच': 5, 'छह': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10,
  'सौ': 100, 'हज़ार': 1000, 'हजार': 1000, 'लाख': 100000,

  // Telugu (Romanized & Telugu Script)
  'okati': 1, 'rendu': 2, 'moodu': 3, 'mudu': 3, 'naalugu': 4, 'nalugu': 4,
  'aidu': 5, 'aaru': 6, 'edu': 7, 'enimidi': 8, 'tommidi': 9, 'padi': 10,
  'iravai': 20, 'muppai': 30, 'nalabhai': 40, 'yabhai': 50, 'aabhai': 60, 'debbhai': 70, 'enabhai': 80, 'tombhai': 90,
  'vanda': 100, 'vandalu': 100, 'veeyi': 1000, 'vela': 1000, 'velu': 1000, 'laksha': 100000,
  'ఒకటి': 1, 'రెండు': 2, 'మూడు': 3, 'నాలుగు': 4, 'ఐదు': 5, 'ఆరు': 6, 'ఏడు': 7, 'ఎనిమిది': 8, 'తొమ్మిది': 9, 'పది': 10,
  'వంద': 100, 'వందలు': 100, 'వెయ్యి': 1000, 'వేల': 1000, 'లక్ష': 100000
};

/**
 * Extract amount number from text
 */
function extractAmount(text) {
  if (!text) return null;

  // 1. Check for standard numeric digits e.g. "250", "500", "₹500", "1,500"
  const digitMatch = text.match(/(?:₹|rs\.?|rupees?|rupaye|rupayalu|రూపాయలు|రూపాయల|रुपये|रूपए)?\s*([0-9]+(?:,[0-9]+)*(?:\.[0-9]+)?)/i);
  if (digitMatch && digitMatch[1]) {
    const parsed = parseFloat(digitMatch[1].replace(/,/g, ''));
    if (!isNaN(parsed) && parsed > 0) {
      return parsed;
    }
  }

  // 2. Word-based number parsing e.g. "do sau pachaas", "aidu vandalu", "five hundred"
  const tokens = text.toLowerCase().replace(/[^a-z0-9\u0900-\u097F\u0C00-\u0C7F\s]/g, ' ').split(/\s+/);
  let total = 0;
  let current = 0;
  let matchedAny = false;

  for (const token of tokens) {
    if (wordToNumberMap[token] !== undefined) {
      matchedAny = true;
      const val = wordToNumberMap[token];
      if (val === 100) {
        current = (current === 0 ? 1 : current) * 100;
      } else if (val === 1000 || val === 100000) {
        current = (current === 0 ? 1 : current) * val;
        total += current;
        current = 0;
      } else {
        current += val;
      }
    }
  }
  total += current;

  return matchedAny && total > 0 ? total : null;
}

/**
 * Detect language from text
 */
function detectLanguage(text) {
  if (!text) return 'hi';
  
  // Telugu Unicode range
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te';
  // Devanagari Unicode range
  if (/[\u0900-\u097F]/.test(text)) return 'hi';

  const lower = text.toLowerCase();
  
  // Telugu Romanized keywords
  if (/\b(rupayalu|rupayala|udhaar|appu|rayi|ichadu|ichindi|vasulu|entha|chupinchu|khatalo|ee roju|eeroju|gari|daggara|nunchi|teesukunnanu)\b/.test(lower)) {
    return 'te';
  }

  // Hindi Romanized keywords
  if (/\b(rupaye|rupeye|udhaar|likho|diye|diya|jama|kitna|hisaab|dikhao|baki|khata|aaj|aaya|bheja|praapt|miley)\b/.test(lower)) {
    return 'hi';
  }

  // English keywords
  if (/\b(rupees?|credit|debit|payment|paid|gave|balance|ledger|show|today|collection|customer|received|from|got)\b/.test(lower)) {
    return 'en';
  }

  return 'hi'; // Default friendly fallback for Indian shopkeeper context
}

/**
 * Parse Voice / Text Command
 */
function parseCommand(text, explicitLang = null) {
  if (!text || typeof text !== 'string') {
    return {
      success: false,
      error: 'Empty command text'
    };
  }

  const rawText = text.trim();
  const lang = explicitLang || detectLanguage(rawText);
  const lower = rawText.toLowerCase();

  // 1. DAILY SUMMARY INTENT
  const summaryPatterns = [
    /aaj.*(?:collection|jama|hisab|hisaab|kamai|aaya)/i,
    /(?:today|daily).*(?:summary|collection|total)/i,
    /(?:kitna|entha).*(?:collection|jama|vasool|vasulu)/i,
    /ee\s*roju.*(?:collection|vasulu|hisab)/i,
    /ఈ\s*రోజు.*(?:కలెక్షన్|వసూలు|హిసాబ్)/i,
    /आज.*(?:कलेक्शन|कमाई|हिसाब)/i
  ];
  if (summaryPatterns.some(pattern => pattern.test(lower))) {
    return {
      success: true,
      intent: 'DAILY_SUMMARY',
      language: lang,
      rawText
    };
  }

  // 2. SHOW LEDGER / HISAAB INTENT
  const ledgerPatterns = [
    /(?:hisaab|hisab|ledger|history|khata)\s*(?:dikhao|chupinchu|kholo|batao|open|show)/i,
    /(?:dikhao|chupinchu|show)\s*.*(?:hisaab|ledger|khata)/i,
    /का\s*हिसाब\s*दिखाओ/i,
    /ఖాతా\s*చూపించు/i
  ];
  const isLedgerQuery = ledgerPatterns.some(pattern => pattern.test(lower));

  // 3. BALANCE QUERY INTENT
  const balancePatterns = [
    /(?:balance|baki|baaki|bakaya|baaki kitna|kitna baaki|kitna balance|balance entha|entha balance|how much)/i,
    /बैलेंस\s*कितना|बैलेंस/i,
    /బాకీ\s*ఎంత|బ్యాలెన్స్\s*ఎంత|బాకీ|బ్యాలెన్స్|ఎంత/i
  ];
  const isBalanceQuery = !isLedgerQuery && balancePatterns.some(pattern => pattern.test(lower));

  // 4. AMOUNT EXTRACTION
  const amount = extractAmount(rawText);

  // 5. CREDIT TRANSACTION INTENT (Udhaar / Appu / Gave / Credit)
  const creditPatterns = [
    /(?:udhaar|udhar|appu|credit|baaki)\s*(?:likho|rakho|dalo|rayi|karo|do|diya|add)/i,
    /(?:likho|rayi|add)\s*.*(?:udhaar|appu|credit)/i,
    /(?:gave|credit)\s*[0-9]+/i,
    /उधार\s*लिखो|उधार\s*दिया|उधार\s*लिख|उधार/i,
    /అప్పు\s*రాయి|అప్పు\s*ఇచ్చా|ఉధార్\s*రాయి|ఉధార్\s*ఇచ్చా|ఉధార్/i
  ];
  const isCredit = creditPatterns.some(pattern => pattern.test(lower));

  // 6. PAYMENT TRANSACTION INTENT (Jama / Vasool / Diye / Ichadu / Paid / Received / Praapt / Teesukunnanu)
  const paymentPatterns = [
    /(?:diye|diya|jama|jama karo|vasool|vasulu|ichadu|ichindi|paid|received|payment|pay kiya|chukaya|got|collected)/i,
    /दिये|दिया|दी|जमा|प्राप्त\s*हुए|प्राप्त\s*हुआ|प्राप्त|मिले|मिला|भुगतान|आए|आया|चुकाया/i,
    /ఇచ్చాడు|ఇచ్చింది|ఇచ్చారు|వసూలు|తీసుకున్నాను|తీసుకున్నాం|తీసుకున్న|తీసుకుంటిని|వచ్చాయి|వచ్చింది|చెల్లించారు|అందుకున్నాను|జమ/i
  ];
  const isPayment = !isCredit && paymentPatterns.some(pattern => pattern.test(lower));

  // 7. EXTRACT CUSTOMER NAME CANDIDATE
  let customerName = extractCustomerName(rawText);

  // Determine Final Intent
  let intent = 'UNKNOWN';
  if (isLedgerQuery) {
    intent = 'SHOW_LEDGER';
  } else if (isBalanceQuery) {
    intent = 'GET_BALANCE';
  } else if (isCredit && amount) {
    intent = 'ADD_CREDIT';
  } else if (isPayment && amount) {
    intent = 'ADD_PAYMENT';
  } else if (amount && (lower.includes('udhaar') || lower.includes('appu') || lower.includes('उधार') || lower.includes('అప్పు'))) {
    intent = 'ADD_CREDIT';
  } else if (amount && (
    lower.includes('diye') || lower.includes('jama') || lower.includes('paid') || lower.includes('received') ||
    lower.includes('తీసుకున్నాను') || lower.includes('తీసుకున్న') || lower.includes('ఇచ్చాడు') ||
    lower.includes('प्राप्त') || lower.includes('जमा') || lower.includes('दिये')
  )) {
    intent = 'ADD_PAYMENT';
  } else if (customerName && (
    lower.includes('balance') || lower.includes('kitna') || lower.includes('entha') ||
    lower.includes('బాకీ') || lower.includes('బ్యాలెన్స్') || lower.includes('ఎంత') ||
    lower.includes('बैलेंस') || lower.includes('कितना')
  )) {
    intent = 'GET_BALANCE';
  }

  return {
    success: intent !== 'UNKNOWN',
    intent,
    customerName,
    amount,
    language: lang,
    rawText
  };
}

/**
 * Helper to clean and extract Customer Name from natural phrasing
 */
function extractCustomerName(text) {
  if (!text) return '';

  // Clean punctuation
  let cleaned = text.replace(/[?.,!;:₹।]/g, ' ').trim();

  // Pattern 1: Prep followed by name (e.g. "Received 500 from Ramu", "balance of Ramu", "udhaar for Ramesh")
  const prepMatch = cleaned.match(/(?:for|from|to|of)\s+([a-zA-Z\u0900-\u097F\u0C00-\u0C7F]+(?:\s+[a-zA-Z\u0900-\u097F\u0C00-\u0C7F]+)?)/i);
  if (prepMatch && prepMatch[1]) {
    const candidate = prepMatch[1].trim();
    return formatCapitalName(candidate);
  }

  // Pattern 2: Question balance query (e.g. "What is Ramesh balance", "Tell me Ramesh balance", "What is Ramesh Kumar's balance")
  const whatIsMatch = cleaned.match(/(?:what\s+is|tell\s+me|show|check)\s+([a-zA-Z\u0900-\u097F\u0C00-\u0C7F]+(?:\s+[a-zA-Z\u0900-\u097F\u0C00-\u0C7F]+)?)(?:'s)?\s+(?:balance|baki|ledger|khata)/i);
  if (whatIsMatch && whatIsMatch[1]) {
    let candidate = whatIsMatch[1].trim();
    candidate = candidate.replace(/\s+(?:'s|is|the|ka|ki|ke)$/i, '').replace(/'s$/i, '').trim();
    return formatCapitalName(candidate);
  }

  // Pattern 3: Name at start followed by case particle:
  // e.g. "^(రాము) దగ్గర నుంచి...", "^(रामू) से 500...", "^(Ramesh) ki 250...", "^(Suresh) ne 500..."
  const match = cleaned.match(/^([a-zA-Z\u0900-\u097F\u0C00-\u0C7F]+(?:\s+[a-zA-Z\u0900-\u097F\u0C00-\u0C7F]+)?)\s+(?:దగ్గర\s*నుంచి|దగ్గర\s*నుండి|దగ్గర|నుంచి|నుండి|వద్ద|గారి|కి|కు|బ్యాలెన్స్|బాకీ|ఖాతా|से|को|ने|का|की|के|बैलेंस|हिसाब|खाता|ki|ka|ke|ko|ne|se|ku|gari|daggara|nunchi|gave|paid|received|'s)/i);
  if (match && match[1]) {
    let candidate = match[1].trim();
    candidate = candidate.replace(/\s+(?:దగ్గర|నుంచి|నుండి|వద్ద|గారి|కా|కి|కు|కే|కో|నే|సే|యొక్క|का|की|के|को|ने|से|ki|ka|ke|ko|ne|se|ku|gari|ji|'s)$/i, '').replace(/'s$/i, '').trim();
    return formatCapitalName(candidate);
  }

  // Token fallback: take first non-number non-stopword token
  const stopWords = [
    'what', 'is', 'are', 'tell', 'me', 'the', 'how', 'much', 'show', 'open', 'check', 'view',
    'ki', 'ka', 'ke', 'ko', 'ne', 'se', 'ku', 'gari', 'nunchi', 'to', 'for', 'from',
    'daggara', 'vadda', 'rupaye', 'rupayalu', 'rupees', 'rs', 'udhaar', 'udhar', 'appu',
    'likho', 'rayi', 'diye', 'diya', 'ichadu', 'ichindi', 'jama', 'vasulu', 'vasool',
    'balance', 'kitna', 'hai', 'karo', 'dikhao', 'chupinchu', 'hisaab', 'hisab', 'khata',
    'entha', 'migilina', 'aaj', 'ee', 'roju', 'kotha', 'naya', 'new', 'customer',
    'add', 'credit', 'payment', 'paid', 'please', 'ji', 'praapt', 'hue', 'hua', 'teesukunnanu',
    'దగ్గర', 'నుంచి', 'నుండి', 'వద్ద', 'గారి', 'కి', 'కు', 'రూపాయలు', 'రూపాయల', 'తీసుకున్నాను', 'ఇచ్చాడు', 'ఇచ్చారు',
    'బ్యాలెన్స్', 'బాకీ', 'ఎంత', 'ఖాతా', 'చూపించు',
    'से', 'को', 'ने', 'का', 'की', 'के', 'रुपये', 'प्राप्त', 'हुए', 'हुआ', 'दिये', 'दिया', 'है',
    'बैलेंस', 'कितना', 'हिसाब', 'दिखाओ'
  ];

  const tokens = cleaned.split(/\s+/).filter(t => t.length > 1 && isNaN(t));
  for (const token of tokens) {
    if (!stopWords.includes(token.toLowerCase())) {
      return formatCapitalName(token);
    }
  }

  return '';
}

function formatCapitalName(str) {
  if (!str) return '';
  return str
    .split(' ')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Generate natural spoken response for TTS based on language and result
 */
function generateSpeechResponse(intent, data, language = 'hi') {
  const { customerName, amount, currentBalance, todayCredit, todayPayment } = data;
  const lang = language || 'hi';

  if (intent === 'ADD_CREDIT') {
    if (lang === 'te') {
      return `${customerName} ఖాతాలో ${amount} రూపాయలు ఉధార్ చేర్చబడింది. మిగిలిన బ్యాలెన్స్ ${currentBalance} రూపాయలు.`;
    } else if (lang === 'en') {
      return `Recorded credit of rupees ${amount} for ${customerName}. New balance is rupees ${currentBalance}.`;
    } else {
      return `${customerName} के खाते में ${amount} रुपये उधार लिख दिए गए हैं। नया बैलेंस ${currentBalance} रुपये है।`;
    }
  }

  if (intent === 'ADD_PAYMENT') {
    if (lang === 'te') {
      return `${customerName} నుండి ${amount} రూపాయలు వసూలు అయింది. మిగిలిన బ్యాలెన్స్ ${currentBalance} రూపాయలు.`;
    } else if (lang === 'en') {
      return `Received payment of rupees ${amount} from ${customerName}. Remaining balance is rupees ${currentBalance}.`;
    } else {
      return `${customerName} से ${amount} रुपये जमा प्राप्त हुए। अब बकाया बैलेंस ${currentBalance} रुपये है।`;
    }
  }

  if (intent === 'GET_BALANCE') {
    if (lang === 'te') {
      return `${customerName} గారి బాకీ బ్యాలెన్స్ ${currentBalance} రూపాయలు.`;
    } else if (lang === 'en') {
      return `${customerName}'s current outstanding balance is rupees ${currentBalance}.`;
    } else {
      return `${customerName} का कुल बकाया बैलेंस ${currentBalance} रुपये है।`;
    }
  }

  if (intent === 'SHOW_LEDGER') {
    if (lang === 'te') {
      return `${customerName} గారి ఖాతా తెరవబడింది. మొత్తం బాకీ ${currentBalance} రూపాయలు.`;
    } else if (lang === 'en') {
      return `Showing ledger for ${customerName}. Current balance is rupees ${currentBalance}.`;
    } else {
      return `${customerName} का पूरा हिसाब खोल दिया गया है। कुल बकाया ${currentBalance} रुपये है।`;
    }
  }

  if (intent === 'DAILY_SUMMARY') {
    if (lang === 'te') {
      return `ఈ రోజు మొత్తం కలెక్షన్ ${todayPayment} రూపాయలు, మరియు ఇచ్చిన ఉధార్ ${todayCredit} రూపాయలు.`;
    } else if (lang === 'en') {
      return `Today's total collections are rupees ${todayPayment}, and credit given is rupees ${todayCredit}.`;
    } else {
      return `आज कुल ${todayPayment} रुपये कलेक्शन हुआ है, और ${todayCredit} रुपये उधार दिया गया है।`;
    }
  }

  return 'आदेश समझ में आ गया है।';
}

module.exports = {
  parseCommand,
  extractAmount,
  detectLanguage,
  generateSpeechResponse
};
