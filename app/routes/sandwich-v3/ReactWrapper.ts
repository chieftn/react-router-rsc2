/**
 * ReactWrapper - A basic web component that provides a slot for React content
 *
 * This is the "vanilla layer" - a framework-agnostic web component
 * that can host React components rendered via portal or createRoot.
 */

import { ComponentType } from "react";
import { createRoot, Root } from "react-dom/client";
import { createElement } from "react";

// Avoid "HTMLElement is not defined" during SSR
const isBrowser = typeof window !== "undefined";
const BaseElement = isBrowser ? HTMLElement : (class {} as typeof HTMLElement);

// Component registry
const componentRegistry = new Map<string, ComponentType<any>>();

export class ReactWrapper extends BaseElement {
  private slot: HTMLDivElement | null = null;
  private reactRoot: Root | null = null;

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

  static get observedAttributes() {
    return ["label", "component", "props"];
  }

  constructor() {
    super();
  }

  connectedCallback() {
    this.render();

    // If component attribute is set, auto-mount React
    const componentName = this.getAttribute("component");
    if (componentName) {
      this.mountComponent(componentName);
    }
  }

  disconnectedCallback() {
    if (this.reactRoot) {
      this.reactRoot.unmount();
      this.reactRoot = null;
    }
    this.slot = null;
  }

  attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null
  ) {
    if (oldValue !== newValue && this.isConnected) {
      if (name === "component" || name === "props") {
        const componentName = this.getAttribute("component");
        if (componentName) {
          this.mountComponent(componentName);
        }
      } else if (!this.reactRoot) {
        this.render();
      }
    }
  }

  /**
   * Get the slot element for React to render into
   */
  getSlot(): HTMLDivElement | null {
    return this.slot;
  }

  /**
   * Mount a registered React component into the slot
   */
  private mountComponent(name: string) {
    const Component = ReactWrapper.getComponent(name);
    if (!Component) {
      console.warn(`ReactWrapper: Component "${name}" not registered`);
      return;
    }

    // Parse props from attribute
    let props = {};
    const propsAttr = this.getAttribute("props");
    if (propsAttr) {
      try {
        props = JSON.parse(propsAttr);
      } catch (e) {
        console.error("ReactWrapper: Invalid props JSON", e);
      }
    }

    // Create or reuse React root
    if (!this.reactRoot && this.slot) {
      this.reactRoot = createRoot(this.slot);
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
    this.setAttribute("props", JSON.stringify(newProps));
  }

  private render() {
    const label = this.getAttribute("label") || "🧩 React Wrapper";

    this.innerHTML = `
      <div style="
        border: 2px solid #10b981;
        border-radius: 8px;
        padding: 12px;
        margin: 8px 0;
        background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
      ">
        <span style="
          display: inline-block;
          background: #10b981;
          color: white;
          padding: 4px 10px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: bold;
          margin-bottom: 8px;
        ">${label}</span>
        <div class="react-slot"></div>
      </div>
    `;

    this.slot = this.querySelector(".react-slot");
  }
}

// Register the custom element
if (isBrowser && !customElements.get("react-portal-wrapper")) {
  customElements.define("react-portal-wrapper", ReactWrapper);
}
