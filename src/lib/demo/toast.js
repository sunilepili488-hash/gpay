import { toast } from "sonner";

// Only functional feedback is shown. "only" style messages are never
// displayed: controls without a real action simply do nothing.
const MUTED = /demo only|not available|nothing to|no real money/i;

export function demoToast(message) {
  if (!message || MUTED.test(String(message))) return;
  toast(message, { duration: 1600 });
}
