/**
 * PortalHostElement - A Web Component that serves as the "vanilla layer"
 *
 * Benefits of using a Custom Element:
 * 1. Lifecycle callbacks align with React mount/unmount
 * 2. Can use Shadow DOM for true encapsulation (optional)
 * 3. Declarative usage in JSX: <portal-host-element />
 * 4. Framework agnostic - works anywhere
 * 5. Native browser API, no dependencies
 */

// Avoid "HTMLElement is not defined" during SSR
const isBrowser = typeof window !== 'undefined';

// Base class that works on server (does nothing) and client (extends HTMLElement)
const BaseElement = isBrowser ? HTMLElement : (class {} as typeof HTMLElement);

export class PortalHostElement extends BaseElement {
  private portalSlot: HTMLDivElement | null = null;
  private _useShadow: boolean = false;

  // Observed attributes that trigger attributeChangedCallback
  static get observedAttributes() {
    return ['use-shadow', 'label'];
  }

  constructor() {
    super();
  }

  /**
   * Called when the element is added to the DOM
   */
  connectedCallback() {
    this._useShadow = this.hasAttribute('use-shadow');
    this.render();

    // Dispatch event so React knows the portal target is ready
    this.dispatchEvent(new CustomEvent('portal-ready', {
      bubbles: true,
      detail: { target: this.getPortalTarget() }
    }));
  }

  /**
   * Called when the element is removed from the DOM
   */
  disconnectedCallback() {
    // Dispatch event for cleanup
    this.dispatchEvent(new CustomEvent('portal-disconnect', {
      bubbles: true
    }));
    this.portalSlot = null;
  }

  /**
   * Called when observed attributes change
   */
  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    if (oldValue !== newValue && this.isConnected) {
      this.render();
    }
  }

  private render() {
    const label = this.getAttribute('label') || '🥬 WEB COMPONENT LAYER';

    const template = `
      <style>
        :host {
          display: block;
          border: 3px dashed #ff6b6b;
          border-radius: 12px;
          padding: 16px;
          margin: 16px 0;
          min-height: 100px;
          position: relative;
          background: white;
          font-family: system-ui, sans-serif;
        }
        .label {
          position: absolute;
          top: -12px;
          left: 16px;
          background: #ff6b6b;
          color: white;
          padding: 4px 12px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: bold;
        }
        .portal-slot {
          margin-top: 16px;
        }
      </style>
      <div class="label">${label}</div>
      <div class="portal-slot"></div>
    `;

    if (this._useShadow) {
      // Shadow DOM - full encapsulation
      const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });
      shadow.innerHTML = template;
      this.portalSlot = shadow.querySelector('.portal-slot');
    } else {
      // Light DOM - styles leak but easier for React portals
      this.innerHTML = `
        <div class="label" style="
          position: absolute;
          top: -12px;
          left: 16px;
          background: #ff6b6b;
          color: white;
          padding: 4px 12px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: bold;
          font-family: system-ui, sans-serif;
        ">${label}</div>
        <div class="portal-slot" style="margin-top: 16px;"></div>
      `;
      this.style.cssText = `
        display: block;
        border: 3px dashed #ff6b6b;
        border-radius: 12px;
        padding: 16px;
        margin: 16px 0;
        min-height: 100px;
        position: relative;
        background: white;
      `;
      this.portalSlot = this.querySelector('.portal-slot');
    }
  }

  /**
   * Get the DOM element that React should portal into
   */
  getPortalTarget(): HTMLElement | null {
    return this.portalSlot;
  }
}

// Type declaration for JSX
declare global {
  interface HTMLElementTagNameMap {
    'portal-host-element': PortalHostElement;
  }

  namespace JSX {
    interface IntrinsicElements {
      'portal-host-element': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          'use-shadow'?: boolean;
          label?: string;
          ref?: React.Ref<PortalHostElement>;
        },
        PortalHostElement
      >;
    }
  }
}

// Register the custom element
export function registerPortalHostElement() {
  if (isBrowser && !customElements.get('portal-host-element')) {
    customElements.define('portal-host-element', PortalHostElement);
  }
}

// Auto-register if in browser
if (isBrowser) {
  registerPortalHostElement();
}

// TypeScript JSX support for the custom element
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'portal-host-element': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          label?: string;
          'use-shadow'?: boolean | '';
        },
        HTMLElement
      >;
    }
  }
}
