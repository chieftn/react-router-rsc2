/**
 * PortalService - Bridges web components and React portals
 *
 * Web components register their portal slots here.
 * React subscribes to get notified when slots are available.
 * React then renders portals into those slots.
 *
 * This keeps the web component framework-agnostic!
 */

import { ComponentType } from "react";

export interface PortalTarget {
  id: string;
  element: HTMLElement;
  componentName: string;
  props: Record<string, any>;
}

type Listener = (targets: Map<string, PortalTarget>) => void;

// Singleton service
class PortalServiceClass {
  private targets = new Map<string, PortalTarget>();
  private listeners = new Set<Listener>();
  private componentRegistry = new Map<string, ComponentType<any>>();

  /**
   * Register a React component that can be rendered via portal
   */
  registerComponent(name: string, component: ComponentType<any>) {
    this.componentRegistry.set(name, component);
  }

  /**
   * Get a registered component
   */
  getComponent(name: string): ComponentType<any> | undefined {
    return this.componentRegistry.get(name);
  }

  /**
   * Web component calls this to register its portal slot
   */
  registerTarget(id: string, element: HTMLElement, componentName: string, props: Record<string, any> = {}) {
    this.targets.set(id, { id, element, componentName, props });
    this.notify();
  }

  /**
   * Web component calls this when it's removed
   */
  unregisterTarget(id: string) {
    this.targets.delete(id);
    this.notify();
  }

  /**
   * Update props for a target (triggers re-render via portal)
   */
  updateTargetProps(id: string, props: Record<string, any>) {
    const target = this.targets.get(id);
    if (target) {
      target.props = props;
      this.notify();
    }
  }

  /**
   * React subscribes to get all portal targets
   */
  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    // Immediately call with current state
    listener(this.targets);
    // Return unsubscribe function
    return () => this.listeners.delete(listener);
  }

  /**
   * Get current targets (for initial render)
   */
  getTargets(): Map<string, PortalTarget> {
    return this.targets;
  }

  private notify() {
    this.listeners.forEach(listener => listener(this.targets));
  }
}

// Export singleton
export const PortalService = new PortalServiceClass();
