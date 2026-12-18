# QFX identity v3 — "Slash" system
F='../fonts/'
UR={'arabic':'U+0600-06FF,U+0750-077F,U+0870-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FEFC','latin':'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212,U+2215,U+FEFF,U+FFFD'}
def _ff(fam,pkg,sub,ws): return ''.join(f"@font-face{{font-family:{fam};src:url({F}{pkg}-{sub}-{w}-normal.woff2);font-weight:{w};unicode-range:{UR.get(sub,'U+0000-FFFF')}}}" for w in ws)
FONTS=_ff('Alx','readex-pro','arabic',(400,500,600,700))+_ff('Alx','readex-pro','latin',(400,500,600,700))+_ff('Plex','ibm-plex-sans-arabic','arabic',(400,500,600,700))+_ff('Sora','sora','latin',(400,600,700,800))
C=dict(bg='#0B0B0D',surf='#151519',surf2='#1C1C21',line='#2C2C33',silver='#E9E9EC',muted='#8D8D96',gold='#F5CF6E',gold2='#D9A93F',gold3='#A8791F',green='#3DDC97',red='#FF5D5D')
ANG=45  # logo slash angle
CSS=f'''{FONTS}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{background:{C['bg']}}}
.s{{position:relative;width:1080px;height:1440px;overflow:hidden;background:{C['bg']};color:{C['silver']};font-family:Plex,Sora,sans-serif}}
.grain{{position:absolute;inset:0;opacity:.07;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/></filter><rect width='200' height='200' filter='url(%23n)'/></svg>")}}
.vig{{position:absolute;inset:0;background:radial-gradient(ellipse 900px 700px at 80% 0%,rgba(245,207,110,.07),transparent 70%)}}
.in{{position:absolute;inset:0;padding:64px 72px 56px;display:flex;flex-direction:column}}
.top{{display:flex;align-items:center;justify-content:space-between}}
.logo{{height:64px}}
.tag{{display:flex;align-items:center;gap:12px;font-family:Sora;font-weight:700;font-size:18px;letter-spacing:5px;color:{C['silver']}}}
.sl{{display:inline-block;width:18px;height:30px;background:linear-gradient(180deg,#FBE3A0,{C['gold']} 45%,{C['gold2']});transform:skewX(-{ANG-10}deg)}}
.sl.s2{{width:10px;opacity:.55}}
.kick{{display:flex;align-items:center;gap:14px;font-family:Alx,Sora;font-weight:600;font-size:28px;color:{C['gold']}}}
.h1{{font-family:Alx,Sora;font-weight:800;font-size:92px;line-height:1.12;letter-spacing:-1px;color:{C['silver']}}}
.h2{{font-family:Alx,Sora;font-weight:700;font-size:58px;line-height:1.2}}
.met{{background:linear-gradient(180deg,#FFFFFF 0%,#E9E9EC 45%,#A9A9B1 100%);-webkit-background-clip:text;background-clip:text;color:transparent}}
.g{{background:linear-gradient(180deg,#FBE3A0,{C['gold']} 45%,{C['gold2']});-webkit-background-clip:text;background-clip:text;color:transparent}}
.lead{{font-size:30px;line-height:1.6;color:{C['muted']}}}
.num{{font-family:Sora;font-weight:700;direction:ltr;unicode-bidi:isolate}}
.card{{background:{C['surf']};border:1px solid {C['line']};border-radius:6px}}
.hair{{height:1px;background:{C['line']}}}
.gline{{height:2px;background:linear-gradient(90deg,{C['gold']},transparent)}}
.badge{{display:inline-flex;align-items:center;justify-content:center;font-family:Sora;font-weight:800;color:#120D02;background:linear-gradient(180deg,#FBE3A0,{C['gold']} 50%,{C['gold2']});clip-path:polygon(18% 0,100% 0,82% 100%,0 100%)}}
.btn{{display:inline-flex;align-items:center;gap:16px;font-family:Alx,Sora;font-weight:700;font-size:32px;color:#120D02;padding:20px 52px;background:linear-gradient(180deg,#FBE3A0,{C['gold']} 50%,{C['gold2']});clip-path:polygon(4% 0,100% 0,96% 100%,0 100%)}}
.ghost{{display:inline-flex;align-items:center;gap:14px;font-family:Alx,Sora;font-weight:600;font-size:28px;color:{C['silver']};padding:16px 40px;border:1px solid {C['gold']};}}
.foot{{margin-top:auto;display:flex;align-items:center;justify-content:space-between;font-size:19px;color:{C['muted']}}}
.foot .h{{font-family:Sora;font-weight:600;color:{C['silver']};letter-spacing:1px}}
.photo{{position:absolute;background-size:cover;background-position:center;filter:grayscale(1) contrast(1.15) brightness(.78)}}
.tint{{position:absolute;mix-blend-mode:color;background:#C9962E;opacity:.55}}
.up{{color:{C['green']}}} .dn{{color:{C['red']}}}
'''
SLASHES='<div style="position:absolute;left:-120px;bottom:-60px;width:420px;height:420px;pointer-events:none">'+''.join(f'<div style="position:absolute;left:{i*70}px;bottom:0;width:{38-i*8}px;height:{420-i*90}px;background:linear-gradient(180deg,#FBE3A0,#F5CF6E 45%,#D9A93F);opacity:{.9-i*.25};transform:skewX(-35deg);transform-origin:bottom"></div>' for i in range(3))+'</div>'
def page(body,tag='',extra_bg='',slashes=True,foot_note='محتوى تعليمي · التداول ينطوي على مخاطر'):
    return f'''<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>{CSS}</style></head><body><div class="s"><div class="vig"></div>{extra_bg}{SLASHES if slashes else ''}<div class="grain"></div>
<div class="in"><div class="top"><img class="logo" src="../qfx-logo.png"><div class="tag" dir="ltr"><span class="sl"></span><span class="sl s2"></span>{tag}</div></div>{body}
<div class="foot" style="{'padding-left:250px' if slashes else ''}"><span>{foot_note}</span><span class="h" dir="ltr">@qfx1group</span></div></div></div></body></html>'''
def photo(img,css,clip='polygon(22% 0,100% 0,78% 100%,0 100%)'):
    return f'<div style="position:absolute;{css};clip-path:{clip};overflow:hidden"><div class="photo" style="inset:0;background-image:url(../img/{img}.jpg)"></div><div class="tint" style="inset:0"></div><div style="position:absolute;inset:0;background:linear-gradient(180deg,transparent 40%,rgba(11,11,13,.85))"></div></div>'
