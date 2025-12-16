import { Suspense } from 'react';
import TodoListServer from './components/TodoListServer';
import { AddTodoForm } from './components/AddTodoForm';

export function shouldRevalidate() {
    // Prevent route revalidation after form submissions
    return false;
}

export async function ServerComponent() {
    console.log('rendering');

    return (
        <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
            <h1>Optimistic Updates</h1>
            <p>This route demonstrates optimistic UI updates with todos.</p>
            <Suspense>
                <TodoListServer/>
            </Suspense>
            <AddTodoForm/>
        </div>
    );
}
