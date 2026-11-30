import React, { useState } from 'react';
import { 
  X, 
  CheckCircle, 
  ArrowRight, 
  User, 
  IndianRupee, 
  Mic, 
  AlertCircle,
  PlusCircle,
  MinusCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { translations } from '../utils/translations';
import { api } from '../api/api';
import { playSuccessChime, playCreditChime } from '../utils/audioChime';

export default function VoiceConfirmationModal({
  voiceResult,
  onClose,
  onConfirmed,
  onSpeak,
  currentLang
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const t = translations[currentLang] || translations.hi;

  const {
    intent,
    type,
    amount,
    customer,
    customerFound,
    suggestedCustomerName,
    requiresCustomerCreation,
    projectedBalance,
    spokenResponse,
    parsed
  } = voiceResult;

  const handleConfirm = async () => {
    try {
      setIsSubmitting(true);
      setErrorMsg('');

      let activeCustomer = customer;

      // If customer doesn't exist yet, auto-create customer first
      if (requiresCustomerCreation && !activeCustomer) {
        const createRes = await api.createCustomer({
          name: suggestedCustomerName || 'New Customer',
          phone: '',
          initialBalance: 0,
          languagePreference: currentLang,
          notes: 'Created via voice command'
        });
        if (!createRes.success) {
          throw new Error('Failed to create customer');
        }
        activeCustomer = createRes.data;
      }

      // Record transaction
      const txRes = await api.createTransaction({
        customerId: activeCustomer._id,
        type: type || (intent === 'ADD_CREDIT' ? 'credit' : 'payment'),
        amount: Number(amount),
        description: `Voice: ${parsed?.rawText || ''}`,
        voiceRecordedText: parsed?.rawText || '',
        language: currentLang
      });

      if (!txRes.success) {
        throw new Error(txRes.message || 'Transaction failed');
      }

      // Play chime & confetti
      if (type === 'payment') {
        playSuccessChime();
        if (projectedBalance <= 0) {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
        }
      } else {
        playCreditChime();
      }

      // Speak confirmation
      if (spokenResponse && onSpeak) {
        onSpeak(spokenResponse, currentLang);
      }

      if (onConfirmed) {
        await onConfirmed();
      }
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save transaction');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isCredit = type === 'credit' || intent === 'ADD_CREDIT';
  const custName = customer?.name || suggestedCustomerName || 'Customer';
  const currentBal = customer?.currentBalance || 0;
  const targetBal = projectedBalance !== undefined 
    ? projectedBalance 
    : (isCredit ? currentBal + Number(amount) : currentBal - Number(amount));

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card voice-confirm-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="header-info">
            <h2 className="modal-title">{t.confirmTitle}</h2>
          </div>
          <button type="button" className="close-modal-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="confirm-content">
          {errorMsg && <div className="form-error-banner">{errorMsg}</div>}

          {/* Voice Command Heard Banner */}
          <div className="heard-transcript-pill">
            <Mic size={16} className="heard-icon" />
            <span className="heard-text">"{parsed?.rawText || ''}"</span>
          </div>

          {/* New Customer Warning if applicable */}
          {requiresCustomerCreation && (
            <div className="alert-notice-box">
              <AlertCircle size={18} />
              <span>
                "{suggestedCustomerName}" is a new customer. A new ledger entry will be created.
              </span>
            </div>
          )}

          {/* Main Confirmation Overview Card */}
          <div className={`action-summary-card ${isCredit ? 'credit-summary' : 'payment-summary'}`}>
            <div className="action-type-pill">
              {isCredit ? <PlusCircle size={18} /> : <MinusCircle size={18} />}
              <span>{isCredit ? t.creditType : t.paymentType}</span>
            </div>

            <div className="summary-amount-display">
              <span className="currency-symbol">₹</span>
              <span className="amount-number">{Number(amount).toLocaleString('en-IN')}</span>
            </div>

            <div className="summary-customer-name">
              <User size={18} />
              <span>{custName}</span>
            </div>
          </div>

          {/* Balance Flow (Current -> Projected) */}
          <div className="balance-flow-comparison">
            <div className="flow-step">
              <span className="flow-label">{t.currentBal}</span>
              <span className="flow-value">₹{currentBal}</span>
            </div>

            <ArrowRight size={20} className="flow-arrow" />

            <div className="flow-step highlight">
              <span className="flow-label">{t.projectedBal}</span>
              <span className={`flow-value ${targetBal > 0 ? 'text-due' : 'text-clear'}`}>
                ₹{targetBal}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="modal-actions-row">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              {t.cancelBtn}
            </button>
            <button
              type="button"
              className={`btn ${isCredit ? 'btn-danger' : 'btn-primary'} btn-large`}
              onClick={handleConfirm}
              disabled={isSubmitting}
            >
              <CheckCircle size={20} />
              <span>{isSubmitting ? 'Saving...' : t.confirmBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
