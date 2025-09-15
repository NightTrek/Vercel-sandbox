import { Sandbox } from '@vercel/sandbox';

export async function listSandboxes(params: { projectId: string }) {
  const sandboxes = await Sandbox.list(params);
  return sandboxes;
}
