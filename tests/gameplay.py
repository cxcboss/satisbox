"""Exercise the published input surface. Outcomes are read from HUD, dialogs and save data."""
import argparse, functools, http.server, json, math, os, pathlib, threading
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument('--engine',default='chromium')
parser.add_argument('--url')
parser.add_argument('--first',action='store_true')
parser.add_argument('--touch',action='store_true')
args=parser.parse_args()
out=ROOT/'evidence'/(args.engine+('-public' if args.url else '')+('-touch' if args.touch else ''))
out.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=ROOT/'docs'))
threading.Thread(target=srv.serve_forever,daemon=True).start()
def shuffled(n,seed):
 s=2166136261
 for ch in seed:s=((s^ord(ch))*16777619)&0xffffffff
 a=list(range(n))
 for i in range(n-1,0,-1):
  s=(1664525*s+1013904223)&0xffffffff;j=int(s/4294967296*(i+1));a[i],a[j]=a[j],a[i]
 return a
def launch(pw):
 opts={}
 if args.engine=='chromium' and os.getenv('SATIS_CHROME'):opts={'executable_path':os.environ['SATIS_CHROME'],'args':['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']}
 return getattr(pw,args.engine).launch(**opts)
with sync_playwright() as pw:
 b=launch(pw);ctx=b.new_context(viewport={'width':375,'height':812},has_touch=args.touch,device_scale_factor=1)
 p=ctx.new_page();errors=[];bad=[];log=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:bad.append([r.status,r.url]) if r.status>=400 else None)
 p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
 channel=ctx.new_cdp_session(p) if args.touch and args.engine=='chromium' else None
 p.goto(args.url or 'http://127.0.0.1:'+str(srv.server_port),wait_until='networkidle')
 p.wait_for_timeout(1300)
 def snap(name):p.screenshot(path=str(out/(name+'.png')))
 def coords(point):
  box=p.locator('canvas').bounding_box();s=min(box['width']/360,box['height']/620)
  return (box['x']+(box['width']-360*s)/2+point[0]*s,box['y']+(box['height']-620*s)/2+point[1]*s)
 def send(typ,pt=None):
  if channel:
   channel.send('Input.dispatchTouchEvent',{'type':{'down':'touchStart','move':'touchMove','up':'touchEnd'}[typ],'touchPoints':[{'x':pt[0],'y':pt[1],'id':1}] if pt else []})
  elif typ=='down':p.mouse.move(*pt);p.mouse.down()
  elif typ=='move':p.mouse.move(*pt)
  else:p.mouse.up()
 def drag(start,end,steps=6):
  a=coords(start);z=coords(end);send('down',a)
  for i in range(1,steps+1):send('move',(a[0]+(z[0]-a[0])*i/steps,a[1]+(z[1]-a[1])*i/steps))
  send('up')
 def tap(pt):
  a=coords(pt);send('down',a);send('up')
 def sweep(points):
  send('down',coords(points[0]))
  for a in points[1:]:send('move',coords(a))
  send('up')
 def button(name):return p.get_by_role('button',name=name,exact=True)
 def prog():return int(p.get_by_role('progressbar').get_attribute('aria-valuenow'))
 def check_step(s):p.locator('.toolbelt [aria-current=step]').filter(has_text=s).wait_for(timeout=3000)
 def win(i):
  try:p.get_by_role('dialog',name='通关结算').wait_for(timeout=12000)
  except Exception:
   print('diagnostic',p.locator('main').inner_text(),errors,bad,p.evaluate('({visibility:document.visibilityState,time:document.querySelector(\'time\')?.textContent})'.replace("'time'",'"time"')),flush=True);snap('stalled');raise
  snap('win-'+str(i));log.append('win '+str(i));print(log[-1],flush=True)
 def mapgo(i):
  if p.get_by_role('dialog',name='通关结算').count():button('手账地图').click()
  else:button('关卡地图').click()
  p.get_by_role('button',name='奇趣解压盒').wait_for()
  if i:tap([(99,155),(251,187),(99,250),(247,286),(100,350),(244,386),(102,451),(244,485)][i-1])
  p.wait_for_timeout(100)
 def sort(a,pos):
  for i in range(len(a)):
   j=a.index(i)
   if j!=i:drag(pos(j),pos(i));a[i],a[j]=a[j],a[i]
 def paint(x,y,w,h):
  points=[]
  for j,yy in enumerate(range(y+4,y+h,24)):
   points += [(x+4 if j%2==0 else x+w-4,yy),(x+w-4 if j%2==0 else x+4,yy)]
  sweep(points)
 snap('01-makeup');assert prog()==0
 drag((81,498),(65,290));p.wait_for_timeout(450);assert prog()==0
 drag((49,471),(81,498));assert prog()==20
 drag((81,498),(127,286));p.wait_for_timeout(450);assert prog()==20
 for i,(a,z) in enumerate([((81,498),(65,290)),((166,513),(127,286)),((239,501),(300,291)),((295,505),(177,365))]):
  drag(a,z);assert prog()==40+i*20,(i,prog())
 win(1);slider=p.get_by_role('slider');slider.focus();slider.press('End');assert slider.input_value()=='100';slider.press('Home');assert slider.input_value()=='0'
 if not args.first:
  mapgo(2);snap('02-keys');drag((31,115),(320,155));assert prog()==0
  pos=lambda i:(81+i%4*65,240+i//4*51)
  tap(pos(0));assert prog()==0
  for i in range(12):
   x,y=pos(i);drag((x,y),(x,y-24))
  check_step('刷净');paint(49,213,262,153);check_step('装回')
  for i in range(12):drag((56+i%6*50,460+i//6*47),pos(i))
  check_step('试敲');snap('02-lit')
  for i in [2,7,4]:tap(pos(i))
  win(2);mapgo(3);snap('03-bento');drag((180,241),(180,320));assert prog()==0
  for x in [115,148,205,236]:drag((x,242),(x,320))
  check_step('铺饭');drag((248,474),(178,307));assert prog()==33
  for x in [113]*3+[248]*3:drag((x,474),(178,307))
  for i,z in enumerate([(99,269),(146,269),(217,286),(264,286),(171,335)]):drag((55+i*62,485),z)
  win(3);mapgo(4);snap('04-potions');pos=lambda i:(73+i%4*71,210+i//4*113);before=prog();drag(pos(0),pos(0));assert prog()==before
  sort(shuffled(12,'apothecary'),pos);win(4);mapgo(5);snap('05-rug');paint(53,175,254,266);assert prog()==0
  for a in [(89,222),(199,294),(260,369),(128,395)]:drag(a,(283,494))
  check_step('喷满');paint(53,175,254,266);check_step('圆刷')
  for yy in [205,258,311,364,413]:
   for xx in [78,125,175,221,278]:
    if '圆刷' not in p.locator('.toolbelt').inner_text():break
    sweep([(xx+18*math.cos(a*.4),yy+18*math.sin(a*.4)) for a in range(19)])
  check_step('冲走');paint(53,175,254,266);win(5);mapgo(6);snap('06-gallery')
  for (x,y),(dx,dy),deg in zip([(104,176),(252,176),(104,284),(252,284)],[(0,0),(-10,7),(9,-8),(0,0)],[-18,14,-13,19]):
   if dx or dy:drag((x+dx,y+dy),(x,y))
   a=math.radians(deg);drag((x-40*math.sin(a),y+40*math.cos(a)),(x,y+40))
  check_step('推齐')
  for i in [0,2,4]:tap((67+i*38,430))
  sort(shuffled(6,'mountains'),lambda i:(67+i*38,430));win(6);mapgo(7);snap('07-desk');tap((268,258));assert prog()==0
  for a in [(87,315),(235,364),(152,391)]:drag(a,(290,492))
  for i in range(3):drag((53+i*30,345+i*14),(77+i*8,237))
  drag((150,479),(154,237));drag((218,426),(219,338));p.wait_for_timeout(450);check_step('归位')
  tap((218,426));drag((218,426),(219,338));check_step('点亮');tap((268,258));win(7)
  button('✧ 双倍治愈星').click();mapgo(8);snap('08-bubbles');sweep([(64+i*38,177) for i in range(7)]);assert prog()>=12
  button('换新或抚平').click();p.wait_for_timeout(50);tap((64,177));assert prog()==2
  button('雨夜玻璃').click();sweep([(90,250),(130,260),(180,280),(211,287)]);snap('08-rain')
  button('枯山水').click();sweep([(75,250),(104,266),(135,267),(169,252),(211,235),(260,239)]);snap('08-sand')
  mapgo(0);snap('map');p.get_by_role('button',name='小屋').click()
  for title in ['擦亮窗户','编织地毯','懒人沙发','胡桃木书架','龟背竹','落地灯','黑胶唱片机','打盹橘猫']:
   p.get_by_role('button',name=title).click()
  snap('room');p.reload();p.get_by_role('button',name='小屋').click();assert '8 / 8' in p.locator('main').inner_text()
  p.get_by_role('button',name='每日').click();snap('calendar');p.get_by_role('button',name='打开今日挑战').click()
  day=p.evaluate("new Date().toLocaleDateString('sv-SE')");pos=lambda i:(73+i%4*71,210+i//4*113)
  sort(shuffled(12,day),pos);win('daily');balance=lambda:p.evaluate("JSON.parse(localStorage.getItem('satisbox.v1')).stars")
  earned=balance();button('手账地图').click();p.get_by_role('button',name='再玩一次').click();sort(shuffled(12,day),pos);win('daily-replay');assert balance()==earned
  button('手账地图').click();p.get_by_role('button',name='关卡',exact=False).first.click()
 assert errors==[],errors;assert bad==[],bad
 data={'engine':args.engine,'version':b.version,'trustedTouch':bool(channel),'site':args.url or 'local build','completed':log,'consoleErrors':errors,'failedResources':bad}
 (out/'results.json').write_text(json.dumps(data,ensure_ascii=False,indent=2));print(data);b.close()
