import { Sandbox } from '@vercel/sandbox';

export async function stopSandbox(sandbox: Sandbox) {
  await sandbox.stop();
}
