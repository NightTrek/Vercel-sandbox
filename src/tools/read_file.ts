import { Sandbox } from '@vercel/sandbox';

export async function readFile(sandbox: Sandbox, file: { path: string, cwd?: string }) {
  const stream = await sandbox.readFile(file);
  if (!stream) {
    return null;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString('utf-8');
}
