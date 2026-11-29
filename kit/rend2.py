import sys,os
from playwright.sync_api import sync_playwright
page,f0,f1,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; FPS=30
os.makedirs(out,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1080,'height':1920})
    pg.goto(f'http://localhost:8765/{page}'); pg.wait_for_function('window.ready===true',timeout=180000)
    for f in range(f0,f1):
        pg.evaluate(f'render({f/FPS:.4f})'); pg.screenshot(path=f'{out}/{f:05d}.jpg',type='jpeg',quality=96)
    b.close()
