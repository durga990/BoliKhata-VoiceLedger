import React from 'react';
import { X, Mic, Volume2, Sparkles, CheckCircle2 } from 'lucide-react';
import { translations } from '../utils/translations';

export default function VoiceHelpGuide({ onClose, onSelectExample, currentLang }) {
  const t = translations[currentLang] || translations.hi;

  const commandCategories = [
    {
      title: '1. उधारी लिखना / Add Credit (Udhaar)',
      icon: '➕',
      examples: [
        { text: 'Ramesh ki 250 rupaye udhaar likho', desc: 'Hindi: रमेश के खाते में ₹250 उधार' },
        { text: 'Ramesh ki 250 rupayala udhaar rayi', desc: 'Telugu: రమేష్ కు ₹250 అప్పు' },
        { text: 'Add credit 250 for Ramesh', desc: 'English: Add ₹250 credit' }
      ]
    },
    {
      title: '2. रुपये जमा करना / Add Payment (Jama)',
      icon: '💵',
      examples: [
        { text: 'Suresh ne 500 rupaye diye', desc: 'Hindi: सुरेश से ₹500 जमा' },
        { text: 'Suresh 500 rupayalu ichadu', desc: 'Telugu: సురేష్ ₹500 ఇచ్చాడు' },
        { text: 'Received 500 payment from Suresh', desc: 'English: Payment from Suresh' }
      ]
    },
    {
      title: '3. बैलेंस पूछना / Query Balance',
      icon: '❓',
      examples: [
        { text: 'Ramesh ka balance kitna hai?', desc: 'Hindi: रमेश का बकाया बैलेंस' },
        { text: 'Ramesh balance entha?', desc: 'Telugu: రమేష్ బాకీ ఎంత?' },
        { text: "What is Ramesh's balance?", desc: "English: Customer's balance" }
      ]
    },
    {
      title: '4. खाता देखना / View Ledger History',
      icon: '📖',
      examples: [
        { text: 'Ramesh ka hisaab dikhao', desc: 'Hindi: रमेश का बहीखाता खोलें' },
        { text: 'Ramesh hisaab chupinchu', desc: 'Telugu: రమేష్ ఖాతా చూపించు' },
        { text: 'Show ledger for Ramesh', desc: 'English: Open ledger profile' }
      ]
    },
    {
      title: '5. आज का कलेक्शन / Daily Summary',
      icon: '📊',
      examples: [
        { text: 'Aaj kitna collection hua?', desc: 'Hindi: आज का कुल हिसाब' },
        { text: 'Ee roju entha collection vachindi?', desc: 'Telugu: ఈ రోజు కలెక్షన్ ఎంత?' },
        { text: "What is today's collection?", desc: "English: Today's summary" }
      ]
    }
  ];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card help-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="header-info">
            <h2 className="modal-title">🎙️ Voice Commands Guide</h2>
            <span className="modal-subtitle">
              Shopkeeper Voice Shortcuts (Hindi, Telugu & English)
            </span>
          </div>
          <button type="button" className="close-modal-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="help-modal-body">
          <div className="help-tip-banner">
            <Sparkles size={18} />
            <span>
              Tip: Click any command below to test it immediately without needing to speak!
            </span>
          </div>

          <div className="categories-list">
            {commandCategories.map((cat, idx) => (
              <div key={idx} className="category-block">
                <h3 className="category-title">
                  <span className="cat-icon">{cat.icon}</span>
                  <span>{cat.title}</span>
                </h3>

                <div className="examples-subgrid">
                  {cat.examples.map((ex, eIdx) => (
                    <div
                      key={eIdx}
                      className="example-command-row"
                      onClick={() => {
                        onSelectExample(ex.text);
                        onClose();
                      }}
                      role="button"
                      tabIndex={0}
                    >
                      <div className="example-text-col">
                        <span className="command-str">"{ex.text}"</span>
                        <span className="command-desc">{ex.desc}</span>
                      </div>
                      <span className="try-pill">Click to Try</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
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
