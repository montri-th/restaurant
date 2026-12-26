#!/usr/bin/env python3
"""Give register outlets that gained a point after the last full building join their place in the outlines already published (0.13.30).

  python3 -I scripts/land-topup.py --before <chains.json of the last full join> --checked-on 2026-12-26 [--check]

scripts/build-land.py needs the building polygons of the map's own tiles. When a new read of the register only adds a few
points, this step tests just those points against data/land-buildings.geojson with the same rule: inside the outline, or
within 10 m of it (the coordinate's own uncertainty), gives one row per building, the smallest first; a point within 10 m
gets a display position inside the outline. An outlet that meets no published outline stays without a building until the
next full join (land.json meta.topUp counts both). Nothing already in the file changes; a second run changes nothing.

An outlet that stands at the point of its centre (chains.json geo “host”) belongs to the building of that centre because its
source names the centre: it takes the building the Land register gives the centre, by id, never by the point.
"""
import argparse, json, math, os
from shapely.affinity import scale
from shapely.geometry import Point, shape
from shapely.ops import nearest_points

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KX, KY, EDGE_M = 111320 * math.cos(math.radians(13.75)), 110574.0, 10.0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--before', required=True)
    ap.add_argument('--checked-on', required=True)
    ap.add_argument('--check', action='store_true')
    a = ap.parse_args()
    read = lambda p: json.load(open(os.path.join(ROOT, p), encoding='utf-8'))
    path = os.path.join(ROOT, 'data/land.json')
    text = open(path, encoding='utf-8').read()
    register = read('data/chains.json')
    land, chains, old = json.loads(text), register['cols'], json.load(open(a.before, encoding='utf-8'))['cols']
    had = {k for k, y in zip(old['id'], old['lat']) if y is not None}
    HOST = 2  # geo “host”: the point of the centre (scripts/build-chains.py)
    at_host = [i for i, g in enumerate(chains['geo']) if g == HOST]
    fresh = [i for i, k in enumerate(chains['id']) if chains['lat'][i] is not None and k not in had and chains['geo'][i] != HOST]
    flat = lambda g: scale(g, xfact=KX, yfact=KY, origin=(0, 0))
    outlines = [(f['properties']['building'], flat(shape(f['geometry']))) for f in read('data/land-buildings.geojson')['features']
                if f['properties']['geometry_role'] == 'land_host_building']
    ids = {chains['id'][i] for i in (*fresh, *at_host)}
    rows = [r for r in land['chains'] if r[0] not in ids]
    snaps = [r for r in land['snaps']['chains'] if r[0] not in ids]
    joined = 0
    for i in fresh:
        k, p = chains['id'][i], Point(chains['lon'][i] * KX, chains['lat'][i] * KY)
        hold = sorted((g.area, b) for b, g in outlines if g.covers(p))
        if hold:
            rows += [[k, b, 0, 0.0] for _, b in hold]
            joined += 1
            continue
        d, b, g = min(((g.distance(p), b, g) for b, g in outlines), key=lambda t: (t[0], t[1]))
        if d <= EDGE_M:
            inner = g.buffer(-1.5)
            q = nearest_points(inner if not inner.is_empty else g, p)[0]
            rows.append([k, b, 0, round(d, 1)])
            snaps.append([k, round(q.x / KX, 7), round(q.y / KY, 7)])
            joined += 1
    building, outline = {h['id']: h['fp'] for h in land['hosts'] if h['fp'] >= 0}, dict(outlines)
    named = 0
    for i in at_host:
        b = building.get(register['hosts'][chains['host'][i]][0]) if chains['host'][i] >= 0 else None
        if b is not None:
            rows.append([chains['id'][i], b, 0, 0.0])
            named += 1
            p, g = Point(chains['lon'][i] * KX, chains['lat'][i] * KY), outline[b]
            if not g.covers(p):  # the centre's own point lies beside its building: its outlets are drawn inside, as every point counted in
                inner = g.buffer(-1.5)
                q = nearest_points(inner if not inner.is_empty else g, p)[0]
                snaps.append([chains['id'][i], round(q.x / KX, 7), round(q.y / KY, 7)])
    # keep the order of the full join: by outlet id, each outlet's own rows as they were written
    land['chains'] = sorted(rows, key=lambda r: r[0])
    land['snaps']['chains'] = sorted(snaps, key=lambda r: r[0])
    land['meta']['topUp'] = {'checkedOn': a.checked_on, 'outlets': len(fresh), 'joined': joined, 'atCentre': len(at_host), 'byCentre': named,
                             'rule': 'outlets that gained a point after checkedOn, tested against the outlines published here with the same rule; the others wait for the next full join; atCentre = outlets at the point of their centre, byCentre = those whose centre has a building here (joined by the centre\'s id)'}
    after = json.dumps(land, ensure_ascii=False, separators=(',', ':')) + ('\n' if text.endswith('\n') else '')
    if a.check:
        raise SystemExit(0 if after == text else 'land.json lacks the top-up: run scripts/land-topup.py')
    open(path, 'w', encoding='utf-8').write(after)
    print(json.dumps(land['meta']['topUp'], ensure_ascii=False))


if __name__ == '__main__':
    main()
