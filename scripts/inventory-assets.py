"""Inspect original bytes; no media decoding/re-encoding or modification is performed."""
import hashlib, io, json, pathlib, struct
ROOT = pathlib.Path(__file__).resolve().parents[1]

def glb_info(path):
    data = path.read_bytes()
    magic, version, length = struct.unpack_from('<4sII', data)
    assert magic == b'glTF' and version == 2 and length == len(data)
    offset, doc, binary = 12, None, b''
    while offset < len(data):
        size, kind = struct.unpack_from('<II', data, offset); offset += 8
        chunk = data[offset:offset+size]; offset += size
        if kind == 0x4E4F534A: doc = json.loads(chunk)
        if kind == 0x004E4942: binary = chunk
    nodes = doc.get('nodes', [])
    parents = {child:i for i,n in enumerate(nodes) for child in n.get('children', [])}
    joint_ids = set(j for s in doc.get('skins', []) for j in s.get('joints', []))
    targets = set(c['target']['node'] for a in doc.get('animations', []) for c in a['channels'] if 'node' in c['target'])
    def values(accessor_index):
        a = doc['accessors'][accessor_index]; v = doc['bufferViews'][a['bufferView']]
        assert a['componentType'] == 5126 and a['type'] == 'SCALAR'
        start = v.get('byteOffset',0)+a.get('byteOffset',0); stride = v.get('byteStride',4)
        return [struct.unpack_from('<f',binary,start+i*stride)[0] for i in range(a['count'])]
    clips=[]
    for index,a in enumerate(doc.get('animations', [])):
        times=[t for s in a['samplers'] for t in values(s['input'])]
        clips.append({'index':index,'name':a.get('name'), 'startSeconds':min(times),'endSeconds':max(times),'durationSeconds':max(times)-min(times),'channels':len(a['channels']),'targetNodeIndices':sorted(set(c['target']['node'] for c in a['channels'] if 'node' in c['target']))})
    images=[]
    for i,image in enumerate(doc.get('images', [])):
        item={'index':i,**image}
        if 'bufferView' in image:
            view=doc['bufferViews'][image['bufferView']];start=view.get('byteOffset',0);blob=binary[start:start+view['byteLength']]
            item.update(embeddedBytes=len(blob),sha256=hashlib.sha256(blob).hexdigest())
            try:
                from PIL import Image
                with Image.open(io.BytesIO(blob)) as im:item.update(width=im.width,height=im.height,format=im.format)
            except ImportError:pass
        images.append(item)
    return {'file':str(path.relative_to(ROOT)), 'assetMetadata':doc.get('asset',{}),'meshCount':len(doc.get('meshes',[])), 'skins':doc.get('skins',[]),'nodes':[{'index':i,'name':n.get('name'),'parent':parents.get(i),'children':n.get('children',[]),'skinJoint':i in joint_ids,'animationTarget':i in targets,**{k:n[k] for k in ['mesh','skin','translation','rotation','scale','matrix'] if k in n}} for i,n in enumerate(nodes)],'animations':clips,'images':images,'externalURIs':[x['uri'] for kind in ['buffers','images'] for x in doc.get(kind,[]) if 'uri' in x and not x['uri'].startswith('data:')],'extensionsRequired':doc.get('extensionsRequired',[])}

files=[];models=[]
for path in sorted((ROOT/'assets').rglob('*')):
    if not path.is_file():continue
    blob=path.read_bytes();entry={'path':str(path.relative_to(ROOT)),'bytes':len(blob),'sha256':hashlib.sha256(blob).hexdigest()}
    if path.suffix=='.glb':models.append(glb_info(path))
    if path.suffix.lower() in ['.png','.jpg','.jpeg']:
        try:
            from PIL import Image
            with Image.open(path) as im:entry.update(width=im.width,height=im.height,format=im.format)
        except ImportError:pass
    if path.suffix=='.woff2':entry['magicHex']=blob[:4].hex()
    files.append(entry)
(ROOT/'docs').mkdir(exist_ok=True)
(ROOT/'docs/ASSET_MANIFEST.json').write_text(json.dumps(files,indent=2)+'\n')
(ROOT/'docs/GLB_INVENTORY.json').write_text(json.dumps(models,indent=2)+'\n')
print('Inventoried',len(files),'asset files and',len(models),'GLBs')
for m in models:print(m['file'], 'meshes',m['meshCount'],'skin joints',[len(s['joints']) for s in m['skins']],'clips',[(a['name'],a['durationSeconds']) for a in m['animations']],'external',m['externalURIs'])
