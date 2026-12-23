# Assemble une page de short : python3 build.py scenes.js sortie.html "TAG EN HAUT" "Titre" slug
import sys, os
scenes, out, tag, title, slug = sys.argv[1:6]
here = os.path.dirname(os.path.abspath(__file__))
t = open(os.path.join(here, '..', 'modele-moteur.html')).read()
s = t.replace('/*__SCENES__*/', open(os.path.join(here, 'common.js')).read() + '\n' + open(scenes).read())
s = s.replace('__TAG__', tag.replace("'", "\\'")).replace('__TITLE__', title).replace('__SLUG__', slug)
assert '__SCENES__' not in s and '__TAG__' not in s
if '// @3d' in open(scenes).read():  # scène 3D : on embarque three.js dans la page
    s = s.replace('<script>', '<script>' + open(os.path.join(here, 'three.min.js')).read() + '</script>\n<script>', 1)
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True); open(out, 'w').write(s); print('ok', out)
