import React, { useState } from 'react';
import { X, UserPlus, Phone, IndianRupee, FileText } from 'lucide-react';
import { translations } from '../utils/translations';
import { api } from '../api/api';

export default function AddCustomerModal({ onClose, onCustomerAdded, currentLang }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [initialBalance, setInitialBalance] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const t = translations[currentLang] || translations.hi;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Please enter customer name');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg('');
      const payload = {
        name: name.trim(),
        phone: phone.trim(),
        initialBalance: Number(initialBalance) || 0,
        languagePreference: currentLang,
        notes: notes.trim()
      };

      const res = await api.createCustomer(payload);
      if (res.success) {
        if (onCustomerAdded) {
          await onCustomerAdded(res.data);
        }
        onClose();
      } else {
        setErrorMsg(res.message || 'Failed to add customer');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to add customer');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card small-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="header-info">
            <h2 className="modal-title">{t.addNewCustomer}</h2>
          </div>
          <button type="button" className="close-modal-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {errorMsg && <div className="form-error-banner">{errorMsg}</div>}

          {/* Name */}
          <div className="form-field">
            <label className="field-label">
              <span>{t.custName} *</span>
            </label>
            <div className="field-input-wrapper">
              <UserPlus size={18} className="field-icon" />
              <input
                type="text"
                className="text-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ramesh Kumar"
                required
                autoFocus
              />
            </div>
          </div>

          {/* Phone */}
          <div className="form-field">
            <label className="field-label">
              <span>{t.custPhone}</span>
            </label>
            <div className="field-input-wrapper">
              <Phone size={18} className="field-icon" />
              <input
                type="tel"
                className="text-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 9876543210"
              />
            </div>
          </div>

          {/* Initial Balance */}
          <div className="form-field">
            <label className="field-label">
              <span>{t.initBalance}</span>
            </label>
            <div className="field-input-wrapper">
              <IndianRupee size={18} className="field-icon" />
              <input
                type="number"
                min="0"
                step="any"
                className="text-input"
                value={initialBalance}
                onChange={(e) => setInitialBalance(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>

          {/* Notes */}
          <div className="form-field">
            <label className="field-label">
              <span>{t.notes}</span>
            </label>
            <div className="field-input-wrapper">
              <FileText size={18} className="field-icon" />
              <input
                type="text"
                className="text-input"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Lane 3, near temple"
              />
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
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : t.saveCustomer}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
