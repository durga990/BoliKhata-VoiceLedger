import React from 'react';
import { 
  Search, 
  UserPlus, 
  PlusCircle, 
  MinusCircle, 
  BookOpen, 
  Phone, 
  ChevronRight,
  UserCheck
} from 'lucide-react';
import { translations } from '../utils/translations';

export default function CustomerList({
  customers,
  searchQuery,
  setSearchQuery,
  balanceFilter,
  setBalanceFilter,
  onOpenAddCustomer,
  onOpenLedger,
  onQuickTransaction,
  currentLang
}) {
  const t = translations[currentLang] || translations.hi;

  const getInitials = (name) => {
    if (!name) return 'C';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  };

  return (
    <section className="customer-list-section">
      {/* Top Controls: Search, Filters & Add Button */}
      <div className="list-controls-bar">
        <div className="search-box-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="customer-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
          />
          {searchQuery && (
            <button 
              type="button" 
              className="clear-search-btn"
              onClick={() => setSearchQuery('')}
            >
              ×
            </button>
          )}
        </div>

        <div className="filters-and-add">
          <div className="filter-pills">
            <button
              type="button"
              className={`filter-pill ${balanceFilter === 'all' ? 'active' : ''}`}
              onClick={() => setBalanceFilter('all')}
            >
              {t.filterAll}
            </button>
            <button
              type="button"
              className={`filter-pill due-pill ${balanceFilter === 'due' ? 'active' : ''}`}
              onClick={() => setBalanceFilter('due')}
            >
              {t.filterDue}
            </button>
            <button
              type="button"
              className={`filter-pill clear-pill ${balanceFilter === 'clear' ? 'active' : ''}`}
              onClick={() => setBalanceFilter('clear')}
            >
              {t.filterClear}
            </button>
          </div>

          <button
            type="button"
            className="add-customer-btn"
            onClick={onOpenAddCustomer}
          >
            <UserPlus size={18} />
            <span>{t.addCustomerBtn}</span>
          </button>
        </div>
      </div>

      {/* Customers Cards List */}
      <div className="customer-cards-container">
        {customers.length === 0 ? (
          <div className="empty-customers-state">
            <UserCheck size={48} className="empty-icon" />
            <h3>{t.noCustomersFound}</h3>
            <p>Try searching with another name or add a new customer.</p>
            <button
              type="button"
              className="add-customer-btn empty-btn"
              onClick={onOpenAddCustomer}
            >
              <UserPlus size={18} />
              <span>{t.addCustomerBtn}</span>
            </button>
          </div>
        ) : (
          <div className="customers-grid">
            {customers.map((cust) => {
              const balance = cust.currentBalance || 0;
              const isDue = balance > 0;
              const isClear = balance === 0;
              const isAdvance = balance < 0;

              return (
                <div key={cust._id} className="customer-card">
                  {/* Card Header */}
                  <div className="card-top-row" onClick={() => onOpenLedger(cust)}>
                    <div className="customer-info-group">
                      <div className="customer-avatar">
                        {getInitials(cust.name)}
                      </div>
                      <div className="customer-text">
                        <h3 className="customer-name">{cust.name}</h3>
                        {cust.phone ? (
                          <div className="customer-phone">
                            <Phone size={13} />
                            <span>{cust.phone}</span>
                          </div>
                        ) : (
                          <span className="customer-phone empty">No phone</span>
                        )}
                      </div>
                    </div>

                    <div className="customer-balance-box">
                      <div className="balance-label">
                        {isDue ? t.balanceDue : isClear ? t.balanceClear : t.balanceAdvance}
                      </div>
                      <div className={`balance-amount ${isDue ? 'balance-due' : isClear ? 'balance-clear' : 'balance-advance'}`}>
                        ₹{Math.abs(balance).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="card-actions-bar">
                    <button
                      type="button"
                      className="card-action-btn credit-btn"
                      onClick={() => onQuickTransaction(cust, 'credit')}
                      title="Give Credit / Udhaar"
                    >
                      <PlusCircle size={16} />
                      <span>{t.giveCredit}</span>
                    </button>

                    <button
                      type="button"
                      className="card-action-btn payment-btn"
                      onClick={() => onQuickTransaction(cust, 'payment')}
                      title="Receive Payment"
                    >
                      <MinusCircle size={16} />
                      <span>{t.receivePayment}</span>
                    </button>

                    <button
                      type="button"
                      className="card-action-btn ledger-btn"
                      onClick={() => onOpenLedger(cust)}
                      title="View Customer Ledger"
                    >
                      <BookOpen size={16} />
                      <span>{t.viewLedger}</span>
                      <ChevronRight size={14} className="arrow-icon" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
