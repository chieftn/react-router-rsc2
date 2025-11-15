'use client';

import { useActionState } from 'react';
import { ChatInput } from './chatInput';
import { ChatSubmit } from './chatSubmit';
import { myServerFn } from '../../api/messages';

export const ChatForm: React.FC = () => {
    const [state, formAction] = useActionState(myServerFn, '');
    console.log(state);

    return (
        <form
            action={formAction}
            // method="post"
            style={{
                border: '1px solid #ccc',
                borderRadius: '8px',
                padding: '16px',
                backgroundColor: 'white',
            }}
        >
            <ChatInput />
            <ChatSubmit />
        </form>
    );
};
