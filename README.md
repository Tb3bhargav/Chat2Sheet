<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Chat2Sheet - AI Powered Parser

Convert WhatsApp chats to spreadsheets with AI-powered insights using Google's Gemini.

## Features

- 📤 Upload WhatsApp chat exports (.txt or .zip files)
- 📊 Parse messages into structured data table
- 🔍 Search and filter messages by content or author
- 📥 Export to CSV format
- 🤖 AI-powered analysis using Google Gemini
  - Chat summary
  - Topic extraction
  - Sentiment analysis
  - Actionable items detection
  - Fun facts

---

## Run with Streamlit (Python)

**Prerequisites:** Python 3.10+

1. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Set up your Gemini API key:
   ```bash
   cp .env.example .env
   # Edit .env and add your GEMINI_API_KEY
   ```

4. Run the Streamlit app:
   ```bash
   streamlit run app.py
   ```

5. Open your browser at `http://localhost:8501`

---

## Run with React (Node.js)

View your app in AI Studio: https://ai.studio/apps/drive/1YFCsk2n33C8keodRws7F-AtsiQ2NiGl8

**Prerequisites:** Node.js

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key

3. Run the app:
   ```bash
   npm run dev
   ```

---

## Getting a Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Create an API key
3. Add it to your `.env` file (Streamlit) or `.env.local` file (React)
