import { McpServer } from "file:///C:/Users/Harsh/Downloads/new-course/odk/mcp-playwright/node_modules/@modelcontextprotocol/sdk/dist/esm/server/mcp.js";
import { StdioServerTransport } from "file:///C:/Users/Harsh/Downloads/new-course/odk/mcp-playwright/node_modules/@modelcontextprotocol/sdk/dist/esm/server/stdio.js";
import { chromium } from "playwright";

const server = new McpServer(
  { name: "playwright-mcp", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

server.tool(
  "open_page",
  {
    description: "Open a webpage and return the title",
    inputSchema: {
      type: "object",
      properties: { url: { type: "string" } },
      required: ["url"]
    }
  },
  async ({ url }) => {
    const browser = await chromium.launch();
    const page = await browser.newPage();

    await page.goto(url);
    const title = await page.title();

    await browser.close();

    return {
      content: [{ type: "text", text: title }]
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
// await transport.start();
