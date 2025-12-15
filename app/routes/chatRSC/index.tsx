import { Suspense } from 'react';
import { ChatForm } from './components/chatForm';
import ChatHistoryServer from './components/chatHistoryServer';
import { DummyComponent } from './components/dummyComponent';

export async function ServerComponent() {
    // await new Promise(resolve => setTimeout(resolve, 500));

    return Promise.resolve(
        <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
            <h1>Chat Application RSC</h1>
            <Suspense fallback={<span>dummy</span>}>
                <DummyComponent/>
            </Suspense>
            <ChatHistoryServer />
            <ChatForm />
        </div>
    );
}
