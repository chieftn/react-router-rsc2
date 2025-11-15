'use server';

export type Message = {
    id: number,
    content: string,
    timestamp: number,
    user: string
}

// In-memory storage for demo purposes
// In a real app, this would be a database
let messages: Array<Message> = [
    {
        id: Date.now(),
        content: 'Welcome to the chat API!',
        timestamp: performance.now(),
        user: 'System',
    },
];

export async function getMyData(): Promise<Message[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return messages;
}

export async function myServerFn(
    prev: string | null,
    formData: FormData
): Promise<string> {
    messages = [...messages, {
        id: Date.now(),
        content: 'hello ' +  Date.now(),
        timestamp: performance.now(), // this is dubm, this on server :)
        user: 'me'
    }]

    return ''
}
