'use client'
import React from 'react';
import type { Message as MessageType } from '../../api/messages';

export interface MessageProps {
    message: MessageType
}
export const Message: React.FC<MessageProps> = React.memo(({ message}) => {
    console.log(message.timestamp);
    return (
        <div style={{ fontSize: '14px' }}>
            {message.content}
        </div>
    );
}, (prevProps, nextProps) => {
    // Return true if props are equal (skip re-render)
    // Return false if props are different (re-render)
    return prevProps.message.id === nextProps.message.id &&
           prevProps.message.content === nextProps.message.content &&
           prevProps.message.timestamp === nextProps.message.timestamp &&
           prevProps.message.user === nextProps.message.user;
});