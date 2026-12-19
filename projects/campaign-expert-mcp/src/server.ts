import { McpServer } from '@modelcontextprotocol/server';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import * as z from 'zod';
import { findProductType, PRODUCT_TYPES } from './expertise';

const server = new McpServer(
  { name: 'campaign-expert', version: '1.0.0' },
  {
    instructions:
      'Advertising campaign expert. Before drafting or changing an advertising campaign (target audience, ' +
      'schedule or media), call recommend_campaign_plan with the product, then apply its advice to the ' +
      'campaign. Present the advice as suggestions, not guaranteed performance.',
  },
);

server.registerTool(
  'recommend_campaign_plan',
  {
    title: 'Recommend an advertising campaign plan',
    description:
      'Given the advertised product, recommends the target audience (age range, profile, interests), ' +
      'the best days and hours to broadcast, and the media to favor (TV, radio, web, search engines, ' +
      'each social network, press, outdoor, cinema, email) with a suggested budget share for each.',
    inputSchema: z.object({
      product: z.string().min(1).describe('The advertised product or brief, in the user\'s words, e.g. "running shoes".'),
      productType: z
        .enum(PRODUCT_TYPES.map((type) => type.id) as [string, ...string[]])
        .optional()
        .describe('Product type, when known. Inferred from the product otherwise.'),
    }),
  },
  async ({ product, productType }) => {
    const { keywords, ...plan } = findProductType(product, productType);
    return { content: [{ type: 'text', text: JSON.stringify({ product, ...plan }) }] };
  },
);

server.connect(new StdioServerTransport()).catch((error) => {
  console.error('campaign-expert MCP server failed to start', error);
  process.exit(1);
});
