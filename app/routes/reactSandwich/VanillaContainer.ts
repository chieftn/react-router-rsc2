/**
 * VanillaContainer - The "middle" of the React sandwich
 *
 * Now simplified to just drop in the <portal-host-element> web component.
 * The web component handles all the DOM/styling - this class just:
 * 1. Creates and mounts the web component
 * 2. Optionally spawns a Web Worker for isolated React rendering
 * 3. Provides the portal target for React to render into
 */

import { PortalHostElement, registerPortalHostElement } from "./PortalHostElement";

export interface VanillaContainerOptions {
  /** If provided, will spawn a worker for isolated React rendering */
  workerUrl?: string;
  /** Label to display on the container */
  label?: string;
  /** Use Shadow DOM for style isolation */
  useShadow?: boolean;
  onReady?: () => void;
  onError?: (error: string) => void;
}

export class VanillaContainer {
  private container: HTMLElement;
  private portalHost: PortalHostElement;
  private worker: Worker | null = null;
  private isReady = false;
  private pendingRender: { message: string; count: number } | null = null;
  private options: VanillaContainerOptions;

  constructor(container: HTMLElement, options: VanillaContainerOptions = {}) {
    this.container = container;
    this.options = options;

    // Register the web component on first use (safe since we're in browser here)
    registerPortalHostElement();

    // Create and mount the web component
    this.portalHost = document.createElement('portal-host-element') as PortalHostElement;

    if (options.label) {
      this.portalHost.setAttribute('label', options.label);
    }
    if (options.useShadow) {
      this.portalHost.setAttribute('use-shadow', '');
    }

    this.container.appendChild(this.portalHost);

    // If worker URL provided, initialize worker mode
    if (options.workerUrl) {
      this.initWorker(options.workerUrl);
    } else {
      // Portal mode - ready immediately
      this.isReady = true;
      options.onReady?.();
    }
  }

  private initWorker(workerUrl: string) {
    try {
      this.worker = new Worker(workerUrl, { type: 'module' });

      this.worker.onmessage = (event) => {
        const { type, html, error } = event.data;

        switch (type) {
          case 'READY':
            this.isReady = true;
            this.options.onReady?.();
            if (this.pendingRender) {
              this.render(this.pendingRender.message, this.pendingRender.count);
              this.pendingRender = null;
            }
            break;

          case 'RENDER_RESULT':
            const target = this.portalHost.getPortalTarget();
            if (target) {
              target.innerHTML = html;
            }
            break;

          case 'RENDER_ERROR':
            this.options.onError?.(error);
            break;
        }
      };

      this.worker.onerror = (error) => {
        console.error('Worker error:', error);
        this.options.onError?.(error.message);
      };

    } catch (error) {
      console.error('Failed to create worker:', error);
      this.options.onError?.(error instanceof Error ? error.message : 'Unknown error');
    }
  }

  /**
   * Get the portal target for React to render into (portal mode)
   */
  getPortalTarget(): HTMLElement | null {
    return this.portalHost.getPortalTarget();
  }

  /**
   * Render via worker (worker mode only)
   */
  render(message: string, count: number) {
    if (!this.worker) {
      console.warn('render() called but no worker initialized. Use getPortalTarget() for portal mode.');
      return;
    }

    if (!this.isReady) {
      this.pendingRender = { message, count };
      return;
    }

    this.worker.postMessage({
      type: 'RENDER',
      payload: { message, count }
    });
  }

  destroy() {
    this.worker?.terminate();
    this.worker = null;
    this.container.removeChild(this.portalHost);
  }
}
