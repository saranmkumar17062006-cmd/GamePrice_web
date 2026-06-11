# GamePrice AI - Web Application

A responsive, corporate-level web application version of the **GamePrice AI** Android app. Built with React.js, TypeScript, Vite, Tailwind CSS, Recharts (for price history visualization), Framer Motion (for smooth gaming micro-animations), and Firebase (Authentication & Firestore).

## Key Features

1. **Responsive Dashboard**: Sidebar panel for desktop screens, collapsing bottom bar navigation for mobile, and widgets for active deals and scan histories.
2. **Multi-Store Price Sheet**: Real-time cross-platform price charts (Steam, GOG, Epic, PlayStation, Xbox, Nintendo) highlighting the cheapest store deal.
3. **AI Price Forecasting**: Interactive graph timeline and predictive calendars forecasting expected drops in seasonal sales events.
4. **Wishlist & Price Monitors**: Synchronize user wishlist libraries and notification price alert logs to Firebase Firestore.
5. **AI Chatbot**: Real-time chat terminal utilizing machine learning models to recommend buy or wait patterns.
6. **Graceful Offline Fallback**: Detects backend server offline status and degrades gracefully into local demo/simulated mode rather than crashing.

---

## Tech Stack

* **Build Tool**: Vite (v8)
* **Framework**: React.js (v19) with TypeScript
* **Styling**: Tailwind CSS (v4) with Custom Theme tokens
* **Animations**: Framer Motion (v12)
* **Visual Graphs**: Recharts (v3)
* **Icons**: Lucide React
* **Database & Auth**: Firebase Auth & Firestore

---

## Setup & Running Instructions

### 1. Pre-requisites
Make sure you have **Node.js** (v20+ recommended) and **npm** installed.

### 2. Environment Variables Configuration
Duplicate `.env.example` as `.env` in the `web/` root:
```bash
cp .env.example .env
```
Fill in your Firebase credentials. If left empty, the application will automatically enter **Demo/Offline mode**, allowing you to log in with simulated credentials (e.g. `admin@gameprice.ai` / `admin`) and test the interface with LocalStorage.

### 3. Install Dependencies
Navigate to the `web/` folder and run:
```bash
npm install
```

### 4. Run Development Server
Start the client server:
```bash
npm run dev
```
Open the output URL (usually `http://localhost:5173`) in your browser.

### 5. Production Compilation
Verify that the build compiles correctly without errors:
```bash
npm run build
```
This yields the compiled assets inside `web/dist/`.
