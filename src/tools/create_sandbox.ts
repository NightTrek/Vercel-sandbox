import { Sandbox } from '@vercel/sandbox';

export async function createSandbox(params: any) {
  const sandbox = await Sandbox.create(params);
  return sandbox;
}
