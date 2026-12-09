#!/usr/bin/env python3
"""Run once locally after deciding the final HTTPS URL: python configure-domain.py https://example.com"""
import sys,json,html,re
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree.ElementTree import Element,SubElement,ElementTree,register_namespace
root=Path(__file__).resolve().parent
if len(sys.argv)!=2: raise SystemExit('Usage: python configure-domain.py https://YOUR-DOMAIN')
base=sys.argv[1].rstrip('/'); u=urlsplit(base)
if u.scheme!='https' or not u.netloc or u.query or u.fragment:raise SystemExit('Provide a valid HTTPS base URL')
ns='http://www.sitemaps.org/schemas/sitemap/0.9';register_namespace('',ns);s=Element('{'+ns+'}urlset'); pages=json.loads((root/'pages.json').read_text())
for file,p in pages.items():
 if p['noindex']:continue
 loc=base+'/'+file; alt=('en-'+file) if p['lang']=='ar' else file[3:];ar=file if p['lang']=='ar' else alt;en=alt if p['lang']=='ar' else file
 x=SubElement(s,'{'+ns+'}url');SubElement(x,'{'+ns+'}loc').text=loc
 path=root/file;txt=path.read_text();txt=re.sub(r'<!-- SEO-DOMAIN-BEGIN -->.*?<!-- SEO-DOMAIN-END -->','',txt,flags=re.S)
 tags=f'<!-- SEO-DOMAIN-BEGIN --><link rel="canonical" href="{html.escape(loc,quote=True)}"><link rel="alternate" hreflang="ar" href="{html.escape(base+"/"+ar,quote=True)}"><link rel="alternate" hreflang="en" href="{html.escape(base+"/"+en,quote=True)}"><link rel="alternate" hreflang="x-default" href="{html.escape(base+"/"+ar,quote=True)}"><meta property="og:url" content="{html.escape(loc,quote=True)}"><!-- SEO-DOMAIN-END -->'
 path.write_text(txt.replace('</head>',tags+'</head>'))
ElementTree(s).write(root/'sitemap.xml',encoding='utf-8',xml_declaration=True)
(root/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n');print('Configured',len(s),'indexable pages for',base)
