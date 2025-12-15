import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route('chatrsc', 'routes/chatRSC/index.tsx'),
    route('api/messages', 'routes/api.messages.tsx'),
    route('roz', 'routes/roz/index.tsx')
] satisfies RouteConfig;
