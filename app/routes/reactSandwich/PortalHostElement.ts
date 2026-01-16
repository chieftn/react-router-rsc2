/**
 * PortalHostElement - A Web Component that serves as the "vanilla layer"
 *
 * Features:
 * 1. Registry pattern - register React components, mount by name
 * 2. Self-mounting - drop in HTML, it renders its own React
 * 3. Can use Shadow DOM for style encapsulation (optional)
 * 4. Framework agnostic - works anywhere
 * 5. Native browser API, no dependencies
 *
 * Usage:
 *   PortalHostElement.register('MyComponent', MyReactComponent);
 *   <portal-host-element component="MyComponent" props='{"foo":"bar"}' />
 */

import { ComponentType, createElement } from "react";
import { createRoot, Root } from "react-dom/client";

// Avoid "HTMLElement is not defined" during SSR
const isBrowser = typeof window !== 'undefined';

// Base class that works on server (does nothing) and client (extends HTMLElement)
const BaseElement = isBrowser ? HTMLElement : (class {} as typeof HTMLElement);

// Component registry - maps names to React components
const componentRegistry = new Map<string, ComponentType<any>>();

export class PortalHostElement extends BaseElement {
  private portalSlot: HTMLDivElement | null = null;
  private reactRoot: Root | null = null;
  private _useShadow: boolean = false;

  /**
   * Register a React component for use in HTML
   */
  static register(name: string, component: ComponentType<any>) {
    componentRegistry.set(name, component);
  }

  /**
   * Get a registered component by name
   */
  static getComponent(name: string): ComponentType<any> | undefined {
    return componentRegistry.get(name);
  }

  // Observed attributes that trigger attributeChangedCallback
  static get observedAttributes() {
    return ['use-shadow', 'label', 'component', 'props'];
  }

  constructor() {
    super();
  }

  /**
   * Called when the element is added to the DOM
   */
  connectedCallback() {
    console.log("connectedCallback, reactRoot:", this.reactRoot);
    this._useShadow = this.hasAttribute('use-shadow');
    
    // Only render shell if we haven't already (attributeChangedCallback may have done it)
    if (!this.portalSlot) {
      this.render();
    }
    console.log("After render, portalSlot:", this.portalSlot);

    // If component attribute is set, auto-mount React
    const componentName = this.getAttribute('component');
    if (componentName) {
      this.mountComponent(componentName);
    }

    // Dispatch event so external React knows the portal target is ready
    this.dispatchEvent(new CustomEvent('portal-ready', {
      bubbles: true,
      detail: { target: this.getPortalTarget() }
    }));
  }

  /**
   * Called when the element is removed from the DOM
   */
  disconnectedCallback() {
    // Unmount React root
    if (this.reactRoot) {
      this.reactRoot.unmount();
      this.reactRoot = null;
    }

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
    console.log("attributeChangedCallback:", name, "isConnected:", this.isConnected, "portalSlot:", this.portalSlot);
    if (oldValue !== newValue && this.isConnected) {
      if (name === 'component' || name === 'props') {
        // Re-mount component with new props
        const componentName = this.getAttribute('component');
        if (componentName) {
          this.mountComponent(componentName);
        }
      } else {
        // Don't re-render shell if React root exists - it would destroy the React content!
        if (!this.reactRoot) {
          this.render();
        }
      }
    }
  }

  /**
   * Mount a registered React component into the portal slot
   */
  private mountComponent(name: string) {
    console.log("mountComponent:", name, "portalSlot:", this.portalSlot, "reactRoot:", this.reactRoot);
    
    const Component = PortalHostElement.getComponent(name);
    if (!Component) {
      console.warn(`PortalHostElement: Component "${name}" not registered`);
      return;
    }

    // Parse props from attribute
    let props = {};
    const propsAttr = this.getAttribute('props');
    if (propsAttr) {
      try {
        props = JSON.parse(propsAttr);
      } catch (e) {
        console.error('PortalHostElement: Invalid props JSON', e);
      }
    }

    // Create or reuse React root
    if (!this.reactRoot && this.portalSlot) {
      this.reactRoot = createRoot(this.portalSlot);
    }

    // Render the component
    if (this.reactRoot) {
      this.reactRoot.render(createElement(Component, props));
    }
  }

  /**
   * Update props on the mounted component
   */
  updateProps(newProps: Record<string, any>) {
    this.setAttribute('props', JSON.stringify(newProps));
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
  interface HTMLElementTagNameMap {
    'portal-host-element': PortalHostElement;
  }

  namespace JSX {
    interface IntrinsicElements {
      'portal-host-element': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          label?: string;
          component?: string;
          props?: string;
          'use-shadow'?: boolean | '';
        },
        HTMLElement
      >;
    }
  }
}
