/**
 * PortalBridge - React component that listens to ReactWrapper events
 * and renders portals for each mounted web component.
 *
 * Usage:
 * 1. Register components: PortalBridge.register("Name", Component)
 *    Or lazy: PortalBridge.registerLazy("Name", () => import("./Component"))
 * 2. Place <PortalBridge /> in your React tree
 * 3. Web components with component="Name" will have portals rendered into them
 */

import { useEffect, useState, type ComponentType } from "react";
import { createPortal } from "react-dom";
import { ReactWrapper, type WrapperMountDetail } from "./ReactWrapper";

// Lazy loader type - function that returns a promise of a module with default export
type LazyLoader = () => Promise<{ default: ComponentType<any> }>;

// Component registry - maps names to React components (direct)
const componentRegistry = new Map<string, ComponentType<any>>();

// Lazy loader registry - maps names to lazy loaders
const lazyRegistry = new Map<string, LazyLoader>();

// Cache for resolved lazy components
const resolvedComponents = new Map<string, ComponentType<any>>();

interface PortalTargetData {
  id: string;
  slot: HTMLElement;
  component: string;
  props: Record<string, any>;
  element: ReactWrapper; // Keep reference for fallback control
}

// Inner component that handles a single portal target (with lazy loading)
function PortalTarget({ target }: { target: PortalTargetData }) {
  const [Component, setComponent] = useState<ComponentType<any> | null>(() => {
    // Check if already resolved (from lazy)
    const resolved = resolvedComponents.get(target.component);
    if (resolved) return resolved;

    // Check direct registry
    const direct = componentRegistry.get(target.component);
    if (direct) return direct;

    return null; // Will load async if lazy
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Hide fallback whenever we have a component ready
  useEffect(() => {
    if (Component) {
      target.element.hideFallback();
    }
  }, [Component, target.element]);

  // Load lazy components
  useEffect(() => {
    // If we already have a component, nothing more to do
    if (Component) return;

    // Check if it's in the lazy registry
    const lazyLoader = lazyRegistry.get(target.component);
    if (lazyLoader) {
      setLoading(true);
      // While loading, the DSD fallback in the web component stays visible!
      lazyLoader()
        .then((module) => {
          const resolved = module.default;
          resolvedComponents.set(target.component, resolved);
          setComponent(() => resolved);
          setLoading(false);
        })
        .catch((err) => {
          console.error(`PortalBridge: Failed to load "${target.component}"`, err);
          setError(`Failed to load: ${err.message}`);
          setLoading(false);
        });
    } else if (!componentRegistry.has(target.component)) {
      setError(`Component "${target.component}" not registered`);
    }
  }, [target.component, Component]);

  if (error) {
    target.element.hideFallback();
    return createPortal(
      <div style={{ color: "red", padding: "8px" }}>⚠️ {error}</div>,
      target.slot
    );
  }

  // While loading lazy, render nothing - let the DSD fallback show!
  if (loading) {
    return null;
  }

  // No component found at all
  if (!Component) {
    return null;
  }

  return createPortal(<Component {...target.props} />, target.slot);
}

export function PortalBridge() {
  const [targets, setTargets] = useState<Map<string, PortalTargetData>>(
    new Map()
  );

  useEffect(() => {
    // Subscribe to mount events
    const unsubMount = ReactWrapper.onMount((detail: WrapperMountDetail) => {
      setTargets((prev) => {
        const next = new Map(prev);
        next.set(detail.element.id, {
          id: detail.element.id,
          slot: detail.slot,
          component: detail.component,
          props: detail.props,
          element: detail.element, // Store reference for fallback control
        });
        return next;
      });
    });

    // Subscribe to unmount events
    const unsubUnmount = ReactWrapper.onUnmount((element: ReactWrapper) => {
      setTargets((prev) => {
        const next = new Map(prev);
        next.delete(element.id);
        return next;
      });
    });

    return () => {
      unsubMount();
      unsubUnmount();
    };
  }, []);

  // Render portal targets
  return (
    <>
      {Array.from(targets.values()).map((target) => (
        <PortalTarget key={target.id} target={target} />
      ))}
    </>
  );
}

/**
 * Register a React component for portal rendering (direct, immediate)
 *
 * @example
 * PortalBridge.register("MyComponent", MyComponent);
 */
PortalBridge.register = (name: string, component: ComponentType<any>) => {
  componentRegistry.set(name, component);
};

/**
 * Register a lazy-loaded React component
 *
 * @example
 * PortalBridge.registerLazy("HeavyComponent", () => import("./HeavyComponent"));
 */
PortalBridge.registerLazy = (name: string, loader: LazyLoader) => {
  lazyRegistry.set(name, loader);
};

/**
 * Get a registered component (only returns if already resolved)
 */
PortalBridge.getComponent = (name: string): ComponentType<any> | undefined => {
  // First check resolved cache (from lazy)
  const resolved = resolvedComponents.get(name);
  if (resolved) return resolved;

  // Then check direct registry
  return componentRegistry.get(name);
};
