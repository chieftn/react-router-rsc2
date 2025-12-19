import { Outlet } from "react-router";
// import TodoListServer from './optimistic/components/TodoListServer';

export default function LayoutRoute() {
    return (
        <div>
            <nav style={{ padding: '10px', borderBottom: '1px solid #ccc', background: '#f5f5f5' }}>
                <div>Header</div>
            </nav>
            <main>
                <Outlet />
            </main>
        </div>
    );
}
