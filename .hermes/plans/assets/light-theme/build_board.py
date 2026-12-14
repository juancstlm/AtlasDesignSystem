#!/usr/bin/python3
"""Light theme, second stab: the surface stack (page / card / control) and the disabled option.

Static markup only. Every tile is a OneRM-like screen fragment drawn from token values at
1 pt = 1 px inside a zoom wrapper. Text tokens are darkened by this script where an option's
card would drop them under 4.5:1 (outlines under 1.9:1), and the change is printed on the tile.
Run: /usr/bin/python3 build_board.py   (writes 01-surfaces.html, 02-disabled.html)
"""
import colorsys, os

HERE = os.path.dirname(os.path.abspath(__file__))


def lum(h):
    h = h.lstrip('#')
    r, g, b = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)


def cr(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)


def darken_to(color, surfaces, target):
    """Lower the colour's lightness (same hue) until it reaches target on every surface."""
    h = color.lstrip('#')
    r, g, b = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    hh, ll, ss = colorsys.rgb_to_hls(r, g, b)
    out = color
    while min(cr(out, s) for s in surfaces) < target and ll > 0:
        ll = max(0, ll - 0.005)
        r2, g2, b2 = colorsys.hls_to_rgb(hh, ll, ss)
        out = '#%02X%02X%02X' % (round(r2 * 255), round(g2 * 255), round(b2 * 255))
    return out


LIGHT = dict(
    primary='#0071E3', onPrimary='#FFFFFF', high='#000000', fg='#3C3C43', low='#6C6C70',
    fgPrimary='#0066CC', red='#D70015', green='#1A7F37', warn='#A66300',
    border='#AEAEB2', border2='#D1D1D6',
    page='#F2F2F7', card='#FFFFFF', control='#E5E5EA',
)
DARK = dict(
    primary='#0A84FF', onPrimary='#FFFFFF', high='#FFFFFF', fg='#D1D1D6', low='#8E8E93',
    fgPrimary='#409CFF', red='#FF453A', green='#30D158', warn='#FFD60A',
    border='#545458', border2='#38383A',
    page='#000000', card='#1C1C1E', control='#2C2C2E',
)

TEXT_KEYS = ('low', 'fg', 'fgPrimary', 'red', 'green', 'warn')


def light_option(page, card, control):
    t = dict(LIGHT, page=page, card=card, control=control)
    changes = []
    for k in TEXT_KEYS:
        # body text sits on page and card; secondary-button labels on control (large text, 3:1)
        new = darken_to(t[k], [page, card], 4.5)
        if new != t[k]:
            changes.append(f'{k} {t[k]} → {new}')
            t[k] = new
    nb = darken_to(t['border'], [page, card], 1.9)
    if nb != t['border']:
        changes.append(f'border {t["border"]} → {nb}')
        t['border'] = nb
    return t, changes


OPTIONS = [
    # letter, name, page, card, control, cost, recommended
    ('A', 'White page, grey cards', '#FFFFFF', '#F2F2F7', '#DEDEE3',
     'The stack flipped: cards are a step darker than the page, and controls one more step. Closest to Push and Apple\'s Fitness in light mode.', True),
    ('B', 'Grey page, darker grey cards', '#F2F2F7', '#E5E5EA', '#D1D1D6',
     'Keeps today\'s page, and the cards sit darker in it. The whole screen reads greyer, and more text tokens have to darken.', False),
    ('C', 'Warm white, warm grey cards', '#FFFFFF', '#F3F1EE', '#E2DED8',
     'A as a warm, paper-like tint instead of the cool iOS grey. The cards no longer match the system sheets and keyboard.', False),
    ('D', 'One white surface', '#FFFFFF', '#FFFFFF', '#EFEFF4',
     'No card fill: groups are separated by space and hairlines, as in iOS\'s plain lists. The segment track disappears into the page, leaving only the grey selected segment.', False),
]

FADE = 0.4  # disabled, as Button (D2)


def option_card(t, title, sub=None, state='off', disabled_style='fade'):
    sel = state == 'on'
    dis = state == 'disabled'
    bcol = t['primary'] if sel else t['border']
    lab = t['high'] if sel else t['low']
    ring = t['primary'] if sel else t['low']
    op = ''
    if dis:
        if disabled_style == 'fade':
            op = f'opacity:{FADE};'
        elif disabled_style == 'today':
            ring = t['card']
        elif disabled_style == 'border':
            ring = t['border2']
            bcol = t['border2']
    dot = f'<div style="width:10px;height:10px;border-radius:5px;background:{t["primary"]}"></div>' if sel else ''
    subtitle = f'<div style="font-size:15px;font-weight:600;color:{t["low"]};margin-top:1px">{sub}</div>' if sub else ''
    return (f'<div style="{op}min-height:55px;box-sizing:border-box;border:1px solid {bcol};border-radius:16px;'
            f'padding:14px 20px;display:flex;align-items:center;gap:10px">'
            f'<div style="flex:1"><div style="font-size:17px;font-weight:600;color:{lab}">{title}</div>{subtitle}</div>'
            f'<div style="width:20px;height:20px;box-sizing:border-box;border-radius:10px;border:2px solid {ring};'
            f'display:flex;align-items:center;justify-content:center">{dot}</div></div>')


def screen(t, disabled_style='fade', height=None):
    seg = (f'<div style="background:{t["card"]};border-radius:16px;padding:3px;display:flex">'
           f'<div style="flex:1;background:{t["control"]};border-radius:13px;padding:7px 0;text-align:center;'
           f'font-size:15px;font-weight:600;color:{t["high"]}">Info</div>'
           f'<div style="flex:1;padding:7px 0;text-align:center;font-size:15px;font-weight:600;color:{t["low"]}">History</div></div>')
    rows = ''
    for i, (w, done) in enumerate((('135 lb × 8', True), ('145 lb × 6', True), ('155 lb × 5', False))):
        sep = f'border-top:0.5px solid {t["border2"]};' if i else ''
        mark = (f'<span style="color:{t["green"]};font-weight:600">Done</span>' if done
                else f'<span style="color:{t["fgPrimary"]};font-weight:600">Log</span>')
        rows += (f'<div style="{sep}display:flex;justify-content:space-between;padding:10px 0;font-size:15px">'
                 f'<span style="color:{t["low"]}">Set {i + 1}</span><span style="color:{t["high"]};font-weight:600">{w}</span>{mark}</div>')
    card = (f'<div style="background:{t["card"]};border-radius:16px;padding:12px 15px 4px">'
            f'<div style="display:flex;justify-content:space-between;align-items:baseline">'
            f'<span style="font-size:17px;font-weight:600;color:{t["high"]}">Bench Press</span>'
            f'<span style="font-size:13px;color:{t["low"]}">Last: 150 × 5</span></div>{rows}</div>')
    field = (f'<div style="background:{t["card"]};border-radius:16px;padding:9px 15px">'
             f'<div style="font-size:13px;color:{t["low"]}">Notes</div>'
             f'<div style="font-size:15px;color:{t["high"]}">Pause on the chest</div></div>')
    opts = (option_card(t, 'Strength', 'Heavy sets, long rests', 'on', disabled_style)
            + option_card(t, 'Size', None, 'off', disabled_style)
            + option_card(t, 'Power', 'Coming soon', 'disabled', disabled_style))
    btns = (f'<div style="display:flex;gap:15px">'
            f'<div style="flex:1;height:55px;border-radius:16px;background:{t["control"]};color:{t["fgPrimary"]};'
            f'font-size:17px;font-weight:600;display:flex;align-items:center;justify-content:center">Not now</div>'
            f'<div style="flex:1;height:55px;border-radius:16px;background:{t["primary"]};color:{t["onPrimary"]};'
            f'font-size:17px;font-weight:600;display:flex;align-items:center;justify-content:center">Continue</div></div>')
    h = f'height:{height}px;overflow:hidden;' if height else ''
    return (f'<div class="phone" style="{h}background:{t["page"]};width:393px;box-sizing:border-box;padding:16px 20px 20px;'
            f'display:flex;flex-direction:column;gap:10px;font-family:-apple-system,system-ui,sans-serif">'
            f'<div style="font-size:28px;font-weight:700;color:{t["high"]};letter-spacing:-.4px">Workout</div>'
            f'{seg}{card}<div style="display:flex;flex-direction:column;gap:10px">{opts}</div>{btns}</div>')


def swatches(t):
    out = ''
    for k, n in (('page', 'page'), ('card', 'card'), ('control', 'control')):
        out += (f'<span class="sw"><i style="background:{t[k]}"></i>{n} {t[k]}</span>')
    return f'<div class="sws">{out}</div>'


def ratios(t):
    return (f'card vs page {cr(t["card"], t["page"]):.2f} · control vs card {cr(t["control"], t["card"]):.2f} · '
            f'secondary text on card {cr(t["low"], t["card"]):.1f} · outline on card {cr(t["border"], t["card"]):.1f}')


CSS = '''
.w{width:1240px;max-width:100%;color:var(--foreground);font-family:-apple-system,system-ui,sans-serif}
h1{font-size:20px;margin:0 0 2px}
.sub{color:var(--muted-foreground);font-size:13px;margin:0 0 12px;line-height:1.4}
.c{border:1px solid var(--border);border-radius:14px;padding:12px;min-width:0;margin-bottom:12px}
.q{display:flex;gap:10px;align-items:flex-start;margin-bottom:10px}
.n{font-size:26px;font-weight:800;line-height:1;color:var(--accent);min-width:22px}
h2{font-size:15px;margin:0}
.m{color:var(--muted-foreground);font-size:12.5px;margin:3px 0 0;line-height:1.35}
.tiles{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
.tiles.two{grid-template-columns:repeat(4,minmax(0,1fr))}
.tile{min-width:0;border:1px solid var(--border);border-radius:10px;padding:7px;display:flex;flex-direction:column;gap:5px}
.tile.ref{border-style:dashed}
.tn{font-size:13px;display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.tn b{font-size:15px}
.chip{font-size:10.5px;font-weight:700;padding:1px 6px;border-radius:99px;background:var(--accent);color:#fff;white-space:nowrap}
.as{font-size:10.5px;font-weight:700;padding:1px 6px;border-radius:99px;border:1px solid var(--border);color:var(--muted-foreground);white-space:nowrap}
.cost{font-size:11.5px;color:var(--muted-foreground);line-height:1.35}
.num{font-size:10.5px;color:var(--muted-foreground);font-variant-numeric:tabular-nums;line-height:1.35}
.zw{overflow:hidden;border-radius:10px}
.z{zoom:.58}
.sws{display:flex;flex-wrap:wrap;gap:4px 8px;font-size:10.5px;color:var(--muted-foreground)}
.sw{display:inline-flex;align-items:center;gap:3px;white-space:nowrap}
.sw i{display:inline-block;width:10px;height:10px;border-radius:3px;box-shadow:0 0 0 1px rgba(128,128,128,.5)}
.go{font:inherit;font-size:14px;font-weight:600;padding:8px 14px;border-radius:10px;border:0;background:var(--accent);color:#fff;cursor:pointer}
code{font-size:11.5px}
@media (max-width:1100px){.tiles{grid-template-columns:repeat(3,minmax(0,1fr))}.tiles.two{grid-template-columns:repeat(2,minmax(0,1fr))}.z{zoom:.42}}
@media (max-width:700px){.z{zoom:.42}}
'''


def page(title, sub, body):
    return (f'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">'
            f'<title>{title}</title><style>{CSS}</style></head><body><div class="w"><h1>{title}</h1>'
            f'<p class="sub">{sub}</p>{body}</div></body></html>')


H = 612  # fragment height, pt

# ---------------------------------------------------------------- page 1
tiles = [f'<div class="tile ref"><div class="tn"><span class="as">today</span><span>Grey page, white cards</span></div>'
         f'<div class="zw"><div class="z">{screen(LIGHT, "today", H)}</div></div>{swatches(LIGHT)}'
         f'<div class="num">{ratios(LIGHT)}</div><div class="cost">The cards are lighter than the page, which is what you don\'t like.</div></div>']
for letter, name, pg, cd, ctl, cost, rec in OPTIONS:
    t, changes = light_option(pg, cd, ctl)
    chip = '<span class="chip">Recommended</span>' if rec else ''
    ch = ('Text darkened to keep 4.5:1: ' + ', '.join(changes)) if changes else 'No text colour changes.'
    tiles.append(f'<div class="tile"><div class="tn"><b>{letter}</b><span>{name}</span>{chip}</div>'
                 f'<div class="zw"><div class="z">{screen(t, "fade", H)}</div></div>{swatches(t)}'
                 f'<div class="num">{ratios(t)}<br>{ch}</div><div class="cost">{cost}</div></div>')

c1 = (f'<section class="c"><div class="q"><span class="n">1</span><div><h2>Which surfaces should Light use?</h2>'
      f'<p class="m">Dark stays as it is. Every tile uses the same screen and the same tokens; only page, card and control change, '
      f'plus any text colour the new card needs darkened. Drawn with 2A\'s disabled option (Power).</p></div></div>'
      f'<div class="tiles">{"".join(tiles)}</div></section>')

p1 = page('Light theme, second stab · 1 of 2',
          'Drawn from the theme tokens at real proportions (zoomed out). Reply with letters once you have seen both pages.',
          c1)

# ---------------------------------------------------------------- page 2
rec = OPTIONS[0]
tA, _ = light_option(rec[2], rec[3], rec[4])


def opts_only(t, style):
    return (f'<div style="background:{t["page"]};padding:14px;width:393px;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;'
            f'font-family:-apple-system,system-ui,sans-serif">'
            + option_card(t, 'Size', None, 'off', style)
            + option_card(t, 'Power', 'Coming soon', 'disabled', style) + '</div>')


def dis_tile(letter, name, style, cost, rec=False, ref=False):
    chip = '<span class="chip">Recommended</span>' if rec else ''
    head = f'<span class="as">today</span><span>{name}</span>' if ref else f'<b>{letter}</b><span>{name}</span>{chip}'
    cls = 'tile ref' if ref else 'tile'
    return (f'<div class="{cls}"><div class="tn">{head}</div>'
            f'<div class="zw"><div class="z" style="zoom:.7">{opts_only(tA, style)}</div></div>'
            f'<div class="zw"><div class="z" style="zoom:.7">{opts_only(DARK, style)}</div></div>'
            f'<div class="cost">{cost}</div></div>')


c2 = (f'<section class="c"><div class="q"><span class="n">2</span><div><h2>What does a disabled option look like?</h2>'
      f'<p class="m">Top: Light on 1A. Bottom: Dark. "Size" is a normal unselected option, for comparison. The same applies to checkboxes.</p></div></div>'
      f'<div class="tiles two">'
      + dis_tile('', 'Ring in the card colour', 'today',
                 'The ring takes the card fill, so on a light page it disappears. In Dark it shows only faintly.', ref=True)
      + dis_tile('A', 'The whole option fades', 'fade',
                 'Same colours as an enabled option at 40 % opacity, like a disabled Button. Border, title, subtitle and ring all fade together.', rec=True)
      + dis_tile('B', 'Lighter outline and ring, no fade', 'border',
                 'The border and the ring take the light outline colour (<code>borderSecondary</code>), and the text stays as it is. Reads as "not selectable", but the label stays at full strength.')
      + '</div></section>')

picks = '''<section class="c"><div class="q"><span class="n">→</span><div><h2>Your picks</h2>
<p class="m">Reply with letters, for example <code>1A 2A</code>, plus notes.</p></div></div>
<button class="go" data-hermes-send="Light theme board: go with the recommendations (1A 2A).">Go with the recommendations (1A 2A)</button></section>'''

p2 = page('Light theme, second stab · 2 of 2', 'The disabled option.', c2 + picks)

for name, html in (('01-surfaces.html', p1), ('02-disabled.html', p2)):
    with open(os.path.join(HERE, name), 'w') as f:
        f.write(html)
    print(name, len(html) // 1024, 'KB')
for letter, name, pg, cd, ctl, *_ in OPTIONS:
    t, ch = light_option(pg, cd, ctl)
    print(letter, ratios(t), ch)
