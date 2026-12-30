"""Extract packaged GLB and JPEG files without executing JavaScript."""
from pathlib import Path
from base64 import b64decode
import json, re
folder = Path('extracted-assets')
folder.mkdir(exist_ok=True)
for bundle in Path('data/city').glob('*.js'):
    raw = bundle.read_text(encoding='utf-8')
    assets = json.loads(raw[raw.index('{'):raw.rindex('}')+1])
    for name, encoded in assets.items():
        if not re.fullmatch('[a-zA-Z0-9_]+', name):
            raise ValueError(name)
        ext = '.jpg' if bundle.stem == 'surface' else '.glb'
        with (folder / (name + ext)).open('xb') as out:
            out.write(b64decode(encoded, validate=True))
