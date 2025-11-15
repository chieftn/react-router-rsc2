import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route('chatrsc', 'routes/chatRSC/index.tsx'),
    route('api/messages', 'routes/api.messages.tsx'),
] satisfies RouteConfig;
