/**
 * What no published file may carry: a telephone number, an e-mail address, a LINE account or page, an account handle —
 * in the text of a link either, read the way the address bar shows it (percent-decoded) — the address of a CityMETER
 * service, the name of an internal repository or tool, and words quoted from a person. scripts/contact_rule.py and
 * scripts/publication_filter.py take them out as the last step of a build; this test fails when one comes back.
 *
 * The same file in every demo that uses the filter. The shared shell (js/shell/ and the bytes its manifest names) is
 * checked by tests/shell.test.js and left out here; what else a repository excepts stands in
 * scripts/publication-filter.json (`except`), each with its reason. No message prints what was found, only where.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync, readFileSync, statSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CONFIG = JSON.parse(readFileSync(join(ROOT, 'scripts/publication-filter.json'), 'utf8'));
const SHELL = JSON.parse(readFileSync(join(ROOT, 'js/shell/manifest.json'), 'utf8'));
const SKIP = new Set(['.git', 'node_modules', 'evidence', 'dist', '.handoff-stage', '.cache', '__pycache__']);
const TEXT = /\.(js|mjs|json|geojson|md|html|css|csv|py|sh|txt|svg|webmanifest)$/;
const shared = r => r.startsWith('js/shell/') || r.startsWith('assets/lds/') || r === 'tests/shell.test.js' || Object.hasOwn(SHELL.shared || {}, r);
const excepted = (r, rule) => (CONFIG.except || []).some(e => e.rule === rule && (e.file === r || (e.file.endsWith('*') && r.startsWith(e.file.slice(0, -1)))));

// Thai telephone numbers: every written form with separators, +66 and tel:, anywhere in a text (scripts/contact_rule.py
// LINK_PHONE); ten digits that begin like a mobile number; a shorter run behind a word that says it is a telephone.
const SEP = '[-\\s.\\u2010-\\u2015]', EDGE = '(?<![0-9A-Za-z])';
const FORMS = [
  `${EDGE}\\(?02\\)?${SEP}\\d{3}${SEP}\\d{4}(?!\\d)`,
  `${EDGE}\\(?0[3-9]\\d\\)?${SEP}\\d{3}${SEP}\\d{3,4}(?!\\d)`,
  `${EDGE}0${SEP}\\d{4}${SEP}\\d{4}(?!\\d)`,
  `${EDGE}0[689]${SEP}\\d{4}${SEP}\\d{4}(?!\\d)`,
  `${EDGE}(?:02${SEP}\\d{7}|0[3-9]\\d${SEP}\\d{6,7})(?!\\d)`,
  `\\+66${SEP}?\\d{1,2}(?:${SEP}?\\d{3,4}){2}(?!\\d)`,
  '\\+66\\d{8,9}(?!\\d)',
  '(?<![A-Za-z])[Tt][Ee][Ll]:\\+?[\\d\\-]{6,}',
];
const PHONE = new RegExp(FORMS.join('|'));
const PHONE_IN_TEXT = new RegExp([...FORMS, '(?<![0-9A-Za-z./_-])0[689]\\d{8}(?![0-9A-Za-z_-])',
  '(?:โทร(?:ศัพท์)?|เบอร์(?:โทร)?|สายด่วน|[Tt][Ee][Ll](?:ephone)?|[Pp]hone|PHONE|[Mm]obile|MOBILE|[Hh]otline)\\s*[.:]*\\s*\\(?(?:\\+?66|0)[\\d\\s().-]{6,14}\\d(?!\\d)'].join('|'));
const PHONE_AT_END = new RegExp(`${EDGE}(?:0[2-9]\\d{7,8}|66[2-9]\\d{7,8})(?=/?$|\\.[A-Za-z]{2,5}$)`);
const PHONE_FIELD = /(?:^|[?&#;])(?:tel|telephone|phone|mobile|msisdn|call|whatsapp|wa)[A-Za-z_]*=\+?[\d\s().-]{6,}/i;
// logo@2x.png and logo@60.png are sizes of a picture and package@5.6.2 is a version
const EMAIL = /[\w.+-]+@(?!\d(?:\.\d+)?x[._-]|\d+(?:\.\d+)?\.(?:png|jpe?g|webp|gif|svg|avif)\b)(?:[\w-]+\.)+[A-Za-z]{2,}/;
const LINE_HOST = /(^|\.)(line\.me|lin\.ee|line\.naver\.jp)$/, LINE_IN_TEXT = /(?:line\.me|lin\.ee)\//i;
const LINE_NAME = /(?:(?<![A-Za-z])line(?:\s*(?:id|oa|official))?|ไลน์)\s*[:：]?\s*@[A-Za-z0-9._-]{3,}/i;
const HANDLE = /\/@(?!-?\d+\.\d+,)[^/?#]+/;
const LINK_IN_TEXT = /https?:\/\/[^\s"'<>\\)\]}|`]+/g;
const TIME = /^\d{4}-\d\d-\d\d(?:[T ]\d\d:\d\d\S*)?$/, TOKEN = /^(?=.*[A-Za-z_])[A-Za-z0-9_.:/#+-]+$/;
const REASONS = ['telephone', 'email', 'line_id', 'account_handle'];
// Built from pieces, so that this file does not hold the words it looks for.
const SERVICE = new RegExp('lando' + 'meter\\.com/api|github\\.com/(?!montri-th/)[\\w.-]+/lando' + 'meter(?=[/?#])', 'i');
const INTERNAL = new RegExp(['city' + 'meter-pages-deploy', 'sso-city' + 'meter', 'yo' + 'lk'].join('|'), 'i');
const NAME = new RegExp('mon' + 'tri(?!-th)', 'i');
const QUOTED = new RegExp('VERB' + 'ATIM');
const SHEET = /(?:docs\.google\.com\/(?:spreadsheets|document|presentation)\/d\/|drive\.google\.com\/(?:file\/d\/|drive\/folders\/|open\?id=))[A-Za-z0-9_-]{20,}/;

const thaiDigits = s => s.replace(/[๐-๙]/g, d => String('๐๑๒๓๔๕๖๗๘๙'.indexOf(d)));
/** A text as the address bar shows it: percent-decoded (three rounds), Thai digits as ASCII digits, zero-width characters removed. */
function decoded(text) {
  let s = text;
  for (let i = 0; i < 3 && s.includes('%'); i++) {
    const d = s.replace(/(?:%[0-9A-Fa-f]{2})+/g, run => { try { return decodeURIComponent(run); } catch { return run; } });
    if (d === s) break;
    s = d;
  }
  return thaiDigits(s).replace(/[\u200b\u200c\u200d\u2060\ufeff]/g, '');
}
const hostOf = link => link.replace(/^https?:\/\//, '').split(/[/?#]/)[0].toLowerCase();
const afterHost = link => decoded(link.replace(/^https?:\/\/[^/?#]+/, ''));
/** What a link's own text gives away, or ''. */
export function contactIn(link) {
  const rest = afterHost(link);
  if (PHONE.test(rest) || PHONE_FIELD.test(rest) || rest.split(/[?#&=]/).some(piece => PHONE_AT_END.test(piece))) return 'telephone';
  if (EMAIL.test(rest)) return 'email';
  if (LINE_HOST.test(hostOf(link)) || LINE_IN_TEXT.test(rest)) return 'line_id';
  return HANDLE.test(rest.split(/[?#]/)[0]) ? 'account_handle' : '';
}
/** What a written text gives away, or '' (an id, a hash and a time stamp are not texts). */
export function contactText(value) {
  if (TIME.test(value) || (TOKEN.test(value) && !LINE_IN_TEXT.test(value))) return '';
  const plain = decoded(value.replace(LINK_IN_TEXT, ' '));
  return PHONE_IN_TEXT.test(plain) ? 'telephone' : plain.includes('@') && EMAIL.test(plain) ? 'email' : LINE_IN_TEXT.test(plain) || LINE_NAME.test(plain) ? 'line_id' : '';
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}
const files = walk(ROOT).map(p => [relative(ROOT, p).split('\\').join('/'), p]).filter(([r]) => TEXT.test(r) && !shared(r));
/** The words of a file: the pictures inside a sprite are not text, and a drawing's geometry is not a number anyone can call. */
const wordsOf = (r, p) => {
  const text = readFileSync(p, 'utf8');
  if (!r.endsWith('.svg')) return text;
  const plain = text.replace(/;base64,[A-Za-z0-9+/=\s]+/g, ';base64,');
  return `${plain.replace(/<[^!][^>]*>/g, ' ')} ${(plain.match(/(?:href|title|aria-label|id)="[^"]*"/g) || []).join(' ')}`;
};
function* strings(node, path = '') {
  if (typeof node === 'string') yield [path, node];
  else if (Array.isArray(node)) for (const v of node) yield* strings(v, `${path}[]`);
  else if (node && typeof node === 'object') for (const [k, v] of Object.entries(node)) yield* strings(v, path ? `${path}.${k}` : k);
}
const worth = s => /[0-9๐-๙]{3}|@|line|lin\.ee|%[0-9A-F]{2}/i.test(s);
/** The pages and code of the rule itself name the hosts and forms they refuse; a test makes its own examples. */
const rule = r => /^(?:scripts\/(?:contact_rule|publication_filter)\.py|scripts\/publication-filter\.json|tests\/)/.test(r);

test('no published file carries a telephone number, an e-mail address, a LINE account or an account handle', () => {
  const found = [];
  for (const [r, p] of files) {
    if (rule(r) && !r.startsWith('tests/fixtures/')) continue;
    if (/\.(json|geojson|webmanifest)$/.test(r)) {
      for (const [at, value] of strings(JSON.parse(readFileSync(p, 'utf8')))) {
        if (!worth(value)) continue;
        const why = contactText(value) || (value.match(LINK_IN_TEXT) || []).map(contactIn).find(Boolean);
        if (why && !excepted(r, 'contact')) found.push(`${r} ${at.replace(/\.[^.[\]]*\d[^.[\]]*/g, '.<key>')}: ${why}`);
      }
      continue;
    }
    for (const [i, line] of wordsOf(r, p).split('\n').entries()) {
      if (!worth(line)) continue;
      const plain = decoded(line.replace(LINK_IN_TEXT, ' ')), why = PHONE_IN_TEXT.test(plain) ? 'telephone' : EMAIL.test(plain) ? 'email' : LINE_IN_TEXT.test(plain) || LINE_NAME.test(plain) ? 'line_id'
        : (line.match(LINK_IN_TEXT) || []).filter(link => !/unpkg\.com\/|\$\{/.test(link)).map(contactIn).find(Boolean);
      if (why && !excepted(r, 'contact')) found.push(`${r}:${i + 1}: ${why}`);
    }
  }
  assert.deepEqual([...new Set(found)].slice(0, 20), [], `${found.length} places`);
});

test('no published file carries the address of a CityMETER service, an internal name, a sheet id or a quotation of a person', () => {
  const found = [];
  for (const [r, p] of files) {
    const text = readFileSync(p, 'utf8').replace(/;base64,[A-Za-z0-9+/=]+/g, ';base64,');
    for (const [what, pattern] of [['service', SERVICE], ['internal', INTERNAL], ['name', NAME], ['quote', QUOTED], ['sheet', SHEET]]) {
      if (what === 'name' && /^data\//.test(r)) continue;                   // a place or a branch may carry a name that is also a person's
      if (pattern.test(text) && !excepted(r, what)) found.push(`${r}: ${what}`);
    }
  }
  assert.deepEqual(found, []);
});

test('a withheld link leaves its site and the reason, the record keeps its place, and the counts are the marks in the file', () => {
  const marks = {};
  for (const [r, p] of files) {
    if (!/^(?:data|assets)\/.*\.(json|geojson)$/.test(r)) continue;
    const text = readFileSync(p, 'utf8');
    if (!text.includes('ithheld"')) continue;
    (function look(node, at) {
      if (Array.isArray(node)) return node.forEach(v => look(v, `${at}[]`));
      if (!node || typeof node !== 'object') return;
      for (const [k, v] of Object.entries(node)) {
        const base = k === 'withheld' ? '' : (/^(.+)Withheld$/.exec(k) || [])[1];
        if (base !== undefined && REASONS.includes(v)) {
          const site = node[base ? `${base}Site` : 'site'];
          assert.match(String(site), /^[a-z0-9.-]+\.[a-z]{2,}$/, `${r} ${at}: names its site`);
          if (base) assert.ok(!node[base], `${r} ${at}: no link beside the reason`);
          (marks[r] ||= {})[v] = (marks[r][v] || 0) + 1;
        } else look(v, `${at}.${k}`);
      }
    })(JSON.parse(text), '');
  }
  if (CONFIG.countsIn) {
    const {file, key} = CONFIG.countsIn;
    assert.deepEqual(JSON.parse(readFileSync(join(ROOT, file), 'utf8'))[key].sourceLinksWithheld, marks[file] || {}, file);
  }
});

test('the filter has nothing left to do on the published files', t => {
  const run = spawnSync('python3', ['-I', join(ROOT, 'scripts/publication_filter.py'), '--check'], {encoding: 'utf8'});
  if (run.error) return t.skip('python3 is not here');
  assert.equal(run.status, 0, run.stdout.split('\n').slice(0, 6).join(' | ') + run.stderr.slice(-300));
});

test('the patterns catch the Thai telephone forms, encoded ones too, and pass ids, dates, hashes and coordinates', () => {
  const d = (n, digit = '0') => digit.repeat(n), at = String.fromCharCode(64);          // made here: this file holds no number of its own
  const mobile = `08${d(1, '1')}-${d(3)}-${d(4)}`, bangkok = `02-${d(3)}-${d(4)}`, province = `05${d(1, '3')}-${d(3)}-${d(3)}`;
  for (const n of [mobile, bangkok, province, mobile.replaceAll('-', ' '), mobile.replaceAll('-', ''), `0-2${d(3)}-${d(4)}`, `08-1${d(3)}-${d(4)}`, `081-${d(7)}`, `02-${d(7)}`, `+66 81 ${d(3)} ${d(4)}`,
    `+6681${d(7)}`, `(02) ${d(3)} ${d(4)}`, thaiDigits(mobile).replace(/0/g, '๐'), `โทร 02${d(7)}`, `Tel. 053${d(6)}`]) assert.equal(contactText(`ร้าน ${n}`), 'telephone', n.replace(/[\d๐-๙]/g, '#'));
  assert.equal(contactText(`ติดต่อ shop${at}example.org`), 'email');
  assert.equal(contactText(`LINE ID: ${at}example`), 'line_id');
  const name = encodeURIComponent('ร้านค้า');
  for (const link of [`https://example.org/${name}-${mobile}`, `https://example.org/x?q=${mobile.replaceAll('-', '%20')}`, `https://example.org/x?q=${mobile.replaceAll('-', '%252D')}`, `https://example.org/${name}-08${d(8)}`,
    `https://example.org/x?tel=08${d(8)}&y=1`, `https://example.org/p/66${d(1, '8')}${d(8)}.html`]) assert.equal(contactIn(link), 'telephone', link.replace(/\d/g, '#'));
  assert.equal(contactIn(`https://example.org/contact?to=shop${at}example.org`), 'email');
  assert.equal(contactIn(`https://page.line${'.me'}/abc`), 'line_id');
  assert.equal(contactIn(`https://example.org/share?u=https%3A%2F%2Flin${'.ee'}%2Fabc`), 'line_id');
  assert.equal(contactIn(`https://example.org/${at}someone/video/1`), 'account_handle');
  for (const ok of [`https://example.org/newsdetail/00${d(8, '5')}`, `https://maps.example.org/place/x/${at}13.7563,100.5018,17z`, `https://example.org/img/logo${at}2x.png`, `https://example.org/img/logo${at}1.25x.png`, `https://example.org/img/logo${at}60.png`, `https://example.org/npm/map-library${at}5.6.2/dist/map.js`, 'https://example.org/branch/12']) assert.equal(contactIn(ok), '', ok);
  for (const ok of ['2026-12-14T07:24:57.012345678+00:00', '0001-4000-8000-0000', 'SC-000256', '13.86080, 100.70917', 'ห้อง 012345678 ชั้น 2', '806ea784cfe90ba335bed1f6bff202776bfa69e167f7c7bd265c4054cd798693', '65,627,487 คน']) assert.equal(contactText(ok), '', ok);
});
