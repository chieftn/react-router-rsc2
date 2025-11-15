import * as React from 'react';
import type { Message } from '../../api/messages';

interface ChatHistoryProps {
    messages: Message[];
}

export const ChatHistory: React.FC<ChatHistoryProps> = ({ messages }) => {
    return (
        <div
            style={{
                border: '1px solid #ccc',
                borderRadius: '8px',
                padding: '16px',
                marginBottom: '16px',
                maxHeight: '400px',
                overflowY: 'auto',
                backgroundColor: '#f9f9f9',
            }}
        >
            <h3 style={{ marginTop: 0 }}>Chat History</h3>
            {messages.length === 0 ? (
                <p style={{ color: '#666', fontStyle: 'italic' }}>
                    No messages yet...
                </p>
            ) : (
                <div>
                    {messages.map((message) => (
                        <div
                            key={message.id}
                            style={{
                                marginBottom: '12px',
                                padding: '8px',
                                backgroundColor: 'white',
                                borderRadius: '4px',
                                border: '1px solid #e0e0e0',
                            }}
                        >
                            <div
                                style={{
                                    fontSize: '12px',
                                    color: '#666',
                                    marginBottom: '4px',
                                }}
                            >
                                <strong>{message.user}</strong> -{' '}
                                {new Date(message.timestamp).toLocaleString()}
                            </div>
                            <div style={{ fontSize: '14px' }}>
                                {message.content}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
