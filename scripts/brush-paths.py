# Writes components/brand/brush.ts from the brush SVGs in reference/.
# Usage: python3 scripts/brush-paths.py reference components/brand/brush.ts
import re,sys,json
ref,out=sys.argv[1],sys.argv[2]
def paths(f):
    s=open(f"{ref}/{f}").read()
    return re.findall(r'<path(?: class="([^"]+)")? d="([^"]+)"',s)
def num(t):
    # t is in tenths of a unit
    v=('%.1f'%(t/10)).rstrip('0').rstrip('.')
    if v in('-0',''): v='0'
    if v.startswith('0.'): v=v[1:]
    elif v.startswith('-0.'): v='-'+v[2:]
    return v
def pair(x,y):
    a,b=num(x),num(y)
    return a+('' if b.startswith('-') or (b.startswith('.') and '.' in a) else ' ')+b
def compact(d):
    # Polylines only (M, L, Z). Rewritten relative, to a tenth of a unit (under half a pixel at
    # every size used), so the numbers stay short.
    out=[];cx=cy=0;sx=sy=0;last=''
    for cmd,body in re.findall(r'([MLZ])([^MLZ]*)',d):
        if cmd=='Z':
            out.append('z');cx,cy=sx,sy;last='z';continue
        nums=[round(float(n)*10) for n in re.findall(r'-?\d+(?:\.\d+)?',body)]
        for i in range(0,len(nums),2):
            x,y=nums[i],nums[i+1]
            if cmd=='M' and i==0:
                out.append('M'+pair(x,y));sx,sy=x,y;last='M'
            else:
                seg=pair(x-cx,y-cy)
                if last=='l':
                    out.append(('' if seg[0]=='-' or (seg[0]=='.' and '.' in out[-1].split(' ')[-1].split('-')[-1]) else ' ')+seg)
                else:
                    out.append('l'+seg);last='l'
            cx,cy=x,y
        if cmd=='Z': last='z'
    r=''.join(out)
    return r
u1=paths("brush-underline-1.svg"); u2=paths("brush-underline-2.svg")
ring=dict((c,d) for c,d in paths("brush-ring.svg"))
wipe=dict((c,d) for c,d in paths("brush-wipe-passes.svg"))
assert len(u1)==1 and len(u2)==1 and len(ring)==3 and len(wipe)==3
o=["/**"," * Brush-stroke shapes, generated from reference/brush-*.svg by scripts/brush-paths.py.",
" * Filled shapes made of overlapping bristle streaks: paint them with the default nonzero fill rule,"," * since evenodd would punch holes where the streaks overlap."," */"]
o.append("/** Underlines, viewBox 0 0 600 48: a solid landing on the left breaking into dry streaks on the right. */")
o.append(f"export const BRUSH_UNDERLINES = [{json.dumps(compact(u1[0][1]))}, {json.dumps(compact(u2[0][1]))}] as const;")
o.append("/** Three arcs of a radius-100 circle centred in a 240 box, clockwise from the upper left. */")
o.append(f"export const BRUSH_RING = [{', '.join(json.dumps(compact(ring[k])) for k in ('a1','a2','a3'))}] as const;")
o.append("/** Three wide passes in a 1000 by 600 box, stretched to the screen. Pass 2 runs right to left. */")
o.append(f"export const BRUSH_PASSES = [{', '.join(json.dumps(compact(wipe[k])) for k in ('p1','p2','p3'))}] as const;")
open(out,"w").write("\n".join(o)+"\n")
