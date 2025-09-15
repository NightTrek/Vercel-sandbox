import { Sandbox } from '@vercel/sandbox';

export async function runCommand(sandbox: Sandbox, params: { cmd: string, args?: string[], cwd?: string, env?: Record<string, string>, sudo?: boolean, detached?: boolean }) {
  const command = await sandbox.runCommand(params);
  return command;
}
