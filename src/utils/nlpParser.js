// Client-side NLP parser for real-time recognition feedback
export function parseLocalCommand(text, lang = 'hi') {
  if (!text) return null;
  const raw = text.trim();
  const lower = raw.toLowerCase();

  // Extract amount
  let amount = null;
  const digitMatch = raw.match(/(?:₹|rs\.?|rupees?|rupaye|rupayalu|రూపాయలు|రూపాయల|रुपये)?\s*([0-9]+(?:,[0-9]+)*(?:\.[0-9]+)?)/i);
  if (digitMatch && digitMatch[1]) {
    amount = parseFloat(digitMatch[1].replace(/,/g, ''));
  }

  // Daily summary
  if (/(?:aaj|ee\s*roju|today).*(?:collection|hisab|hisaab|vasulu|summary)/i.test(lower) ||
      /(?:kitna|entha).*(?:collection|vasulu)/i.test(lower)) {
    return {
      intent: 'DAILY_SUMMARY',
      rawText: raw,
      lang
    };
  }

  // Show ledger
  if (/(?:hisaab|hisab|ledger|khata).*(?:dikhao|chupinchu|show|open)/i.test(lower) ||
      /(?:dikhao|chupinchu|show).*(?:hisaab|ledger|khata)/i.test(lower)) {
    const customerName = extractNameSimple(raw);
    return {
      intent: 'SHOW_LEDGER',
      customerName,
      rawText: raw,
      lang
    };
  }

  // Balance query
  if (/(?:balance|baki|baaki|bakaya|kitna|entha).*(?:hai|vundi|\?)/i.test(lower) ||
      lower.includes('balance') || lower.includes('baki') || lower.includes('బాకీ')) {
    const customerName = extractNameSimple(raw);
    return {
      intent: 'GET_BALANCE',
      customerName,
      rawText: raw,
      lang
    };
  }

  // Udhaar / Credit
  const isCredit = /(?:udhaar|udhar|appu|credit|baaki|likho|rayi|ఉధార్|అప్పు|उधार)/i.test(lower);
  // Payment
  const isPayment = /(?:diye|diya|jama|vasool|vasulu|ichadu|ichindi|paid|received|తీసుకున్నాను|తీసుకున్న|వచ్చాయి|వచ్చింది|प्राप्त|मिले|मिला)/i.test(lower);

  const customerName = extractNameSimple(raw);

  if (isCredit && amount) {
    return {
      intent: 'ADD_CREDIT',
      type: 'credit',
      customerName,
      amount,
      rawText: raw,
      lang
    };
  }

  if (isPayment && amount) {
    return {
      intent: 'ADD_PAYMENT',
      type: 'payment',
      customerName,
      amount,
      rawText: raw,
      lang
    };
  }

  return {
    intent: 'UNKNOWN',
    customerName,
    amount,
    rawText: raw,
    lang
  };
}

function extractNameSimple(text) {
  if (!text) return '';
  const cleaned = text.replace(/[?.,!;:₹।]/g, ' ').trim();
  
  const prepMatch = cleaned.match(/(?:for|from|to|of)\s+([a-zA-Z\u0900-\u097F\u0C00-\u0C7F]+(?:\s+[a-zA-Z\u0900-\u097F\u0C00-\u0C7F]+)?)/i);
  if (prepMatch && prepMatch[1]) {
    return formatName(prepMatch[1].trim());
  }

  const match = cleaned.match(/^([a-zA-Z\u0900-\u097F\u0C00-\u0C7F]+(?:\s+[a-zA-Z\u0900-\u097F\u0C00-\u0C7F]+)?)\s+(?:దగ్గర\s*నుంచి|దగ్గర|నుంచి|నుండి|వద్ద|గారి|కి|కు|से|को|ने|का|की|के|ki|ka|ke|ko|ne|se|ku|gari|daggara|nunchi|gave|paid|received)/i);
  if (match && match[1]) {
    let cand = match[1].trim();
    cand = cand.replace(/\s+(?:దగ్గర|నుంచి|నుండి|వద్ద|గారి|ki|ka|ke|ko|ne|se|ku|ji)$/i, '').trim();
    return formatName(cand);
  }

  const tokens = cleaned.split(/\s+/).filter(t => t.length > 1 && isNaN(t));
  const skip = [
    'ki','ka','ke','ko','ne','se','ku','gari','udhaar','udhar','appu','likho','rayi','diye','diya','jama',
    'balance','kitna','entha','hai','aaj','ee','roju','show','give','paid','received',
    'దగ్గర', 'నుంచి', 'నుండి', 'తీసుకున్నాను', 'రూపాయలు', 'से', 'रुपये', 'प्राप्त', 'हुए'
  ];
  for (const t of tokens) {
    if (!skip.includes(t.toLowerCase())) {
      return formatName(t);
    }
  }
  return '';
}

function formatName(str) {
  if (!str) return '';
  return str.split(' ').map(s => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase()).join(' ');
}
