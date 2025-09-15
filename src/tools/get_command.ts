import { Sandbox } from '@vercel/sandbox';

export async function getCommand(sandbox: Sandbox, cmdId: string) {
  const command = await sandbox.getCommand(cmdId);
  return command;
}
