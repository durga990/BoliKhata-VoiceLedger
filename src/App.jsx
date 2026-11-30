import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import DashboardStats from './components/DashboardStats';
import VoiceMicHero from './components/VoiceMicHero';
import CustomerList from './components/CustomerList';
import CustomerDetailModal from './components/CustomerDetailModal';
import AddCustomerModal from './components/AddCustomerModal';
import QuickTransactionModal from './components/QuickTransactionModal';
import VoiceConfirmationModal from './components/VoiceConfirmationModal';
import DailySummaryModal from './components/DailySummaryModal';
import VoiceHelpGuide from './components/VoiceHelpGuide';

import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';
import { api } from './api/api';
import './App.css';

export default function App() {
  const [currentLang, setCurrentLang] = useState(() => {
    return localStorage.getItem('bolikhata_lang') || 'te';
  });
  const [liveTranscript, setLiveTranscript] = useState('');
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    localStorage.setItem('bolikhata_lang', currentLang);
  }, [currentLang]);
  const [summary, setSummary] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [balanceFilter, setBalanceFilter] = useState('all');
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);

  // Modals state
  const [activeLedgerCustomer, setActiveLedgerCustomer] = useState(null);
  const [quickTxState, setQuickTxState] = useState(null); // { customer, initialType }
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [isDailySummaryOpen, setIsDailySummaryOpen] = useState(false);
  const [isHelpGuideOpen, setIsHelpGuideOpen] = useState(false);
  const [voiceConfirmationData, setVoiceConfirmationData] = useState(null);

  // Speech Synthesis Hook (TTS)
  const { speak, isSoundboxEnabled, toggleSoundbox } = useSpeechSynthesis();

  // Load dashboard data
  const refreshData = useCallback(async () => {
    try {
      const [custRes, sumRes] = await Promise.all([
        api.getCustomers(searchQuery, balanceFilter),
        api.getDailySummary()
      ]);
      if (custRes.success) {
        setCustomers(custRes.data || []);
      }
      if (sumRes.success) {
        setSummary(sumRes.data);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    }
  }, [searchQuery, balanceFilter]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Voice Command Processing
  const handleProcessVoiceCommand = useCallback(async (commandText) => {
    if (!commandText || !commandText.trim()) return;

    try {
      setIsProcessingVoice(true);
      const res = await api.processVoiceCommand(commandText, currentLang, false);

      if (!res.success && res.intent === 'UNKNOWN') {
        if (res.spokenResponse) {
          speak(res.spokenResponse, currentLang);
        }
        return;
      }

      // Handle based on intent
      if (res.intent === 'DAILY_SUMMARY') {
        setIsDailySummaryOpen(true);
        if (res.spokenResponse) {
          speak(res.spokenResponse, currentLang);
        }
      } else if (res.intent === 'SHOW_LEDGER') {
        if (res.customer) {
          setActiveLedgerCustomer(res.customer);
        }
        if (res.spokenResponse) {
          speak(res.spokenResponse, currentLang);
        }
      } else if (res.intent === 'GET_BALANCE') {
        if (res.customer) {
          // Highlight or open ledger
          setActiveLedgerCustomer(res.customer);
        }
        if (res.spokenResponse) {
          speak(res.spokenResponse, currentLang);
        }
      } else if (res.intent === 'ADD_CREDIT' || res.intent === 'ADD_PAYMENT') {
        // Open confirmation modal
        setVoiceConfirmationData(res);
        if (res.spokenResponse) {
          speak(res.spokenResponse, currentLang);
        }
      }
    } catch (err) {
      console.error('Error processing command:', err);
    } finally {
      setIsProcessingVoice(false);
    }
  }, [currentLang, speak]);

  // Speech Recognition Hook (Direct Web Speech API with Continuous Capture)
  const {
    isListening,
    interimText,
    recognizedText,
    recognitionError,
    setRecognitionError,
    startListening,
    stopListening
  } = useSpeechRecognition({
    onTranscript: (txt) => {
      setLiveTranscript(txt);
    },
    onError: (err) => {
      console.warn('Speech recognition notice:', err);
    }
  });

  return (
    <div className="app-wrapper">
      {/* Header Bar */}
      <Header
        currentLang={currentLang}
        setCurrentLang={setCurrentLang}
        isSoundboxEnabled={isSoundboxEnabled}
        toggleSoundbox={toggleSoundbox}
        onOpenSummary={() => setIsDailySummaryOpen(true)}
        onOpenHelp={() => setIsHelpGuideOpen(true)}
        onDataRefresh={refreshData}
      />

      {/* Main Content */}
      <main className="main-content">
        {/* Metric Cards */}
        <DashboardStats
          summary={summary}
          currentLang={currentLang}
          onOpenSummary={() => setIsDailySummaryOpen(true)}
        />

        {/* Hero Voice Interaction Hub */}
        <VoiceMicHero
          currentLang={currentLang}
          onSelectLang={setCurrentLang}
          isListening={isListening}
          onStartListening={() => startListening(currentLang)}
          onStopListening={stopListening}
          interimText={interimText}
          recognizedText={recognizedText}
          liveTranscript={liveTranscript}
          onSubmitCommand={handleProcessVoiceCommand}
          isProcessing={isProcessingVoice}
          recognitionError={recognitionError}
          onDismissError={() => setRecognitionError && setRecognitionError(null)}
        />

        {/* Customer Ledger Directory */}
        <CustomerList
          customers={customers}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          balanceFilter={balanceFilter}
          setBalanceFilter={setBalanceFilter}
          onOpenAddCustomer={() => setIsAddCustomerOpen(true)}
          onOpenLedger={(cust) => setActiveLedgerCustomer(cust)}
          onQuickTransaction={(cust, type) => setQuickTxState({ customer: cust, initialType: type })}
          currentLang={currentLang}
        />
      </main>

      {/* MODALS */}
      {/* 1. Customer Detail / Full Ledger Modal */}
      {activeLedgerCustomer && (
        <CustomerDetailModal
          customer={activeLedgerCustomer}
          onClose={() => setActiveLedgerCustomer(null)}
          onOpenQuickTx={(cust, type) => setQuickTxState({ customer: cust, initialType: type })}
          onCustomerUpdated={refreshData}
          onSpeak={speak}
          currentLang={currentLang}
        />
      )}

      {/* 2. Add New Customer Modal */}
      {isAddCustomerOpen && (
        <AddCustomerModal
          onClose={() => setIsAddCustomerOpen(false)}
          onCustomerAdded={refreshData}
          currentLang={currentLang}
        />
      )}

      {/* 3. Quick Transaction (Credit / Payment) Modal */}
      {quickTxState && (
        <QuickTransactionModal
          customer={quickTxState.customer}
          initialType={quickTxState.initialType}
          onClose={() => setQuickTxState(null)}
          onTransactionComplete={refreshData}
          onSpeak={speak}
          currentLang={currentLang}
        />
      )}

      {/* 4. Voice Confirmation Dialog */}
      {voiceConfirmationData && (
        <VoiceConfirmationModal
          voiceResult={voiceConfirmationData}
          onClose={() => setVoiceConfirmationData(null)}
          onConfirmed={refreshData}
          onSpeak={speak}
          currentLang={currentLang}
        />
      )}

      {/* 5. Daily Summary Breakdown Modal */}
      {isDailySummaryOpen && (
        <DailySummaryModal
          summary={summary}
          onClose={() => setIsDailySummaryOpen(false)}
          onSpeak={speak}
          currentLang={currentLang}
        />
      )}

      {/* 6. Voice Help & Example Guide */}
      {isHelpGuideOpen && (
        <VoiceHelpGuide
          onClose={() => setIsHelpGuideOpen(false)}
          onSelectExample={handleProcessVoiceCommand}
          currentLang={currentLang}
        />
      )}
    </div>
  );
}
