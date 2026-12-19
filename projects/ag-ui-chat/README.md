# ag-ui-chat

Business-agnostic chat UI and AG-UI client for the chat backend. The library knows nothing about the apps that use it:
every name, description, callback and context text is supplied by the consumer app.

```ts
// app.config.ts
providers: [
  provideChat({ apiUrl: 'http://localhost:3000' }),
];
```

```html
<chat-working />
<chat />
```

Apps resolve `ag-ui-chat` to the sources through `tsconfig.json` paths, so no build is needed to use it.
`ng build ag-ui-chat` builds the package into `dist/ag-ui-chat`.
