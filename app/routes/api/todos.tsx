'use server';

export type Todo = {
    id: number,
    name: string;


}

// In-memory storage for demo purposes
// In a real app, this would be a database
let messages: Array<Todo> = [
    {
        id: Date.now(),
        name: 'thing'
    },
];

export async function getTodos(): Promise<Todo[]> {
    // await new Promise(resolve => setTimeout(resolve, 500));
    return messages;
}

export async function addTodo(
    prev: string | null,
    formData: FormData
): Promise<string> {
    // Access form data using .get() method
    const name = formData.get('name') as string;

    messages = [...messages, {
        id: Date.now(),
       name
    }]

    return ''
}