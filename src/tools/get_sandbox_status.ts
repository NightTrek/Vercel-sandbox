import { Sandbox } from '@vercel/sandbox';

export function getSandboxStatus(sandbox: Sandbox) {
  return sandbox.status;
}
