# 🚀 Master Architect: Autonomous High-Fidelity Web Agent

**Master Architect** is a conversational CLI agent designed to autonomously clone complex web architectures with pixel-perfect precision. Built using a recursive reasoning loop powered by Gemini 2.5 Flash, it handles everything from dynamic asset extraction to complex behavioral mirroring (FAQs, mobile menus, and animations).

---

## 🌟 Key Features

- **Recursive Reasoning Loop**: Unlike standard scripts, Master Architect reasons through tasks in atomic steps, refining its output based on self-audits.
- **Deep Scrape Protocol**: Dynamically extracts 'Brand DNA' including typography, color palettes, and full-length content blocks.
- **Modular Writing Architecture**: Handles massive codebase generation without terminal truncation by intelligently breaking files into logical segments.
- **Behavioral Mirroring**: Automatically implements interactive JS components like accordions, scroll-triggered animations, and responsive navigation.
- **Self-Correcting QC Audit**: Performs a final "Design Parity Audit" against original scrape data before considering a task complete.

---

## 🛠️ Tech Stack

- **Engine**: Node.js (ESM)
- **AI Core**: Google Vertex AI (Gemini 2.5 Flash)
- **Networking**: Axios, REST-based direct communication
- **Security**: Environment-based credential management via `dotenv`

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js installed
- A Google Cloud Project with Vertex AI API enabled
- A Service Account Key (`gcp-key.json`)

### 2. Installation
```bash
git clone https://github.com/raghav095/GenAI-02.git
cd GenAI-02
npm install
```

### 3. Configuration
Create a `.env` file in the root directory:
```env
PROJECT_ID=your-project-id
LOCATION=us-central1
GCP_KEY_PATH=./gcp-key.json
```

### 4. Launch
```bash
npm start
```

---

## 📺 Demonstration: The Scaler Academy Clone

The flagship capability of Master Architect is demonstrated by cloning the [Scaler Academy](https://scaler.com) homepage. 

**Execution Command:**
> *"Architect a pixel-perfect 10-section clone of scaler.com. Use Deep Scrape for text-rich sections, implement functional FAQ accordions, and perform a final Image Integrity audit."*

### **Features included in the clone:**
- ✅ **10+ Semantic Sections** (Hero, Why Scaler, Curriculum, Mentors, etc.)
- ✅ **Dynamic Brand Colors** & Typography
- ✅ **Working FAQ Accordion** Logic
- ✅ **Premium 4-Column Footer**
- ✅ **Asset Parity** (Local WebP/SVG assets)

---

## 📝 License
MIT License. Created for the GenAI-02 Masterclass.

---

*“The agent doesn't just write code; it architects experiences.”*
