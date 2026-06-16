# Planalyze

A simple browser demo that analyzes floor plan images using the **GROQ API** and extracts room names with their areas.

## Setup

1. **Clone or download** this project.

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Add your GROQ API key**:
   Create a file named `secrets.js` in the `src/` folder with the following content:

   ```js
   window.GROQ_API_KEY = "your_groq_api_key_here";
   ```

4. **Start the development server**:

   ```bash
   npm run dev
   ```

5. **Open the app** in your browser at the URL shown (usually `http://localhost:3333`).

## Usage

- Drag and drop or select a floor plan image.
- The app sends it to the model and displays extracted room data in a table.

## Warning

**This demo is not production ready.**
Your API key is exposed in client-side code.
For any real deployment, move all LLM API calls to a **secure backend** and never expose API keys in the browser.
