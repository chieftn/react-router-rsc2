/**
 * CounterElement - A simple web component with Declarative Shadow DOM support
 *
 * Demonstrates:
 * 1. SSR with <template shadowrootmode="open">
 * 2. Client-side hydration (attaching event listeners to existing shadow DOM)
 * 3. Fallback for non-SSR scenarios
 */

// SSR-safe base class
const BaseElement = typeof window !== 'undefined'
  ? HTMLElement
  : (class {} as typeof HTMLElement);

export class CounterElement extends BaseElement {
  private count = 0;

  static get observedAttributes() {
    return ['initial'];
  }

  connectedCallback() {
    // Check if shadow root already exists (from Declarative Shadow DOM / SSR)
    if (this.shadowRoot) {
      console.log('CounterElement: Hydrating existing shadow root');
      // Just attach event listeners - DOM is already there!
      this.hydrate();
    } else {
      console.log('CounterElement: Creating shadow root from scratch');
      // No SSR, create shadow DOM imperatively
      this.attachShadow({ mode: 'open' });
      this.render();
    }

    // Read initial count from attribute
    const initial = this.getAttribute('initial');
    if (initial) {
      this.count = parseInt(initial, 10) || 0;
      this.updateDisplay();
    }
  }

  attributeChangedCallback(name: string, oldVal: string | null, newVal: string | null) {
    if (name === 'initial' && oldVal !== newVal && this.shadowRoot) {
      this.count = parseInt(newVal || '0', 10);
      this.updateDisplay();
    }
  }

  private hydrate() {
    // Attach event listeners to existing DOM
    const incrementBtn = this.shadowRoot!.querySelector('.increment');
    const decrementBtn = this.shadowRoot!.querySelector('.decrement');

    incrementBtn?.addEventListener('click', () => this.increment());
    decrementBtn?.addEventListener('click', () => this.decrement());
  }

  private render() {
    this.shadowRoot!.innerHTML = CounterElement.template(this.count);
    this.hydrate();
  }

  private updateDisplay() {
    const display = this.shadowRoot?.querySelector('.count');
    if (display) {
      display.textContent = String(this.count);
    }
  }

  increment() {
    this.count++;
    this.updateDisplay();
    this.dispatchEvent(new CustomEvent('change', {
      bubbles: true,
      detail: { count: this.count }
    }));
  }

  decrement() {
    this.count--;
    this.updateDisplay();
    this.dispatchEvent(new CustomEvent('change', {
      bubbles: true,
      detail: { count: this.count }
    }));
  }

  getCount() {
    return this.count;
  }

  /**
   * Shared template - used by both SSR and client-side rendering
   */
  static template(count: number = 0) {
    return `
      <style>
        :host {
          display: block;
          font-family: system-ui, sans-serif;
          padding: 20px;
          border: 2px solid #4f46e5;
          border-radius: 12px;
          background: linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%);
          max-width: 300px;
        }
        .title {
          margin: 0 0 16px 0;
          color: #4f46e5;
          font-size: 18px;
        }
        .counter {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .count {
          font-size: 48px;
          font-weight: bold;
          color: #1e1b4b;
          min-width: 80px;
          text-align: center;
        }
        button {
          width: 48px;
          height: 48px;
          border: none;
          border-radius: 50%;
          font-size: 24px;
          cursor: pointer;
          transition: transform 0.1s, box-shadow 0.1s;
        }
        button:hover {
          transform: scale(1.1);
        }
        button:active {
          transform: scale(0.95);
        }
        .decrement {
          background: #ef4444;
          color: white;
          box-shadow: 0 4px 6px rgba(239, 68, 68, 0.3);
        }
        .increment {
          background: #22c55e;
          color: white;
          box-shadow: 0 4px 6px rgba(34, 197, 94, 0.3);
        }
        .info {
          margin-top: 16px;
          padding: 8px;
          background: rgba(79, 70, 229, 0.1);
          border-radius: 6px;
          font-size: 12px;
          color: #4f46e5;
        }
      </style>
      <h3 class="title">🧩 Web Component Counter</h3>
      <div class="counter">
        <button class="decrement" type="button">−</button>
        <span class="count">${count}</span>
        <button class="increment" type="button">+</button>
      </div>
      <div class="info">
        This is a native Web Component with Shadow DOM
      </div>
    `;
  }

  /**
   * SSR helper - returns HTML with Declarative Shadow DOM
   */
  static ssr(count: number = 0) {
    return `<counter-element initial="${count}">
      <template shadowrootmode="open">${CounterElement.template(count)}</template>
    </counter-element>`;
  }
}

// Self-bootstrapping: auto-register when module loads
if (typeof window !== 'undefined' && !customElements.get('counter-element')) {
  customElements.define('counter-element', CounterElement);
}
