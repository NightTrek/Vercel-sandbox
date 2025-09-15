# Vercel Sandbox MCP Server

An MCP (Model Context Protocol) server that provides tools for managing Vercel Sandboxes through the Vercel Sandbox TypeScript SDK.

## Features

This MCP server provides the following tools:

### Sandbox Management
- `create_sandbox` - Create a new Vercel Sandbox
- `get_sandbox` - Get a sandbox by ID
- `list_sandboxes` - List all sandboxes for a project
- `stop_sandbox` - Stop a running sandbox

### Command Execution
- `run_command` - Run commands in a sandbox
- `read_file` - Read files from a sandbox filesystem
- `write_files` - Write files to a sandbox filesystem
- `create_directory` - Create directories in a sandbox

### Network & Access
- `get_domain` - Get the public domain for exposed ports

## Installation

1. Clone this repository
2. Install dependencies:
   ```bash
   pnpm install
   ```
3. Build the project:
   ```bash
   pnpm build
   ```

## Quick Start

The easiest way to run the MCP server is using the provided launch script:

```bash
# This will automatically create .env from .env.example if needed
./start-server.sh

# Or use the npm script
pnpm run start:env

# Or build and run in one command
pnpm run dev
```

## Authentication

The Vercel Sandbox SDK requires authentication. You have two options:

### Option 1: Vercel OIDC Token (Recommended)
Set up your environment with a Vercel OIDC token:
```bash
vercel link
vercel env pull
```

### Option 2: Access Token
1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```
2. Edit `.env` and set the following variables:
   - `VERCEL_TOKEN` - Your Vercel access token
   - `VERCEL_TEAM_ID` - Your Vercel team ID
   - `VERCEL_PROJECT_ID` - Your Vercel project ID

## Manual Start

If you prefer to run the server manually:
```bash
# Make sure you have a .env file with your credentials
source .env
node dist/index.js
```

## Usage with Cline

This server is configured to work with Cline. The configuration is automatically added to your Cline MCP settings.

### Example Usage

```javascript
// Create a sandbox
{
  "source": {
    "type": "git",
    "url": "https://github.com/vercel/sandbox-example-next.git"
  },
  "ports": [3000],
  "runtime": "node22",
  "resources": { "vcpus": 4 },
  "timeout": 600000
}

// List sandboxes
{
  "projectId": "your-project-id"
}

// Run a command
{
  "sandboxId": "sandbox-id",
  "cmd": "npm",
  "args": ["install"]
}
```

## Available Tools

### create_sandbox
Create a new Vercel Sandbox with specified configuration.

**Parameters:**
- `source` (optional) - Git repository or tarball source
- `ports` (optional) - Array of ports to expose
- `timeout` (optional) - Timeout in milliseconds
- `resources` (optional) - Resource allocation (vcpus)
- `runtime` (optional) - Runtime environment ('node22' or 'python3.13')

### list_sandboxes
List all sandboxes for a project.

**Parameters:**
- `projectId` (required) - Vercel project ID
- `limit` (optional) - Maximum number of results
- `since` (optional) - Filter by creation time
- `until` (optional) - Filter by creation time

### get_sandbox
Retrieve a sandbox by its ID.

**Parameters:**
- `sandboxId` (required) - Sandbox identifier

### stop_sandbox
Stop a running sandbox.

**Parameters:**
- `sandboxId` (required) - Sandbox identifier

### run_command
Execute a command in a sandbox.

**Parameters:**
- `sandboxId` (required) - Sandbox identifier
- `cmd` (required) - Command to execute
- `args` (optional) - Command arguments
- `cwd` (optional) - Working directory
- `env` (optional) - Environment variables
- `sudo` (optional) - Run with elevated privileges
- `detached` (optional) - Run in detached mode

### read_file
Read a file from the sandbox filesystem.

**Parameters:**
- `sandboxId` (required) - Sandbox identifier
- `path` (required) - File path
- `cwd` (optional) - Working directory

### write_files
Write files to the sandbox filesystem.

**Parameters:**
- `sandboxId` (required) - Sandbox identifier
- `files` (required) - Array of files with path and content

### create_directory
Create a directory in the sandbox.

**Parameters:**
- `sandboxId` (required) - Sandbox identifier
- `path` (required) - Directory path

### get_domain
Get the public domain for a port.

**Parameters:**
- `sandboxId` (required) - Sandbox identifier
- `port` (required) - Port number

## Error Handling

The server provides comprehensive error handling and returns structured error responses when operations fail. Common errors include:

- Missing authentication credentials
- Invalid sandbox IDs
- Network connectivity issues
- File system errors

## Development

To modify or extend this MCP server:

1. Edit the source files in `src/`
2. Rebuild with `pnpm build`
3. Restart Cline to reload the MCP server

## License

MIT License
