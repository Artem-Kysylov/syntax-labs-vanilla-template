/**
 * Universal App Template - Main Application Logic
 * Clean, universal hooks-based architecture for B2B SaaS applications
 */
import { CONFIG } from './config.js';
import { getState, setState } from './state.js';
import { showNotification } from './ui.js';
import { loginWithGoogle, logoutUser, refreshUserSession } from './auth.js';

// ─── Global state ────────────────────────────────────────────────────────────

window.user = null;

// ─── Paddle Payment System ──────────────────────────────────────────────────

/**
 * Reliable Paddle SDK loader
 */
const loadPaddleSDK = () => {
  return new Promise((resolve, reject) => {
    if (typeof window.Paddle !== 'undefined') {
      resolve(window.Paddle);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
    script.onload = () => resolve(window.Paddle);
    script.onerror = () => reject(new Error('Failed to load Paddle SDK.'));
    document.head.appendChild(script);
  });
};

/**
 * Initialize payment system
 */
const initializePaymentSystem = async () => {
  try {
    await loadPaddleSDK();
    Paddle.Initialize({
      token: CONFIG.paddleToken,
      eventCallback: (event) => {
        if (event.name === 'checkout.completed') {
          handleCheckoutCompleted();
        }
      },
    });
    console.log(`✅ ${CONFIG.appName} - Paddle payment system initialized`);
  } catch (error) {
    console.error('❌ Paddle initialization error:', error);
  }
};

// ─── Universal DOM element references ───────────────────────────────────────

const els = {
  // Main action button
  mainActionButton: document.getElementById('main-action-btn'),
  
  // Auth elements
  headerUserMenu: document.getElementById('header-user-menu'),
  headerUserAvatar: document.getElementById('header-user-avatar'),
  headerSignOutBtn: document.getElementById('header-sign-out'),
  headerSignInBtn: document.getElementById('header-signin-btn'),
  headerUserBlock: document.getElementById('header-user-block'),
  headerUserEmail: document.getElementById('header-user-email'),
  headerLogoutBtn: document.getElementById('header-logout-btn'),
  
  // Pricing buttons
  buyAnnualBtn: document.getElementById('buy-annual-btn'),
  buyLifetimeBtn: document.getElementById('buy-lifetime-btn'),
  
  // Modals
  paywallModal: null,
};

// ─── Utilities ───────────────────────────────────────────────────────────────

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ─── Core Business Logic Hook ────────────────────────────────────────────────

/**
 * Universal main action function - the core business logic
 * Replace this function's contents with your app-specific logic
 */
const executeMainAction = async () => {
  // B2B Pro status check
  if (!window.user) {
    showNotification('Please sign in to continue', 'warning');
    await loginWithGoogle();
    return;
  }
  
  if (!window.user.isPro) {
    console.log('🔒 Pro access required - opening paywall modal');
    openPaywallModal();
    return;
  }
  
  // Main business logic execution for Pro users
  console.log('✅ Action executed successfully');
  showNotification('Action executed successfully!', 'success');
  
  // TODO: Replace this with your app-specific main functionality
  // Examples:
  // - Process uploaded file
  // - Generate content
  // - Run analysis
  // - Export data
  // - Send API request
};

// ─── Paywall Modal System ────────────────────────────────────────────────────

/**
 * Open universal paywall modal
 */
const openPaywallModal = () => {
  // Create modal HTML
  const modal = document.createElement('div');
  modal.className = 'limit-modal';
  modal.innerHTML = `
    <div class="limit-modal__backdrop"></div>
    <div class="limit-modal__content">
      <div class="limit-modal__icon">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="11" width="18" height="10" rx="2" ry="2"/>
          <circle cx="12" cy="16" r="1"/>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        </svg>
      </div>
      <h3 class="limit-modal__title">Upgrade to Pro</h3>
      <p class="limit-modal__text">Unlock <strong>Pro features</strong> to access all functionality.</p>
      <div class="limit-modal__actions">
        <button class="limit-modal__btn limit-modal__btn--primary" id="modal-upgrade-btn">
          Upgrade to Pro
        </button>
        <button class="limit-modal__btn limit-modal__btn--secondary" id="modal-close-btn">
          Maybe Later
        </button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  els.paywallModal = modal;
  
  // Add event listeners
  const upgradeBtn = modal.querySelector('#modal-upgrade-btn');
  const closeBtn = modal.querySelector('#modal-close-btn');
  const backdrop = modal.querySelector('.limit-modal__backdrop');
  
  const closeModal = () => {
    modal.classList.add('limit-modal--closing');
    setTimeout(() => {
      if (modal.parentNode) {
        document.body.removeChild(modal);
        els.paywallModal = null;
      }
    }, CONFIG.ui.animations.modalTransitionMs);
  };
  
  upgradeBtn.addEventListener('click', () => {
    initiateUpgradeFlow();
    closeModal();
  });
  closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', closeModal);
  
  // Close on Escape key
  const handleEscape = (e) => {
    if (e.key === 'Escape') {
      closeModal();
      document.removeEventListener('keydown', handleEscape);
    }
  };
  document.addEventListener('keydown', handleEscape);
  
  // Animate in
  setTimeout(() => {
    modal.classList.add('limit-modal--show');
  }, 10);
};

// ─── Payment Flow ────────────────────────────────────────────────────────────

/**
 * Initiate upgrade flow with Google Auth gate
 */
const initiateUpgradeFlow = async (priceId = CONFIG.paddlePriceLifetime) => {
  let user = window.user;

  if (!user) {
    try {
      user = await loginWithGoogle();
    } catch (error) {
      console.error('Google sign-in failed:', error);
      showNotification('Sign-in was cancelled or failed', 'error');
      return;
    }
  }

  openPaddleCheckout(priceId, user);
};

/**
 * Open Paddle checkout
 */
const openPaddleCheckout = (priceId, user = window.user) => {
  if (typeof window.Paddle === 'undefined') {
    console.error('Cannot open checkout: Paddle SDK is not loaded yet.');
    showNotification('Payment system is loading. Please try again.', 'warning');
    return;
  }

  if (!user?.email) {
    showNotification('Please sign in to continue', 'warning');
    return;
  }

  if (!priceId) {
    console.error('Cannot open checkout: priceId is required.');
    showNotification('Invalid pricing configuration.', 'error');
    return;
  }

  try {
    Paddle.Checkout.open({
      items: [{ priceId: priceId, quantity: 1 }],
      customer: { email: user.email },
      customData: { firebaseUID: user.uid },
      settings: {
        displayMode: 'overlay',
        theme: 'light',
        locale: 'en',
      },
    });
  } catch (error) {
    console.error('Paddle checkout failed:', error);
    showNotification('Failed to open checkout. Please try again.', 'error');
  }
};

/**
 * Handle successful checkout completion
 */
const handleCheckoutCompleted = async () => {
  if (window.user) {
    applyProAccess(window.user);
  }

  // Try to refresh user session multiple times
  for (let attempt = 0; attempt < 6; attempt += 1) {
    try {
      const user = await refreshUserSession();
      if (user?.isPro) {
        showNotification('Welcome to Pro! Lifetime access activated.', 'success');
        return;
      }
    } catch (error) {
      console.error('Failed to refresh user after checkout:', error);
    }
    await delay(1000);
  }

  // Fallback: apply Pro access locally
  if (window.user && !window.user.isPro) {
    applyProAccess(window.user);
  }

  showNotification('Welcome to Pro! Access activated.', 'success');
};

/**
 * Apply Pro access to user
 */
const applyProAccess = (user) => {
  if (!user) return;
  window.user = { ...user, isPro: true };
  document.dispatchEvent(new CustomEvent('authChanged', { detail: window.user }));
};

// ─── UI Update Hooks ─────────────────────────────────────────────────────────

/**
 * Update authentication UI
 */
const updateAuthUI = (user) => {
  const { headerSignInBtn, headerUserBlock, headerUserEmail } = els;
  
  if (user) {
    if (headerSignInBtn) headerSignInBtn.style.display = 'none';
    if (headerUserBlock) headerUserBlock.style.display = 'flex';
    if (headerUserEmail) headerUserEmail.textContent = user.email;
  } else {
    if (headerSignInBtn) headerSignInBtn.style.display = 'inline-block';
    if (headerUserBlock) headerUserBlock.style.display = 'none';
  }
};

/**
 * Update header user menu
 */
const updateHeaderAuth = (user) => {
  const { headerUserMenu, headerUserAvatar } = els;
  if (!headerUserMenu || !headerUserAvatar) return;

  if (user) {
    headerUserAvatar.src = user.photoURL ?? '';
    headerUserAvatar.alt = user.displayName ?? user.email ?? 'User avatar';
    headerUserMenu.classList.remove('hidden');
    headerUserMenu.setAttribute('aria-hidden', 'false');
    return;
  }

  headerUserAvatar.src = '';
  headerUserAvatar.alt = '';
  headerUserMenu.classList.add('hidden');
  headerUserMenu.setAttribute('aria-hidden', 'true');
};

/**
 * Update pricing UI based on Pro status
 */
const updatePricingUI = (user) => {
  const { buyAnnualBtn, buyLifetimeBtn } = els;
  const isPro = user?.isPro === true;

  if (buyLifetimeBtn) {
    buyLifetimeBtn.textContent = isPro ? 'Pro Activated ✓' : 'Get Lifetime Access';
    buyLifetimeBtn.disabled = isPro;
    buyLifetimeBtn.classList.toggle('lp-pricing-cta--activated', isPro);
  }

  if (buyAnnualBtn) {
    buyAnnualBtn.textContent = isPro ? 'Pro Activated ✓' : 'Get Annual Access';
    buyAnnualBtn.disabled = isPro;
    buyAnnualBtn.classList.toggle('lp-pricing-cta--activated', isPro);
  }
};

// ─── Authentication Handlers ─────────────────────────────────────────────────

/**
 * Handle user sign out
 */
const handleSignOut = async () => {
  try {
    await logoutUser();
    showNotification('Signed out successfully', 'success');
  } catch (error) {
    console.error('Sign out failed:', error);
    showNotification('Failed to sign out', 'error');
  }
};

/**
 * Handle user sign in
 */
const handleSignIn = async () => {
  try {
    const user = await loginWithGoogle();
    showNotification(`Welcome, ${user.displayName || user.email}!`, 'success');
  } catch (error) {
    console.error('Sign in failed:', error);
    showNotification('Sign-in was cancelled or failed', 'error');
  }
};

// ─── App Initialization ──────────────────────────────────────────────────────

/**
 * Initialize the application
 */
const init = () => {
  console.log(`🚀 ${CONFIG.appName} initialized`);
  
  // Initialize payment system
  initializePaymentSystem();
  
  // Main action button
  els.mainActionButton?.addEventListener('click', executeMainAction);
  
  // Auth event handlers
  els.headerSignInBtn?.addEventListener('click', handleSignIn);
  els.headerLogoutBtn?.addEventListener('click', handleSignOut);
  
  // Pricing buttons
  els.buyAnnualBtn?.addEventListener('click', async () => {
    await initiateUpgradeFlow(CONFIG.paddlePriceAnnual);
  });
  
  els.buyLifetimeBtn?.addEventListener('click', async () => {
    await initiateUpgradeFlow(CONFIG.paddlePriceLifetime);
  });
  
  // Auth state change handler
  document.addEventListener('authChanged', (e) => {
    updateAuthUI(e.detail);
    updateHeaderAuth(e.detail);
    updatePricingUI(e.detail);
  });
  
  // Initialize UI with current user state
  updateAuthUI(window.user);
  updateHeaderAuth(window.user);
  updatePricingUI(window.user);
  
  // Set up any additional event listeners for your app-specific functionality
  // TODO: Add your app-specific initialization here
};

// ─── Bootstrap ───────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', init);

// ─── Export main function for external use ──────────────────────────────────

export { executeMainAction, openPaywallModal };