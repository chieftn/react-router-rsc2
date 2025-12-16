import { TodoList } from './TodoList';
import { getTodos } from '../../api/todos';

export default async function ChatHistoryServer() {
    const messages = await getTodos();

    return (
        <TodoList todos={messages}/>
    );
}