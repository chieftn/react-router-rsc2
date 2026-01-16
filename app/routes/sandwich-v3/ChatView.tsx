import { ChatResponse, responseHtml } from "./ChatResponse";

export const ChatView: React.FC = () => {
    return (
        <div>
            <div>
                <span>React Component</span>
                <ChatResponse
                    response={{ html: responseHtml }}
                />
            </div>
        </div>
    );
};