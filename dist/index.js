#!/usr/bin/env node
"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __asyncValues = (this && this.__asyncValues) || function (o) {
    if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
    var m = o[Symbol.asyncIterator], i;
    return m ? m.call(o) : (o = typeof __values === "function" ? __values(o) : o[Symbol.iterator](), i = {}, verb("next"), verb("throw"), verb("return"), i[Symbol.asyncIterator] = function () { return this; }, i);
    function verb(n) { i[n] = o[n] && function (v) { return new Promise(function (resolve, reject) { v = o[n](v), settle(resolve, reject, v.done, v.value); }); }; }
    function settle(resolve, reject, d, v) { Promise.resolve(v).then(function(v) { resolve({ value: v, done: d }); }, reject); }
};
Object.defineProperty(exports, "__esModule", { value: true });
const index_js_1 = require("@modelcontextprotocol/sdk/server/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const types_js_1 = require("@modelcontextprotocol/sdk/types.js");
const sandbox_1 = require("@vercel/sandbox");
const server = new index_js_1.Server({
    name: 'vercel-sandbox-mcp',
    version: '1.0.0',
}, {
    capabilities: {
        tools: {},
    },
});
// Store active sandboxes
const activeSandboxes = new Map();
server.setRequestHandler(types_js_1.ListToolsRequestSchema, () => __awaiter(void 0, void 0, void 0, function* () {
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
}));
server.setRequestHandler(types_js_1.CallToolRequestSchema, (request) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, e_1, _b, _c;
    const { name, arguments: args } = request.params;
    try {
        switch (name) {
            case 'create_sandbox': {
                const sandbox = yield sandbox_1.Sandbox.create(args);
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
                const result = yield sandbox_1.Sandbox.list(args);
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
                const sandbox = yield sandbox_1.Sandbox.get(args);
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
                const { sandboxId } = args;
                let sandbox = activeSandboxes.get(sandboxId);
                if (!sandbox) {
                    sandbox = yield sandbox_1.Sandbox.get({ sandboxId });
                }
                yield sandbox.stop();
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
                const _d = args, { sandboxId } = _d, commandArgs = __rest(_d, ["sandboxId"]);
                let sandbox = activeSandboxes.get(sandboxId);
                if (!sandbox) {
                    sandbox = yield sandbox_1.Sandbox.get({ sandboxId });
                    activeSandboxes.set(sandboxId, sandbox);
                }
                const result = yield sandbox.runCommand(commandArgs);
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify({
                                exitCode: result.exitCode,
                                stdout: yield result.stdout(),
                                stderr: yield result.stderr(),
                            }),
                        },
                    ],
                };
            }
            case 'read_file': {
                const { sandboxId, path, cwd } = args;
                let sandbox = activeSandboxes.get(sandboxId);
                if (!sandbox) {
                    sandbox = yield sandbox_1.Sandbox.get({ sandboxId });
                    activeSandboxes.set(sandboxId, sandbox);
                }
                const stream = yield sandbox.readFile({ path, cwd });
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
                const chunks = [];
                try {
                    for (var _e = true, stream_1 = __asyncValues(stream), stream_1_1; stream_1_1 = yield stream_1.next(), _a = stream_1_1.done, !_a; _e = true) {
                        _c = stream_1_1.value;
                        _e = false;
                        const chunk = _c;
                        chunks.push(Buffer.from(chunk));
                    }
                }
                catch (e_1_1) { e_1 = { error: e_1_1 }; }
                finally {
                    try {
                        if (!_e && !_a && (_b = stream_1.return)) yield _b.call(stream_1);
                    }
                    finally { if (e_1) throw e_1.error; }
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
                const { sandboxId, files } = args;
                let sandbox = activeSandboxes.get(sandboxId);
                if (!sandbox) {
                    sandbox = yield sandbox_1.Sandbox.get({ sandboxId });
                    activeSandboxes.set(sandboxId, sandbox);
                }
                const filesWithBuffer = files.map((file) => ({
                    path: file.path,
                    content: Buffer.from(file.content, 'utf-8'),
                }));
                yield sandbox.writeFiles(filesWithBuffer);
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
                const { sandboxId, path } = args;
                let sandbox = activeSandboxes.get(sandboxId);
                if (!sandbox) {
                    sandbox = yield sandbox_1.Sandbox.get({ sandboxId });
                    activeSandboxes.set(sandboxId, sandbox);
                }
                yield sandbox.mkDir(path);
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
                const { sandboxId, port } = args;
                let sandbox = activeSandboxes.get(sandboxId);
                if (!sandbox) {
                    sandbox = yield sandbox_1.Sandbox.get({ sandboxId });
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
    }
    catch (error) {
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
}));
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        const transport = new stdio_js_1.StdioServerTransport();
        yield server.connect(transport);
        console.error('Vercel Sandbox MCP server running on stdio');
    });
}
main().catch((error) => {
    console.error('Fatal error in main():', error);
    process.exit(1);
});
