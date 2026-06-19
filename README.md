# Solace - Your AI Companion

Solace is a compassionate AI companion designed to support users experiencing loneliness, stress, anxiety, or emotional overwhelm.

## Local Setup Instructions

Follow these steps to run Solace on your local machine:

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm (comes with Node.js)

### 2. Installation
1. Clone or download the project files.
2. Open your terminal in the project directory.
3. Install the dependencies:
   ```bash
   npm install
   ```

### 3. Environment Configuration
1. Create a file named `.env` in the root directory.
2. Copy the contents of `.env.example` into `.env`.
3. Fill in your actual API keys:
   - `GEMINI_API_KEY`: Your Google AI API Key.
   - `VITE_EMAILJS_SERVICE_ID`: Your EmailJS Service ID.
   - `VITE_EMAILJS_TEMPLATE_ID`: Your EmailJS Template ID.
   - `VITE_EMAILJS_PUBLIC_KEY`: Your EmailJS Public Key.

### 4. Running the App
Start the development server:
```bash
npm run dev
```
The app will be available at `http://localhost:3000` (or the port shown in your terminal).

### 5. Building for Production
To create a production-ready build:
```bash
npm run build
```
The output will be in the `dist/` folder.

## Security Note
**Never commit your `.env` file to GitHub or any public repository.** The `.gitignore` file is already configured to prevent this.
