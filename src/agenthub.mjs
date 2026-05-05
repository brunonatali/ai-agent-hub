#!/usr/bin/env node
import { readFile, writeFile, access, mkdir, readdir } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function parseArgs(argv) {
  const args = { command: argv[2] || 'help', agents: '', print: false, out: '', project: '', tag: '', id: '' };
  for (let i = 3; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--print') args.print = true;
    else if (a === '--out') args.out = argv[++i] || '';
    else if (a === '--project') args.project = argv[++i] || '';
    else if (a === '--tag') args.tag = argv[++i] || '';
    else if (a === '--id') args.id = argv[++i] || '';
    else if (!args.agents) args.agents = a;
  }
  return args;
}

function parseAgentList(raw) {
  if (!raw) return [];
  return raw
    .split(/[,\s]+/g)
    .map((s) => s.trim())
    .filter(Boolean);
}

function usage() {
  return [
    'Usage:',
    '  agenthub use <agent1,agent2,...> [--print] [--out <file>] [--project <path>]',
    '  agenthub inspect <agent-id>',
    '  agenthub list [--tag <tag>]',
    '  agenthub tags',
    '  agenthub check'
  ].join('\n');
}

async function fileExists(path) {
  try { await access(path); return true; } catch { return false; }
}

function parseFrontmatter(content) {
  const normalized = content.replace(/^\uFEFF/, '');
  const m = normalized.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return { frontmatter: {}, body: normalized };
  const raw = m[1];
  const lines = raw.split(/\r?\n/);
  const fm = { includes: [], tags: [] };
  let currentList = '';
  for (const line of lines) {
    const kv = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    const list = line.match(/^\s*-\s*(.*)$/);
    if (kv) {
      currentList = '';
      const key = kv[1];
      const val = kv[2].trim();
      if (key === 'id') fm.id = val;
      else if (key === 'includes') {
        if (val === '[]' || val === '') { fm.includes = []; currentList = 'includes'; }
      }
      else if (key === 'tags') {
        if (val.startsWith('[')) {
          fm.tags = val.replace(/[\[\]]/g, '').split(',').map(s => s.trim()).filter(Boolean);
        } else if (val === '') currentList = 'tags';
      }
      continue;
    }
    if (list && currentList) {
      const v = list[1].trim();
      if (currentList === 'includes') fm.includes.push(v);
      if (currentList === 'tags') fm.tags.push(v);
    }
  }
  return { frontmatter: fm, body: normalized.slice(m[0].length) };
}

function normalizeTags(tags = []) {
  const out = [];
  for (const raw of tags) {
    const t = String(raw || '').trim();
    if (!t) continue;
    const idx = t.indexOf('category:');
    if (idx > 0) {
      const left = t.slice(0, idx).trim();
      const right = t.slice(idx).trim();
      if (left) out.push(left);
      if (right) out.push(right);
      continue;
    }
    out.push(t);
  }
  return [...new Set(out)];
}

async function collectAgentFiles(dir) {
  const out = [];
  async function walk(d) {
    const entries = await readdir(d, { withFileTypes: true });
    for (const e of entries) {
      const p = join(d, e.name);
      if (e.isDirectory()) { await walk(p); continue; }
      if (e.isFile() && p.endsWith('.md') && !p.endsWith('README.md')) out.push(p);
    }
  }
  await walk(dir);
  return out;
}

async function buildRegistry() {
  const files = await collectAgentFiles(join(ROOT, 'agents'));
  const byId = new Map();
  const byPath = new Map();
  for (const file of files) {
    const rel = file.replace(ROOT + (process.platform === 'win32' ? '\\' : '/'), '').replace(/\\/g, '/');
    const txt = await readFile(file, 'utf8');
    const { frontmatter, body } = parseFrontmatter(txt);
    const id = frontmatter.id || rel;
    const entry = { id, path: rel, includes: frontmatter.includes || [], tags: normalizeTags(frontmatter.tags || []), body: body.trim() };
    byId.set(id, entry);
    byPath.set(rel, entry);
  }
  return { byId, byPath };
}

function resolveAgents({ requestedIds, registry }) {
  const ordered = [];
  const seen = new Set();
  const stack = [];
  const errors = { missing: [], cycles: [] };

  function visitById(id) {
    const entry = registry.byId.get(id);
    if (!entry) { errors.missing.push(`id:${id}`); return; }
    visitEntry(entry);
  }

  function visitByPath(path) {
    const entry = registry.byPath.get(path);
    if (!entry) { errors.missing.push(`path:${path}`); return; }
    visitEntry(entry);
  }

  function visitEntry(entry) {
    if (seen.has(entry.id)) return;
    if (stack.includes(entry.id)) {
      const start = stack.indexOf(entry.id);
      errors.cycles.push([...stack.slice(start), entry.id].join(' -> '));
      return;
    }
    stack.push(entry.id);
    for (const inc of entry.includes) {
      if (inc.endsWith('.md')) visitByPath(inc);
      else visitById(inc);
    }
    stack.pop();
    if (!seen.has(entry.id)) {
      seen.add(entry.id);
      ordered.push(entry);
    }
  }

  for (const id of requestedIds) visitById(id);
  return { ordered, errors };
}

function composeContext({ requested, resolved, projectPath }) {
  const header = [
    '# AgentHub Resolved Context',
    '',
    `- requested: ${requested.join(', ')}`,
    `- project: ${projectPath || '(not provided)'}`,
    `- resolved_count: ${resolved.length}`,
    ''
  ].join('\n');

  const sections = resolved.map((a, i) => [
    `## ${i + 1}. ${a.id}`,
    `- path: ${a.path}`,
    `- tags: ${(a.tags || []).join(', ') || '(none)'}`,
    '',
    a.body,
    ''
  ].join('\n'));

  return header + sections.join('\n');
}

async function cmdUse(args) {
  if (!args.agents) throw new Error('Missing agent list. Example: agenthub use reviewer,tester --print');
  const requested = parseAgentList(args.agents);
  if (requested.length === 0) {
    throw new Error('Invalid agent list. Use comma or space separated values, e.g. reviewer,tester');
  }
  const registry = await buildRegistry();
  const { ordered, errors } = resolveAgents({ requestedIds: requested, registry });
  if (errors.missing.length || errors.cycles.length) {
    throw new Error(`Resolution failed. Missing=[${errors.missing.join(', ')}] Cycles=[${errors.cycles.join(', ')}]`);
  }
  const content = composeContext({ requested, resolved: ordered, projectPath: args.project });
  const globalAgentsPath = join(ROOT, 'AGENTS.md');
  const globalAgentsContent = await readFile(globalAgentsPath, 'utf8');
  const withGlobalConstitution = [
    '# Global Constitution',
    '',
    `- source: ${globalAgentsPath.replace(/\\\\/g, '/')}`,
    '',
    globalAgentsContent.replace(/^\uFEFF/, '').trim(),
    '',
    '---',
    '',
    content
  ].join('\n');
  if (args.out) {
    const outAbs = resolve(process.cwd(), args.out);
    await mkdir(dirname(outAbs), { recursive: true });
    await writeFile(outAbs, withGlobalConstitution, 'utf8');
    console.log(JSON.stringify({ ok: true, action: 'use', out: outAbs, requested, resolved: ordered.map(o => o.id) }, null, 2));
    return;
  }
  if (args.print || !args.out) {
    console.log(withGlobalConstitution);
  }
}

async function cmdInspect(args) {
  const id = args.agents || args.id;
  if (!id) throw new Error('Missing agent id. Example: agenthub inspect reviewer');
  const registry = await buildRegistry();
  const entry = registry.byId.get(id);
  if (!entry) throw new Error(`Agent not found: ${id}`);
  console.log(JSON.stringify({ id: entry.id, path: entry.path, includes: entry.includes, tags: entry.tags }, null, 2));
}

async function cmdList(args) {
  const registry = await buildRegistry();
  let list = [...registry.byId.values()].map(v => ({ id: v.id, path: v.path, tags: v.tags }));
  if (args.tag) list = list.filter(x => (x.tags || []).includes(args.tag));
  console.log(JSON.stringify({ count: list.length, items: list.sort((a,b)=>a.id.localeCompare(b.id)) }, null, 2));
}

async function cmdTags() {
  const registry = await buildRegistry();
  const counts = new Map();
  for (const entry of registry.byId.values()) {
    for (const tag of entry.tags || []) {
      counts.set(tag, (counts.get(tag) || 0) + 1);
    }
  }
  const tags = [...counts.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([tag, count]) => ({ tag, count }));
  console.log(JSON.stringify({ count: tags.length, tags }, null, 2));
}

async function cmdCheck() {
  const registry = await buildRegistry();
  const ids = [...registry.byId.keys()];
  const { errors } = resolveAgents({ requestedIds: ids, registry });
  if (errors.missing.length || errors.cycles.length) {
    console.log(JSON.stringify({ ok: false, errors }, null, 2));
    process.exitCode = 1;
    return;
  }
  console.log(JSON.stringify({ ok: true, agents: ids.length }, null, 2));
}

async function main() {
  const args = parseArgs(process.argv);
  const cmd = args.command;
  if (cmd === 'use') return cmdUse(args);
  if (cmd === 'inspect') return cmdInspect(args);
  if (cmd === 'list') return cmdList(args);
  if (cmd === 'tags') return cmdTags(args);
  if (cmd === 'check') return cmdCheck(args);
  console.log(usage());
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
