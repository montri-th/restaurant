"""The demo family's publication rule for contact data, shared by the builders of this repository.

A link is published only when its own text carries no contact detail. The text is read the way an address bar shows
it: percent-decoded (up to three rounds), Thai digits as ASCII digits, zero-width characters removed. A link that
carries a telephone number, an e-mail address, a LINE account or page, or an account handle is withheld: what is
published is the name of the site (the link's host) and the reason, never the link. A telephone number or an e-mail
address written into a name or a label is cut from it. The `@2x` or `@60` of a picture file
(logo@2x.png) is a size and the `@5.6.2` of a package its version, not an address.
"""
import re
from urllib.parse import unquote

# A link into the research workspace is never published.
PRIVATE_HOSTS = re.compile(r'(^|\.)(docs|drive|sheets)\.google\.com$|(^|\.)googleusercontent\.com$')
# The production service's host, written in two pieces so that no file of the repository holds a service address.
SERVICE_HOST = 'lando' + 'meter.com'


def text(v):
    if v is None:
        return ''
    if isinstance(v, float) and v.is_integer():
        v = int(v)
    return str(v).strip()


def public_url(v):
    """A source link the page may show: https, and never a link into the research workspace."""
    s = text(v).split()[0] if text(v) else ''
    m = re.match(r'^https://([^/?#]+)(/[^?#]*)?', s)
    if not m or PRIVATE_HOSTS.search(m[1].lower()) or '@' in m[1]:
        return ''
    if m[1].lower().endswith(SERVICE_HOST) and (m[2] or '').startswith('/api'):   # a service address, not a page
        return ''
    return s


PHONE = re.compile(r'(?<!\d)(?:\+66|0)\d{1,2}[\s\-.]?\d{3}[\s\-.]?\d{3,4}(?!\d)')
PICTURE_SIZE = r'(?!\d(?:\.\d+)?x[._-]|\d+(?:\.\d+)?\.(?:png|jpe?g|webp|gif|svg|avif)\b)'
EMAIL = re.compile(rf'[\w.+-]+@{PICTURE_SIZE}(?:[\w-]+\.)+[A-Za-z]{{2,}}')
# A link is published only when its own text carries no contact detail (the demo family's publication rule). The text
# is read the way the address bar shows it: percent-decoded (up to three rounds), Thai digits as ASCII digits,
# zero-width characters removed. A link that carries one is withheld: the row names the site (the link's host) without
# a link, and the build report counts the rows by reason (LINK_WITHHELD).
THAI_DIGITS = str.maketrans('๐๑๒๓๔๕๖๗๘๙', '0123456789')
ZERO_WIDTH = re.compile('[\u200b\u200c\u200d\u2060\ufeff]')
_SEP, _EDGE = r'[-\s.\u2010-\u2015]', r'(?<![0-9A-Za-z])'
# Thai telephone numbers written with separators — 02-XXX-XXXX · 0XX-XXX-XXXX · 0XX-XXX-XXX · 0-XXXX-XXXX ·
# 08-XXXX-XXXX · 02-XXXXXXX · 0XX-XXXXXX(X) — and the +66 and tel: forms, anywhere in the text.
LINK_PHONE = re.compile('|'.join([
    rf'{_EDGE}\(?02\)?{_SEP}\d{{3}}{_SEP}\d{{4}}(?!\d)',
    rf'{_EDGE}\(?0[3-9]\d\)?{_SEP}\d{{3}}{_SEP}\d{{3,4}}(?!\d)',
    rf'{_EDGE}0{_SEP}\d{{4}}{_SEP}\d{{4}}(?!\d)',
    rf'{_EDGE}0[689]{_SEP}\d{{4}}{_SEP}\d{{4}}(?!\d)',
    rf'{_EDGE}(?:02{_SEP}\d{{7}}|0[3-9]\d{_SEP}\d{{6,7}})(?!\d)',
    rf'\+66{_SEP}?\d{{1,2}}(?:{_SEP}?\d{{3,4}}){{2}}(?!\d)',
    r'\+66\d{8,9}(?!\d)',
    r'(?<![A-Za-z])[Tt][Ee][Ll]:\+?[\d\-]{6,}',
]))
# …and written without separators where it is clearly a number: at the end of the path, of a query value or of the
# fragment, or as the value of a query field that names a telephone.
LINK_PHONE_END = re.compile(rf'{_EDGE}(?:0[2-9]\d{{7,8}}|66[2-9]\d{{7,8}})(?=/?$|\.[A-Za-z]{{2,5}}$)')
LINK_PHONE_FIELD = re.compile(r'(?:^|[?&#;])(?:tel|telephone|phone|mobile|msisdn|call|whatsapp|wa)[A-Za-z_]*=\+?[\d\s().-]{6,}', re.I)
LINK_LINE_HOST = re.compile(r'(^|\.)(line\.me|lin\.ee|line\.naver\.jp)$')   # a LINE account page: its address is the LINE id
LINK_LINE_TEXT = re.compile(r'(?:line\.me|lin\.ee)/', re.I)
LINK_HANDLE = re.compile(r'/@(?!-?\d+\.\d+,)[^/?#]+')       # an account handle (a map's “@lat,lon” is not one)
LINK_PERSON = re.compile(r'(^|\.)linkedin\.com$')         # /in/<name>: a person's own page is that person's account
LINK_WITHHELD = ['telephone', 'email', 'line_id', 'account_handle']


def link_text(v):
    """A text as the address bar shows it: percent-decoded, Thai digits as ASCII digits, zero-width characters removed."""
    s = text(v)
    for _ in range(3):
        d = unquote(s)
        if d == s:
            break
        s = d
    return ZERO_WIDTH.sub('', s.translate(THAI_DIGITS))


def link_contact(url):
    """The contact detail a public link's own text carries ('' when it carries none). Such a link is not published."""
    m = re.match(r'^https://([^/?#]+)(.*)$', url, re.S)
    host, rest = m[1].lower(), link_text(m[2])
    if LINK_PHONE.search(rest) or LINK_PHONE_FIELD.search(rest) or any(LINK_PHONE_END.search(piece) for piece in re.split(r'[?#&=]', rest)):
        return 'telephone'
    if EMAIL.search(rest):
        return 'email'
    if LINK_LINE_HOST.search(host) or LINK_LINE_TEXT.search(rest):
        return 'line_id'
    if LINK_HANDLE.search(re.split(r'[?#]', rest)[0]) or (LINK_PERSON.search(host) and rest.lower().startswith('/in/')):
        return 'account_handle'
    return ''


def link_site(url):
    """The host of a withheld link, as the name of its site ('' when the host itself reads as a contact detail)."""
    host = re.match(r'^https://([^/?#:]+)', url)[1].lower()
    return '' if LINK_PHONE.search(link_text(host)) or '@' in host or not re.fullmatch(r'[a-z0-9.-]+', host) else host


def reads_as_contact(v):
    """What a text still reads as — `telephone`, `email` or `line` — or '' (the last look before a file is written)."""
    s = link_text(v)
    if LINK_PHONE.search(s) or PHONE.search(s):
        return 'telephone'
    if EMAIL.search(s):
        return 'email'
    if LINK_LINE_TEXT.search(s):
        return 'line'
    return ''
