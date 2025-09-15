import { Sandbox } from '@vercel/sandbox';

export async function installPackages(sandbox: Sandbox, packages: string[]) {
  const command = await sandbox.runCommand({
    cmd: 'dnf',
    args: ['install', '-y', ...packages],
    sudo: true,
  });
  return command;
}
