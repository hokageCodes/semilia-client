// TypeScript declaration for PaystackPop
declare global {
  interface Window {
    PaystackPop?: any;
  }
}
// Paystack Modal Integration for Next.js
// This is a utility to open the Paystack inline modal securely from the client side.
// Usage: import { openPaystackModal } from './paystackModal';

function loadPaystackScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if ((window as any).PaystackPop) return resolve();
    // Avoid injecting a duplicate script tag
    if (document.querySelector('script[src="https://js.paystack.co/v1/inline.js"]')) {
      // Script tag exists but PaystackPop not ready yet — poll briefly
      let attempts = 0;
      const interval = setInterval(() => {
        if ((window as any).PaystackPop) { clearInterval(interval); resolve(); }
        else if (++attempts > 20) { clearInterval(interval); reject(new Error('Paystack script timed out. Please refresh and try again.')); }
      }, 100);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Paystack. Please check your connection and try again.'));
    document.head.appendChild(script);
  });
}

export async function openPaystackModal({
  key,
  email,
  amount,
  reference,
  onSuccess,
  onClose,
  metadata = {},
  channels,
}: {
  key: string;
  email: string;
  amount: number;
  reference: string;
  onSuccess?: (response: any) => void;
  onClose?: () => void;
  metadata?: Record<string, unknown>;
  /** Restrict payment methods shown in the modal. Defaults to all available. */
  channels?: string[];
}) {
  if (typeof window === 'undefined') return;
  await loadPaystackScript();
  const handler = (window as any).PaystackPop.setup({
    key,
    email,
    amount: Math.round(amount * 100), // convert naira to kobo, always whole
    ref: reference,
    metadata,
    ...(channels && channels.length > 0 ? { channels } : {}),
    callback: function (response: any) {
      if (onSuccess) onSuccess(response);
    },
    onClose: function () {
      if (onClose) onClose();
    },
    onLoad: function () {
      // Log config for debugging
      if (typeof window !== 'undefined' && window.PaystackPop) {
        try {
          console.log('[Paystack Modal Config]', { key, email, amount, reference, metadata });
        } catch (e) {}
      }
    },
  });
  handler.openIframe();
}
