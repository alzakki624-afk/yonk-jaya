"""Read every supplied document/data/archive; never alter originals."""
from pathlib import Path
import zipfile, json, hashlib, csv, io, re
from collections import Counter
from xml.etree import ElementTree as ET
import fitz
from PIL import Image, ImageOps, ImageDraw
import openpyxl

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'Dokumen Capstone'
OUT = ROOT / '.work' / 'source-audit'
OUT.mkdir(parents=True, exist_ok=True)
inventory, profiles, docs, images = [], {}, {}, []
ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}

def read_file(name, data):
    ext = Path(name).suffix.lower()
    row = {'path': name, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(), 'type': ext}
    inventory.append(row)
    key = re.sub(r'[^\w.-]+', '_', name)[-160:]
    if ext == '.zip':
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            row['entries'] = len(z.infolist())
            for item in z.infolist():
                if not item.is_dir(): read_file(name + '::' + item.filename, z.read(item))
    elif ext == '.docx':
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            text = []
            for entry in z.namelist():
                if entry.startswith('word/') and entry.endswith('.xml'):
                    tree = ET.fromstring(z.read(entry))
                    for p in tree.findall('.//w:p', ns):
                        value = ''.join(p.itertext()) if False else ''.join(n.text or '' for n in p.findall('.//w:t',ns))
                        if value: text.append(value)
                elif entry.startswith('word/media/'):
                    read_file(name+'::'+entry, z.read(entry))
            docs[name] = '\n'.join(text)
            (OUT / (key+'.txt')).write_text(docs[name],encoding='utf-8')
    elif ext == '.pdf':
        d = fitz.open(stream=data, filetype='pdf')
        docs[name] = '\n'.join(f'PAGE {i+1}\n{page.get_text()}' for i,page in enumerate(d))
        row['pages'] = len(d)
        (OUT / (key+'.txt')).write_text(docs[name],encoding='utf-8')
        for i,page in enumerate(d):
            p = OUT / f'{key}-page-{i+1}.png'
            page.get_pixmap(matrix=fitz.Matrix(1.4,1.4)).save(p)
            images.append((name+f' page {i+1}',str(p)))
    elif ext == '.xlsx':
        wb = openpyxl.load_workbook(io.BytesIO(data),data_only=True,read_only=True)
        profiles[name] = {}
        for sheet in wb:
            rows = [list(r) for r in sheet.iter_rows(values_only=True)]
            profiles[name][sheet.title] = {'rows': len(rows), 'columns': sheet.max_column, 'sample': rows[:8], 'nonempty': sum(v is not None for r in rows for v in r)}
            (OUT / (key+'_'+re.sub(r'[^\w.-]+','_',sheet.title)+'.json')).write_text(json.dumps(rows,default=str,ensure_ascii=False),encoding='utf-8')
            if len(rows)<500: docs[name+'::'+sheet.title] = '\n'.join(' | '.join(str(v) for v in r if v is not None) for r in rows)
        wb.close()
    elif ext == '.csv':
        text = data.decode('utf-8-sig',errors='replace')
        rows = list(csv.DictReader(io.StringIO(text)))
        columns = list(rows[0]) if rows else []
        profile = {'rows':len(rows), 'columns':columns, 'sample':rows[:2], 'duplicate_rows':len(rows)-len({tuple(r.items()) for r in rows}), 'fields':{}}
        for c in columns:
            vals=[r[c] for r in rows]
            counts=Counter(vals)
            profile['fields'][c]={'empty':counts.get('',0),'unique':len(counts),'top':counts.most_common(4)}
            try:
                nums=[float(v) for v in vals if v]
                if nums: profile['fields'][c].update(min=min(nums),max=max(nums),sum=sum(nums),negative=sum(v<0 for v in nums))
            except (ValueError, TypeError): pass
        profiles[name]=profile
    elif ext == '.ipynb':
        notebook=json.loads(data)
        docs[name]='\n\n'.join('CELL '+c['cell_type']+'\n'+''.join(c.get('source',[]))+'\n'+ '\n'.join(''.join(o.get('text',[])) or ''.join(o.get('data',{}).get('text/plain',[])) for o in c.get('outputs',[])) for c in notebook['cells'])
        (OUT / (key+'.txt')).write_text(docs[name],encoding='utf-8')
    elif ext in ['.png','.jpg','.jpeg','.webp']:
        try:
            im=Image.open(io.BytesIO(data)); row['dimensions']=im.size
            p=OUT/(key+ext); p.write_bytes(data);images.append((name,str(p)))
        except Exception as e: row['error']=str(e)
    elif ext in ['.sql','.md','.txt']:
        docs[name]=data.decode('utf-8-sig',errors='replace')
        (OUT / (key+'.txt')).write_text(docs[name],encoding='utf-8')
    else:
        row['read_bytes']=True

for p in sorted(SOURCE.rglob('*')):
    if p.is_file(): read_file(str(p.relative_to(SOURCE)),p.read_bytes())
(OUT/'inventory.json').write_text(json.dumps(inventory,ensure_ascii=False,indent=2),encoding='utf-8')
(OUT/'profiles.json').write_text(json.dumps(profiles,ensure_ascii=False,indent=2,default=str),encoding='utf-8')
(OUT/'documents.json').write_text(json.dumps(docs,ensure_ascii=False,indent=2),encoding='utf-8')
(OUT/'images.json').write_text(json.dumps(images,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'files_including_archive_entries':len(inventory),'documents':len(docs),'datasets':len(profiles),'images':len(images)},indent=2))
