import sys,os
from playwright.sync_api import sync_playwright
FPS=30; D=float(sys.argv[1]); f0=int(sys.argv[2]); f1=int(sys.argv[3])
A=[0,5.2,16.0,25.05,34.06,41.77,49.66,60.71,D]; S=[0,6,14,22,30,38,46,55,60.5]
CA=[0.0,3.0,5.2,10.66,16.0,20.78,25.05,29.27,34.06,37.9,41.77,45.39,49.66,60.71]
def warp(T):
    for i in range(8):
        if T<A[i+1] or i==7: return S[i]+(T-A[i])*(S[i+1]-S[i])/(A[i+1]-A[i])
os.makedirs('/home/claude/v60/fr',exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1080,'height':1920})
    pg.goto('http://localhost:8765/scene.html'); pg.wait_for_function('window.ready===true',timeout=120000); pg.wait_for_timeout(500)
    caps=[round(warp(x)+0.15,3) for x in CA]
    pg.evaluate(f'(c)=>{{window.CAPS.forEach((x,i)=>x[0]=c[i])}}',caps)
    for f in range(f0,f1):
        pg.evaluate(f'render({warp(f/FPS):.4f})')
        pg.screenshot(path=f'/home/claude/v60/fr/{f:05d}.jpg',type='jpeg',quality=93)
    b.close()
