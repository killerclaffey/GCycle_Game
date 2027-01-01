"""Keep logo subset notices with the files, including when regenerating lettering."""
from pathlib import Path
from fontTools.ttLib import TTFont

def document(fonts):
    root = Path('assets/fonts')
    apache = {'syncopate', 'chewy', 'permanent-marker'}
    lines = {}
    for key, (family, _, _) in sorted(fonts.items()):
        path = root / (key + '.woff2')
        font = TTFont(path, recalcTimestamp=False)
        names = font['name']
        copyright = names.getDebugName(0)
        if not copyright:
            raise ValueError(f'Missing copyright in {key}')
        license_id = 'Apache-2.0' if family in apache else 'OFL-1.1'
        lines.setdefault((license_id, family, copyright), []).append(key)
        # Subsetting modifies the font. Do not reuse a reserved family name.
        if 'reserved' in copyright.lower() or family == 'paytone-one' or family in apache:
            label = 'GC Lettering ' + key
            if names.getDebugName(1) == label:
                continue
            fields = {1: label, 3: 'GC-Lettering-' + key, 4: label,
                      6: 'GC-Lettering-' + key,
                      10: 'Modified for Grand Cyclissimo. Reduced to logo glyphs and renamed.',
                      13: 'Licensed under ' + license_id + '. See the accompanying license text.'}
            for idx, text in fields.items():
                names.removeNames(nameID=idx)
                names.setName(text, idx, 3, 1, 0x409)
            font.save(path)
    text = 'Each font below was modified by subsetting it for logo lettering. GC Lettering names identify renamed subsets.\n'
    for (license_id, family, copyright), keys in sorted(lines.items()):
        text += f'\n{family}  ·  {license_id}  ·  {", ".join(keys)}\n{copyright.strip()}\n'
    (root / 'NOTICES.txt').write_text(text.replace('\r', '\n'), encoding='utf8')
