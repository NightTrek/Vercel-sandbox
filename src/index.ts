#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { Sandbox } from '@vercel/sandbox';

const server = new Server(
  {
    name: 'vercel-sandbox-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Store active sandboxes
const activeSandboxes = new Map<string, Sandbox>();

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'create_sandbox',
        description: 'Create a new Vercel Sandbox',
        inputSchema: {
          type: 'object',
          properties: {
            source: {
              type: 'object',
              properties: {
                type: { type: 'string', enum: ['git', 'tarball'] },
                url: { type: 'string' },
                username: { type: 'string' },
                password: { type: 'string' },
                depth: { type: 'number' },
                revision: { type: 'string' },
              },
              required: ['type', 'url'],
            },
            ports: {
              type: 'array',
              items: { type: 'number' },
            },
            timeout: { type: 'number' },
            resources: {
              type: 'object',
              properties: {
                vcpus: { type: 'number' },
              },
            },
            runtime: {
              type: 'string',
              enum: ['node22', 'python3.13'],
            },
          },
        },
      },
      {
        name: 'list_sandboxes',
        description: 'List all sandboxes for a project',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: { type: 'string' },
            limit: { type: 'number' },
            since: { type: 'number' },
            until: { type: 'number' },
          },
          required: ['projectId'],
        },
      },
      {
        name: 'get_sandbox',
        description: 'Get a sandbox by ID',
        inputSchema: {
          type: 'object',
          properties: {
            sandboxId: { type: 'string' },
          },
          required: ['sandboxId'],
        },
      },
      {
        name: 'stop_sandbox',
        description: 'Stop a sandbox',
        inputSchema: {
          type: 'object',
          properties: {
            sandboxId: { type: 'string' },
          },
          required: ['sandboxId'],
        },
      },
      {
        name: 'run_command',
        description: 'Run a command in a sandbox',
        inputSchema: {
          type: 'object',
          properties: {
            sandboxId: { type: 'string' },
            cmd: { type: 'string' },
            args: {
              type: 'array',
              items: { type: 'string' },
            },
            cwd: { type: 'string' },
            env: {
              type: 'object',
              additionalProperties: { type: 'string' },
            },
            sudo: { type: 'boolean' },
            detached: { type: 'boolean' },
          },
          required: ['sandboxId', 'cmd'],
        },
      },
      {
        name: 'read_file',
        description: 'Read a file from a sandbox',
        inputSchema: {
          type: 'object',
          properties: {
            sandboxId: { type: 'string' },
            path: { type: 'string' },
            cwd: { type: 'string' },
          },
          required: ['sandboxId', 'path'],
        },
      },
      {
        name: 'write_files',
        description: 'Write files to a sandbox',
        inputSchema: {
          type: 'object',
          properties: {
            sandboxId: { type: 'string' },
            files: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  path: { type: 'string' },
                  content: { type: 'string' },
                },
                required: ['path', 'content'],
              },
            },
          },
          required: ['sandboxId', 'files'],
        },
      },
      {
        name: 'create_directory',
        description: 'Create a directory in a sandbox',
        inputSchema: {
          type: 'object',
          properties: {
            sandboxId: { type: 'string' },
            path: { type: 'string' },
          },
          required: ['sandboxId', 'path'],
        },
      },
      {
        name: 'get_domain',
        description: 'Get the public domain for a port in a sandbox',
        inputSchema: {
          type: 'object',
          properties: {
            sandboxId: { type: 'string' },
            port: { type: 'number' },
          },
          required: ['sandboxId', 'port'],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'create_sandbox': {
        const sandbox = await Sandbox.create(args);
        activeSandboxes.set(sandbox.sandboxId, sandbox);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                sandboxId: sandbox.sandboxId,
                status: sandbox.status,
              }),
            },
          ],
        };
      }

      case 'list_sandboxes': {
        const result = await Sandbox.list(args as any);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result),
            },
          ],
        };
      }

      case 'get_sandbox': {
        const sandbox = await Sandbox.get(args as any);
        activeSandboxes.set(sandbox.sandboxId, sandbox);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                sandboxId: sandbox.sandboxId,
                status: sandbox.status,
              }),
            },
          ],
        };
      }

      case 'stop_sandbox': {
        const { sandboxId } = args as any;
        let sandbox = activeSandboxes.get(sandboxId);
        if (!sandbox) {
          sandbox = await Sandbox.get({ sandboxId });
        }
        await sandbox.stop();
        activeSandboxes.delete(sandboxId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ message: 'Sandbox stopped successfully' }),
            },
          ],
        };
      }

      case 'run_command': {
        const { sandboxId, ...commandArgs } = args as any;
        let sandbox = activeSandboxes.get(sandboxId);
        if (!sandbox) {
          sandbox = await Sandbox.get({ sandboxId });
          activeSandboxes.set(sandboxId, sandbox);
        }
        const result = await sandbox.runCommand(commandArgs as any);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                exitCode: result.exitCode,
                stdout: await result.stdout(),
                stderr: await result.stderr(),
              }),
            },
          ],
        };
      }

      case 'read_file': {
        const { sandboxId, path, cwd } = args as any;
        let sandbox = activeSandboxes.get(sandboxId);
        if (!sandbox) {
          sandbox = await Sandbox.get({ sandboxId });
          activeSandboxes.set(sandboxId, sandbox);
        }
        const stream = await sandbox.readFile({ path, cwd });
        if (!stream) {
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify({ error: 'File not found' }),
              },
            ],
          };
        }
        const chunks: Buffer[] = [];
        for await (const chunk of stream) {
          chunks.push(Buffer.from(chunk));
        }
        const content = Buffer.concat(chunks).toString('utf-8');
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ content }),
            },
          ],
        };
      }

      case 'write_files': {
        const { sandboxId, files } = args as any;
        let sandbox = activeSandboxes.get(sandboxId);
        if (!sandbox) {
          sandbox = await Sandbox.get({ sandboxId });
          activeSandboxes.set(sandboxId, sandbox);
        }
        const filesWithBuffer = files.map((file: any) => ({
          path: file.path,
          content: Buffer.from(file.content, 'utf-8'),
        }));
        await sandbox.writeFiles(filesWithBuffer);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ message: 'Files written successfully' }),
            },
          ],
        };
      }

      case 'create_directory': {
        const { sandboxId, path } = args as any;
        let sandbox = activeSandboxes.get(sandboxId);
        if (!sandbox) {
          sandbox = await Sandbox.get({ sandboxId });
          activeSandboxes.set(sandboxId, sandbox);
        }
        await sandbox.mkDir(path);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ message: 'Directory created successfully' }),
            },
          ],
        };
      }

      case 'get_domain': {
        const { sandboxId, port } = args as any;
        let sandbox = activeSandboxes.get(sandboxId);
        if (!sandbox) {
          sandbox = await Sandbox.get({ sandboxId });
          activeSandboxes.set(sandboxId, sandbox);
        }
        const domain = sandbox.domain(port);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ domain }),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            error: error instanceof Error ? error.message : String(error),
          }),
        },
      ],
      isError: true,
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Vercel Sandbox MCP server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error in main():', error);
  process.exit(1);
});
