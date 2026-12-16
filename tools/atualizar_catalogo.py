"""Atualiza catalogo.js com os episódios das playlists do YouTube.
Lê as playlists do config.js e do painel (Firestore, doc config/osen-app).
Roda sozinho pelo GitHub Actions a cada 3 horas."""
import json, re, urllib.request, xml.etree.ElementTree as ET

UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36', 'Accept-Language': 'pt-BR,pt;q=0.9'}
def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read().decode('utf-8', 'replace')

cfg = open('config.js', encoding='utf-8').read()
links = re.findall(r'list=([\w-]+)', cfg)
m = re.search(r'projectId: "([^"]+)"', cfg); k = re.search(r'apiKey: "([^"]+)"', cfg); doc = re.search(r'firebaseDoc: "([^"]+)"', cfg)
if m and k:
    try:
        j = json.loads(get(f'https://firestore.googleapis.com/v1/projects/{m[1]}/databases/(default)/documents/config/{doc[1] if doc else "osen-app"}?key={k[1]}'))
        data = json.loads(j['fields']['json']['stringValue'])
        links += [x for p in data.get('playlists', []) for x in re.findall(r'list=([\w-]+)', p.get('link', ''))]
    except Exception as e:
        print('painel indisponível:', e)

old = {}
try:
    old = json.loads(re.search(r'window\.CATALOGO_YT = (\{.*\});', open('catalogo.js', encoding='utf-8').read(), re.S)[1])
except Exception as e:
    print('catálogo anterior ilegível:', e)

def by_page(pl):
    h = get(f'https://www.youtube.com/playlist?list={pl}&hl=pt')
    d = json.loads(re.search(r'var ytInitialData = (\{.*?\});</script>', h, re.S)[1])
    vids, title = [], (d.get('metadata', {}).get('playlistMetadataRenderer', {}) or {}).get('title', '')
    def walk(o):
        if isinstance(o, dict):
            if 'playlistVideoRenderer' in o:
                v = o['playlistVideoRenderer']; t = v.get('title', {})
                vids.append([v['videoId'], (t.get('runs') or [{}])[0].get('text') or t.get('simpleText', '')]); return
            lv = o.get('lockupViewModel')
            if lv and lv.get('contentType') == 'LOCKUP_CONTENT_TYPE_VIDEO':
                vids.append([lv['contentId'], lv.get('metadata', {}).get('lockupMetadataViewModel', {}).get('title', {}).get('content', '')]); return
            for x in o.values(): walk(x)
        elif isinstance(o, list):
            for x in o: walk(x)
    walk(d)
    return title, vids

def by_rss(pl):
    ns = {'a': 'http://www.w3.org/2005/Atom', 'yt': 'http://www.youtube.com/xml/schemas/2015'}
    r = ET.fromstring(get(f'https://www.youtube.com/feeds/videos.xml?playlist_id={pl}'))
    return r.findtext('a:title', '', ns), [[e.findtext('yt:videoId', '', ns), e.findtext('a:title', '', ns)] for e in r.findall('a:entry', ns)]

new = {}
for pl in dict.fromkeys(links):
    prev = old.get(pl, {'t': '', 'v': []})
    try:
        t, v = by_page(pl)
        if not v: raise ValueError('vazia')
    except Exception as e:
        try:
            t, v = by_rss(pl)
            ids = {x[0] for x in v}; v = v + [x for x in prev['v'] if x[0] not in ids]
        except Exception as e2:
            print(pl, 'falhou:', e, e2); t, v = prev['t'], prev['v']
    new[pl] = {'t': t or prev['t'], 'v': v}
    print(pl, len(v), 'episódios')

head = '/* Episódios das playlists do YouTube. Atualizado automaticamente (GitHub Actions). Não precisa editar. */\n'
open('catalogo.js', 'w', encoding='utf-8').write(head + 'window.CATALOGO_YT = ' + json.dumps(new, ensure_ascii=False, separators=(',', ':')) + ';\n')
