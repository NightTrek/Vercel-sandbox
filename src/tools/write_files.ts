import { Sandbox } from '@vercel/sandbox';

export async function writeFiles(sandbox: Sandbox, files: { path: string, content: string }[]) {
  const filesWithBuffer = files.map(file => ({
    path: file.path,
    content: Buffer.from(file.content, 'utf-8'),
  }));
  await sandbox.writeFiles(filesWithBuffer);
}
