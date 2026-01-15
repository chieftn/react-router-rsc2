/**
 * InnerReactComponent - The "inner bread" of the portal sandwich
 *
 * This is a fully interactive React component that:
 * - Runs in the SAME React instance as the outer component
 * - Has full access to hooks, events, context
 * - Just happens to render into a vanilla-managed DOM node via portal
 */

import { useState } from "react";

interface InnerReactComponentProps {
  message: string;
  outerCount: number;
}

export function InnerReactComponent({ message, outerCount }: InnerReactComponentProps) {
  // This state is LOCAL to the inner component - proving it's fully interactive!
  const [innerCount, setInnerCount] = useState(0);
  const [liked, setLiked] = useState(false);

  return (
    <div style={{
      padding: '16px',
      background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
      borderRadius: '8px',
      color: 'white',
      fontFamily: 'system-ui, sans-serif'
    }}>
      <h3 style={{ margin: '0 0 12px 0' }}>🍞 Inner React (Portal)</h3>

      <p style={{ margin: '0 0 8px 0' }}>
        Message from outer: <strong>{message}</strong>
      </p>

      <p style={{ margin: '0 0 12px 0' }}>
        Outer render count: <strong>{outerCount}</strong>
      </p>

      {/* This proves we have FULL interactivity */}
      <div style={{
        background: 'rgba(255,255,255,0.2)',
        padding: '12px',
        borderRadius: '6px',
        marginBottom: '12px'
      }}>
        <p style={{ margin: '0 0 8px 0', fontSize: '14px' }}>
          ✨ <strong>Local state works!</strong> (Try the buttons)
        </p>

        <button
          onClick={() => setInnerCount(c => c + 1)}
          style={{
            background: 'white',
            color: '#11998e',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 'bold',
            marginRight: '8px'
          }}
        >
          Inner Count: {innerCount}
        </button>

        <button
          onClick={() => setLiked(!liked)}
          style={{
            background: liked ? '#ff6b6b' : 'white',
            color: liked ? 'white' : '#ff6b6b',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          {liked ? '❤️ Liked!' : '🤍 Like'}
        </button>
      </div>

      <small style={{ opacity: 0.9, display: 'block' }}>
        This component renders via createPortal() into the vanilla layer,
        but is part of the same React tree as the outer component!
      </small>
    </div>
  );
}
