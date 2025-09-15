import { Sandbox } from '@vercel/sandbox';

export function getDomain(sandbox: Sandbox, port: number) {
  return sandbox.domain(port);
}
