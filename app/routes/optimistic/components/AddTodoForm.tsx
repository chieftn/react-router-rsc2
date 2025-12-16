'use client';

import { useActionState } from 'react';
import { addTodo } from '../../api/todos';

export function AddTodoForm() {
    const [state, formAction, isPending] = useActionState(addTodo, '');

    const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        formAction(formData);
    }

    return (
        <div style={{
            border: '1px solid #ccc',
            borderRadius: '8px',
            padding: '16px',
            backgroundColor: 'white',
        }}>
            <h2 style={{ marginTop: 0 }}>Add New Todo</h2>
            <form onSubmit={onSubmit}>
                <div style={{ marginBottom: '12px' }}>
                    <input
                        type="text"
                        name="name"
                        placeholder="Enter a new todo..."
                        disabled={isPending}
                        style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '14px',
                            border: '1px solid #ccc',
                            borderRadius: '4px',
                            boxSizing: 'border-box',
                        }}
                    />
                </div>
                <button
                    type="submit"
                    disabled={isPending}
                    style={{
                        padding: '8px 16px',
                        backgroundColor: isPending ? '#ccc' : '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: isPending ? 'not-allowed' : 'pointer',
                        fontSize: '14px',
                    }}
                >
                    {isPending ? 'Adding...' : 'Add Todo'}
                </button>
                {state && (
                    <p style={{
                        marginTop: '8px',
                        fontSize: '14px',
                        color: state.includes('successfully') ? 'green' : 'red',
                    }}>
                        {state}
                    </p>
                )}
            </form>
        </div>
    );
}
