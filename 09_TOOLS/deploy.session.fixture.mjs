// One simulated agent session for deploy.test.mjs: wait, merge what is live, next version, "test", deploy, record.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const [, , cli, host, change, site] = process.argv;
const run = (cmd, ...args) => execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
const git = (...a) => run('git', '-c', 'user.name=t', '-c', 'user.email=t@example.com', ...a).trim();
const turn = run(process.execPath, cli, 'deploy', 'wait', host, '--change', change, '--minutes', '2');
const token = /token (\w+)/.exec(turn)[1];
const merge = /git merge (\w+)/.exec(turn)?.[1];
if (merge) git('merge', '-q', '--no-edit', merge);
const live = JSON.parse(fs.readFileSync(site, 'utf8'));
const version = live.at(-1).version + 1;
fs.writeFileSync('version', String(version));
git('commit', '-qam', `version ${version}`);
run(process.execPath, cli, 'deploy', 'start', host, '--token', token);
fs.writeFileSync(site, JSON.stringify([...live, { sha: git('rev-parse', 'HEAD'), version }]));
run(process.execPath, cli, 'deploy', 'done', host, token);
