// Funnel events for the lead flows, sent through the live PostHog setup in ./posthog.
// Never pass names, phones or emails here.
import { isPostHogConfigured, posthog } from './posthog'

export function track(event: string, props?: Record<string, unknown>) {
  if (!isPostHogConfigured) return
  try { posthog.capture(event, props) } catch { /* analytics must never break the site */ }
}
