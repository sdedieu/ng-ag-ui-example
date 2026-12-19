# ag-ui-chat

Business-agnostic chat UI and AG-UI client for the chat backend. The library knows nothing about the apps that use it:
every name, description, callback and context text is supplied by the consumer app.

```ts
// app.config.ts
providers: [
  provideChat({ apiUrl: 'http://localhost:3000' }),
  provideChatTools(...APP_TOOLS),          // the app's frontend tools
  provideChatContext(localDateContext),     // optional RunAgentInput.context entries
];
```

```html
<chat-working />
<chat />
```

## Tools

A tool is a `ChatTool`: `name`, `description`, JSON-schema `parameters`, an optional `loadingMessage` and an `action`
run in an injection context (inject services synchronously, return a Promise for async work).
Use `defineTool({...})` to get typed arguments, or a factory `() => ChatTool` when the description needs app services.

Generic builders cover common UI actions; the app gives them its own wording:

```ts
export const ROUTER_NAVIGATE_TOOL = navigationTool({
  description: 'Navigate to "rayons" (catalogue), "panier" (cart) or "retrait" (pickup).',
  routes: ['rayons', 'panier', 'retrait'],
  loadingMessage: 'Navigation en cours',
});
export const CLICK_TOOL = clickElementTool({ description: 'Click an element by id. Only use when asked.' });
```

## Context and state

- `provideChatContext(...)` / `inject(ChatContextService).register({ description, value })` adds entries to
  `RunAgentInput.context`, read on every run. `localDateContext` sends the user's local date and time zone.
- `inject(ChatStateService).registerStateSource(name, read)` shares live app state with the agent.

Apps resolve `ag-ui-chat` to the sources through `tsconfig.json` paths, so no build is needed to use it.
`ng build ag-ui-chat` builds the package into `dist/ag-ui-chat`.
