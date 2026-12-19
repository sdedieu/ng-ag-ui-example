import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { resolve } from 'path';
import 'dotenv/config';
import { Server } from 'socket.io';
import { connectChat } from './chat';
import { connectTools } from './tools';
import { connectSharedState } from './shared-state';
import { connectMcpServers } from './mcp';

const app = express();
const PORT = 3000;
// chat (4200) and supermarket-drive (4202) share this backend.
const origin = ['http://localhost:4200', 'http://localhost:4201', 'http://localhost:4202'];

// ✅ Enable CORS
app.use(
  cors({
    origin,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  }),
);

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin,
  },
});

// Built by campaign-expert:build; paths are relative to the repository root the npm scripts run from.
connectMcpServers([
  { name: 'campaign-expert', command: process.execPath, args: [resolve('dist/campaign-expert-mcp/server.js')] },
]).then((mcp) => {
  io.on('connection', (socket) => {
    console.log('✅ Client connected');
    connectChat(socket, {
      tools: connectTools(socket, mcp), // remove this line for chat only.
      state: connectSharedState(socket),  // remove this line for chat + tools.
    });
    socket.on('disconnect', () => console.log('❌ Client disconnected'));
  });

  httpServer.listen(PORT, () => {
    console.log(`✅ WebSocket + OpenAI server running on http://localhost:${PORT}`);
  });
});
