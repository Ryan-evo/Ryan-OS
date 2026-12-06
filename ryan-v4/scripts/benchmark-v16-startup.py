"""Compare fresh foreground loads with a fixed 80 ms server delay per GET.

Usage: benchmark-v16-startup.py BASELINE_BUILD CANDIDATE_BUILD
Output columns: home ready ms, ready-home to first answer ms, total ms,
and foreground JavaScript body bytes through home ready. Five cold runs.
"""
from pathlib import Path
from contextlib import contextmanager
from threading import Thread
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from time import monotonic,sleep
from statistics import median
import sys
from playwright.sync_api import sync_playwright,expect

@contextmanager
def server(build):
 class Handler(SimpleHTTPRequestHandler):
  def log_message(*_): pass
  def do_GET(self):
   sleep(.08)
   super().do_GET()
 handler=lambda *a,**kw:Handler(*a,directory=str(build),**kw)
 srv=ThreadingHTTPServer(('127.0.0.1',0),handler)
 t=Thread(target=srv.serve_forever,daemon=True);t.start()
 try:yield f'http://127.0.0.1:{srv.server_port}/'
 finally:srv.shutdown();srv.server_close()

with sync_playwright() as p, p.chromium.launch() as b:
 for arg in sys.argv[1:]:
  result=[]
  with server(Path(arg).resolve()) as url:
   for i in range(5):
    cx=b.new_context(service_workers='block',viewport={'width':390,'height':844})
    page=cx.new_page()
    t=monotonic()
    page.goto(url,wait_until='domcontentloaded')
    expect(page.get_by_role('link',name='快速开始')).to_be_visible()
    home=monotonic()
    script=page.evaluate("performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.mjs')).reduce((a,r)=>a+r.encodedBodySize,0)")
    page.get_by_role('link',name='快速开始').click()
    page.get_by_role('link',name='开始自练').click()
    expect(page.get_by_role('button',name='提交答案',exact=True)).to_be_enabled()
    first=monotonic()
    result.append([round((home-t)*1000),round((first-home)*1000),round((first-t)*1000),script])
    cx.close()
   print(Path(arg).parent.name,result,[median(x) for x in zip(*result)],flush=True)
