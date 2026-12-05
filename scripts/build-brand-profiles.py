#!/usr/bin/env python3
"""Brand profiles on a chain's page (2026-12-05): tabs 37–39 of the chain register → data/brand-profiles.json.

The owner (2026-12-05 11:32): per chain brand, how consumers see it — the selling point and whom it aims at, at least
three hero items with prices, inside and outside the shop, rating and review direction, main customers and occasions —
to find product-market fit per location. The page shows it visual-first (owner 15:30: the text was too long for
users); the long research text is kept for the details disclosure.

Only display fields leave the sheet: no notes, no row ids, no branch names, no review text (the sheet keeps none),
no sheet or page links — sources become host names. A value outside the work order's vocabulary is dropped and
reported, never mapped. Missing stays null or an empty list, never a zero. A brand is kept only when its register
brand has outlets on the page (data/chains.json).

    python3 -I scripts/build-brand-profiles.py --chain-dump <dir> --chains data/chains.json --out data/brand-profiles.json
"""
import argparse, json, os, re, sys
from urllib.parse import urlparse

G = {f'G{i:02d}' for i in range(1, 13)}
N = {f'N{i:02d}' for i in range(1, 14)}
VOCAB = {
    'price_position': {'value', 'mid', 'premium'},
    'price_per_head_band': {'P1', 'P2', 'P3', 'P4', 'P5', 'P6'},
    'formats_seen': {'kiosk', 'takeaway_counter', 'cafe_seated', 'qsr_seated', 'casual_dining', 'buffet', 'drive_thru',
                     'food_court_stall', 'cart', 'delivery_only'},
    'dwell_mode': {'grab_and_go', 'short_stay', 'sit_down', 'long_stay'},
    'review_direction': {'mostly_positive', 'mixed', 'mostly_negative'},
    'party_mode': {'solo', 'pair', 'family', 'group'},
    'channels': {'dine_in', 'takeaway', 'delivery_app', 'own_app', 'drive_thru'},
    'observed_dayparts': {'breakfast', 'lunch', 'afternoon', 'dinner', 'late_night', 'all_day'},
    'confidence': {'high', 'medium', 'low'},
    'item_type': {'drink', 'main', 'side', 'dessert', 'bakery', 'set'},
    'price_channel': {'in_store', 'delivery', 'both'},
    'hero_basis': {'brand_bestseller', 'brand_signature', 'brand_recommended', 'review_mentions'},
    'location_type': {'mall', 'community_mall', 'hypermarket', 'gas_station', 'office_building', 'transit_station',
                      'airport', 'hospital', 'university', 'tourist_area', 'street_standalone', 'market', 'residential',
                      'other'},
    'platform': {'google_maps', 'wongnai', 'tripadvisor', 'other'},
    'unit': {'ต่อแก้ว', 'ต่อชิ้น', 'ต่อชาม', 'ต่อจาน', 'ต่อชุด', 'ต่อถาด', 'ต่อกล่อง', 'ต่อรายการ'},
}
BASIS = {'stated', 'observed', 'review'}
PRIVATE = ('docs.google.com', 'drive.google.com', 'spreadsheets/d/')
TABS = ('37_BRAND_PERCEPTION', '38_BRAND_HERO_MENU', '39_BRAND_REVIEW_SAMPLES')
dropped = []


def text(v):
    s = '' if v is None else str(v).strip()
    return s or None


def items(v):
    s = text(v)
    return [x.strip() for x in re.split(r'\s*[·;|]\s*', s) if x.strip()] if s else []


def codes(v):
    s = text(v)
    return [x for x in re.split(r'[\s,·;|]+', s) if x] if s else []


def vocab(field, values, where):
    keep = []
    for v in values:
        ok = (v in G) if field.endswith('groups') else (v in N) if field == 'observed_occasions' else v in VOCAB[field]
        (keep if ok else dropped).append(v if ok else f'{where} {field}={v}')
    return keep


def one(field, v, where):
    s = text(v)
    if s is None:
        return None
    return s if vocab(field, [s], where) else None


def basis(v):
    s = text(v)
    if not s:
        return None
    head = re.split(r'[\s·]', s, maxsplit=1)[0]
    return head if head in BASIS else None


def number(v):
    if v is None or str(v).strip() == '':
        return None
    try:
        return float(str(v).replace(',', ''))
    except ValueError:
        return None


def day(v):
    s = text(v)
    m = re.match(r'(\d{4}-\d{2}-\d{2})', s or '')
    return m.group(1) if m else None


def host(url):
    s = text(url)
    if not s or any(p in s for p in PRIVATE):
        return None
    h = urlparse(s if '://' in s else 'https://' + s).hostname or ''
    return h[4:] if h.startswith('www.') else (h or None)


def hosts(v):
    return sorted({h for h in (host(u) for u in re.split(r'\s*[·;|\s]\s*', text(v) or '')) if h})


def clean_hypothesis(v):
    s = text(v)
    return re.sub(r'^สมมติฐาน\s*[:：]\s*', '', s) if s else None


def build(dump, chains_path):
    rows = {t: json.load(open(os.path.join(dump, t + '.json'), encoding='utf-8')) for t in TABS}
    chains = json.load(open(chains_path, encoding='utf-8'))
    known = {b['id'] for b in chains['brands']}
    hero, samples, out, skipped = {}, {}, {}, []
    for r in rows['38_BRAND_HERO_MENU']:
        k, w = text(r.get('brand_key')), text(r.get('hero_id')) or '38'
        price = number(r.get('price_thb'))
        if not k or not text(r.get('item_name')):
            continue
        hero.setdefault(k, []).append({
            'rank': int(number(r.get('rank')) or 0) or None, 'name': text(r.get('item_name')), 'nameEn': text(r.get('item_name_en')),
            'type': one('item_type', r.get('item_type'), w), 'size': text(r.get('size_or_portion')),
            'price': price if price and price > 0 else None, 'unit': one('unit', r.get('unit'), w),
            'channel': one('price_channel', r.get('price_channel'), w), 'daypart': one('observed_dayparts', r.get('daypart'), w),
            'basis': vocab('hero_basis', codes(r.get('hero_basis')), w), 'on': day(r.get('price_observed_on')), 'host': host(r.get('source_url'))})
    for r in rows['39_BRAND_REVIEW_SAMPLES']:
        k, w = text(r.get('brand_key')), text(r.get('sample_id')) or '39'
        if not k:
            continue
        rating, count, read = number(r.get('rating')), number(r.get('review_count')), number(r.get('reviews_read_n'))
        samples.setdefault(k, []).append({
            'type': one('location_type', r.get('location_type'), w), 'province': text(r.get('province')), 'outlet': text(r.get('outlet_id')),
            'platform': one('platform', r.get('platform'), w), 'rating': rating, 'reviews': int(count) if count is not None else None,
            'read': int(read) if read is not None else None, 'on': day(r.get('read_on')), 'host': host(r.get('page_url'))})
    for r in rows['37_BRAND_PERCEPTION']:
        k, w = text(r.get('brand_key')), text(r.get('perception_id')) or '37'
        if not k:
            continue
        if k not in known:
            skipped.append(k)
            continue
        hs = sorted(hero.get(k, []), key=lambda h: (h['rank'] is None, h['rank'] or 0))
        ss = samples.get(k, [])
        rated = [s['rating'] for s in ss if s['rating'] is not None]
        provinces = {s['province'] for s in ss if s['province']}
        src = set(hosts(r.get('sources'))) | {h['host'] for h in hs if h['host']} | {s['host'] for s in ss if s['host']}
        out[k] = {
            'offer': text(r.get('offer_id')), 'th': text(r.get('brand_name_th')), 'en': text(r.get('brand_name_en')),
            'confidence': one('confidence', r.get('confidence'), w),
            'promise': {'th': text(r.get('promise_th')), 'short': text(r.get('promise_short_th')), 'en': text(r.get('promise_short_en')),
                        'basis': basis(r.get('promise_basis'))},
            'intended': vocab('intended_groups', codes(r.get('intended_groups')), w),
            'pricePosition': one('price_position', r.get('price_position'), w),
            'band': one('price_per_head_band', r.get('price_per_head_band'), w),
            'formats': vocab('formats_seen', codes(r.get('formats_seen')), w),
            'dwell': vocab('dwell_mode', codes(r.get('dwell_mode')), w),
            'channels': vocab('channels', codes(r.get('channels')), w),
            'atmosphereBasis': basis(r.get('atmosphere_basis')),
            'inside': {'th': text(r.get('interior_th')), 'tags': items(r.get('interior_tags_th')), 'tagsEn': items(r.get('interior_tags_en'))},
            'outside': {'th': text(r.get('exterior_th')), 'tags': items(r.get('exterior_tags_th')), 'tagsEn': items(r.get('exterior_tags_en'))},
            'review': {'direction': one('review_direction', r.get('review_direction'), w),
                       'praise': items(r.get('praise_themes_th')), 'praiseEn': items(r.get('praise_themes_en')),
                       'complaint': items(r.get('complaint_themes_th')), 'complaintEn': items(r.get('complaint_themes_en')),
                       'ratingMin': min(rated) if rated else None, 'ratingMax': max(rated) if rated else None},
            'customers': {'groups': vocab('observed_groups', codes(r.get('observed_groups')), w),
                          'occasions': vocab('observed_occasions', codes(r.get('observed_occasions')), w),
                          'dayparts': vocab('observed_dayparts', codes(r.get('observed_dayparts')), w),
                          'party': vocab('party_mode', codes(r.get('party_mode')), w),
                          'basis': basis(r.get('customer_basis')), 'vsTarget': text(r.get('target_vs_observed_th'))},
            'fit': {'th': clean_hypothesis(r.get('location_fit_hypothesis_th')), 'en': clean_hypothesis(r.get('location_fit_hypothesis_en'))},
            'differences': text(r.get('location_differences_th')),
            'loyalty': text(r.get('loyalty_program')),
            'alternatives': [a for a in items(r.get('alternatives_brand_keys')) if a in known][:3],
            'hero': hs, 'samples': ss,
            'boundary': {'samples': len(ss), 'provinces': len(provinces)},
            'sources': sorted(src), 'checkedOn': day(r.get('checked_on')),
        }
    dates = sorted(d for b in out.values() for d in [b['checkedOn']] if d)
    meta = {'schema': 'citymeter-brand-profiles-1', 'dataset': 'โปรไฟล์การรับรู้แบรนด์ร้านอาหารเครือ',
            'datasetEn': 'Chain restaurant brand perception profiles',
            'sourceOfRecord': 'Research sheet “CityMETER Chain Restaurants Thailand — Research Master” (internal; tabs ' + ', '.join(TABS) + ')',
            'unit': 'หนึ่งโปรไฟล์ต่อแบรนด์ จากหน้าแบรนด์ เมนู และสาขาตัวอย่างที่อ่านรีวิวล่าสุด ไม่ใช่การสำรวจลูกค้า',
            'rule': 'คะแนนรีวิวบอกความนิยม ไม่ใช่ยอดขาย · ช่วงเวลาและกลุ่มลูกค้ามาจากข้อมูลรวมที่ Google Maps แสดง ไม่ใช่ข้อมูลรายคน · ทำเลที่เข้ากันเป็นสมมติฐาน',
            'checkedFrom': dates[0] if dates else None, 'checkedTo': dates[-1] if dates else None, 'brands': len(out)}
    return {'meta': meta, 'brands': dict(sorted(out.items()))}, skipped


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--chain-dump', required=True)
    ap.add_argument('--chains', required=True)
    ap.add_argument('--out', required=True)
    a = ap.parse_args()
    if not all(os.path.isfile(os.path.join(a.chain_dump, t + '.json')) for t in TABS):
        print(json.dumps({'status': 'no-profile-tabs'}))
        return
    data, skipped = build(a.chain_dump, a.chains)
    blob = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    if any(p in blob for p in PRIVATE):
        sys.exit('a sheet or Drive link reached the profile data')
    with open(a.out, 'w', encoding='utf-8') as fh:
        fh.write(blob + '\n')
    print(json.dumps({'status': 'ok', 'brands': data['meta']['brands'], 'skippedNoOutlets': sorted(set(skipped)),
                      'droppedValues': dropped[:40], 'droppedCount': len(dropped)}, ensure_ascii=False))


if __name__ == '__main__':
    main()
