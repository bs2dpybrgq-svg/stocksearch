"""Writes alphalens/race.json: the yearly revenue of the ten largest companies on the site, for the ribbons on the home page.

Every company keeps all its years, so the list starts in the first year that all ten have figures for.
A fiscal year belongs to the calendar year that most of its months fall in. Run after tools/pages.py; no network needed.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / 'alphalens'
FIRST = 2013


def years(ticker):
    try:
        a = json.loads((ROOT / 'd' / f'{ticker}.json').read_text())['t']['a']
    except (OSError, KeyError, ValueError):
        return {}
    out = {}
    for end, value in zip(a['e'], a.get('rev') or []):
        y, m = int(end[:4]), int(end[5:7])
        if value and value > 0:
            out[y if m >= 6 else y - 1] = value
    return out


def main():
    all_ = {t: y for t in json.loads((ROOT / 'companies.json').read_text()) if (y := years(t))}
    # the newest year that nearly every company has reported
    counts = {}
    for y in all_.values():
        for k in y:
            counts[k] = counts.get(k, 0) + 1
    last = max(y for y, n in counts.items() if n > .9 * len(all_))
    top = sorted((t for t in all_ if last in all_[t]), key=lambda t: -all_[t][last])[:10]
    start = max(FIRST, *(min(all_[t]) for t in top))
    if last - start < 5 or any(y not in all_[t] for t in top for y in range(start, last + 1)):
        raise SystemExit('A year is missing, so the last good file stays.')
    text = json.dumps({'from': start, 'c': [[t, [all_[t][y] for y in range(start, last + 1)]] for t in top]}, separators=(',', ':'))
    (ROOT / 'race.json').write_text(text + '\n')
    print(start, last, ' '.join(top))


if __name__ == '__main__':
    main()
