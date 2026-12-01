import sys
from playwright.sync_api import sync_playwright
out=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1080,'height':1350}); logs=[]
    pg.on('pageerror',lambda e: logs.append('ERR '+str(e)))
    pg.goto('http://localhost:8765/'+sys.argv[2]); pg.wait_for_function('window.ready===true',timeout=120000); pg.wait_for_timeout(500)
    for n in range(1,(int(sys.argv[3]) if len(sys.argv)>3 else 8)+1):
        pg.evaluate(f'slide({n})'); pg.wait_for_timeout(150); pg.screenshot(path=f'{out}/slide-{n}.jpg',type='jpeg',quality=93)
    print(logs); b.close()
