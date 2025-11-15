'use client';
import * as React from 'react';

export const ChatInput: React.FC = () => {
    return (
        <div style={{ marginBottom: '12px' }}>
            <label
                htmlFor="message"
                style={{
                    display: 'block',
                    marginBottom: '4px',
                    fontWeight: 'bold',
                }}
            >
                My Message:
            </label>
            <textarea
                id="message"
                name="message"
                required
                placeholder="Type your message here..."
                rows={3}
                style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '14px',
                    resize: 'vertical',
                    fontFamily: 'inherit',
                }}
            />
        </div>
    );
};
