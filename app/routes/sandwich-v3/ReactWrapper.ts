/**
 * ReactWrapper - A framework-agnostic web component
 *
 * This web component:
 * 1. Renders a shell with a slot for content
 * 2. Emits 'react-wrapper-mount' event when connected
 * 3. Emits 'react-wrapper-unmount' event when disconnected
 * 4. Has a static observer pattern for React to subscribe
 *
 * React listens and creates portals into the slots.
 * The web component knows NOTHING about React!
 */

// Avoid "HTMLElement is not defined" during SSR
const isBrowser = typeof window !== "undefined";
const BaseElement = isBrowser ? HTMLElement : (class {} as typeof HTMLElement);

export interface WrapperMountDetail {
  element: ReactWrapper;
  slot: HTMLElement;
  component: string;
  props: Record<string, any>;
}

type MountListener = (detail: WrapperMountDetail) => void;
type UnmountListener = (element: ReactWrapper) => void;

// Observer registry
const mountListeners = new Set<MountListener>();
const unmountListeners = new Set<UnmountListener>();

let instanceCounter = 0;

export class ReactWrapper extends BaseElement {
  private portalSlot: HTMLDivElement | null = null;
  private instanceId: string;

  /**
   * Subscribe to mount events
   */
  static onMount(listener: MountListener): () => void {
    mountListeners.add(listener);
    return () => mountListeners.delete(listener);
  }

  /**
   * Subscribe to unmount events
   */
  static onUnmount(listener: UnmountListener): () => void {
    unmountListeners.add(listener);
    return () => unmountListeners.delete(listener);
  }

  static get observedAttributes() {
    return ["label", "component", "props"];
  }

  constructor() {
    super();
    this.instanceId = `react-wrapper-${++instanceCounter}`;
  }

  get id() {
    return this.instanceId;
  }

  connectedCallback() {
    this.render();
    this.notifyMount();
  }

  disconnectedCallback() {
    this.notifyUnmount();
    this.portalSlot = null;
  }

  attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null
  ) {
    if (oldValue !== newValue && this.isConnected) {
      if (name === "component" || name === "props") {
        // Re-notify with updated props
        this.notifyMount();
      }
      // Don't re-render shell - it would destroy the portal
    }
  }

  /**
   * Get the slot element for React to render into
   */
  getSlot(): HTMLDivElement | null {
    return this.portalSlot;
  }

  /**
   * Parse props from attribute
   */
  private parseProps(): Record<string, any> {
    const propsAttr = this.getAttribute("props");
    if (propsAttr) {
      try {
        return JSON.parse(propsAttr);
      } catch (e) {
        console.error("ReactWrapper: Invalid props JSON", e);
      }
    }
    return {};
  }

  /**
   * Notify listeners that this wrapper has mounted
   */
  private notifyMount() {
    const component = this.getAttribute("component") || "";
    const props = this.parseProps();

    if (this.portalSlot) {
      const detail: WrapperMountDetail = {
        element: this,
        slot: this.portalSlot,
        component,
        props,
      };

      // Notify static observers
      mountListeners.forEach((listener) => listener(detail));

      // Also emit DOM event
      this.dispatchEvent(
        new CustomEvent("react-wrapper-mount", {
          bubbles: true,
          detail,
        })
      );
    }
  }

  /**
   * Notify listeners that this wrapper is unmounting
   */
  private notifyUnmount() {
    // Notify static observers
    unmountListeners.forEach((listener) => listener(this));

    // Also emit DOM event
    this.dispatchEvent(
      new CustomEvent("react-wrapper-unmount", {
        bubbles: true,
        detail: { element: this },
      })
    );
  }

  /**
   * Update props (triggers re-mount notification)
   */
  updateProps(newProps: Record<string, any>) {
    this.setAttribute("props", JSON.stringify(newProps));
  }

  /**
   * Get the fallback element (for reading initial content)
   */
  getFallback(): HTMLElement | null {
    return this.querySelector(".react-fallback");
  }

  /**
   * Hide the fallback when React takes over
   */
  hideFallback() {
    const fallback = this.getFallback();
    if (fallback) {
      fallback.style.display = "none";
    }
  }

  /**
   * Show the fallback (if React unmounts)
   */
  showFallback() {
    const fallback = this.getFallback();
    if (fallback) {
      fallback.style.display = "";
    }
  }

  private render() {
    const label = this.getAttribute("label") || "🧩 React Wrapper";

    // Preserve any existing innerHTML as fallback content
    const existingContent = this.innerHTML.trim();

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
        <div class="react-fallback">${existingContent}</div>
        <div class="react-slot"></div>
      </div>
    `;

    this.portalSlot = this.querySelector(".react-slot");
  }
}

// Register the custom element
if (isBrowser && !customElements.get("react-portal-wrapper")) {
  customElements.define("react-portal-wrapper", ReactWrapper);
}
