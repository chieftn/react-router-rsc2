/**
 * PortalBridge - React component that listens to ReactWrapper events
 * and renders portals for each mounted web component.
 *
 * Usage:
 * 1. Register components: PortalBridge.register("Name", Component)
 * 2. Place <PortalBridge /> in your React tree
 * 3. Web components with component="Name" will have portals rendered into them
 */

import { useEffect, useState, type ComponentType } from "react";
import { createPortal } from "react-dom";
import { ReactWrapper, type WrapperMountDetail } from "./ReactWrapper";

// Component registry - maps names to React components
const componentRegistry = new Map<string, ComponentType<any>>();

interface PortalTarget {
  id: string;
  slot: HTMLElement;
  component: string;
  props: Record<string, any>;
}

export function PortalBridge() {
  const [targets, setTargets] = useState<Map<string, PortalTarget>>(new Map());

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

  // Render portals for each target
  const portals = Array.from(targets.values()).map((target) => {
    const Component = componentRegistry.get(target.component);
    if (!Component) {
      console.warn(`PortalBridge: Component "${target.component}" not registered`);
      return null;
    }

    return createPortal(
      <Component key={target.id} {...target.props} />,
      target.slot
    );
  });

  return <>{portals}</>;
}

/**
 * Register a React component for portal rendering
 */
PortalBridge.register = (name: string, component: ComponentType<any>) => {
  componentRegistry.set(name, component);
};

/**
 * Get a registered component
 */
PortalBridge.getComponent = (name: string): ComponentType<any> | undefined => {
  return componentRegistry.get(name);
};
