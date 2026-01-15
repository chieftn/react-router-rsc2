// Web Worker that renders React components
// This runs in a separate thread, completely isolated from the main React tree

import React from 'react';
import { renderToString } from 'react-dom/server';

// Define a simple component to render in the worker
function WorkerReactComponent({ message, count }: { message: string; count: number }) {
  return React.createElement('div', {
    style: {
      padding: '16px',
      background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
      borderRadius: '8px',
      color: 'white',
      fontFamily: 'system-ui, sans-serif'
    }
  }, [
    React.createElement('h3', { key: 'title', style: { margin: '0 0 8px 0' } }, '🥪 Inner React (Worker)'),
    React.createElement('p', { key: 'msg', style: { margin: '0 0 8px 0' } }, `Message: ${message}`),
    React.createElement('p', { key: 'count', style: { margin: '0' } }, `Render count: ${count}`),
    React.createElement('small', { key: 'info', style: { opacity: 0.8, display: 'block', marginTop: '8px' } },
      'This was rendered by React inside a Web Worker!'
    )
  ]);
}

// Listen for messages from the main thread
self.onmessage = (event: MessageEvent) => {
  const { type, payload } = event.data;

  if (type === 'RENDER') {
    try {
      // Render React to string in the worker
      const html = renderToString(
        React.createElement(WorkerReactComponent, payload)
      );

      self.postMessage({ type: 'RENDER_RESULT', html });
    } catch (error) {
      self.postMessage({
        type: 'RENDER_ERROR',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
};

// Signal that the worker is ready
self.postMessage({ type: 'READY' });
