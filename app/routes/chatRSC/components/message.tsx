'use client'
import type { Message as MessageType } from '../../api/messages';

export interface MessageProps {
    message: MessageType
}
export const Message: React.FC<MessageProps> = ({ message}) => {
    console.log(message.timestamp);
    return (
        <div style={{ fontSize: '14px' }}>
            {message.content}
        </div>
    );
}