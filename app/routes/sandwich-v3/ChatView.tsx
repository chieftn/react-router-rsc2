import { useState} from 'react';
import "./ReactWrapper"; // registers the custom element
import { ChatResponse, responseHtml } from "./ChatResponse";
import { PortalBridge } from "./PortalBridge";

const ChatView: React.FC = () => {
    const [count, setCount] = useState(0);

    return (
        <div>
            <PortalBridge />
            <div>
                <span>React Component</span>
                {Array.from({ length: count }, (_, i) => (
                    <ChatResponse
                        key={i}
                        response={{ html: responseHtml }}
                    />
                ))}
            </div>
            <button onClick={() => setCount((prev) => prev + 1) }>Add</button>
        </div>
    );
};

export default ChatView;