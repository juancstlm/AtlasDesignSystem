#!/usr/bin/python3
"""One Button board: why there are two, and the five choices for the one that stays.

Static markup only (the chat frame drops JS-built content). Every button is drawn
from the ATLAS_LIGHT / ATLAS_DARK token values (src/themes, 4.0.0-beta.3) at 1 px = 1 pt.
Run: /usr/bin/python3 build_board.py   (writes 01-why.html, 02-looks.html, 03-sizes.html)
"""
import base64, io, os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))

LIGHT = dict(name='Light', page='#F2F2F7', card='#FFFFFF', control='#E5E5EA',
             primary='#0071E3', fgPrimary='#0066CC', onPrimary='#FFFFFF',
             high='#000000', fg='#3C3C43', low='#6C6C70', red='#D70015', border='#AEAEB2')
DARK = dict(name='Dark', page='#000000', card='#1C1C1E', control='#2C2C2E',
            primary='#0A84FF', fgPrimary='#409CFF', onPrimary='#FFFFFF',
            high='#FFFFFF', fg='#D1D1D6', low='#8E8E93', red='#FF453A', border='#545458')


def with_accent(t, primary, on, fg_primary=None):
    return dict(t, primary=primary, onPrimary=on, fgPrimary=fg_primary or primary)


# OneRM's accent trial (theme/accentTrial.ts on atlas-themes): primary, foregroundOnPrimary
ACCENTS = [
    ('Blue', LIGHT, DARK),
    ('B&amp;W', with_accent(LIGHT, '#000000', '#FFFFFF'), with_accent(DARK, '#FFFFFF', '#000000')),
    ('Teal', with_accent(LIGHT, '#0E7C73', '#FFFFFF'), with_accent(DARK, '#5ED7CB', '#00211E')),
]


def lum(h):
    h = h.lstrip('#')
    r, g, b = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)


def cr(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)


LOOKS = {
    'primary_accent': lambda t: dict(bg=t['primary'], fg=t['onPrimary']),
    'primary_high': lambda t: dict(bg=t['high'], fg=t['page']),
    'sec_control_accent': lambda t: dict(bg=t['control'], fg=t['fgPrimary']),
    'sec_control_text': lambda t: dict(bg=t['control'], fg=t['high']),
    'sec_outline': lambda t: dict(bg=None, fg=t['low'], border=t['border']),
    'dest_control': lambda t: dict(bg=t['control'], fg=t['red']),
    'dest_filled': lambda t: dict(bg=t['red'], fg='#FFFFFF'),
    'plain': lambda t: dict(bg=None, fg=t['fgPrimary']),
}

H = {'regular': 55, 'small': 35}    # baseSize 5 x 11 / x 7
H_B = {'regular': 45, 'small': 35}  # x 9 / x 7
RADIUS = 16                          # theme.borderRadius


def btn(look, label, size='regular', heights=H, width='100%', grow=False):
    fs = 17 if size == 'regular' else 15
    bg = f"background:{look['bg']};" if look.get('bg') else ''
    bd = f"box-shadow:inset 0 0 0 1px {look['border']};" if look.get('border') else ''
    w = 'flex:1;' if grow else f'width:{width};'
    return (f'<div class="b" style="{w}height:{heights[size]}px;border-radius:{RADIUS}px;{bg}{bd}'
            f'padding:0 20px;color:{look["fg"]};font-size:{fs}px">{label}</div>')


def ratio_line(look, t, surface):
    under = look['bg'] or t[surface]
    s = f'label {cr(look["fg"], under):.1f}'
    if look.get('bg'):
        s += f' · fill {cr(look["bg"], t[surface]):.1f}'
    return s


def matrix(num, q, muted, options, rows, full=False):
    """options: (letter, name, look_key, label, cost, rec); rows: (row label, theme, surface)."""
    n = len(options)
    cells = '<div></div>'
    for letter, name, _, _, _, rec in options:
        chip = '<span class="chip">Recommended</span>' if rec else ''
        cells += f'<div class="tn"><b>{letter}</b><span>{name}</span>{chip}</div>'
    for row_label, *spots in rows:
        # a row is one (theme, surface) or several side by side: [(t, surface), ...]
        if not isinstance(spots[0], list):
            spots = [[(spots[0], spots[1])]]
        cells += f'<div class="rl">{row_label}</div>'
        for _, _, key, label, _, _ in options:
            parts = ''
            for t, surface in spots[0]:
                look = LOOKS[key](t)
                parts += (f'<div class="cell" style="background:{t[surface]}">{btn(look, label)}'
                          f'<div class="rt" style="color:{t["low"]}">{ratio_line(look, t, surface)}</div></div>')
            cells += parts if len(spots[0]) == 1 else f'<div class="pair">{parts}</div>'
    cells += '<div></div>'
    for *_, cost, _ in options:
        cells += f'<div class="cost">{cost}</div>'
    cls = 'c full' if full else 'c'
    return (f'<section class="{cls}"><div class="q"><span class="n">{num}</span><div><h2>{q}</h2>'
            f'<p class="m">{muted}</p></div></div><div class="mx" style="grid-template-columns:'
            f'58px repeat({n},minmax(0,1fr))">{cells}</div></section>')


def card(num, q, muted, inner, full=False):
    cls = 'c full' if full else 'c'
    return (f'<section class="{cls}"><div class="q"><span class="n">{num}</span><div><h2>{q}</h2>'
            f'<p class="m">{muted}</p></div></div>{inner}</section>')


def text_tiles(tiles):
    out = ''
    for letter, name, cost, rec in tiles:
        chip = '<span class="chip">Recommended</span>' if rec else ''
        out += f'<div class="tile"><div class="tn"><b>{letter}</b><span>{name}</span>{chip}</div><div class="cost">{cost}</div></div>'
    return f'<div class="tiles" style="grid-template-columns:repeat({len(tiles)},minmax(0,1fr))">{out}</div>'


def img_uri(path, width):
    im = Image.open(path).convert('RGB')
    im = im.resize((width, round(im.height * width / im.width)), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, 'JPEG', quality=72)
    return 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode(), im.size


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
.mx{display:grid;gap:4px 8px;align-items:stretch}
.rl{font-size:11px;color:var(--muted-foreground);align-self:center;line-height:1.25}
.cell{border-radius:8px;padding:7px 7px 4px;min-width:0}
.rt{font-size:9.5px;margin-top:3px;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tn{font-size:13px;display:flex;align-items:center;gap:5px;flex-wrap:wrap;min-width:0;align-self:end;padding-bottom:2px}
.tn b{font-size:15px}
.chip{font-size:10.5px;font-weight:700;padding:1px 6px;border-radius:99px;background:var(--accent);color:#fff;white-space:nowrap}
.cost{font-size:12px;color:var(--muted-foreground);line-height:1.35;min-width:0}
.pair{display:flex;gap:4px;min-width:0}
.pair > .cell{flex:1;padding:6px 6px 3px}
.pair .b{padding:0 6px !important}
.tiles{display:grid;gap:8px}
.tile .tn{align-self:auto}
.tile{min-width:0;border:1px solid var(--border);border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:5px}
.b{box-sizing:border-box;display:flex;align-items:center;justify-content:center;white-space:nowrap;overflow:hidden;
   font-weight:600;letter-spacing:-.2px}
.row{display:flex;gap:8px;align-items:center}
.strip{border-radius:8px;padding:8px;display:flex;flex-direction:column;gap:6px}
.scard{border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:6px}
.tl{font-size:10px}
.find{font-size:13px;line-height:1.45;padding-left:18px;margin:10px 0 0}
.find li{margin-bottom:4px}
.dec{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(290px,100%),1fr));gap:6px}
.dec > div{border:1px dashed var(--border);border-radius:10px;padding:7px 8px;font-size:12px;line-height:1.38}
.go{font:inherit;font-size:14px;font-weight:600;padding:8px 14px;border-radius:10px;border:0;background:var(--accent);color:#fff;cursor:pointer}
code{font-size:11.5px}
'''


def page(title, sub, body):
    return (f'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">'
            f'<title>{title}</title><style>{CSS}</style></head><body><div class="w"><h1>{title}</h1>'
            f'<p class="sub">{sub}</p>{body}</div></body></html>')


RATIO_NOTE = ('Under each button: WCAG contrast of the label, and of the fill against the surface it sits on. '
              'A 17 pt semibold label counts as large text (3:1); the 15 pt small size needs 4.5:1.')

# ---------------------------------------------------------------- page 1
uri, (iw, ih) = img_uri(os.path.join(HERE, 'shots', 'today.jpg'), 980)
findings = f'''<section class="c full"><div class="q"><span class="n">?</span><div><h2>Why Atlas has two buttons</h2>
<p class="m">Example app on beta.3, simulator. Left to right: Button and PillButton in Light, then the same in Dark.</p></div></div>
<img src="{uri}" alt="Button and PillButton today" style="width:100%;max-width:{iw}px;height:auto;aspect-ratio:{iw}/{ih};border-radius:8px;display:block">
<ul class="find">
<li><b>Button</b> is the original (1.x). It only comes in filled looks (primary, secondary, destructive), with one height of about 42 pt that comes from its padding. When disabled it switches to the pale accent fill. It sets no button role for accessibility.</li>
<li><b>PillButton</b> came in 4.0.0-beta.0 for the Sheet footer (plan D5). The footer needed a text-only look, an outlined look and a small size, and Button had none of them. It went in beside Button so that OneRM's 44 Buttons wouldn't all change look in the middle of the beta.</li>
<li><b>Who uses which:</b> OneRM has 44 Buttons and no PillButtons (24 plain primary, 8 destructive, 6 secondary such as Cancel, Back and Not now, 5 that change look by state, 1 that sets primary explicitly). Inside Atlas, only the Save buttons in the Checkbox and Date pickers use PillButton. OneRM also has its own <code>TextButton</code> (5 uses) and <code>OutlineButton</code> (3) because Button has no text-only or outlined look.</li>
<li><b>Where they disagree:</b> the main fill (accent vs black/white), the height (42 vs 55 and 35), the disabled state (pale fill vs 40 % fade) and the grey label on the non-filled looks. Button's dark Secondary (white on mid-grey, 3.3:1) is the weak spot from beta.3.</li>
</ul></section>'''

c1 = card(1, 'Which component stays?',
          'The other one is removed in 4.0.0-beta.4. PillButton is still beta-only, so removing it breaks no stable release.',
          text_tiles([
              ('A', '<code>Button</code>, with what PillButton adds',
               'All 44 OneRM call sites keep compiling, because the prop names stay the same; they only look different. '
               'New: <code>size</code> and a <code>plain</code> appearance. The two Atlas Save buttons switch back to it.', True),
              ('B', '<code>PillButton</code> stays, Button goes',
               'All 44 OneRM call sites get renamed, and <code>primary/secondary</code> becomes <code>filled/quiet</code>. '
               'The name "Pill" also no longer fits, because the corners are 16 pt rather than a capsule.', False),
              ('C', 'Both stay, Button wraps PillButton',
               'Nothing gets renamed, but there are still two names for one thing, and new code has to choose between them.', False)]),
          full=True)

p1 = page('One button · 1 of 3: why there are two, choice 1',
          'Buttons on pages 2 and 3 are drawn from the ATLAS_LIGHT / ATLAS_DARK tokens at 1 pt = 1 px. The labels are taken from OneRM. '
          'Reply with letters when you have seen all three pages.',
          f'<div class="grid">{findings}{c1}</div>')

# ---------------------------------------------------------------- page 2
acc_rows = []
for nm, lt, dk in ACCENTS:
    acc_rows.append((f'{nm}<br>Light · Dark', [(lt, 'page'), (dk, 'page')]))
c2 = matrix(2, 'What fills the main action?',
            'This is the default look (<code>primary</code>): Continue, Save, Share, Begin. Most of OneRM\'s buttons use it. '
            'Each row is one of OneRM\'s trial accents.',
            [('A', 'Accent fill', 'primary_accent', 'Continue',
              'Follows the theme\'s accent and the Accent picker, so Black &amp; White already gives you B\'s look. This is Button\'s look today.', True),
             ('B', 'High-contrast fill', 'primary_high', 'Continue',
              'Black on Light, white on Dark, whatever the accent is (PillButton <code>filled</code> today). '
              'The accent would only show up in links and selections.', False)],
            acc_rows)

surf_rows = [('Light<br>page', LIGHT, 'page'), ('Light<br>card', LIGHT, 'card'),
             ('Dark<br>page', DARK, 'page'), ('Dark<br>card', DARK, 'card')]
c3 = matrix(3, 'What do the other actions look like?',
            'This is <code>secondary</code>: Not now, Back, Cancel, Keep. It sits next to a primary in sheet footers. '
            'The light page and the grey control fill are close (1.1:1), so look at the "Light page" row.',
            [('A', 'Grey fill, accent label', 'sec_control_accent', 'Not now',
              'The SegmentedControl track\'s fill, as in iOS\'s grey buttons. The accent label shows that it\'s tappable.', True),
             ('B', 'Grey fill, text label', 'sec_control_text', 'Not now',
              'Quieter, closer to Push. Among lines of text it reads less clearly as a button.', False),
             ('C', 'Outline, grey label', 'sec_outline', 'Not now',
              'PillButton <code>quiet</code> today (D13). It shows on every surface, but OneRM\'s rule is that outlines aren\'t the contrast device.', False)],
            surf_rows, full=True)

p2 = page('One button · 2 of 3: choices 2 and 3', RATIO_NOTE, f'<div class="grid">{c2}{c3}</div>')

# ---------------------------------------------------------------- page 3
c4 = matrix(4, 'What does a destructive action look like?',
            'Delete Workout, Delete Muscle Group, Clear. Either way, red is only used for status.',
            [('A', 'Grey fill, red label', 'dest_control', 'Delete Workout',
              'Same shape as the other actions; the label carries the warning (iOS\'s grey destructive button). Goes with 3A.', True),
             ('B', 'Red fill, white label', 'dest_filled', 'Delete Workout',
              'Button today. Louder. The Dark pair is the weakest one on the board.', False)],
            [('Light<br>page', LIGHT, 'page'), ('Light<br>card', LIGHT, 'card'),
             ('Dark<br>page', DARK, 'page'), ('Dark<br>card', DARK, 'card')])


def sizes(heights, note):
    t = DARK
    pri, sec = LOOKS['primary_accent'](t), LOOKS['sec_control_accent'](t)
    small = (f'<div class="row" style="justify-content:space-between"><span style="font-size:22px;font-weight:700;color:{t["high"]}">'
             f'Exercises</span>{btn(sec, "Edit", size="small", heights=heights, width="auto")}</div>')
    full = btn(pri, 'Save as new workout', heights=heights)
    foot = (f'<div class="scard" style="background:{t["card"]}"><div class="row">'
            f'{btn(sec, "Not now", heights=heights, grow=True)}{btn(pri, "Continue", heights=heights, grow=True)}</div></div>')
    return f'<div class="strip" style="background:{t["page"]}">{small}{full}{foot}</div><div class="cost">{note}</div>'


c5 = card(5, 'How tall?',
          'Drawn on Dark with 2A and 3A: a small button next to a title, a page action, and a sheet footer.',
          '<div class="tiles" style="grid-template-columns:repeat(2,minmax(0,1fr))">'
          '<div class="tile"><div class="tn"><b>A</b><span>Regular 55 · small 35</span><span class="chip">Recommended</span></div>'
          + sizes(H, 'baseSize × 11 / × 7, PillButton today. 55 pt matches iOS\'s large sheet buttons and is easy to hit with a thumb.') + '</div>'
          '<div class="tile"><div class="tn"><b>B</b><span>Regular 45 · small 35</span></div>'
          + sizes(H_B, 'baseSize × 9 / × 7, close to Button\'s 42 pt today. Denser, but the main action has less presence.') + '</div></div>')

decided = '''<section class="c full"><div class="q"><span class="n">✓</span><div><h2>Already decided</h2>
<p class="m">From earlier rulings and the library's own patterns. Reply "Change: D2" to reopen one.</p></div></div><div class="dec">
<div><b>D1 Text-only.</b> A <code>plain</code> appearance with an accent label and no fill. It replaces OneRM's TextButton.</div>
<div><b>D2 Disabled</b> keeps its own colours and fades to 40 % (D13). Button's pale fill goes, so disabled no longer looks like secondary.</div>
<div><b>D3 Corners</b> use the theme's <code>borderRadius</code> (16) with no multiplier (D15). At 35 pt, small is almost a capsule.</div>
<div><b>D4 Pressed</b> dims to 60 % with no animation. Each button gets the button role, its disabled and busy states, and a spinner in the label colour.</div>
<div><b>D5 Release</b> is 4.0.0-beta.4, marked Breaking because PillButton goes. Tests come first, including the token sweep. Nothing is published until you say so.</div>
<div><b>D6 OneRM</b> follows as its own round on <code>atlas-themes</code>: the 44 Buttons, TextButton (5) and OutlineButton (3), shown to you before they change.</div>
</div></section>'''

picks = '''<section class="c full"><div class="q"><span class="n">→</span><div><h2>Your picks</h2>
<p class="m">Reply with letters, for example <code>1A 2A 3B 4A 5A</code>, plus any <code>Change: D…</code> and notes.</p></div></div>
<button class="go" data-hermes-send="One button board: go with all recommendations (1A 2A 3A 4A 5A), D1–D6 as listed.">Go with all recommendations</button>
</section>'''

p3 = page('One button · 3 of 3: choices 4 and 5', RATIO_NOTE,
          f'<div class="grid">{c4}{c5}{picks}</div>')  # decided rows go in chat (frame height)

for name, html in (('01-why.html', p1), ('02-looks.html', p2), ('03-sizes.html', p3)):
    with open(os.path.join(HERE, name), 'w') as f:
        f.write(html)
    print(name, len(html) // 1024, 'KB')
