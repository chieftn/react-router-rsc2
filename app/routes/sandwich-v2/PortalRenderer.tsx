/**
 * PortalRenderer - React component that renders portals for all registered targets
 *
 * Place this once at the top of your app.
 * It subscribes to PortalService and renders portals for each registered web component.
 */

import { useEffect, useState, createElement } from "react";
import { createPortal } from "react-dom";
import { PortalService, PortalTarget } from "./PortalService";

export function PortalRenderer() {
  const [targets, setTargets] = useState<Map<string, PortalTarget>>(new Map());

  useEffect(() => {
    // Subscribe to portal service
    const unsubscribe = PortalService.subscribe((newTargets) => {
      // Create a new Map to trigger re-render
      setTargets(new Map(newTargets));
    });

    return unsubscribe;
  }, []);

  // Render a portal for each registered target
  const portals = Array.from(targets.values()).map((target) => {
    const Component = PortalService.getComponent(target.componentName);
    if (!Component) {
      console.warn(`PortalRenderer: Component "${target.componentName}" not registered`);
      return null;
    }

    return createPortal(
      createElement(Component, { key: target.id, ...target.props }),
      target.element
    );
  });

  return <>{portals}</>;
}
