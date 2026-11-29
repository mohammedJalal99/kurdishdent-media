import sys
from playwright.sync_api import sync_playwright
page,times,out=sys.argv[1],[float(x) for x in sys.argv[2].split(',')],sys.argv[3]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1080,'height':1920}); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto(f'http://localhost:8765/{page}'); pg.wait_for_function('window.ready===true',timeout=180000)
    for t in times:
        pg.evaluate(f'render({t})'); pg.screenshot(path=f'{out}/f_{t}.jpg',type='jpeg',quality=92)
    print(errs[:5]); b.close()
