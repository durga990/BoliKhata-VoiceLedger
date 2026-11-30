import React from 'react';
import { TrendingDown, TrendingUp, Users, Wallet } from 'lucide-react';
import { translations } from '../utils/translations';

export default function DashboardStats({ summary, currentLang, onOpenSummary }) {
  const t = translations[currentLang] || translations.hi;

  const totalUdhaar = summary ? (summary.totalOutstandingUdhaar || 0) : 0;
  const todayPayment = summary ? (summary.todayPayment || 0) : 0;
  const todayCredit = summary ? (summary.todayCredit || 0) : 0;
  const totalCustomers = summary ? (summary.totalCustomers || 0) : 0;

  return (
    <div className="stats-grid">
      {/* 1. Total Market Udhaar (Receivable) */}
      <div className="stat-card due-stat" onClick={onOpenSummary} role="button" tabIndex={0}>
        <div className="stat-header">
          <span className="stat-label">{t.totalUdhaar}</span>
          <div className="stat-icon-wrapper due-icon">
            <TrendingDown size={20} />
          </div>
        </div>
        <div className="stat-value due-value">
          ₹{totalUdhaar.toLocaleString('en-IN')}
        </div>
        <div className="stat-meta">
          <span>Aapko market se lena hai</span>
        </div>
      </div>

      {/* 2. Today's Collections (Payment Received) */}
      <div className="stat-card payment-stat" onClick={onOpenSummary} role="button" tabIndex={0}>
        <div className="stat-header">
          <span className="stat-label">{t.todayCollection}</span>
          <div className="stat-icon-wrapper payment-icon">
            <TrendingUp size={20} />
          </div>
        </div>
        <div className="stat-value payment-value">
          ₹{todayPayment.toLocaleString('en-IN')}
        </div>
        <div className="stat-meta">
          <span>{summary?.todayPaymentCount || 0} payments today</span>
        </div>
      </div>

      {/* 3. Today's Credit Given */}
      <div className="stat-card credit-stat" onClick={onOpenSummary} role="button" tabIndex={0}>
        <div className="stat-header">
          <span className="stat-label">{t.todayCredit}</span>
          <div className="stat-icon-wrapper credit-icon">
            <Wallet size={20} />
          </div>
        </div>
        <div className="stat-value credit-value">
          ₹{todayCredit.toLocaleString('en-IN')}
        </div>
        <div className="stat-meta">
          <span>{summary?.todayCreditCount || 0} udhaar entries</span>
        </div>
      </div>

      {/* 4. Total Customers */}
      <div className="stat-card customers-stat">
        <div className="stat-header">
          <span className="stat-label">{t.totalCustomers}</span>
          <div className="stat-icon-wrapper customers-icon">
            <Users size={20} />
          </div>
        </div>
        <div className="stat-value customers-value">
          {totalCustomers}
        </div>
        <div className="stat-meta">
          <span>{t.customersCountSuffix}</span>
        </div>
      </div>
    </div>
  );
}
