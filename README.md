# 🎙️ BoliKhata (बोलीखाता / బోలీఖాతా)
### *Voice-First Digital Ledger for Indian Small Shopkeepers*
> **"आवाज़ ही खाता है"** | **"మాటలే లెడ్జర్"** | **"Voice is the Ledger"**

[![Tech Stack](https://img.shields.io/badge/Stack-MERN%20%2B%20Vite%20%2B%20WebSpeechAPI-10b981.svg)](#technology-stack)
[![Multilingual](https://img.shields.io/badge/Languages-Hindi%20%7C%20Telugu%20%7C%20English-047857.svg)](#voice-commands)
[![Deployment](https://img.shields.io/badge/Deploy-Vercel%20%2B%20Render%20%2B%20Atlas-blue.svg)](#deployment-guide)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg)](#docker-support)

---

## 📌 Problem & Motivation

India is home to **over 12 million Kirana (corner grocery) stores**, tea stalls, and small retail merchants. While over 70% of transactions still involve customer credit (*Udhaar* or *Appu*), shopkeepers face immense friction:
- **Paper Bahi-Khatas get lost, torn, or coffee-stained**, leading to forgotten dues and dispute losses averaging ₹15,000–₹45,000 annually per shop.
- **Existing ledger apps require too many taps**, manual typing on cramped mobile keyboards, and language literacy that small vendors find exhausting during peak customer rush.
- **Shopkeepers need speed**: While packing lentils, sugar, or milk packets with flour-covered hands, typing is impossible.

**BoliKhata** solves this with a **zero-friction, voice-first ledger**. The shopkeeper simply taps a large microphone button (or speaks hands-free) in **Telugu**, **Hindi**, or **English**:
> *"Ramesh ki 250 rupaye udhaar likho"* → Added! Balance updated to ₹1,000.  
> *"Suresh ne 500 rupaye diye"* → Payment recorded! Soundbox chimes and speaks confirmation!  
> *"Ramesh ka balance kitna hai?"* → Speaks: *"Ramesh ka kul baaki balance 750 rupaye hai."*  
> *"Aaj kitna collection hua?"* → Speaks today's daily collection summary.

---

## 🚀 Key Features

1. **Voice-First Command Processing**:
   - Built-in Natural Language Parser supporting **Hindi** (`hi-IN`), **Telugu** (`te-IN`), and **Indian English** (`en-IN`).
   - Supports both native Devanagari/Telugu scripts and natural Romanized phonetic speech (*Hinglish* / *Teluglish*).
   - Conversational number word parser (e.g. *do sau pachaas*, *aidu vandalu*, *five hundred*).
   - Real-time live transcript visualizer and instant clickable suggestion chips.
   - Accessible **manual text input fallback** for noisy environments.

2. **PayTM / PhonePe Style Soundbox Voice Feedback**:
   - Browser **SpeechSynthesis** speaks confirmations aloud in the merchant's chosen language.
   - Synthesizes authentic dual-bell payment chimes using the **Web Audio API** (0 external audio files needed).
   - Celebratory confetti particle explosion when a customer clears their balance in full.

3. **Customer & Udhaar Ledger Management**:
   - Add, edit, search, and delete customers.
   - Clear visual status: **Due / Baaki** (Red), **All Clear / Nil** (Green), **Advance** (Blue).
   - Chronological ledger timeline with voice tags, timestamps, running balance snapshots, and void/revert options.
   - One-click **WhatsApp Payment Reminder** generator with pre-filled polite reminder messages in Hindi, Telugu, or English.

4. **Daily Analytics & Business Summary**:
   - Total market credit given today.
   - Total payments collected today.
   - Total outstanding Udhaar across all customers.
   - Today's net cash flow and transaction counts.
   - *"Speak Summary"* button reads out today's business results aloud.

5. **Resilient Dual-Mode Data Layer**:
   - Full **MongoDB & Mongoose** integration with atomic balance updates.
   - **Zero-Crash Resilient Fallback**: If MongoDB is not running locally during evaluation or offline demos, the server automatically operates via an in-memory datastore seeded with realistic Indian kirana records. Everything works 100% out of the box!

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, Lucide React Icons, Canvas Confetti |
| **Voice Processing** | Web Speech API (`SpeechRecognition` & `SpeechSynthesis`), Custom Multilingual NLP Engine |
| **Audio Synthesizer** | Web Audio API (Dynamic Frequency Oscillators & Soundbox Chime) |
| **Backend** | Node.js, Express.js, CORS, Morgan |
| **Database** | MongoDB with Mongoose (with In-Memory Fallback) |
| **Containerization** | Docker, Docker Compose, Multi-stage Nginx SPA |
| **Deployment** | Vercel (Frontend), Render (Backend), MongoDB Atlas (Cloud Database) |

---

## 📂 Project Structure

```
bolikhata/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection with resilient fallback
│   ├── controllers/
│   │   ├── customerController.js   # Customer CRUD & transaction queries
│   │   ├── transactionController.js# Credit/Payment atomic balance updates
│   │   └── voiceController.js      # Multilingual NLP intent resolution
│   ├── models/
│   │   ├── Customer.js             # Mongoose Customer schema
│   │   └── Transaction.js          # Mongoose Transaction schema
│   ├── routes/
│   │   ├── customerRoutes.js
│   │   ├── transactionRoutes.js
│   │   ├── ledgerRoutes.js
│   │   └── voiceRoutes.js
│   ├── services/
│   │   ├── memoryStore.js          # Resilient in-memory store for evaluation
│   │   └── nlpService.js           # Hindi/Telugu/English voice NLP parser
│   ├── seed/
│   │   └── sampleData.js           # Demo database seeder
│   ├── Dockerfile                  # Production backend container
│   ├── server.js                   # Express server entry point
│   ├── package.json
│   ├── .env.example
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── api.js              # REST API Client
│   │   ├── components/
│   │   │   ├── Header.jsx          # Top bar, language switch & soundbox toggle
│   │   │   ├── DashboardStats.jsx  # 4 KPI cards (Udhaar, Collections, Customers)
│   │   │   ├── VoiceMicHero.jsx    # Pulsing microphone, waveform, chips & input
│   │   │   ├── CustomerList.jsx    # Customer directory & quick action buttons
│   │   │   ├── CustomerDetailModal.jsx # Ledger timeline & WhatsApp reminder
│   │   │   ├── AddCustomerModal.jsx    # New customer modal
│   │   │   ├── QuickTransactionModal.jsx# Fast Credit/Payment recording
│   │   │   ├── VoiceConfirmationModal.jsx# Intent confirmation modal
│   │   │   ├── DailySummaryModal.jsx   # Business daily summary
│   │   │   └── VoiceHelpGuide.jsx      # Voice commands cheat sheet
│   │   ├── hooks/
│   │   │   ├── useSpeechRecognition.js # Web Speech recognition hook
│   │   │   └── useSpeechSynthesis.js   # Web Speech synthesis TTS hook
│   │   ├── utils/
│   │   │   ├── audioChime.js       # Web Audio API soundbox sound effects
│   │   │   ├── nlpParser.js        # Client-side instant command parser
│   │   │   └── translations.js     # Trilingual UI strings (HI, TE, EN)
│   │   ├── App.jsx                 # App controller & layout
│   │   ├── App.css                 # Responsive stylesheet
│   │   ├── index.css               # Global theme tokens
│   │   └── main.jsx
│   ├── Dockerfile                  # Multi-stage Nginx production container
│   ├── vite.config.js              # Vite bundler & backend proxy config
│   ├── index.html
│   ├── package.json
│   ├── .env.example
│   └── .env
│
├── docker-compose.yml              # Multi-container orchestration (Mongo + App)
├── start-dev.bat                   # Windows 1-Click Launch Script
├── HACKATHON_PRESENTATION.md       # Pitch deck & live demo guide
├── .gitignore
└── README.md
```

---

## 💻 Windows Setup & Execution Guide

### Prerequisites
- **Node.js**: v18 or higher (v20+ recommended)
- **Web Browser**: Google Chrome, Microsoft Edge, or any Chromium browser with SpeechRecognition support.

### Step 1: Clone or Navigate to the Project
Open **PowerShell** or **Command Prompt**:
```powershell
cd c:\Users\DURGA\Desktop\bolikhata
```

### Step 2: One-Click Startup (Easiest Method)
Double-click `start-dev.bat` or run:
```powershell
.\start-dev.bat
```
This automatically launches both the backend and frontend in separate console windows.

---

### Step 3: Manual Startup via Two Windows Terminals

#### Terminal 1 — Start Backend Server:
```powershell
cd backend
npm install
npm start
```
*Expected Output:*
```
🎙️  BoliKhata Backend Server running on port 5000
🌍  Environment: development
📡  Health check: http://localhost:5000/api/health
```

#### Terminal 2 — Start Frontend Application:
```powershell
cd frontend
npm install
npm run dev
```
*Expected Output:*
```
  VITE v5.4.14  ready in 250 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

Now open **`http://localhost:5173`** in Google Chrome or Microsoft Edge.

---

## 🗄️ MongoDB Setup Instructions

BoliKhata supports both **MongoDB Atlas (Cloud)** and **Local MongoDB**.

### Option A: MongoDB Atlas (Recommended for Cloud & Deployment)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free M0 Cluster.
2. Under **Database Access**, create a database user (e.g., `bolikhata_admin`).
3. Under **Network Access**, add IP `0.0.0.0/0` (Allow access from anywhere).
4. Click **Connect** → **Drivers** → Copy your connection string.
5. In `backend/.env`, paste your URI:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/bolikhata?retryWrites=true&w=majority
   CLIENT_URL=http://localhost:5173
   ```
6. Seed sample customers & transactions:
   ```powershell
   cd backend
   npm run seed
   ```

### Option B: Local MongoDB Daemon
If you have MongoDB Community Server installed locally on Windows:
```powershell
# Start local mongod service
net start MongoDB
```
Your default `MONGO_URI=mongodb://localhost:27017/bolikhata` will connect automatically.

### Option C: Instant In-Memory Mode (Zero Setup Needed!)
If MongoDB is not installed or configured on your testing machine, **BoliKhata automatically switches to its built-in in-memory store**. You will never encounter a crash; sample customers (*Ramesh Kumar*, *Suresh Patel*, *Venkatesh Rao*, *Priya Sharma*) and transactions are pre-loaded!

---

## 🐳 Docker Support

Run the entire stack (MongoDB + Backend + Frontend) in isolated Docker containers:

```bash
# Build and start all services
docker-compose up --build

# Run in background (detached mode)
docker-compose up -d

# Stop services
docker-compose down
```

- **Frontend Application**: `http://localhost:5173` or `http://localhost:80`
- **Backend API**: `http://localhost:5000/api/health`
- **MongoDB**: `localhost:27017`

---

## 🚀 Deployment Guide (Vercel & Render)

### 1. Backend Deployment on Render.com
1. Create a free account on [Render.com](https://render.com).
2. Click **New +** → **Web Service** → Connect your GitHub repository.
3. Configure the settings:
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
4. In the **Environment Variables** section, add:
   - `NODE_ENV` = `production`
   - `PORT` = `10000`
   - `MONGO_URI` = *Your MongoDB Atlas Connection String*
   - `CLIENT_URL` = *Your Vercel URL (e.g. `https://bolikhata.vercel.app`)*
5. Click **Deploy Web Service**. Copy the generated URL (e.g., `https://bolikhata-api.onrender.com`).

---

### 2. Frontend Deployment on Vercel
1. Create a free account on [Vercel](https://vercel.com).
2. Click **Add New...** → **Project** → Import your repository.
3. Configure the settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. In **Environment Variables**, add:
   - `VITE_API_URL` = `https://bolikhata-api.onrender.com` (Your Render backend URL)
5. Click **Deploy**. Your BoliKhata app is now live!

---

## 🎤 Demo Instructions & Example Voice Commands

BoliKhata includes interactive clickable voice chips so you can test instantly even if your microphone is muted.

### 1. Hindi Voice Commands (`हिन्दी`)
| Voice Command | Action Taken | Audio Confirmation |
|---|---|---|
| *"Ramesh ki 250 rupaye udhaar likho"* | Adds ₹250 Udhaar to Ramesh | *"Ramesh ke khate mein 250 rupaye udhaar likh diye gaye hain. Naya balance 1000 rupaye hai."* |
| *"Suresh ne 500 rupaye diye"* | Records ₹500 payment from Suresh | *"Suresh se 500 rupaye jama praapt hue. Ab baki balance -300 rupaye hai."* |
| *"Ramesh ka balance kitna hai?"* | Queries Ramesh's balance | *"Ramesh ka kul baki balance 750 rupaye hai."* |
| *"Ramesh ka hisaab dikhao"* | Opens Ramesh's ledger timeline | *"Ramesh ka poora hisaab khol diya gaya hai."* |
| *"Aaj kitna collection hua?"* | Queries today's summary | Speaks today's total collections and credit given |

### 2. Telugu Voice Commands (`తెలుగు`)
| Voice Command | Action Taken | Audio Confirmation |
|---|---|---|
| *"Ramesh ki 250 rupayala udhaar rayi"* | Adds ₹250 Udhaar to Ramesh | *"Ramesh khatalo 250 rupayalu udhaar cherchabadindi. Migilina balance 1000 rupayalu."* |
| *"Suresh 500 rupayalu ichadu"* | Records ₹500 payment | *"Suresh nunchi 500 rupayalu vasulu ayyindi."* |
| *"Ramesh balance entha?"* | Queries Ramesh's balance | *"Ramesh gari baaki balance 750 rupayalu."* |
| *"Ramesh hisaab chupinchu"* | Opens ledger profile | *"Ramesh gari khata teravabadindi."* |
| *"Ee roju entha collection vachindi?"* | Queries today's summary | Speaks today's collections and credit given |

### 3. English Voice Commands (`English`)
| Voice Command | Action Taken | Audio Confirmation |
|---|---|---|
| *"Add credit 250 for Ramesh"* | Adds ₹250 Credit to Ramesh | *"Recorded credit of rupees 250 for Ramesh. New balance is rupees 1000."* |
| *"Suresh paid 500 rupees"* | Records ₹500 Payment | *"Received payment of rupees 500 from Suresh."* |
| *"What is Ramesh's balance?"* | Queries Ramesh's balance | *"Ramesh's current outstanding balance is rupees 750."* |
| *"Show today's collection"* | Opens daily summary | Speaks total collection and credit given |

---

## 📡 REST API Reference

### Customers
- `GET /api/customers?search=&filter=` - List customers with search & status filters (`due`, `clear`, `advance`)
- `POST /api/customers` - Create customer (`name`, `phone`, `initialBalance`, `notes`)
- `GET /api/customers/:id` - Customer profile
- `PUT /api/customers/:id` - Update customer details
- `DELETE /api/customers/:id` - Delete customer & all ledger entries
- `GET /api/customers/:id/transactions` - Retrieve customer transaction history

### Transactions
- `GET /api/transactions?limit=20` - Recent transactions across the ledger
- `POST /api/transactions` - Record Credit or Payment with atomic customer balance update
- `DELETE /api/transactions/:id` - Void transaction and automatically revert customer balance

### Ledger & Analytics
- `GET /api/ledger/daily-summary?date=` - Today's credit, collections, outstanding udhaar & transaction count

### Voice Processing
- `POST /api/voice/process` - Parse speech command text, classify intent, extract entities & generate speech response
  - Request body: `{ voiceText: "Ramesh ki 250 rupaye udhaar likho", language: "hi", autoExecute: false }`

### Demo Seeding
- `POST /api/seed` - Reset and reload clean demo dataset for presentations

---

## 🏆 Hackathon Presentation

See [`HACKATHON_PRESENTATION.md`](./HACKATHON_PRESENTATION.md) for the complete pitch outline:
- Slide 1: The Problem (The Paper Khata Crisis)
- Slide 2: The Solution (Voice-First Digital Ledger)
- Slide 3: Live 3-Minute Interactive Demo Script
- Slide 4: Technical Architecture & Innovation
- Slide 5: Business Impact & Scalability Roadmap

---

## 📄 License
This project is licensed under the MIT License. Built with ❤️ for Indian Small Shopkeepers.
