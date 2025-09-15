import { Sandbox } from '@vercel/sandbox';

export async function getSandbox(params: { sandboxId: string }) {
  const sandbox = await Sandbox.get(params);
  return sandbox;
}
