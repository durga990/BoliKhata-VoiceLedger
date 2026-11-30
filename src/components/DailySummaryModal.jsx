import React from 'react';
import { 
  X, 
  Volume2, 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Users, 
  CheckCircle,
  FileSpreadsheet
} from 'lucide-react';
import { translations } from '../utils/translations';

export default function DailySummaryModal({
  summary,
  onClose,
  onSpeak,
  currentLang
}) {
  const t = translations[currentLang] || translations.hi;

  const todayCredit = summary?.todayCredit || 0;
  const todayPayment = summary?.todayPayment || 0;
  const netFlow = todayPayment - todayCredit;
  const txCount = summary?.todayTransactionsCount || 0;
  const totalOutstanding = summary?.totalOutstandingUdhaar || 0;
  const recentTxs = summary?.recentTransactions || [];

  const handleSpeakSummary = () => {
    let text = '';
    if (currentLang === 'te') {
      text = `ఈ రోజు మొత్తం కలెక్షన్ ${todayPayment} రూపాయలు, ఇచ్చిన ఉధార్ ${todayCredit} రూపాయలు. మార్కెట్లో మొత్తం బాకీ ${totalOutstanding} రూపాయలు.`;
    } else if (currentLang === 'en') {
      text = `Today's total collections are rupees ${todayPayment}. Credit given is rupees ${todayCredit}. Total outstanding market balance is rupees ${totalOutstanding}.`;
    } else {
      text = `आज कुल ${todayPayment} रुपये कलेक्शन हुआ है, और ${todayCredit} रुपये उधार दिया गया है। मार्केट में कुल बकाया ${totalOutstanding} रुपये है।`;
    }
    onSpeak(text, currentLang);
  };

  const formattedDate = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card summary-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="header-info">
            <h2 className="modal-title">{t.dailySummaryTitle}</h2>
            <span className="modal-subtitle">
              <Calendar size={14} />
              <span>{formattedDate}</span>
            </span>
          </div>
          <button type="button" className="close-modal-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Speak Summary Banner */}
        <div className="speak-summary-cta">
          <button
            type="button"
            className="btn btn-primary speak-summary-btn"
            onClick={handleSpeakSummary}
          >
            <Volume2 size={20} />
            <span>{t.speakSummary}</span>
          </button>
        </div>

        {/* 4 Metrics in Modal */}
        <div className="summary-metrics-grid">
          <div className="summary-metric-box payment-box">
            <div className="box-icon">
              <TrendingUp size={20} />
            </div>
            <div className="box-details">
              <span className="box-label">{t.paymentReceived}</span>
              <span className="box-value">₹{todayPayment.toLocaleString('en-IN')}</span>
              <span className="box-sub">{summary?.todayPaymentCount || 0} collections</span>
            </div>
          </div>

          <div className="summary-metric-box credit-box">
            <div className="box-icon">
              <TrendingDown size={20} />
            </div>
            <div className="box-details">
              <span className="box-label">{t.creditGiven}</span>
              <span className="box-value">₹{todayCredit.toLocaleString('en-IN')}</span>
              <span className="box-sub">{summary?.todayCreditCount || 0} udhaar</span>
            </div>
          </div>

          <div className="summary-metric-box net-box">
            <div className="box-icon">
              <Wallet size={20} />
            </div>
            <div className="box-details">
              <span className="box-label">{t.netFlow}</span>
              <span className={`box-value ${netFlow >= 0 ? 'text-clear' : 'text-due'}`}>
                {netFlow >= 0 ? '+' : ''}₹{netFlow.toLocaleString('en-IN')}
              </span>
              <span className="box-sub">Cash balance impact</span>
            </div>
          </div>

          <div className="summary-metric-box total-box">
            <div className="box-icon">
              <Users size={20} />
            </div>
            <div className="box-details">
              <span className="box-label">{t.txCount}</span>
              <span className="box-value">{txCount}</span>
              <span className="box-sub">Today's entries</span>
            </div>
          </div>
        </div>

        {/* Recent Transactions List */}
        <div className="recent-activity-section">
          <h3 className="section-title">
            <FileSpreadsheet size={18} />
            <span>Recent Activity</span>
          </h3>

          {recentTxs.length === 0 ? (
            <p className="no-recent-text">No activity recorded today yet.</p>
          ) : (
            <div className="mini-transactions-list">
              {recentTxs.slice(0, 5).map((tx) => {
                const isCredit = tx.type === 'credit';
                return (
                  <div key={tx._id} className="mini-tx-row">
                    <div className="mini-tx-cust">
                      <span className="mini-cust-name">{tx.customerName}</span>
                      <span className="mini-tx-desc">{tx.description || (isCredit ? 'Udhaar' : 'Payment')}</span>
                    </div>
                    <div className={`mini-tx-amount ${isCredit ? 'text-due' : 'text-clear'}`}>
                      {isCredit ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary full-width" onClick={onClose}>
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}
