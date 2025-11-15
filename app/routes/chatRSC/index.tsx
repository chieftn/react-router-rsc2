import { ChatForm } from './components/chatForm';
import ChatHistoryServer from './components/chatHistoryServer';

export default function ServerComponent() {
    return (
        <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
            <h1>Chat Application RSC</h1>
            {/* <ChatHistoryServer /> */}
            <ChatForm />
        </div>
    );
}
