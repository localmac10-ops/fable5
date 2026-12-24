"""Join separate words the way books write them (vākya-sandhi): रामः गच्छति → रामो गच्छति.

Works on words as they stand alone (पद), in SLP1. Every rule here is obligatory in classical
Sanskrit; where usage allows two spellings, the one printed most often is used:
  - visarga stays before k, p, ś, ṣ, s (रामः सीता, not रामस्सीता);
  - final t + ś gives cch (तच्छृणोति);
  - m before a consonant is written ं.
Spacing: words are written together when a vowel or a consonant change ties them (नास्ति, रामश्च,
तन्न, अहमस्मि), and apart otherwise (रामो गच्छति, रामं पश्यति, पठन् गच्छति).
"""

from collections import namedtuple

VOWELS = "aAiIuUfFxXeEoO"
VOICED = "gGNjJYqQRdDnbBmyrlvh"
SHORT = "aiufx"
LONG = {"a": "A", "i": "I", "u": "U", "f": "F"}
GUNA = {"a": "A", "A": "A", "i": "e", "I": "e", "u": "o", "U": "o", "f": "ar", "e": "E", "E": "E", "o": "O", "O": "O"}

# first, second: the two words after joining; glue: written without a space; rule: a key the app
# explains (app/src/lib/lesson/strings.ts), or None when nothing changes.
Joint = namedtuple("Joint", "first second glue rule")


class SandhiError(ValueError):
    pass


def joint(a, b, sa=False, r=False, dual=False):
    """How `a` and `b` meet. sa: a is सः or एषः. r: its visarga stands for r (पुनः, प्रातः, पितः).
    dual: a is a dual in ī, ū or e, which never joins (1.1.11)."""
    end, start = a[-1], b[0]
    same = Joint(a, b, False, None)
    if start == "C" and end in VOWELS:
        raise SandhiError(f"{a} + {b}: ch after a vowel is not covered")
    if end == "H":
        return _visarga(a[:-1], b, sa, r) or same
    if end in VOWELS:
        return same if start not in VOWELS or (dual and end in "IUe") else _vowels(a, b)
    if end == "m":
        return Joint(a, b, True, "m_vowel") if start in VOWELS else Joint(a[:-1] + "M", b, False, None)
    if end == "n":
        return _n(a, b) or same
    if end in "tkw":
        return _stop(a, b) or same
    raise SandhiError(f"{a}: final {end} is not covered")


def _visarga(base, b, sa, r):
    v, start = base[-1], b[0]
    soft = start in VOWELS or start in VOICED
    if sa and start != "a":
        return Joint(base, b, False, "sa")
    if start in "cC":
        return Joint(base + "S", b, True, "visarga_s")
    if start in "wW":
        return Joint(base + "z", b, True, "visarga_s")
    if start in "tT":
        return Joint(base + "s", b, True, "visarga_s")
    if not soft:
        return None
    if v == "a" and not r:
        if start == "a":
            return Joint(base[:-1] + "o", "'" + b[1:], True, "visarga_avagraha")
        if start in VOWELS:
            return Joint(base, b, False, "visarga_gone")
        return Joint(base[:-1] + "o", b, False, "visarga_o")
    if v == "A" and not r:
        return Joint(base, b, False, "visarga_gone")
    if start == "r":  # 8.3.14, 6.3.111
        return Joint(base[:-1] + LONG.get(v, v), b, False, "visarga_gone")
    return Joint(base + "r", b, True, "visarga_r")


def _vowels(a, b):
    end, start, stem = a[-1], b[0], a[:-1]
    if end in "aA":
        return Joint(stem + GUNA[start], b[1:], True, "vowels_a")
    if end in "iIuUfF":
        if end.lower() == start.lower():
            return Joint(stem + end.upper(), b[1:], True, "vowels_same")
        return Joint(stem + {"i": "y", "u": "v", "f": "r"}[end.lower()], b, True, "vowels_glide")
    if end in "eo" and start == "a":
        return Joint(a, "'" + b[1:], True, "e_avagraha")
    if end == "O":
        return Joint(stem + "Av", b, True, "au")
    return Joint(stem + {"e": "a", "o": "a", "E": "A"}[end], b, False, "e_vowel")


def _n(a, b):
    start = b[0]
    if start in VOWELS:
        return Joint(a + "n", b, True, "n_double") if a[-2] in SHORT else Joint(a, b, True, "n_vowel")
    if start in "cC":
        return Joint(a[:-1] + "MS", b, True, "n_s")
    if start in "tT":
        return Joint(a[:-1] + "Ms", b, True, "n_s")
    if start in "jJ":
        return Joint(a[:-1] + "Y", b, True, "n_like")
    if start in "Sl" or start in "wWqQ":
        raise SandhiError(f"{a} + {b}: final n before {start} is not covered")
    return None


def _stop(a, b):
    end, start, base = a[-1], b[0], a[:-1]
    if end == "t":
        if start in "cC":
            return Joint(base + "c", b, True, "t_like")
        if start in "jJ":
            return Joint(base + "j", b, True, "t_like")
        if start == "l":
            return Joint(base + "l", b, True, "t_like")
        if start == "S":
            return Joint(base + "c", "C" + b[1:], True, "t_like")
        if start in "wWqQ":
            raise SandhiError(f"{a} + {b}: final t before {start} is not covered")
    soft = {"t": "d", "k": "g", "w": "q"}[end]
    if start in "nmNYR":
        return Joint(base + {"t": "n", "k": "N", "w": "R"}[end], b, True, "stop_nasal")
    if start == "h":  # 8.4.62
        return Joint(base + soft, {"t": "D", "k": "G", "w": "Q"}[end] + b[1:], True, "stop_soft")
    if start in VOWELS or start in VOICED:
        return Joint(base + soft, b, True, "stop_soft")
    return None


# Wrong answers for "how are these two written together?": what the same ending does elsewhere.
_VOWEL_SWAPS = {"A": "eoE", "e": "EAo", "o": "OAe", "E": "eAO", "O": "oAE", "I": "eEA", "U": "oOA"}


def wrong_joints(a, b, right):
    """Up to 3 wrong ways of writing a + b together, as (first, second, glue)."""
    out, start = [], b[0]
    base = a[:-1]
    if right.rule.startswith("visarga") or right.rule == "sa":
        out = [(base[:-1] + "o", b, False), (base, b, False), (base + "r", b, True),
               (base + ("S" if start in "cCjJ" else "s"), b, True), (base[:-1] + "e", b, False)]
        if start == "a":  # रामो अस्ति is also seen in print: not a fair wrong answer
            out = out[1:]
    elif right.rule in ("vowels_a", "vowels_same"):
        out = [(right.first[:-1] + v, right.second, True) for v in _VOWEL_SWAPS.get(right.first[-1], "Aeo")]
    elif right.rule == "vowels_glide":
        out = [(base + g, b, True) for g in "yvr"] + [(base + "e", b[1:], True)]
    elif right.rule == "e_avagraha":
        out = [(base + "A", b[1:], True), (base + "E", b[1:], True), (base + "y", b, True)]
    elif right.rule in ("t_like", "stop_soft", "stop_nasal"):
        out = [(base + c, b, True) for c in {"t": "ncjld", "k": "Ncnd", "w": "Rnjd"}[a[-1]]]
        if right.rule == "stop_nasal":  # 8.4.45 is optional: तद्न is allowed too
            out = [o for o in out if o[0][-1] not in "dgq"]
        if start == "S":  # 8.4.63 is optional: तच्श्रुत्वा is allowed too
            out = [o for o in out if o[0][-1] != "c"]
        out = [o for o in out if o[0][-1] != a[-1]]
    elif right.rule == "m_vowel":
        out = [(base + "n", b, True), (base + "y", b, True), (base + "v", b, True)]
    elif right.rule in ("n_double", "n_vowel"):
        out = [(base + "m", b, True), (base + "Ms", b, True), (a if right.rule == "n_double" else a + "n", b, True)]
    elif right.rule in ("n_s", "n_like"):
        out = [(base + x, b, True) for x in ("m", "MS" if start in "tT" else "Ms", "d")]
    good = _text(right.first, right.second, right.glue)
    seen, wrong = {good, f"{a} {b}"}, []
    for o in out:
        t = _text(*o)
        if t not in seen:
            seen.add(t)
            wrong.append(t)
    return wrong[:3]


def _text(first, second, glue):
    return first + ("" if glue else " ") + second


def join(words, pauses=()):
    """words: (slp1, {sa, r, dual}) in order; pauses: indexes of words followed by punctuation,
    where nothing joins. Returns (chunks, joints): chunks are (text, [word indexes]), one per written
    word; joints are (index of the first word, Joint) for every pair that changes."""
    chunks, joints = [], []
    text, idx = words[0][0], [0]
    for i in range(1, len(words)):
        nxt = words[i][0]
        if i - 1 in pauses:
            chunks.append((text, idx))
            text, idx = nxt, [i]
            continue
        prev, flags = words[i - 1]
        j = joint(prev, nxt, **flags)
        if j.rule:
            joints.append((i - 1, j))
        # `text` ends as `prev` does, except that prev's own first letters may have changed.
        keep = text[:len(text) - _tail(prev, j.first)]
        text = keep + j.first[len(prev) - _tail(prev, j.first):]
        if j.glue:
            text, idx = text + j.second, idx + [i]
        else:
            chunks.append((text, idx))
            text, idx = j.second, [i]
    chunks.append((text, idx))
    return chunks, joints


def _tail(prev, first):
    """How many final letters of prev the joint replaced."""
    k = 0
    while k < min(len(prev), len(first)) and prev[k] == first[k]:
        k += 1
    return len(prev) - k
