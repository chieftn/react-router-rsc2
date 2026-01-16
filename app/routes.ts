import { type RouteConfig, index, route, layout } from "@react-router/dev/routes";

export default [
    layout("routes/_layout.tsx", [
        index("routes/home.tsx"),
        route('chatrsc', 'routes/chatRSC/index.tsx'),
        route('todo', 'routes/optimistic/index.tsx'),
        route('createElement', 'routes/createElement.tsx'),
        route('sandwich-v1', 'routes/sandwich-v1/index.tsx'),
        route('sandwich-v2', 'routes/sandwich-v2/index.tsx'),
        route('sandwich-v3', 'routes/sandwich-v3/ChatView.tsx'),
        route('webcomponent', 'routes/webComponentDemo/index.tsx')
    ]),
    route('api/messages', 'routes/api.messages.tsx'),
] satisfies RouteConfig;
