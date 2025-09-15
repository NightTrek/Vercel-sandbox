import { Sandbox } from '@vercel/sandbox';

export async function createDirectory(sandbox: Sandbox, path: string) {
  await sandbox.mkDir(path);
}
