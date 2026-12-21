# build.py N slug "TOPTAG" "Titre"
import re, sys
n, slug, tag, title = sys.argv[1:5]
src = open('/home/user/short9/soiree-cocaine-short.html').read()
a = src.index('const SC = ['); b = src.index('\n];\n', a) + 4
sc = open(f'scenes{n}.js').read(); com = open('common.js').read()
s = src[:a] + com + '\n' + sc + src[b:]
s = re.sub(r'const DEFAULT_VOICE = "[^"]*";', 'const DEFAULT_VOICE = "";', s)
s = s.replace("topTag('SOIRÉE DROGUE : TU RISQUES QUOI ?')", f"topTag('{tag}')")
s = re.sub(r'<title>.*?</title>', f'<title>{title} — Short</title>', s)
s = s.replace('short-soiree-cocaine.', f'short-{slug}.')
assert tag in s and f'short-{slug}.' in s
import os; os.makedirs(f'/home/user/short{n}', exist_ok=True)
open(f'/home/user/short{n}/{slug}-short.html', 'w').write(s)
