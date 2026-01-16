/**
 * PortalHostElement - Framework-agnostic web component
 *
 * V2 Approach: Web component knows NOTHING about React!
 * It just registers its slot with the PortalService.
 * React handles all the rendering via createPortal.
 */

import { PortalService } from "./PortalService";

// Avoid "HTMLElement is not defined" during SSR
const isBrowser = typeof window !== 'undefined';
const BaseElement = isBrowser ? HTMLElement : (class {} as typeof HTMLElement);

let instanceCounter = 0;

export class PortalHostElement extends BaseElement {
  private portalSlot: HTMLDivElement | null = null;
  private instanceId: string = '';

  static get observedAttributes() {
    return ['label', 'component', 'props'];
  }

  constructor() {
    super();
    this.instanceId = `portal-host-${++instanceCounter}`;
  }

  connectedCallback() {
    this.render();
    this.registerWithService();
  }

  disconnectedCallback() {
    PortalService.unregisterTarget(this.instanceId);
    this.portalSlot = null;
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    if (oldValue === newValue || !this.isConnected) return;

    if (name === 'props') {
      // Just update props in the service - React will re-render
      const props = this.parseProps();
      PortalService.updateTargetProps(this.instanceId, props);
    } else if (name === 'component') {
      // Re-register with new component name
      this.registerWithService();
    }
    // Don't re-render shell for prop/component changes
  }

  private parseProps(): Record<string, any> {
    const propsAttr = this.getAttribute('props');
    if (propsAttr) {
      try {
        return JSON.parse(propsAttr);
      } catch (e) {
        console.error('PortalHostElement: Invalid props JSON', e);
      }
    }
    return {};
  }

  private registerWithService() {
    const componentName = this.getAttribute('component');
    if (componentName && this.portalSlot) {
      PortalService.registerTarget(
        this.instanceId,
        this.portalSlot,
        componentName,
        this.parseProps()
      );
    }
  }

  /**
   * Update props (convenience method)
   */
  updateProps(newProps: Record<string, any>) {
    this.setAttribute('props', JSON.stringify(newProps));
  }

  /**
   * Get the instance ID (useful for debugging)
   */
  getId(): string {
    return this.instanceId;
  }

  private render() {
    const label = this.getAttribute('label') || '🥬 WEB COMPONENT (V2)';

    this.innerHTML = `
      <style>
        .portal-host-v2 {
          border: 3px dashed #ff6b6b;
          border-radius: 12px;
          padding: 16px;
          margin: 8px 0;
          background: linear-gradient(135deg, #fff5f5 0%, #ffe0e0 100%);
        }
        .portal-host-v2-label {
          display: inline-block;
          background: #ff6b6b;
          color: white;
          padding: 4px 12px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: bold;
          margin-bottom: 12px;
        }
        .portal-host-v2-slot {
          margin-top: 16px;
        }
      </style>
      <div class="portal-host-v2">
        <span class="portal-host-v2-label">${label}</span>
        <div>This web component just provides a slot. React renders via portal!</div>
        <div class="portal-host-v2-slot"></div>
      </div>
    `;

    this.portalSlot = this.querySelector('.portal-host-v2-slot');
  }
}

// Register the custom element
if (isBrowser && !customElements.get('portal-host-v2')) {
  customElements.define('portal-host-v2', PortalHostElement);
}
