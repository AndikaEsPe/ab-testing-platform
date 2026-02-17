/**
 * AB Test SDK
 * Lightweight JS SDK for integrating AB tests into any website.
 *
 * Usage:
 *   <script src="http://your-platform/sdk/ab-test.js"></script>
 *   <script>
 *     const ab = new ABTestSDK('YOUR_TEST_ID', {
 *       apiUrl: 'http://your-platform/api'
 *     });
 *     ab.getVariant().then(name => {
 *       if (name === 'Control') showOriginal();
 *       else showNewDesign();
 *     });
 *     // Track conversions
 *     ab.trackConversion({ eventName: 'signup', value: 1 });
 *   </script>
 */

class ABTestSDK {
  constructor(testId, options = {}) {
    this.testId = testId;
    this.apiUrl = options.apiUrl || 'http://localhost:5001/api';
    this.sessionId = this._getOrCreateSessionId();
    this.variantId = null;
    this.variant = null;
    this.startTime = Date.now();
    this._initialized = false;

    if (options.autoTrack !== false) {
      this.initialize();
    }
  }

  async initialize() {
    if (this._initialized) return;
    this._initialized = true;

    await this.getVariant();
    this._trackPageview();
    this._setupAutoTracking();
    this._setupUnloadHandler();
  }

  _getOrCreateSessionId() {
    const key = `ab_session_${this.testId}`;
    let id = sessionStorage.getItem(key);
    if (!id) {
      id = this._generateId();
      sessionStorage.setItem(key, id);
    }
    return id;
  }

  _generateId() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  async getVariant() {
    // Return cached variant if already assigned
    const stored = localStorage.getItem(`ab_variant_${this.testId}`);
    if (stored) {
      this.variantId = stored;
      this.variant = localStorage.getItem(`ab_variant_name_${this.testId}`) || 'unknown';
      return this.variant;
    }

    // Fetch test and assign variant
    try {
      const res = await fetch(`${this.apiUrl}/tests/${this.testId}`);
      const data = await res.json();
      if (data.success && data.data.variants) {
        const assigned = this._assignVariant(data.data.variants);
        this.variantId = assigned._id;
        this.variant = assigned.name;
        localStorage.setItem(`ab_variant_${this.testId}`, this.variantId);
        localStorage.setItem(`ab_variant_name_${this.testId}`, this.variant);
        return this.variant;
      }
    } catch (err) {
      console.error('ABTestSDK: Failed to get variant', err);
    }
    return 'control';
  }

  _assignVariant(variants) {
    const total = variants.reduce((sum, v) => sum + v.weight, 0);
    let r = Math.random() * total;
    for (const v of variants) {
      r -= v.weight;
      if (r <= 0) return v;
    }
    return variants[0];
  }

  async _trackPageview() {
    return this._send({
      eventType: 'pageview',
      url: window.location.href,
      referrer: document.referrer,
      userAgent: navigator.userAgent,
    });
  }

  async trackClick(element, extra = {}) {
    return this._send({
      eventType: 'click',
      elementId: element.id,
      elementClass: element.className,
      elementText: element.textContent?.substring(0, 100),
      url: window.location.href,
      ...extra,
    });
  }

  async trackConversion(data = {}) {
    return this._send({
      eventType: 'conversion',
      eventName: data.eventName || 'conversion',
      conversionValue: data.value || 0,
      properties: data.properties || {},
    });
  }

  async track(eventName, properties = {}) {
    return this._send({ eventType: 'custom', eventName, properties });
  }

  _setupAutoTracking() {
    document.addEventListener('click', (e) => {
      const target = e.target.closest('[data-ab-track]');
      if (target) this.trackClick(target, { trackingLabel: target.dataset.abTrack });
    });
  }

  _setupUnloadHandler() {
    window.addEventListener('beforeunload', () => {
      const timeSpent = Math.floor((Date.now() - this.startTime) / 1000);
      const payload = JSON.stringify({
        testId: this.testId,
        variantId: this.variantId,
        sessionId: this.sessionId,
        timeSpent,
      });
      // Blob ensures Content-Type is set correctly for sendBeacon
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon(`${this.apiUrl}/events/session-end`, blob);
    });
  }

  async _send(eventData) {
    try {
      const res = await fetch(`${this.apiUrl}/events/track`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          testId: this.testId,
          variantId: this.variantId,
          sessionId: this.sessionId,
          ...eventData,
        }),
      });
      return await res.json();
    } catch (err) {
      console.error('ABTestSDK: Tracking error', err);
      return null;
    }
  }
}

if (typeof window !== 'undefined') {
  window.ABTestSDK = ABTestSDK;
}