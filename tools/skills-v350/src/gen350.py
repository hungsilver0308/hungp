import json,sys
allr=json.load(open('/home/claude/work/audit/htz-all.json'))
old=json.load(open('/home/claude/full/tools/skills-v349/native150.json'))
sprmeta=json.load(open('/home/claude/work/audit/pack/sprmeta.json'))
JX=json.load(open('/home/claude/work/audit/JX.json'))
adv_m=set(json.load(open('/tmp/claude-0/advm.json')))
EXCLUDE={128,357,359,341,342,336,165,1073}
def lvconv(sid,n):
  out=[]
  for i,l in enumerate(n['lv']):
    if not l: out.append(out[-1] if out else {'num':1,'form':n.get('form',1),'p1':0,'p2':0,'wait':0,'ev':{},'evLevel':0});continue
    level=i+1;on=dict(l['on'] or {});re_=n['rowEv']
    rowOn={'start':re_['start']>0,'fly':re_['fly']>0,'collide':re_['col']>0,'vanish':re_['van']>0}
    el=l['el'];evl=level if el==-1 else el;ev={}
    for k in ('start','fly','collide','vanish'):
      if on.get(k,rowOn[k]) and l['ev'][k]>0 and evl>0: ev[k]=l['ev'][k]
    ov={a[0]:a[1] for a in l['missle']}
    e={'num':l['num'],'form':l['form'],'p1':l['p1'],'p2':l['p2'],'wait':l['wait'],'ev':ev,'evLevel':evl}
    if 16 in ov:e['spd']=ov[16]
    if 17 in ov:e['life']=ov[17]
    out.append(e)
  return out
nodes=dict(old['nodes'])
pre={};assets={}
def prekey(path):
  if not path: return None
  m=sprmeta.get(path)
  if not m: return None
  k='p'+m['file'][:10]
  if k not in pre: pre[k]=sprite(m,m['count'],1,1);assets[pre[k]['f']]=[m['w'],m['h']]
  return k
def sprite(m,total,dirs,interval):
  dirs=max(1,dirs);fpd=max(1,total//dirs) if total>=dirs else max(1,m['count']//dirs)
  if m['count']//dirs>=1 and m['count']<total: fpd=min(fpd,m['count']//dirs)
  rects=[];cnt=m['count']
  for k in range(fpd*dirs): rects+=m['rects'][k%cnt]
  return {'f':'fx/htz-v313/'+m['file'],'n':fpd,'d':dirs,'ms':max(1,interval)*1000/18,'rects':rects,'blend':'screen' if m['screen'] else 'source-over'}
for sid,n in allr['nodes'].items():
  if not n: continue
  e={'id':int(sid),'style':n['style'],'base':n['base'],'child':n['child'],'childLvl':n['childLvl'],'gen':n['gen'],'genData':n['genData'],'flyT':n['rowEv']['flyT'],'lv':lvconv(sid,n)}
  k=prekey(n['pre'])
  if k: e['pre']=k
  if sid in nodes: nodes[sid]['pre']=k if k else nodes[sid].get('pre')
  else: nodes[sid]=e
missiles=dict(old['missiles'])
for mid,m in allr['mis'].items():
  if not m: continue
  rec={'mk':m['m_eMoveKind'],'spd':m['m_nSpeed'],'life':m['m_nLifeTime'],'colVan':m['m_byCollideVanish']}
  if 'htz-'+mid not in adv_m:
    fx={};names={1:'fly',2:'hit',3:'van',5:'flyb',6:'hitb',7:'vanb'}
    for i,x in enumerate(m['res']):
      if i in names and x['AnimFileName']:
        sm=sprmeta.get(x['AnimFileName'])
        if sm: fx[names[i]]=sprite(sm,x['nTotalFrame'],x['nDir'],x['nInterval']);assets[fx[names[i]]['f']]=[sm['w'],sm['h']]
    if fx:
      fx['spd']=m['m_nSpeed']*18;fx['life']=m['m_nLifeTime']/18;fx['mk']=m['m_eMoveKind'];rec['fx']=fx
  missiles[mid]=rec
# legacy roots: tier<=90 attack skills routed through the native engine
legacy=[]
for fa in JX['factions']:
  for i in fa.get('skills',[]):
    s=JX['skills'].get(str(i))
    if not s or not s.get('enemy') or i in EXCLUDE: continue
    n=nodes.get(str(i))
    if n and n['style'] in (0,1): legacy.append(i)
roots=sorted(set(old['roots'])|{1069,1070,1071,1078,1079})
out={'source':'play.htz.vn client: Skills.txt, Missles.txt, skill-level scripts (levels 1-25) and SPR art','roots':roots,'legacy':legacy,'nodes':nodes,'missiles':missiles,'pre':pre}
json.dump(out,open('/home/claude/full/tools/skills-v350/native.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(assets,open('/home/claude/full/tools/skills-v350/assets.json','w'))
print('nodes',len(nodes),'missiles',len(missiles),'legacy',len(legacy),'roots',len(roots),'pre',len(pre),'size',len(json.dumps(out,separators=(',',':'))))
