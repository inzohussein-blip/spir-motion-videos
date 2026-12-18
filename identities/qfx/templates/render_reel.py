import asyncio,subprocess,os
from playwright.async_api import async_playwright
FPS=30;import sys
N=int(float(sys.argv[1])*FPS)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1080,'height':1920})
        await pg.goto('file://'+os.path.abspath('scene.html'));await pg.evaluate('document.fonts.ready');await pg.wait_for_timeout(400)
        ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','v.mp4'],stdin=subprocess.PIPE)
        for i in range(N):
            await pg.evaluate(f'render({i/FPS})');ff.stdin.write(await pg.screenshot(type='jpeg',quality=93))
        ff.stdin.close();ff.wait();await b.close()
asyncio.run(main())
