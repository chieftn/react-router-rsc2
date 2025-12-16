import TodoListServer from './components/TodoListServer';
import { AddTodoForm } from './components/AddTodoForm';

export async function ServerComponent() {

    return (
        <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
            <h1>Optimistic Updates</h1>
            <p>This route demonstrates optimistic UI updates with todos.</p>
            <TodoListServer/>
            <AddTodoForm/>
        </div>
    );
}
