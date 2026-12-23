"""Optional rebuild of the bundled CJK subset. Run after adding UI copy."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
root=Path(__file__).resolve().parents[1]
font=TTFont(root/'node_modules/@fontsource/noto-sans-sc/files/noto-sans-sc-chinese-simplified-900-normal.woff',recalcTimestamp=False)
content=''.join(x.read_text(encoding='utf-8') for x in (root/'src').rglob('*') if x.suffix in ['.js','.css','.html'])
chars=set(c for c in content if ord(c)>255 and c!='✦')
print('Characters',len(chars),'missing', ''.join(sorted(c for c in chars if ord(c) not in font.getBestCmap())))
o=subset.Options()
o.hinting=False
s=subset.Subsetter(options=o)
s.populate(text=''.join(sorted(chars)))
s.subset(font)
font.flavor='woff'
font.save(root/'assets/cn.woff')
