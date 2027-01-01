#!/usr/bin/env python3
"""Keep the names of private persons out of the data of this page.

    python3 -I scripts/withhold-names.py [--check]

scripts/withheld-names.json says which fields of which files hold a label that a register may have filled with a person's name, the
word that stands in its place, the rows a reader found that no rule can tell (`listed`: by id, never by name), and the labels that only
look like a person's (`keep`): a shop, a company, a foundation. `read` is `by` where the labels are names of shops and only «โดย …» is
cut, `listed` where no rule is asked. `bound` names a list that gives the size and the hash of other files. The rule is scripts/person_names.py. A second run changes nothing; --check writes nothing and fails
when a file still carries such a name.
"""
import hashlib
import importlib.util
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('person_names', ROOT / 'scripts' / 'person_names.py')
P = importlib.util.module_from_spec(spec)
spec.loader.exec_module(P)


def styles(doc):
    """The ways the files of this page are written: compact, or one record on a line."""
    yield lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    for n in (1, 2, 0):
        yield lambda o, n=n: json.dumps(o, ensure_ascii=False, indent=n)
    yield lambda o: json.dumps(o, ensure_ascii=False)


def read(path):
    raw = path.read_text(encoding='utf-8')
    doc = json.loads(raw)
    end = raw[len(raw.rstrip('\n')):]
    for write in styles(doc):
        if write(doc) + end == raw:
            return doc, lambda o: write(o) + end
    raise SystemExit(f'{path.relative_to(ROOT)}: written in a way this script does not know; build it again instead')


def cells(doc, field):
    """(id of the row, its label, a function that puts another label there) for every row of one field."""
    at = doc
    for k in field.get('in', '').split('.'):
        at = at[k] if k else at
    how, name, key = field['rows'], field['name'], field.get('id')
    if how == 'columns':                       # {id: [...], name: [...]}
        for i, v in enumerate(at[name]):
            yield (at[key][i] if key else i), v, (lambda x, i=i: at[name].__setitem__(i, x))
    elif how == 'list':                        # ["…", "…"]
        for i, v in enumerate(at):
            yield i, v, (lambda x, i=i: at.__setitem__(i, x))
    else:                                      # rows: objects or arrays with the label at a place, in a list or under their id
        for k, r in (at.items() if isinstance(at, dict) else enumerate(at)):
            if field.get('where') and r[field['where'][0]] not in field['where'][1]:
                continue
            yield (r[key] if key is not None else k if isinstance(at, dict) else None), (r.get(name) if isinstance(r, dict) else r[name]), (lambda x, r=r: r.__setitem__(name, x))


def shown(label, row, field, keep):
    """What the page shows for a label."""
    if not isinstance(label, str) or not label or label in keep:
        return label
    if row is not None and str(row) in field.get('listed', {}):
        said = field['listed'][str(row)]
        return field['label'] if said is True else said
    if field.get('read') == 'listed':
        return label
    rest = P.without_person(label, by_only=field.get('read') == 'by')
    if rest == label:
        return label
    plain = field.get('label', '')
    return f'{plain} {rest}' if plain and rest.startswith(('(ทิศ', 'สาขา')) else rest or plain


def main():
    check = '--check' in sys.argv[1:]
    cfg = json.loads((ROOT / 'scripts' / 'withheld-names.json').read_text(encoding='utf-8'))
    keep, left, done = set(cfg.get('keep', [])), [], {}
    for pattern in dict.fromkeys(f['file'] for f in cfg['fields']):
        for path in sorted(ROOT.glob(pattern)):
            doc, write = read(path)
            n = 0
            for field in (f for f in cfg['fields'] if f['file'] == pattern):
                for row, label, put in list(cells(doc, field)):
                    new = shown(label, row, field, keep)
                    if new != label:
                        put(new)
                        n += 1
            if n:
                left.append(str(path.relative_to(ROOT)))
                done[pattern] = done.get(pattern, 0) + n
                if not check:
                    path.write_text(write(doc), encoding='utf-8')
    for b in cfg.get('bound', []):             # a file that names the bytes of others
        path = ROOT / b['file']
        doc, write = read(path)
        n = 0
        for r in doc[b['in']]:
            if r[b['of']]:
                raw = (ROOT / r[b['of']]).read_bytes()
                new = {b['bytes']: len(raw), b['sha256']: hashlib.sha256(raw).hexdigest()}
                n += any(r[k] != v for k, v in new.items())
                r.update(new)
        if n:
            left.append(b['file'])
            done[b['file'] + ' names'] = n
            if not check:
                path.write_text(write(doc), encoding='utf-8')
    if check and left:
        raise SystemExit(f'{len(left)} files have to change: run scripts/withhold-names.py')
    print(json.dumps(done or 'no private name', ensure_ascii=False))


if __name__ == '__main__':
    main()
