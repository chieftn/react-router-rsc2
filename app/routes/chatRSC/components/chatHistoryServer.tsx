import { ChatHistory } from './chatHistory';
import { getMyData } from '../../api/messages';

export default async function ChatHistoryServer() {
    const messages = await getMyData();

    return (
        <ChatHistory messages={messages}/>
    );
}