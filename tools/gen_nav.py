#!/usr/bin/env python3
"""Regenerate the navigation in _config.yml from _data/evals/*.yml, and create any missing
evals/<slug>.md stub pages. Run after adding or renumbering an eval:  python3 tools/gen_nav.py"""
import json, glob, os, re, sys
import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
evals = [yaml.safe_load(open(f, encoding='utf-8')) for f in sorted(glob.glob(os.path.join(ROOT, '_data/evals/*.yml')))]
evals.sort(key=lambda e: e['n'])

# ---- schema check: YAML turns an unquoted "a: b" inside a list item into a mapping, so check types
STR = (str,)
REQ = {'slug': STR, 'n': (int,), 'sym': STR, 'name': STR, 'dek': STR, 'stage': STR, 'family': STR, 'sub': STR,
       'year': (int,), 'by': STR, 'status': STR, 'status_s': STR, 'measures': STR, 'format': STR, 'items': STR,
       'metric': STR, 'metric_s': STR, 'gate_s': STR, 'overview': STR, 'used': (list,), 'powers': (list,),
       'links': (dict,), 'defs': (list,), 'stats': (list,), 'samples': (list,), 'run': (list,), 'formula': (list,),
       'metrics': (list,), 'gate': (dict,), 'board': (dict,), 'takeaways': (list,), 'refs': (list,), 'best': STR}
errs = []
def bad(e, msg): errs.append('%s: %s' % (e.get('slug', '?'), msg))
for e in evals:
    for k, t in REQ.items():
        if not isinstance(e.get(k), t): bad(e, 'missing or wrong type: %s (%r)' % (k, type(e.get(k)).__name__))
    for k in ('takeaways', 'scope_in', 'scope_out', 'formula'):
        for i, x in enumerate(e.get(k) or []):
            if not isinstance(x, str): bad(e, '%s[%d] is not a string — quote it (a ": " inside?)' % (k, i))
    for i, d in enumerate(e.get('defs') or []):
        if not (isinstance(d, dict) and isinstance(d.get('t'), str) and isinstance(d.get('d'), str)): bad(e, 'defs[%d] needs t and d strings' % i)
    for i, d in enumerate(e.get('stats') or []):
        if not (isinstance(d, dict) and isinstance(d.get('v'), str) and isinstance(d.get('l'), str)): bad(e, 'stats[%d] needs v and l strings' % i)
    for i, d in enumerate(e.get('run') or []):
        if not (isinstance(d, dict) and isinstance(d.get('t'), str) and isinstance(d.get('d'), str)): bad(e, 'run[%d] needs t and d strings' % i)
    for i, d in enumerate(e.get('metrics') or []):
        if not (isinstance(d, dict) and all(isinstance(d.get(k), str) for k in 'ndr')): bad(e, 'metrics[%d] needs n, d, r strings' % i)
    for i, d in enumerate(e.get('samples') or []):
        if not (isinstance(d, dict) and isinstance(d.get('t'), str) and d.get('kind') in ('real', 'paper', 'illustrative')): bad(e, 'samples[%d] needs t and kind' % i)
        for k in ('q', 'a', 'note', 'id'):
            if k in d and not isinstance(d[k], str): bad(e, 'samples[%d].%s is not a string' % (i, k))
        for c in d.get('ch') or []:
            if not isinstance(c, str): bad(e, 'samples[%d] has a non-string choice' % i)
    g = e.get('gate') or {}
    for k in ('pass', 'fail'):
        if not isinstance(g.get(k), str): bad(e, 'gate.%s must be a string' % k)
    for m in g.get('marks') or []:
        if not (isinstance(m.get('v'), (int, float)) and isinstance(m.get('l'), str) and isinstance(m.get('k'), str)): bad(e, 'gate mark needs numeric v, l, k: %r' % m)
    for r in e.get('refs') or []:
        if not (isinstance(r, list) and len(r) >= 2 and all(isinstance(x, str) for x in r)): bad(e, 'ref must be [title, url]: %r' % r)
    for k, v in (e.get('links') or {}).items():
        if not (isinstance(v, dict) and isinstance(v.get('u'), str) and isinstance(v.get('t'), str)): bad(e, 'links.%s needs u and t' % k)
    b = e.get('board') or {}
    if not b.get('aa'):
        for tn, rows in (b.get('tiers') or {}).items():
            if isinstance(rows, str): continue
            for r in rows or []:
                if not (isinstance(r, list) and isinstance(r[0], str) and isinstance(r[1], (int, float))): bad(e, 'board.%s row must be [model, score, note]: %r' % (tn, r))
    for h in e.get('hist') or []:
        if not (isinstance(h, list) and isinstance(h[0], (str, int, float)) and isinstance(h[1], (int, float))): bad(e, 'hist row must be [date, score, model]: %r' % h)
    if e['stage'] not in ('pre', 'mid', 'post', 'agent', 'swarm'): bad(e, 'unknown stage')
    for u in e.get('used') or []:
        if u not in ('pre', 'mid', 'post', 'agent', 'swarm', 'deploy'): bad(e, 'unknown used phase ' + u)
    os.path.exists(os.path.join(ROOT, '_data/evals', e['slug'] + '.yml')) or bad(e, 'slug does not match file name')
famdim = {f['id']: f['dim'] for f in yaml.safe_load(open(os.path.join(ROOT, '_data/families.yml')))}
fams = set(famdim)
pws = {p['id'] for p in yaml.safe_load(open(os.path.join(ROOT, '_data/powers.yml')))}
for e in evals:
    if e['family'] not in fams: bad(e, 'unknown family ' + e['family'])
    elif e.get('dim') and e['dim'] != famdim[e['family']]: bad(e, 'dim %s does not match its column (%s)' % (e['dim'], famdim[e['family']]))
    for p in e.get('powers') or []:
        if p not in pws: bad(e, 'unknown power ' + p)
if errs:
    print('\n'.join(errs)); sys.exit(1)
nums = [e['n'] for e in evals]
assert len(nums) == len(set(nums)), 'duplicate element numbers'
syms = [e['sym'] for e in evals]
assert len(syms) == len(set(syms)), 'duplicate element symbols'

def q(s): return '"' + str(s).replace('"', '\\"') + '"'
def ev(e): return '  - { title: %s, url: "/evals/%s", n: %d, sym: %s, st: %s }' % (q(e['name']), e['slug'], e['n'], q(e['sym']), e['stage'])
def part(t): return '  - { title: %s, url: "" }' % q(t)
def page(t, u, n, g=True): return '  - { title: %s, url: "%s", n: %s%s }' % (q(t), u, q(n), ', g: true' if g else '')

def group(fn): return [ev(e) for e in evals if fn(e)]
def llm(st): return lambda e: famdim[e['family']] == 'llm' and e['stage'] == st
def fam(*fs): return lambda e: e['family'] in fs
L = ['navigation:',
     page('Home', '/', '00', False),
     part('Start here · See it whole'),
     page('The Big Picture: an eval for every phase', '/big_picture', 'BP'),
     page('The Periodic Table of Evals', '/periodic_table', 'PT', False),
     page('Anatomy of an Eval: how one is run', '/anatomy', 'AN'),
     page('The AA Intelligence Index, v1 → v5.1', '/aa_index', 'AA'),
     part('Dimension I · LLM evals'),
     page('LLM evals: pre-, mid- & post-training', '/llm_evals', 'I'),
     part('I.a · Pre-training')] + group(llm('pre')) + \
    [part('I.b · Mid-training')] + group(llm('mid')) + \
    [part('I.c · Post-training')] + group(llm('post')) + \
    [part('Dimension II · Multimodal evals'), page('Multimodal evals: see, read, watch, hear, make', '/multimodal_evals', 'II'),
     part('II.a · Images, documents & screens')] + group(fam('vi', 'dc')) + \
    [part('II.b · Video & audio')] + group(fam('vd', 'au')) + \
    [part('II.c · Generation & robots')] + group(fam('gn', 'em')) + \
    [part('Dimension III · Agent evals'), page('Agent evals: tools, code, computers, work', '/agent_evals', 'III'),
     part('III.a · Tools & software')] + group(fam('tl', 'se')) + \
    [part('III.b · Computer, web & work')] + group(fam('cu', 'kw')) + \
    [part('III.c · Horizon, science & cyber')] + group(fam('lh', 'sc', 'cy')) + \
    [part('Dimension IV · Agent swarm evals'), page('Swarm evals: many agents at once', '/swarm_evals', 'IV')] + \
    group(lambda e: famdim[e['family']] == 'swarm') + \
    [part('Dimension V · Superpowers'), page('Superpowers: the evals to watch', '/superpowers', 'V'),
     part('Instruments'), page('Glossary', '/glossary', 'G', False), page('Sources & Further Reading', '/sources', 'R', False)]
n_in = sum(1 for l in L if 'sym:' in l)
assert n_in == len(evals), (n_in, len(evals))

cfg = os.path.join(ROOT, '_config.yml')
s = open(cfg, encoding='utf-8').read()
s = re.sub(r'(# >>> navigation\n).*?(\n# <<< navigation)', lambda m: m.group(1) + '\n'.join(L) + m.group(2), s, flags=re.S)
open(cfg, 'w', encoding='utf-8').write(s)

# ---- derived index for the guide pages (periodic table, superpowers, dimensions, home)
famlist = yaml.safe_load(open(os.path.join(ROOT, '_data/families.yml')))
pwlist = yaml.safe_load(open(os.path.join(ROOT, '_data/powers.yml')))
by_n = sorted(evals, key=lambda e: e['n'])
col = {f['id']: f['col'] for f in famlist}
pt, rowc = [], {}
for e in by_n:
    rowc[e['family']] = rowc.get(e['family'], 0) + 1
    pt.append({'s': e['slug'], 'c': col[e['family']], 'r': rowc[e['family']]})
heat = {p['id']: {f['id']: 0 for f in famlist} for p in pwlist}
for e in evals:
    for p in e.get('powers') or []: heat[p][e['family']] += 1
phases = ['pre', 'mid', 'post', 'agent', 'swarm', 'deploy']
derived = {
    'order': [e['slug'] for e in by_n],
    'pt': pt, 'rows': max(rowc.values()),
    'by_stage': {st: [e['slug'] for e in by_n if e['stage'] == st] for st in ['pre', 'mid', 'post', 'agent', 'swarm']},
    'by_dim': {d: [e['slug'] for e in by_n if famdim[e['family']] == d] for d in ['llm', 'mm', 'agent', 'swarm']},
    'dim_of': {e['slug']: famdim[e['family']] for e in by_n},
    'by_dim_stage': {d: {st: [e['slug'] for e in by_n if famdim[e['family']] == d and e['stage'] == st] for st in ['pre', 'mid', 'post', 'agent', 'swarm']} for d in ['llm', 'mm', 'agent', 'swarm']},
    'cols': len(famlist),
    'by_used': {ph: [e['slug'] for e in by_n if ph in (e.get('used') or [])] for ph in phases},
    'by_power': {p['id']: [e['slug'] for e in by_n if p['id'] in (e.get('powers') or [])] for p in pwlist},
    'heat': heat, 'heat_max': max(max(v.values()) for v in heat.values()),
    'counts': {'total': len(evals), 'active': sum(e['status'] == 'active' for e in evals),
               'saturated': sum(e['status'] == 'saturated' for e in evals), 'retired': sum(e['status'] == 'retired' for e in evals),
               'aa_now': sum(bool((e.get('aa') or {}).get('w')) for e in evals), 'aa_ever': sum(bool(e.get('aa')) for e in evals),
               'verified': sum(e['board']['prov'] == 'aa' for e in evals), 'reported': sum(e['board']['prov'] != 'aa' for e in evals),
               'families': len(famlist), 'powers': len(pwlist)},
}
json.dump(derived, open(os.path.join(ROOT, '_data/derived.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

os.makedirs(os.path.join(ROOT, 'evals'), exist_ok=True)
made = 0
for e in evals:
    p = os.path.join(ROOT, 'evals', e['slug'] + '.md')
    if not os.path.exists(p):
        open(p, 'w', encoding='utf-8').write('---\neval: %s\n---\n' % e['slug']); made += 1
print('navigation: %d evals, %d new stub pages' % (len(evals), made))
