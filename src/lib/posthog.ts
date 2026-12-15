// PostHog, loaded after the page has painted.
//
// The full monitoring setup is unchanged (autocapture, pageviews, heatmaps, session replay,
// web vitals, exceptions, logs). What changed (2026-12-15) is *when* it starts: the ~130 KB
// library used to load and run before the first screen could show. Now it loads once the page
// is idle (or on the first tap/scroll/key, whichever comes first, never later than 4s), and
// every call made before that is queued and replayed in order, so no event is lost.
import type { PostHog } from 'posthog-js'

// The project token is public by design (it only allows sending events), so the live site
// works without extra Vercel settings. Env vars still override it for other projects.
const posthogKey = import.meta.env.VITE_POSTHOG_KEY || 'phc_mLXSGo6Cr8nB29UwLJMzAxwjAzEXioSGhHivMemqtPqu'
const posthogHost = import.meta.env.VITE_POSTHOG_HOST || 'https://eu.i.posthog.com'

export const isPostHogConfigured = Boolean(posthogKey && posthogHost)

type PostHogLogAttributes = Record<string, string | number | boolean>

// Noise from in-app browsers (Instagram / Snapchat / Facebook WebViews), not from our code.
const IGNORED_ERRORS = [/Java object is gone/i, /^Script error\.?$/i, /ResizeObserver loop/i]

let ph: PostHog | null = null
const queue: ((p: PostHog) => void)[] = []
const run = (fn: (p: PostHog) => void) => {
  if (!isPostHogConfigured) return
  if (ph) { try { fn(ph) } catch { /* analytics must never break the site */ } }
  else queue.push(fn)
}

/** The parts of the PostHog API the site uses. Calls before load are queued. */
export const posthog = {
  capture: (...a: Parameters<PostHog['capture']>) => run((p) => { p.capture(...a) }),
  register: (...a: Parameters<PostHog['register']>) => run((p) => p.register(...a)),
  setPersonProperties: (...a: Parameters<PostHog['setPersonProperties']>) => run((p) => p.setPersonProperties(...a)),
}

export const posthogLogger = {
  info(message: string, attributes: PostHogLogAttributes) {
    run((p) => p.logger.info(message, attributes))
  },
  warn(message: string, attributes: PostHogLogAttributes) {
    run((p) => p.logger.warn(message, attributes))
  },
}

let started = false
async function start() {
  if (started || !isPostHogConfigured) return
  started = true
  const { default: lib } = await import('posthog-js')
  lib.init(posthogKey, {
    api_host: posthogHost,
    ui_host: 'https://eu.posthog.com',
    defaults: '2025-05-24',
    // Every visitor gets a profile, so behaviour can be read per person and personalised later.
    person_profiles: 'always',
    autocapture: true,
    capture_pageview: 'history_change',
    capture_pageleave: true,
    capture_dead_clicks: true,
    rageclick: true,
    enable_heatmaps: true,
    capture_performance: { web_vitals: true, network_timing: true },
    enable_recording_console_log: true,
    session_recording: {
      // Typed values (names, phones, emails) never leave the browser; page text stays readable.
      maskAllInputs: true,
      recordCrossOriginIframes: false,
    },
    capture_exceptions: {
      capture_unhandled_errors: true,
      capture_unhandled_rejections: true,
      capture_console_errors: false,
    },
    before_send: (e) => {
      if (e?.event === '$exception') {
        const vals = (e.properties?.$exception_values as string[] | undefined) ?? []
        if (vals.length && vals.every((v) => IGNORED_ERRORS.some((r) => r.test(v)))) return null
      }
      return e
    },
    logs: {
      serviceName: 'kon-unlimited-web',
      environment: import.meta.env.MODE,
    },
  })
  ph = lib
  lib.logger.info('application_initialized', { event: 'application_initialized', runtime: 'browser' })
  queue.splice(0).forEach((fn) => { try { fn(lib) } catch { /* ignore */ } })
}

if (isPostHogConfigured && typeof window !== 'undefined') {
  const go = () => { void start() }
  const idle = () => {
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
    if (ric) ric(go, { timeout: 2500 })
    else window.setTimeout(go, 1200)
  }
  if (document.readyState === 'complete') idle()
  else window.addEventListener('load', idle, { once: true })
  // A real visitor acting early: start right away so nothing they do is missed.
  for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const) {
    window.addEventListener(ev, go, { once: true, passive: true })
  }
  window.setTimeout(go, 4000)
}
