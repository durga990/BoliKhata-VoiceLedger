const API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const response = await fetch(url, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}

export const api = {
  // Customers
  getCustomers: (search = '', filter = 'all') => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (filter && filter !== 'all') params.append('filter', filter);
    const query = params.toString() ? `?${params.toString()}` : '';
    return request(`/customers${query}`);
  },

  getCustomerById: (id) => request(`/customers/${id}`),

  createCustomer: (data) =>
    request('/customers', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  updateCustomer: (id, data) =>
    request(`/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),

  deleteCustomer: (id) =>
    request(`/customers/${id}`, {
      method: 'DELETE'
    }),

  getCustomerTransactions: (id) => request(`/customers/${id}/transactions`),

  // Transactions
  createTransaction: (data) =>
    request('/transactions', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  deleteTransaction: (id) =>
    request(`/transactions/${id}`, {
      method: 'DELETE'
    }),

  // Daily Summary
  getDailySummary: (date) => {
    const query = date ? `?date=${encodeURIComponent(date)}` : '';
    return request(`/ledger/daily-summary${query}`);
  },

  // Voice NLP Processing
  processVoiceCommand: (voiceText, language = 'hi', autoExecute = false) =>
    request('/voice/process', {
      method: 'POST',
      body: JSON.stringify({ voiceText, language, autoExecute })
    }),

  // Voice Audio Transcription via Backend OpenAI Whisper
  transcribeAudio: async (audioBlob, language = 'hi') => {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'recording.webm');
    formData.append('language', language);

    const url = `${API_BASE}/voice/transcribe`;
    const response = await fetch(url, {
      method: 'POST',
      body: formData
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const err = new Error(data.message || `Transcription failed with status ${response.status}`);
      err.missingKey = data.missingKey;
      throw err;
    }
    return data;
  },

  // Demo Seed
  seedDemoData: () =>
    request('/seed', {
      method: 'POST'
    })
};
