#!/usr/bin/python3
"""Radio cards board: option cards in the picker sheets, and Cancel / Save as the sheets' default.

Static markup only. Tiles are simulator captures (iPhone Air, iOS 27, Atlas example app):
today from master, proposals from a reverted spike of RadioOptionInput (spike.patch).
Run: /usr/bin/python3 build_board.py   (writes 01-sheets.html, 02-footer.html)
"""
import base64, io, os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(HERE, 'shots')


def img(name, w=270):
    im = Image.open(os.path.join(SHOTS, name + '.jpg')).convert('RGB')
    im = im.resize((w * 2, round(im.height * w * 2 / im.width)), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, 'JPEG', quality=70)
    h = round(im.height / 2)
    uri = 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode()
    return f'<img src="{uri}" width="{w}" height="{h}" style="width:100%;max-width:{w}px;height:auto;aspect-ratio:{w}/{h}" alt="{name}">'


def shot(name, cap):
    return f'<figure>{img(name)}<figcaption>{cap}</figcaption></figure>'


def tile(letter, name, body, cost, rec=False):
    chip = '<span class="chip">Recommended</span>' if rec else ''
    return (f'<div class="tile"><div class="tn"><b>{letter}</b><span>{name}</span>{chip}</div>'
            f'{body}<div class="cost">{cost}</div></div>')


def card(num, q, muted, tiles, cols=None, full=False):
    cols = cols or len(tiles)
    cls = 'c full' if full else 'c'
    return (f'<section class="{cls}"><div class="q"><span class="n">{num}</span><div><h2>{q}</h2>'
            f'<p class="m">{muted}</p></div></div><div class="tiles" style="grid-template-columns:'
            f'repeat({cols},minmax(0,1fr))">{"".join(tiles)}</div></section>')


CSS = '''
.w{width:1240px;max-width:100%;color:var(--foreground);font-family:-apple-system,system-ui,sans-serif}
h1{font-size:20px;margin:0 0 2px}
.sub{color:var(--muted-foreground);font-size:13px;margin:0 0 12px;line-height:1.4}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(600px,100%),1fr));gap:12px}
.c{border:1px solid var(--border);border-radius:14px;padding:12px;min-width:0}
.full{grid-column:1/-1}
.q{display:flex;gap:10px;align-items:flex-start;margin-bottom:10px}
.n{font-size:26px;font-weight:800;line-height:1;color:var(--accent);min-width:22px}
h2{font-size:15px;margin:0}
.m{color:var(--muted-foreground);font-size:12.5px;margin:3px 0 0;line-height:1.35}
.tiles{display:grid;gap:8px}
.tile{min-width:0;border:1px solid var(--border);border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:6px}
.tn{font-size:13px;display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.tn b{font-size:15px}
.chip{font-size:10.5px;font-weight:700;padding:1px 6px;border-radius:99px;background:var(--accent);color:#fff;white-space:nowrap}
.as{font-size:10.5px;font-weight:700;padding:1px 6px;border-radius:99px;border:1px solid var(--border);color:var(--muted-foreground);white-space:nowrap}
.cost{font-size:12px;color:var(--muted-foreground);line-height:1.35}
.pair{display:flex;gap:6px;min-width:0}
.strip{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
figure{margin:0;min-width:0;flex:1}
figure img{border-radius:8px;display:block}
figcaption{font-size:11px;color:var(--muted-foreground);margin-top:3px;line-height:1.3}
.go{font:inherit;font-size:14px;font-weight:600;padding:8px 14px;border-radius:10px;border:0;background:var(--accent);color:#fff;cursor:pointer}
code{font-size:11.5px}
@media (max-width:700px){.strip{grid-template-columns:repeat(3,minmax(0,1fr))}}
'''


def page(title, sub, body):
    return (f'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">'
            f'<title>{title}</title><style>{CSS}</style></head><body><div class="w"><h1>{title}</h1>'
            f'<p class="sub">{sub}</p>{body}</div></body></html>')


# ---------------------------------------------------------------- page 1
today = f'''<section class="c full"><div class="q"><span class="n">?</span><div><h2>The picker sheets today, and the spike</h2>
<p class="m">Dark, cropped to the sheet. The first four are Atlas's own sheets as they are on <code>master</code>. The last one is RadioOptionInput on the option cards with Cancel / Save, from a spike I've since reverted.</p></div></div>
<div class="strip">
{shot('dark-radio-today', '<span class="as">today</span> RadioOptionInput: rows with the ring on the left. A tap saves and closes')}
{shot('dark-select-today', '<span class="as">today</span> SelectInput: outlined rows with centred text and no indicator. A tap saves and closes')}
{shot('dark-check-today', '<span class="as">today</span> CheckboxOptionInput: rows with the box on the left, plus Save')}
<figure><div style="aspect-ratio:540/528;border:1px dashed var(--border);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--muted-foreground);padding:6px;text-align:center">DateTimeInput: the system date picker, plus Save (not captured)</div><figcaption><span class="as">today</span> DateTimeInput</figcaption></figure>
{shot('dark-cards-secondary', '<b>spike</b>: option cards (OptionCardGroup) with Cancel / Save')}
</div></section>'''

c1 = card(1, 'Which sheets switch their rows to option cards?',
          'You asked for RadioOptionInput. SelectInput does the same job (pick one option) in a third look, and OneRM uses it 8 times in Settings and on the workout log.',
          [tile('A', 'Radio, Select and Checkbox', '',
                'All three pickers look the same: Radio and Select use the radio cards, and Checkbox uses the checkbox cards (OptionCardGroup <code>variant="checkbox"</code>). '
                'OneRM\'s 8 SelectInputs change look.', True),
           tile('B', 'Radio and Select', '',
                'Both single-choice pickers match. Checkbox keeps its rows, so a multi-choice sheet looks different from the others.'),
           tile('C', 'Radio only', '',
                'Exactly what you asked for. Select keeps its centred outlined rows, so two pickers that do the same job look different.')])

c2 = card(2, 'How do sheets get Cancel / Save by default?',
          'Your rule: every Atlas sheet defaults to Cancel / Save at the bottom. A tap only selects; nothing is saved until Save.',
          [tile('A', '<code>Sheet</code> draws them', '',
                'Give <code>Sheet</code> an <code>onSave</code> and it draws Cancel and Save itself. <code>footer</code> still replaces them when a sheet needs something else. '
                'Every built-in picker uses <code>onSave</code>, and apps get the same footer for their own sheets.', True),
           tile('B', 'Each picker draws its own', '',
                '<code>Sheet</code> stays as it is, and the four pickers build the same two-button row. Apps that want the default footer copy it.')])

p1 = page('Radio cards · 1 of 2: what changes',
          'Real captures from the example app (iPhone Air, iOS 27). Reply with letters once you have seen both pages.',
          f'<div class="grid">{today}{c1}{c2}</div>')

# ---------------------------------------------------------------- page 2
def pair(a, b):
    return f'<div class="pair">{shot(a, "Light")}{shot(b, "Dark")}</div>'

c3 = card(3, 'What does Cancel look like?',
          'Spike captures with the option cards. Save is primary in both.',
          [tile('A', 'Secondary (grey fill)', pair('light-cards-secondary', 'dark-cards-secondary'),
                'The footer from the one-button board: two buttons the same size. On the light glass sheet the grey fill is faint, so the accent label is what shows it\'s a button.', True),
           tile('B', 'Plain (text only)', pair('light-cards-plain', 'dark-cards-plain'),
                'Quieter, and Save is the only filled button. It matches the example\'s Personal details sheet.')])

c4 = card(4, 'Where do the words Cancel and Save come from?',
          'OneRM is translated (Spanish). Atlas has no translations, so its buttons can\'t read "Guardar" unless the app passes the words in.',
          [tile('A', 'Set once at the app root', '',
                'A new <code>AtlasLabels.Provider</code> next to <code>ThemeContext.Provider</code>, with English by default. OneRM passes its translated words once, and every sheet uses them.', True),
           tile('B', 'A prop on each sheet and picker', '',
                '<code>saveText</code> / <code>cancelText</code> wherever a sheet is used. OneRM passes them at every call site, starting with its 8 SelectInputs.')])

c5 = card(5, 'Is Save always tappable?',
          'For example, the user opens the sheet and taps the option that\'s already picked.',
          [tile('A', 'Always enabled', '',
                'Save closes the sheet and saves the pick even when nothing changed. This is how the Checkbox and Date sheets work today.', True),
           tile('B', 'Disabled until the pick changes', '',
                'Save fades (D2) until a different option is selected. Cancel is the way out when nothing changed.')])

picks = '''<section class="c full"><div class="q"><span class="n">→</span><div><h2>Your picks</h2>
<p class="m">Reply with letters, for example <code>1A 2A 3B 4A 5A</code>, plus any <code>Change: R…</code> from the list in chat.</p></div></div>
<button class="go" data-hermes-send="Radio cards board: go with all recommendations (1A 2A 3A 4A 5A), R1–R6 as listed.">Go with all recommendations</button>
</section>'''

p2 = page('Radio cards · 2 of 2: the footer', 'Spike captures, light and dark.',
          f'<div class="grid">{c3}{c4}{c5}{picks}</div>')

for name, html in (('01-sheets.html', p1), ('02-footer.html', p2)):
    with open(os.path.join(HERE, name), 'w') as f:
        f.write(html)
    print(name, len(html) // 1024, 'KB')
