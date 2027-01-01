"""A private person's name in a register: what it looks like, and what is left of a label without it.

Registers that list shops, plants, offices or estates sometimes write the person who asked for the licence where the name of the
place belongs. The name of a private person is not published here: a label that is only such a name gives way to a plain word,
and a label that carries one keeps the rest. The name of a company, a shop, a foundation or a place stays, also when it was made
from a person's name.

A name is read as a title or a rank written onto a given name and, after a space, a surname. A name without a title cannot be told
from the name of a business by rule: such rows are listed by their id in scripts/withheld-names.json, never by the name.
"""
import html
import re

W = r'(?:เเ|[เแโใไ])?[ก-ฮ][ก-๙ฯ]*'
PLAIN = r'(?:นางสาว|นาง|นาย|น\.?\s?ส\.\s?)'
TITLE = (r'(?:นางสาว|นาง|นาย|น\.?\s?ส\.\s?|ด\.\s?[ชญ]\.|เด็กชาย|เด็กหญิง|ว่าที่\s*(?:ร้อยตรี|ร้อยโท|ร้อยเอก|(?:ร|พ)\.\s?[ตทอ]\.)(?:หญิง)?|'
         r'(?:ร้อย|พัน|พล)(?:ตำรวจ)?(?:ตรี|โท|เอก)(?:หญิง)?|(?:พัน)?จ่า(?:สิบ)?(?:ตรี|โท|เอก)|สิบ(?:ตรี|โท|เอก)|ดาบตำรวจ|'
         r'(?:พล|พ|ร|จ|ส|ด)\.\s?(?:[ตทอจสด]\.\s?){1,3}(?:หญิง\s?)?|ม\.\s?[ลรจ]\.\s?|หม่อมหลวง|หม่อมราชวงศ์|'
         r'(?:ผศ|รศ|ดร|นพ|พญ|ทพ|ทพญ|ภก|ภญ)\.\s?)')
NAME = rf'{TITLE}\s*{W}\s+(?:ณ\s?\.?\s?)?(?!และ){W}(?:\s+ณ\s?{W})?'
# title, given name and surname, perhaps «and others»; a plain title may stand before the given name alone, or by itself
WHOLE = re.compile(rf'^(?:{NAME}(?:\s+{W})?|{PLAIN}\s*{W}|{PLAIN})\s*(?:และ.*|กับพวก.*|,.*)?$')
ENGLISH = re.compile(r"^(?:(?:M[Rr]|M[Rr][Ss]|M[Ii][Ss][Ss])\.?|M[Ss]\.)\s+[A-Z][A-Za-z'-]{2,}\s+[A-Z][A-Za-z'-]+(?:\s+[A-Z][A-Za-z'-]+)?$")
LISTED = re.compile(rf'^1\.\s?{NAME}')
# «by» a person, in brackets or after a stroke: cut to its end
BY = re.compile(rf'\s*(?:[(/]\s*(?:โดย\s*)?\(?{NAME}[^()]*\)?\)?|(?:โดย|เดิม)\s*\(?\s*{NAME}.*$)')
# … after what the place is: with a space or a stroke between, or glued to one of these words. ดร. and the like name markets and shops too: not here
RANKED = TITLE[:TITLE.index('|(?:ผศ')] + ')'
AFTER = re.compile(rf'(?:^|\s*[-–_:]\s*|\s+(?:ของ)?\s*|(?<=ท่าทราย)|(?<=บ่อทราย)|(?<=บ่อดิน)|(?<=โรงงาน)|(?<=โรงสี)|(?<=โรงสีข้าว)|(?<=ผลิตน้ำ)|(?<=ขนมจีน)|(?<=คณะบุคคล)|(?<=สุสาน)|ของ)'
                   rf'{RANKED}\s*{W}\s+(?:และ\s*{TITLE}.*$|(?:ณ\s?\.?\s?)?(?!และ){W}(?:\s+ณ\s?{W})?)')
# places, streets and things whose own name begins like a title
PLACES = frozenset('นางตะเคียน นางบวช นางพญา นางรอง นางรำ นางลือ นางหลง นางแก้ว นางแดด นางแล นายม นางลิ้นจี่ นางเลิ้ง นางย่อน นางงาม นางนอน นางทอง นางนวล นางสีดา นางฟ้า นางคำกอง'.split())
TYPE_ONLY = re.compile(r'^\(?(?:บจก|หจก|บมจ|หสม|ชื่อโรงงาน|โรงงาน|OTHER)\.?\)?$')
JURISTIC = re.compile(r'^\s*(?:บริษัท|บจก|บมจ|บจ\.|ห้างหุ้นส่วน|หจก|สหกรณ์|โรงสีสหกรณ์|มูลนิธิ|สมาคม|องค์การ|วิสาหกิจ|คณะบุคคลพรร)')
DOUBLED = re.compile(r'([ัิีึืฺุู็-๎])\1+')


def tidy(s):
    """The label without what a file left in it: entities, control marks, a mark written twice, a tone mark with no letter before it."""
    s = html.unescape(str(s or '')).replace('_x000D_', ' ').replace("''", '"')
    s = re.sub(r'[\x00-\x08\x0b-\x1f\u200b\ufeff]', ' ', s)
    return re.sub(r'\s+', ' ', re.sub(r'^[\sั-ฺ็-๎]+', '', DOUBLED.sub(r'\1', s))).strip()


def is_person(s):
    """The whole label is a person (or several)."""
    s = str(s or '').strip()
    return bool((WHOLE.match(s) or ENGLISH.match(s) or LISTED.match(s)) and s not in PLACES and s.split()[0] not in PLACES)


BY_ONLY = re.compile(rf'\s*\(?\s*โดย\s*\(?\s*{NAME}.*$')


def without_person(s, by_only=False):
    """The label without the person in it; '' when nothing else was there. `by_only`: only «โดย …», for registers of shops that carry their keeper's name."""
    s = str(s or '').strip()
    if not by_only and is_person(s):
        return ''
    cut = lambda m: m.group(0) if any(re.sub(r'\s', '', x) in PLACES for x in re.findall(rf'{PLAIN}\s*{W}', m.group(0))) else ''
    out = (BY_ONLY if by_only else BY).sub(cut, s)
    if not by_only and not JURISTIC.match(out):
        out = AFTER.sub(cut, out)
    if out == s:
        return s
    out = re.sub(r'\s+', ' ', re.sub(r'\(\s*\)|[\s\-–_:/(]+$', '', out)).strip()
    return '' if TYPE_ONLY.match(out) else out
