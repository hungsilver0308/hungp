"""Read original map scene records and SPR frame origins for reproducible QA.

Input: downloaded source map.pak, paks.idx metadata, MapList.ini and descriptors.
No published image is retouched: rendering reconstructs ground/cover/object layers
from authored records and original palette sprites.
"""
import argparse,base64,json,struct,math
from pathlib import Path

def hash_name(name):
    value=0
    for i,c in enumerate(name.lower()):
        if c>127:c-=256
        value=(value+(i+1)*c)&0xffffffff
        value=((value%0x8000000b)*0xffffffef)&0xffffffff
    return value^0x12345678

def nrv(src,size):
    pos=0;bits=0;out=bytearray();last=1
    def bit():
        nonlocal bits,pos
        if bits&127:bits*=2
        else:bits=src[pos]*2+1;pos+=1
        return (bits>>8)&1
    while True:
        while bit():out.append(src[pos]);pos+=1
        off=1
        while True:
            off=off*2+bit()
            if bit():break
        if off==2:off=last
        else:
            off=(off-3)*256+src[pos];pos+=1
            if off==0xffffffff:break
            off+=1;last=off
        length=bit()*2+bit()
        if length==0:
            length=1
            while True:
                length=length*2+bit()
                if bit():break
            length+=2
        length+=off>0xd00
        for _ in range(length+1):out.append(out[-off])
        if len(out)>size:raise ValueError('NRV overflow')
    if len(out)!=size:raise ValueError('NRV size mismatch')
    return bytes(out)

def unpack(data,entry):
    raw=data[entry['offset']:entry['offset']+entry['packed']]
    if entry['flag']==0:return raw
    if entry['flag']in(1,32):return nrv(raw,entry['size'])
    if entry['flag']==17 and raw[:4]==b'SPR\0':
        count,colors=struct.unpack_from('<HH',raw,12);table=32+colors*3;pos=table+count*8;frames=[]
        for i in range(count):
            packed,size=struct.unpack_from('<II',raw,table+i*8)
            if size&0x80000000:
                frame=raw[pos:pos+packed]
                if len(frame)!=(0x100000000-size):raise ValueError('Raw segmented frame size mismatch')
            else:frame=nrv(raw[pos:pos+packed],size)if packed!=size else raw[pos:pos+packed]
            frames.append(frame);pos+=packed
        offset=0;rows=[]
        for frame in frames:rows.append(struct.pack('<II',offset,len(frame)));offset+=len(frame)
        result=raw[:table]+b''.join(rows)+b''.join(frames)
        if len(result)!=entry['size']:raise ValueError('Segmented SPR size mismatch')
        return result
    raise ValueError('Unsupported source packing '+str(entry['flag']))

def index_rows(data):
    return {row[0]:dict(id=row[0],offset=row[1],size=row[2],packed=row[3]&0xffffff,flag=row[3]>>24)
            for row in struct.iter_unpack('<4I',data)}

def plan(root,selected):
    pak=(root/'map.pak').read_bytes();count,offset=struct.unpack_from('<II',pak,4)
    entries=index_rows(pak[offset:offset+count*16]);names={};plans=root/'scene-plans';plans.mkdir(exist_ok=True)
    descriptors=json.loads((root/'all-native-descriptors.json').read_text(encoding='utf-8'))
    for m in descriptors:
        if selected and m['id']not in selected:continue
        left,top,right,bottom=m['rect'];base=bytes.fromhex(m['baseHex']);tiles=[];covers=[];objects=[];missing=[]
        def resource(name):
            name=name.split(b'\0')[0];id=hash_name(name);names[id]=dict(id=id,name=name.decode('gbk'),nameHex=name.hex());return id
        for ry in range(top,bottom+1):
            for rx in range(left,right+1):
                key=hash_name(base+f'\\v_{ry:03}\\{rx:03}_Region_C.dat'.encode());entry=entries.get(key)
                if not entry:continue
                data=unpack(pak,entry)
                if len(data)<52:raise ValueError('Short region '+str(key))
                if struct.unpack_from('<I',data,8)[0]!=2048:missing.append([rx-left,ry-top])
                ground_offset=52+struct.unpack_from('<I',data,36)[0];ground_len=struct.unpack_from('<I',data,40)[0]
                ground=data[ground_offset:ground_offset+ground_len]
                if len(ground)>=12:
                    nt,nc,_=struct.unpack_from('<3I',ground);p=12
                    for _ in range(nt):
                        x,y,frame,length=struct.unpack_from('<4H',ground,p);name=ground[p+8:p+8+length];p+=8+length
                        tiles.append([resource(name),frame,(rx-left)*512+x*32,(ry-top)*512+y*32])
                    for i in range(nc):
                        r=ground[p+i*146:p+(i+1)*146];x,y=struct.unpack_from('<2i',r);frame=struct.unpack_from('<H',r,140)[0]
                        covers.append([resource(r[8:136]),frame,x-left*512,y/2-top*512])
                object_offset=52+struct.unpack_from('<I',data,44)[0];object_len=struct.unpack_from('<I',data,48)[0]
                body=data[object_offset:object_offset+object_len]
                if len(body)<16:continue
                for i in range(struct.unpack_from('<I',body)[0]):
                    r=body[16+i*228:16+(i+1)*228];v=struct.unpack_from('<14i',r);points=[v[p:p+3]for p in[1,4,7,10]if v[p]or v[p+1]]
                    if not points:continue
                    xs=[p[0]-left*512 for p in points];ys=[p[1]/2-p[2]*math.sqrt(3)/2-top*512 for p in points]
                    frame=struct.unpack_from('<H',r,188)[0];depth=max(p[1]for p in points)
                    anchor=struct.unpack_from('<3i',r,196)
                    objects.append([resource(r[56:184]),frame,min(xs),min(ys),max(xs),max(ys),depth,v[0],anchor[0]-left*512,anchor[1]/2-anchor[2]*math.sqrt(3)/2-top*512,v[1]-left*512,v[2]/2-v[3]*math.sqrt(3)/2-top*512,max(p[2] for p in points)-min(p[2] for p in points),[[v[j]-left*512,v[j+1]/2-v[j+2]*math.sqrt(3)/2-top*512,v[j+1]/2-top*512] for j in [1,4,7,10]]])
        scene=dict(id=m['id'],rect=m['rect'],width=m['game'][0],height=m['game'][1],tiles=tiles,covers=covers,objects=objects,missingObstacleRegions=missing)
        target=plans/f'{m["id"]}.json';temp=target.with_suffix('.tmp');temp.write_text(json.dumps(scene,separators=(',',':')),encoding='utf-8');temp.replace(target)
        print('PLAN',m['id'],len(tiles),len(covers),len(objects),flush=True)
    packs=json.loads((root/'packs.json').read_text(encoding='utf-8'));indices=[]
    for pack in packs:
        head=base64.b64decode(pack['ranges'][0]['bytes']);count=struct.unpack_from('<I',head,4)[0]
        idx=next((base64.b64decode(r['bytes'])for r in pack['ranges']if r['off']>0),b'')
        if len(idx)==count*16:indices.append((pack['name'],index_rows(idx)))
    for id,item in names.items():
        item['hits']=[dict(pack=name,**index[id])for name,index in indices if id in index]
    (root/'scene-resources.json').write_text(json.dumps(list(names.values()),ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    print('RESOURCES',len(names),'missing',sum(not n['hits']for n in names.values()),flush=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('sources',type=Path);parser.add_argument('--maps',nargs='*',type=int);args=parser.parse_args();plan(args.sources,set(args.maps or []))
