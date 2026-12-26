#!/usr/bin/env python3
"""Which outlets stand at the point of their centre: outlets whose source names the centre they are in, and whose own point is missing or contradicts that centre.

  python3 -I scripts/host-points.py --chain-dump <dir> --centres <shoppingcenter>/data/venues.json --centres-release 0.27.2 --checked-on 2026-12-26 [--out docs/host-points.json]

At the owner's request of 26 December 2026 such an outlet is drawn at the point of the centre, with a sign and words of its
own: it is the point of the centre, never the shopfront. Three roads, in this order:
  name  the outlet's name, without the brand, is the name of exactly one centre of CityMETER Shopping Center (Thai, English
        or a recorded other name; generic words such as “plaza” left out), and the province agrees when the register gives one
  near  the register's own reference point of the place lies at a centre whose name shares a run of five letters with the
        outlet's (within 200 m; eight letters within 450 m), or on the centre's very point
  ref   the register's reference point of a place that is no centre there (a station, a petrol station, an office tower)
A fourth road corrects a point: moved  the register's own point of the outlet lies more than 1 km from the one centre its name
names, while two or more other outlets named for that centre stand within 500 m of it and no other brand shares the far spot.
The far point is kept here (the register's own value, for the correction of the sheet); once the sheet carries another point,
that one is used (scripts/build-chains.py).
Left without a point: the brand the owner wants without points; an outlet whose name is only the name of a province, a road or
a quarter; a market of a common name without a province to tell it; a centre whose two points lie more than 1 km apart, or
whose point the outlets of two brands contradict; a marker the register calls an unverified shopfront; every other outlet. An
outlet that gains a point of its own later uses that one.
"""
import argparse, collections, hashlib, json, math, os, re, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NO_POINT = {'ROOT-BR-cpf-pos-network'}
UNVERIFIED = {'provider_named_listing_not_verified_shopfront', 'brand_locator_marker_shopfront_unverified'}
GROUPS = {'mall', 'community', 'outlet', 'market', 'hoststore', 'component', 'other'}
GENERIC = r'(ศูนย์การค้า|ห้างสรรพสินค้า|shopping ?cent(?:er|re)|shopping ?mall|community ?mall|lifestyle ?mall|department ?store|สาขา|branch|plaza|พลาซ่า|พลาซา)'
AREA_NAMES = ('Bangkok', 'กรุงเทพ', 'On-nut', 'OnNut', 'On Nut', 'อ่อนนุช', 'ตลาดพลู', 'Talat Phlu', 'Thaniya', 'ธนิยะ', 'Wang Lang', 'วังหลัง')


def key(s):
    s = unicodedata.normalize('NFKC', str(s or '')).lower().replace('’', "'")
    s = re.sub(r'\([^)]*\)', ' ', s)
    return re.sub(r'[^0-9a-z\u0e00-\u0e7f]+', '', re.sub(GENERIC, ' ', s))


def point(r, a, b):
    try:
        la, lo = float(r[a]), float(r[b])
    except (TypeError, ValueError):
        return None
    return (la, lo) if 5 <= la <= 21 and 97 <= lo <= 106 else None


def metres(a, b):
    return math.hypot((b[0] - a[0]) * 110574, (b[1] - a[1]) * 111320 * math.cos(math.radians(a[0])))


def shared(a, b):
    """Longest run of letters the two names share."""
    best, line = 0, [0] * (len(b) + 1)
    for x in a:
        before = 0
        for j, y in enumerate(b, 1):
            before, line[j] = line[j], before + 1 if x == y else 0
            best = max(best, line[j])
    return best


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--chain-dump', required=True)
    ap.add_argument('--centres', required=True)
    ap.add_argument('--centres-release', required=True)
    ap.add_argument('--checked-on', required=True)
    ap.add_argument('--out', default=os.path.join(ROOT, 'docs/host-points.json'))
    a = ap.parse_args()
    stores = json.load(open(os.path.join(a.chain_dump, '02_STORES.json'), encoding='utf-8'))
    raw = open(a.centres, 'rb').read()
    centres = {v['id']: v for v in json.loads(raw)['rows'] if v.get('located') and v.get('status') == 'supply' and v.get('group') in GROUPS}
    names = {i: {t for t in (key(x) for x in (v.get('name'), v.get('nameEn'), *(v.get('aliases') or []))) if len(t) >= 4} for i, v in centres.items()}
    by_name, cells = collections.defaultdict(set), collections.defaultdict(list)
    for i, v in centres.items():
        for t in names[i]:
            if len(t) >= 5:
                by_name[t].add(i)
        cells[(round(v['lat'], 2), round(v['lon'], 2))].append(i)
    areas = {key(x) for x in AREA_NAMES}

    def around(p, reach):
        ids = [i for dx in (-1, 0, 1) for dy in (-1, 0, 1) for i in cells.get((round(round(p[0], 2) + dx * .01, 2), round(round(p[1], 2) + dy * .01, 2)), [])]
        near = [(metres(p, (centres[i]['lat'], centres[i]['lon'])), i) for i in ids]
        return sorted(x for x in near if x[0] <= reach)

    def bare(r):
        """The outlet's name without its brand."""
        s, b = str(r.get('store_name') or ''), str(r.get('brand_name') or '')
        for w in sorted({b, b.split('/')[0].strip()}, key=len, reverse=True):
            if w:
                s = re.sub(re.escape(w), ' ', s, flags=re.I)
        return s

    def named(r):
        """The one centre an outlet's name names, or None."""
        s, short = str(r.get('store_name') or ''), bare(r)
        if key(re.sub(r'\bสาขา', ' ', short)) in areas:
            return None
        parts = [p for p in re.split(r'\s[—–\-|·:]\s|—|–|\bสาขา|@|\bat\b', s) if p.strip()] + [short]
        ids = set().union(*(by_name.get(k, set()) for k in (key(p) for p in parts) if len(k) >= 5 and k not in areas)) if parts else set()
        province = str(r.get('province') or '').strip()
        if len(ids) > 1 and province:
            ids = {i for i in ids if (centres[i].get('addrProvince') or '') == province} or ids
        if len(ids) != 1:
            return None
        i = next(iter(ids))
        said = centres[i].get('addrProvince') or ''
        if centres[i]['group'] == 'market' and not (province and said) and not point(r, 'latitude_approx', 'longitude_approx'):
            return None  # “the new market” is the name of many
        return i if not province or not said or province == said or province.lower() in str(centres[i]).lower() else None

    def other_place(r, i):
        """Words in brackets that are neither a floor nor the centre's other name may name another place (“Lotus's Nakhon Sawan (The Walk)”)."""
        return any(key(x) and key(x) not in names[i] and not re.search(r'ชั้น|floor|\bfl\b|\d', x, re.I) for x in re.findall(r'\(([^)]*)\)', str(r.get('store_name') or '')))

    # What the outlets that have a point of their own say about the centre in their name.
    said_of = collections.defaultdict(list)
    for r in stores:
        i = named(r)
        for own, p in ((True, point(r, 'latitude', 'longitude')), (False, point(r, 'latitude_approx', 'longitude_approx'))):
            if i and p:
                said_of[i].append((metres(p, (centres[i]['lat'], centres[i]['lon'])), p, own, r))
    contradicted, moved = set(), {}
    for i, rows in said_of.items():
        near = {x[3]['outlet_id'] for x in rows if x[2] and x[0] <= 500}
        for x in rows:
            if x[0] <= 1000 or not x[2]:
                continue
            brands = {y[3]['brand_id'] for y in rows if y[0] > 1000 and metres(x[1], y[1]) <= 400}
            if len(brands) >= 2 and len(brands) > len(near):
                contradicted.add(i)
            elif len(near) >= 2 and not other_place(x[3], i) and (len(brands) == 1 or len({y[3]['company_id'] for y in rows if y[0] > 1000 and metres(x[1], y[1]) <= 400}) == 1):
                moved[x[3]['outlet_id']] = (i, x[1], round(x[0]), len(near))

    outlets, left, used = [], collections.Counter(), {}
    centre_no = lambda i: used.setdefault(i, len(used))
    for r in stores:
        if point(r, 'latitude', 'longitude'):
            if r['outlet_id'] in moved and moved[r['outlet_id']][0] not in contradicted:
                i, p, *_ = moved[r['outlet_id']]
                outlets.append([r['outlet_id'], centre_no(i), 'moved', round(p[0], 6), round(p[1], 6)])
            continue
        if r['brand_id'] in NO_POINT:
            left['brand kept without points'] += 1
            continue
        near_point, i = point(r, 'latitude_approx', 'longitude_approx'), named(r)
        if i in contradicted:
            left['two brands contradict the point of the centre'] += 1
            continue
        if i:
            if near_point and metres(near_point, (centres[i]['lat'], centres[i]['lon'])) > 1000:
                left['two points of the centre more than 1 km apart'] += 1
                continue
            outlets.append([r['outlet_id'], centre_no(i), 'name'])
            continue
        if near_point and r.get('approximation_role') not in UNVERIFIED:
            s = key(bare(r)) or key(r.get('store_name'))
            found = [(shared(s, t), -d, i) for d, i in around(near_point, 450) for t in names[i]]
            found = [x for x in found if x[0] >= (5 if -x[1] <= 200 else 8)]
            on = around(near_point, 1.0)
            if found:
                outlets.append([r['outlet_id'], centre_no(max(found)[2]), 'near'])
            elif on:
                outlets.append([r['outlet_id'], centre_no(on[0][1]), 'near'])
            else:
                outlets.append([r['outlet_id'], -1, 'ref', round(near_point[0], 6), round(near_point[1], 6)])
            continue
        left['only an unverified shopfront marker' if near_point else 'the register names no centre known here'] += 1
    # centres in the order of their id, so that a second run writes the same bytes
    order = {i: k for k, i in enumerate(sorted(used))}
    renumber = {used[i]: order[i] for i in used}
    outlets = sorted([[o[0], renumber.get(o[1], -1), *o[2:]] for o in outlets])
    how = collections.Counter(o[2] for o in outlets)
    out = {'meta': {'schema': 'citymeter-host-points/1', 'checkedOn': a.checked_on, 'outlets': len(outlets), 'centres': len(order), 'byName': how['name'], 'byReference': how['near'], 'otherPlace': how['ref'], 'moved': how['moved'],
                    'left': dict(sorted(left.items())), 'centresFrom': {'demo': 'CityMETER Shopping Center', 'release': a.centres_release, 'file': 'data/venues.json', 'sha256': hashlib.sha256(raw).hexdigest()},
                    'rule': 'the point of the centre the outlet\'s source names, never the shopfront; name = the outlet\'s name is the name of exactly one centre, near = the register\'s own reference point of the place lies at that centre, ref = the register\'s reference point of a place that is no centre there, moved = the register\'s own point (kept here) lies more than 1 km from the centre the outlet is named for, where two or more other outlets stand'},
           'centres': [[i, centres[i].get('name') or '', centres[i].get('nameEn') or '', round(centres[i]['lat'], 6), round(centres[i]['lon'], 6)] for i in sorted(used)], 'outlets': outlets}
    open(a.out, 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(json.dumps(out['meta'], ensure_ascii=False))


if __name__ == '__main__':
    main()
