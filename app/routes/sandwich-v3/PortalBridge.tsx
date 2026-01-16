/**
 * PortalBridge (Suspense) - Uses React.lazy() and Suspense for lazy loading
 *
 * Usage:
 * 1. Register direct: PortalBridge.register("Name", Component)
 * 2. Register lazy: PortalBridge.registerLazy("Name", () => import("./Component"), <Fallback />)
 * 3. Place <PortalBridge /> in your React tree
 */

import { Suspense, lazy, useEffect, useState, type ComponentType, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ReactWrapper, type WrapperMountDetail } from "./ReactWrapper";

// Component registry - maps names to React components (can be lazy!)
const componentRegistry = new Map<string, ComponentType<any>>();

// Fallback registry - maps names to Suspense fallback elements
const fallbackRegistry = new Map<string, ReactNode>();

// Default fallback
const DefaultFallback = () => (
  <div style={{
    padding: "16px",
    background: "#f3f4f6",
    borderRadius: "8px",
    animation: "pulse 2s infinite"
  }}>
    <div style={{ height: "16px", background: "#e5e7eb", borderRadius: "4px", marginBottom: "8px", width: "60%" }} />
    <div style={{ height: "40px", background: "#e5e7eb", borderRadius: "4px" }} />
    <style>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }`}</style>
  </div>
);

interface PortalTargetData {
  id: string;
  slot: HTMLElement;
  component: string;
  props: Record<string, any>;
}

// Inner component that renders a single portal with Suspense
function PortalTarget({ target }: { target: PortalTargetData }) {
  const Component = componentRegistry.get(target.component);

  if (!Component) {
    return createPortal(
      <div style={{ color: "red", padding: "8px" }}>
        ⚠️ Component "{target.component}" not registered
      </div>,
      target.slot
    );
  }

  const fallback = fallbackRegistry.get(target.component) ?? <DefaultFallback />;

  return createPortal(
    <Suspense fallback={fallback}>
      <Component {...target.props} />
    </Suspense>,
    target.slot
  );
}

export function PortalBridge() {
  const [targets, setTargets] = useState<Map<string, PortalTargetData>>(new Map());

  useEffect(() => {
    const unsubMount = ReactWrapper.onMount((detail: WrapperMountDetail) => {
      setTargets((prev) => {
        const next = new Map(prev);
        next.set(detail.element.id, {
          id: detail.element.id,
          slot: detail.slot,
          component: detail.component,
          props: detail.props,
        });
        return next;
      });
    });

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

  return (
    <>
      {Array.from(targets.values()).map((target) => (
        <PortalTarget key={target.id} target={target} />
      ))}
    </>
  );
}

/**
 * Register a direct (non-lazy) component
 */
PortalBridge.register = (name: string, component: ComponentType<any>) => {
  componentRegistry.set(name, component);
};

/**
 * Register a lazy component with optional fallback
 * The import() only happens when the component is first rendered!
 */
PortalBridge.registerLazy = (
  name: string,
  loader: () => Promise<{ default: ComponentType<any> }>,
  fallback?: ReactNode
) => {
  // React.lazy() wraps the loader - still doesn't call it until render
  componentRegistry.set(name, lazy(loader));
  if (fallback) {
    fallbackRegistry.set(name, fallback);
  }
};

/**
 * Set a custom fallback for any component's Suspense boundary
 */
PortalBridge.setFallback = (name: string, fallback: ReactNode) => {
  fallbackRegistry.set(name, fallback);
};
