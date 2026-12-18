# ag-ui-chat

Chat UI and AG-UI client services shared by the `chat` and `supermarket-drive` apps.

```ts
// app.config.ts
providers: [provideChat({ apiUrl: 'http://localhost:3000' }), provideAppInitializer(registerAppTools)];
```

```html
<chat-working />
<chat />
```

Register app-specific tools with `inject(ToolService).register(...)` and expose state to the agent with
`inject(ChatStateService).registerStateSource(name, read)`.

Apps resolve `ag-ui-chat` to the sources through `tsconfig.json` paths, so no build is needed to use it.
`ng build ag-ui-chat` builds the package into `dist/ag-ui-chat`.
