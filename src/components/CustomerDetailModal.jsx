import React, { useState, useEffect } from 'react';
import { 
  X, 
  Volume2, 
  MessageCircle, 
  PlusCircle, 
  MinusCircle, 
  Trash2, 
  Calendar, 
  Mic, 
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { translations } from '../utils/translations';
import { api } from '../api/api';

export default function CustomerDetailModal({
  customer,
  onClose,
  onOpenQuickTx,
  onCustomerUpdated,
  onSpeak,
  currentLang
}) {
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentCust, setCurrentCust] = useState(customer);
  const [isDeletingTx, setIsDeletingTx] = useState(null);
  const t = translations[currentLang] || translations.hi;

  useEffect(() => {
    if (customer && customer._id) {
      loadTransactions();
    }
  }, [customer]);

  const loadTransactions = async () => {
    try {
      setIsLoading(true);
      const res = await api.getCustomerTransactions(customer._id);
      if (res.success) {
        setTransactions(res.data || []);
        if (res.customer) {
          setCurrentCust(res.customer);
        }
      }
    } catch (err) {
      console.error('Failed to load transactions:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpeakBalance = () => {
    const bal = currentCust.currentBalance || 0;
    let spokenText = '';
    if (currentLang === 'te') {
      spokenText = `${currentCust.name} గారి బాకీ బ్యాలెన్స్ ${bal} రూపాయలు.`;
    } else if (currentLang === 'en') {
      spokenText = `${currentCust.name}'s outstanding balance is ${bal} rupees.`;
    } else {
      spokenText = `${currentCust.name} का कुल बकाया बैलेंस ${bal} रुपये है।`;
    }
    onSpeak(spokenText, currentLang);
  };

  const handleWhatsAppReminder = () => {
    const phone = currentCust.phone ? currentCust.phone.replace(/[^0-9]/g, '') : '';
    const bal = currentCust.currentBalance || 0;
    let text = '';
    if (currentLang === 'te') {
      text = `నమస్కారం ${currentCust.name} గారు, మీ బోలీఖాతా కిరాణా బాకీ బ్యాలెన్స్ ₹${bal} ఉంది. దయచేసి వీలైనంత త్వరగా చెల్లించగలరు. ధన్యవాదాలు!`;
    } else if (currentLang === 'en') {
      text = `Dear ${currentCust.name}, your outstanding ledger balance is Rs. ${bal}. Kindly clear the payment at your earliest convenience. Thank you!`;
    } else {
      text = `नमस्ते ${currentCust.name} जी, आपकी किराना दुकान की कुल उधारी ₹${bal} बाकी है। कृपया समय पर भुगतान करें। धन्यवाद!`;
    }

    const waUrl = phone 
      ? `https://wa.me/91${phone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank');
  };

  const handleDeleteTransaction = async (txId) => {
    if (!window.confirm('Are you sure you want to delete this transaction and revert the balance?')) return;
    try {
      setIsDeletingTx(txId);
      await api.deleteTransaction(txId);
      await loadTransactions();
      if (onCustomerUpdated) {
        await onCustomerUpdated();
      }
    } catch (err) {
      alert('Error deleting transaction: ' + err.message);
    } finally {
      setIsDeletingTx(null);
    }
  };

  const handleDeleteCustomer = async () => {
    if (!window.confirm(`Delete customer ${currentCust.name} and all their transaction records?`)) return;
    try {
      await api.deleteCustomer(currentCust._id);
      if (onCustomerUpdated) {
        await onCustomerUpdated();
      }
      onClose();
    } catch (err) {
      alert('Error deleting customer: ' + err.message);
    }
  };

  const balance = currentCust.currentBalance || 0;
  const isDue = balance > 0;
  const isClear = balance === 0;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card ledger-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <div className="header-info">
            <h2 className="modal-title">
              {currentCust.name} {t.ledgerTitle}
            </h2>
            {currentCust.phone && (
              <span className="modal-subtitle">📞 +91 {currentCust.phone}</span>
            )}
          </div>
          <button type="button" className="close-modal-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Balance Highlight Banner */}
        <div className={`ledger-balance-banner ${isDue ? 'banner-due' : isClear ? 'banner-clear' : 'banner-advance'}`}>
          <div className="banner-details">
            <span className="banner-label">
              {isDue ? t.balanceDue : isClear ? t.balanceClear : t.balanceAdvance}
            </span>
            <span className="banner-amount">
              ₹{Math.abs(balance).toLocaleString('en-IN')}
            </span>
          </div>
          <div className="banner-actions">
            <button
              type="button"
              className="banner-action-btn speak-btn"
              onClick={handleSpeakBalance}
              title="Speak balance aloud"
            >
              <Volume2 size={18} />
              <span>{t.speakBalance}</span>
            </button>
            <button
              type="button"
              className="banner-action-btn whatsapp-btn"
              onClick={handleWhatsAppReminder}
              title="Send WhatsApp Reminder"
            >
              <MessageCircle size={18} />
              <span>WhatsApp</span>
            </button>
          </div>
        </div>

        {/* Quick Add Credit / Payment in modal */}
        <div className="ledger-quick-actions">
          <button
            type="button"
            className="quick-action-btn credit-action"
            onClick={() => {
              onClose();
              onOpenQuickTx(currentCust, 'credit');
            }}
          >
            <PlusCircle size={18} />
            <span>+ {t.giveCredit}</span>
          </button>
          <button
            type="button"
            className="quick-action-btn payment-action"
            onClick={() => {
              onClose();
              onOpenQuickTx(currentCust, 'payment');
            }}
          >
            <MinusCircle size={18} />
            <span>- {t.receivePayment}</span>
          </button>
        </div>

        {/* Transactions History Timeline */}
        <div className="transactions-history-section">
          <h3 className="section-title">
            <Calendar size={18} />
            <span>{t.historyTitle}</span>
            <span className="tx-count-badge">{transactions.length}</span>
          </h3>

          {isLoading ? (
            <div className="loading-state">Loading transactions...</div>
          ) : transactions.length === 0 ? (
            <div className="no-transactions-state">
              <CheckCircle size={36} className="empty-tx-icon" />
              <p>{t.noTransactions}</p>
            </div>
          ) : (
            <div className="transactions-timeline">
              {transactions.map((tx) => {
                const isCredit = tx.type === 'credit';
                const formattedDate = new Date(tx.date).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                });

                return (
                  <div key={tx._id} className="timeline-item">
                    <div className={`timeline-badge ${isCredit ? 'badge-credit' : 'badge-payment'}`}>
                      {isCredit ? '+' : '-'}
                    </div>

                    <div className="timeline-content">
                      <div className="timeline-row-top">
                        <span className={`tx-type-name ${isCredit ? 'type-credit' : 'type-payment'}`}>
                          {isCredit ? t.creditType : t.paymentType}
                        </span>
                        <span className={`tx-amount ${isCredit ? 'amount-credit' : 'amount-payment'}`}>
                          {isCredit ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                        </span>
                      </div>

                      <div className="timeline-row-mid">
                        <span className="tx-description">
                          {tx.description || (isCredit ? 'Udhaar' : 'Payment')}
                        </span>
                        <span className="tx-balance-snapshot">
                          Bal: ₹{tx.balanceAfter}
                        </span>
                      </div>

                      {tx.voiceRecordedText && (
                        <div className="tx-voice-tag">
                          <Mic size={12} />
                          <span>"{tx.voiceRecordedText}"</span>
                        </div>
                      )}

                      <div className="timeline-row-bottom">
                        <span className="tx-time">{formattedDate}</span>
                        <button
                          type="button"
                          className="tx-delete-btn"
                          onClick={() => handleDeleteTransaction(tx._id)}
                          disabled={isDeletingTx === tx._id}
                          title="Delete transaction"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="modal-footer">
          <button
            type="button"
            className="delete-customer-btn"
            onClick={handleDeleteCustomer}
          >
            <Trash2 size={16} />
            <span>Delete Customer</span>
          </button>
          <button type="button" className="close-btn" onClick={onClose}>
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}
