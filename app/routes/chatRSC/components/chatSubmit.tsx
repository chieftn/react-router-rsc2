'use client';
import * as React from 'react';

export const ChatSubmit: React.FC = () => {
    return (
        <button
            type="submit"
            style={{
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                padding: '10px 20px',
                fontSize: '14px',
                cursor: 'pointer',
                fontWeight: 'bold',
            }}
        >
            Send Message
        </button>
    );
};
