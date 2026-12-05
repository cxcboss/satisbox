"""Exercise ad cancellation, timers, audio, accessibility, layouts and real touch lift."""
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json,os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];out=root/'evidence'/'lifecycle';out.mkdir(exist_ok=True,parents=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root/'docs'));Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 opts={'executable_path':os.environ['SATIS_CHROME'],'args':['--disable-gpu','--no-sandbox']} if os.getenv('SATIS_CHROME') else {}
 b=pw.chromium.launch(**opts);ctx=b.new_context(viewport={'width':375,'height':812},has_touch=True)
 ctx.add_init_script("""window.audioTests=[];window.AudioContext=class extends AudioContext{constructor(...a){super(...a);window.audioTests.push(this)}};window.paintPositions=[];const translate=CanvasRenderingContext2D.prototype.translate;CanvasRenderingContext2D.prototype.translate=function(x,y){if(window.recordTransforms&&this.canvas.width===720)window.paintPositions.push([x,y]);return translate.call(this,x,y)};""")
 p=ctx.new_page();p.goto('http://127.0.0.1:'+str(server.server_port),wait_until='networkidle')
 button=lambda s:p.get_by_role('button',name=s,exact=True)
 for w,h in [(320,568),(375,812),(844,390),(1440,900)]:
  p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(150)
  assert p.evaluate('document.documentElement.scrollWidth===innerWidth && document.documentElement.scrollHeight===innerHeight')
  for node in p.locator('header button').all():
   r=node.bounding_box();assert 0<=r['x'] and r['x']+r['width']<=w+1
  p.screenshot(path=str(out/f'layout-{w}x{h}.png'))
 p.set_viewport_size({'width':375,'height':812});p.wait_for_timeout(150)
 def pt(x,y):
  a=p.locator('canvas').bounding_box();s=min(a['width']/360,a['height']/620)
  return [a['x']+(a['width']-360*s)/2+x*s,a['y']+(a['height']-620*s)/2+y*s]
 cdp=ctx.new_cdp_session(p)
 def touch(t,point=None):
  cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'id':1,'x':point[0],'y':point[1]}] if point else []})
 p.evaluate('window.recordTransforms=true');touch('touchStart',pt(49,471));touch('touchMove',pt(91,455));p.wait_for_timeout(100)
 scale=375/360;observed=p.evaluate('window.paintPositions').copy();matches=[(455-y)*scale for x,y in observed if abs(x-91)<1]
 assert any(abs(v-42)<1 for v in matches),matches
 p.screenshot(path=str(out/'touch-lift.png'));touch('touchEnd');assert p.evaluate('scrollY')==0
 button('关卡地图').click()
 for _ in range(5):button('奇趣解压盒').click()
 button('FREE_PASS').click();button('关闭').click();p.mouse.click(*pt(99,155));button('提示').click()
 assert p.get_by_role('dialog',name='模拟广告').count()==0
 button('提示').click();dialog=p.get_by_role('dialog',name='模拟广告');dialog.wait_for();p.wait_for_function("audioTests[0]?.state==='suspended'")
 start=p.locator('time').inner_text();p.wait_for_timeout(1250);assert p.locator('time').inner_text()==start
 p.screenshot(path=str(out/'mock-paused.png'));button('提前关闭').click();p.wait_for_function("audioTests[0]?.state==='running'")
 button('提示').click();dialog.wait_for();dialog.wait_for(state='hidden',timeout=9000)
 p.wait_for_function("audioTests[0]?.state==='running'")
 # Simulate a page-visibility transition in this headless session.
 p.evaluate("Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))")
 p.wait_for_function("audioTests[0].state==='suspended'");timer=p.locator('time').inner_text();p.wait_for_timeout(1300);assert p.locator('time').inner_text()==timer
 p.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))");p.wait_for_function("audioTests[0].state==='running'")
 p.clock.install();p.clock.fast_forward(121000);p.get_by_text('差一点就完美收官了').wait_for()
 p.get_by_role('button',name='加时 60 秒',exact=False).click();dialog.wait_for();button('提前关闭').click();assert p.get_by_text('差一点就完美收官了').is_visible()
 p.get_by_role('button',name='加时 60 秒',exact=False).click();dialog.wait_for();p.clock.run_for(3100);dialog.wait_for(state='hidden');assert p.locator('time').inner_text() in ['1:00','0:59']
 p.clock.fast_forward(61000);p.get_by_role('button',name='切换禅意模式').click();assert p.locator('time').count()==0
 button('关卡地图').click()
 for _ in range(5):button('奇趣解压盒').click()
 logs=p.locator('pre').inner_text();assert '"completed":false' in logs and '"completed":true' in logs and 'level_fail' in logs
 result={'sizes':['320x568','375x812','844x390','1440x900'],'touchLiftCssPx':round(next(v for v in matches if abs(v-42)<1),2),'mockCancelled':True,'mockCompleted':True,'adPausedTimerAndAudio':True,'simulatedVisibilityPauseResume':True,'timeoutExtensionAndZen':True}
 (out/'results.json').write_text(json.dumps(result,indent=2));print(result);b.close()
