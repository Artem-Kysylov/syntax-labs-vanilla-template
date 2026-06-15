# ⚡ Syntax Labs Vanilla Template

The ultimate, zero-dependency boilerplate for shipping premium local-first B2B micro-utilities in minutes. No bundlers, no node_modules, no build steps, and zero configuration friction. Just pure, timeless web standards.

---

## 🧠 Core Philosophy

- **Zero Build Overhead:** Built with pure HTML5, native CSS variables, and modern ES Modules. Runs instantly via any local server and deploys to Edge CNDs in 0.5 seconds.
- **B2B Architecture:** Pre-configured with an asymmetric pricing matrix ($19/year vs $29/lifetime) based on the Mark Lou framework to maximize conversions.
- **Privacy-First & Local:** UI layout tailored for client-side file processing (CSV, JSON, PDF) with instant gating before the final download/export action.

---

## 📁 Project Structure

```text
├── index.html          # Main application layout & pricing tables
├── privacy.html        # Boilerplate Privacy Policy (use [INSERT_PRODUCT_NAME])
├── terms.html          # Boilerplate Terms of Service (use [INSERT_PRODUCT_NAME])
├── style.css           # Global theme with native CSS architecture
└── js/
    ├── config.js       # Central nervous system (Firebase, Paddle, App tokens)
    ├── firebase.js     # Native Firebase v10 SDK initialization & Google Auth
    ├── paddle.js       # Dynamic Paddle Inline Checkout integration
    └── app.js          # Core utility runtime & gated action triggers
⚙️ Configuration (js/config.js)
To configure a new micro-utility, you only need to modify the central CONFIG object. No .env files required:

JavaScript
export const CONFIG = {
  appName: "YOUR_APP_NAME",
  firebaseCollection: "YOUR_COLLECTION_NAME_users",
  paddlePriceAnnual: "pri_annual_xxxxxxxxxxxx",
  paddlePriceLifetime: "pri_lifetime_xxxxxxxxxxxx",
  paddleToken: "live_client_xxxxxxxxxxxx",
  firebase: {
    apiKey: "AIzaSy...",
    authDomain: "...",
    projectId: "...",
    // ... rest of your Firebase web app credentials
  }
};
🎨 Fast Re-Theming (5-Second Style Switch)
The entire design engine is anchored to native CSS custom properties located in the :root selector of style.css. To completely change the visual brand identity of a cloned utility, simply swap the --accent-color:

CSS
:root {
  /* Global Studio Backbone */
  --bg-main: #020617;      /* Obsidian Black */
  --bg-card: #0f172a;      /* Deep Slate */
  --text-main: #f8fafc;    /* Clean White */
  --text-muted: #94a3b8;   /* Slate Gray */

  /* Product Accent (Change this to instantly re-theme the app) */
  --accent-color: #ffffff; /* Default: Minimalist Monochrome White */
  --accent-glow: rgba(255, 255, 255, 0.12);
}
🚀 Step-by-Step Deployment
Click "Use this template" on GitHub to spin up a fresh repository.

Fill in the credentials in js/config.js.

Drop your browser-side utility logic inside js/app.js under the executeMainAction() hook.

Customize text copy in index.html.

Connect the repository to Vercel—it will automatically detect it as a static project and deploy seamlessly.

Maintainer: Syntax Labs Studio
