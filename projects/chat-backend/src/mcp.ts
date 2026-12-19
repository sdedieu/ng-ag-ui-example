import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import type { FunctionTool } from 'openai/resources/responses/responses';

export interface McpServerConfig {
  name: string;
  command: string;
  args: string[];
}

// Backend-side tools: the model calls them like frontend tools, but the backend runs them on MCP servers.
export async function connectMcpServers(configs: McpServerConfig[]) {
  const clients = new Map<string, Client>();
  const tools: FunctionTool[] = [];
  const instructions: string[] = [];

  for (const config of configs) {
    try {
      const client = new Client({ name: 'chat-backend', version: '1.0.0' });
      await client.connect(new StdioClientTransport({ command: config.command, args: config.args }));
      // shortcut: reads only the first page of tools, paginate once a server lists more than one page.
      const { tools: listed } = await client.listTools();
      for (const tool of listed) {
        clients.set(tool.name, client);
        tools.push({
          type: 'function', name: tool.name, description: tool.description ?? null,
          parameters: tool.inputSchema, strict: false,
        });
      }
      const serverInstructions = client.getInstructions();
      if (serverInstructions) instructions.push(serverInstructions);
      console.log(`✅ MCP server ${config.name}:`, listed.map((tool) => tool.name).join(', '));
    } catch (error) {
      console.warn(`⚠️ MCP server ${config.name} unavailable:`, error instanceof Error ? error.message : error);
    }
  }

  return {
    tools,
    instructions: instructions.join('\n'),
    has: (name: string) => clients.has(name),
    async call(name: string, args: string): Promise<unknown> {
      try {
        const result = await clients.get(name)!.callTool({ name, arguments: JSON.parse(args) });
        return result.isError ? { error: result.content } : result.structuredContent ?? result.content;
      } catch (error) {
        return { error: error instanceof Error ? error.message : 'MCP tool call failed' };
      }
    },
  };
}

export type McpTools = Awaited<ReturnType<typeof connectMcpServers>>;
