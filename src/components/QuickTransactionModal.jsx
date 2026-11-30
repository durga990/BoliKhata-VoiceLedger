import React, { useState } from 'react';
import { X, PlusCircle, MinusCircle, IndianRupee, FileText } from 'lucide-react';
import confetti from 'canvas-confetti';
import { translations } from '../utils/translations';
import { api } from '../api/api';
import { playSuccessChime, playCreditChime } from '../utils/audioChime';

export default function QuickTransactionModal({
  customer,
  initialType = 'credit',
  onClose,
  onTransactionComplete,
  onSpeak,
  currentLang
}) {
  const [type, setType] = useState(initialType);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const t = translations[currentLang] || translations.hi;

  const currentBal = customer.currentBalance || 0;
  const numAmount = parseFloat(amount) || 0;
  const projectedBal = type === 'credit'
    ? currentBal + numAmount
    : currentBal - numAmount;

  const handleAmountShortcut = (val) => {
    setAmount(prev => {
      const cur = parseFloat(prev) || 0;
      return String(cur + val);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!numAmount || numAmount <= 0) {
      setErrorMsg('Please enter a valid amount greater than 0');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg('');

      const payload = {
        customerId: customer._id,
        type,
        amount: numAmount,
        description: description.trim() || (type === 'credit' ? 'Udhaar' : 'Payment received'),
        language: currentLang
      };

      const res = await api.createTransaction(payload);
      if (res.success) {
        // Sound and visual feedback
        if (type === 'payment') {
          playSuccessChime();
          // If balance reached 0 or less, celebratory confetti!
          if (projectedBal <= 0) {
            confetti({
              particleCount: 80,
              spread: 60,
              origin: { y: 0.7 }
            });
          }
        } else {
          playCreditChime();
        }

        // Voice feedback
        let speechMsg = '';
        if (type === 'credit') {
          speechMsg = currentLang === 'te'
            ? `${customer.name} ఖాతాలో ${numAmount} రూపాయలు ఉధార్ చేర్చబడింది.`
            : currentLang === 'en'
            ? `Recorded credit of ${numAmount} rupees for ${customer.name}.`
            : `${customer.name} के खाते में ${numAmount} रुपये उधार लिख दिए गए हैं।`;
        } else {
          speechMsg = currentLang === 'te'
            ? `${customer.name} నుండి ${numAmount} రూపాయలు వసూలు అయింది.`
            : currentLang === 'en'
            ? `Received payment of ${numAmount} rupees from ${customer.name}.`
            : `${customer.name} से ${numAmount} रुपये जमा प्राप्त हुए।`;
        }
        if (onSpeak) {
          onSpeak(speechMsg, currentLang);
        }

        if (onTransactionComplete) {
          await onTransactionComplete();
        }
        onClose();
      } else {
        setErrorMsg(res.message || 'Transaction failed');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Transaction failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card small-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="header-info">
            <h2 className="modal-title">
              {type === 'credit' ? t.giveCredit : t.receivePayment}
            </h2>
            <span className="modal-subtitle">Customer: {customer.name}</span>
          </div>
          <button type="button" className="close-modal-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Type Toggle Tabs */}
        <div className="type-toggle-tabs">
          <button
            type="button"
            className={`toggle-tab tab-credit ${type === 'credit' ? 'active' : ''}`}
            onClick={() => setType('credit')}
          >
            <PlusCircle size={18} />
            <span>{t.creditType}</span>
          </button>
          <button
            type="button"
            className={`toggle-tab tab-payment ${type === 'payment' ? 'active' : ''}`}
            onClick={() => setType('payment')}
          >
            <MinusCircle size={18} />
            <span>{t.paymentType}</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {errorMsg && <div className="form-error-banner">{errorMsg}</div>}

          {/* Amount Input */}
          <div className="form-field">
            <label className="field-label">
              <span>{t.amount} *</span>
            </label>
            <div className="field-input-wrapper amount-wrapper">
              <IndianRupee size={24} className="amount-currency-icon" />
              <input
                type="number"
                min="1"
                step="any"
                className="amount-input"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                required
                autoFocus
              />
            </div>
          </div>

          {/* Quick Amount Shortcuts */}
          <div className="quick-amount-chips">
            {[50, 100, 200, 500, 1000].map((val) => (
              <button
                key={val}
                type="button"
                className="amount-chip"
                onClick={() => handleAmountShortcut(val)}
              >
                +₹{val}
              </button>
            ))}
          </div>

          {/* Description */}
          <div className="form-field">
            <label className="field-label">
              <span>{t.notes}</span>
            </label>
            <div className="field-input-wrapper">
              <FileText size={18} className="field-icon" />
              <input
                type="text"
                className="text-input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={type === 'credit' ? 'e.g. Atta, Oil, Sugar' : 'e.g. Cash, GPay'}
              />
            </div>
          </div>

          {/* Projected Balance Preview Card */}
          <div className="projected-balance-preview">
            <div className="preview-row">
              <span>{t.currentBal}:</span>
              <span>₹{currentBal}</span>
            </div>
            <div className="preview-row highlight-row">
              <span>{t.projectedBal}:</span>
              <span className={`projected-amount ${projectedBal > 0 ? 'text-due' : 'text-clear'}`}>
                ₹{projectedBal}
              </span>
            </div>
          </div>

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
              type="submit"
              className={`btn ${type === 'credit' ? 'btn-danger' : 'btn-primary'}`}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : t.confirmBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
