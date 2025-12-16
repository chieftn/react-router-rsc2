import type { Todo } from '../../api/todos';

interface TodoListProps {
    todos: Todo[];
}

export function TodoList({ todos }: TodoListProps) {
    return (
        <div style={{
            border: '1px solid #ccc',
            borderRadius: '8px',
            padding: '16px',
            marginBottom: '16px',
            backgroundColor: '#f9f9f9',
        }}>
            <h2 style={{ marginTop: 0 }}>Todo List</h2>
            {todos.length === 0 ? (
                <p style={{ color: '#666', fontStyle: 'italic' }}>No todos yet...</p>
            ) : (
                <ul style={{ listStyle: 'none', padding: 0 }}>
                    {todos.map((todo) => (
                        <li
                            key={todo.id}
                            style={{
                                padding: '12px',
                                marginBottom: '8px',
                                backgroundColor: 'white',
                                borderRadius: '4px',
                                border: '1px solid #e0e0e0',
                            }}
                        >
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                            }}>
                                <span>{todo.name}</span>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
