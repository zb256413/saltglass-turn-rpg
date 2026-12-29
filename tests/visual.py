"""Optional end-to-end tests on two unmodified Node servers and standalone HTML.
Use a fresh Playwright browser. Network outside the local package is blocked.
Run without -O so the assertions are executed.
"""
from pathlib import Path
from contextlib import contextmanager
import os,sys,json,re,shutil,tempfile
import importlib.metadata
from playwright.sync_api import sync_playwright

if not __debug__:
    sys.exit("Do not suppress assertions")
K=Path(__file__).resolve().parents[1]
def shot(page,tag):
    if "SALTGLASS_EVIDENCE" not in os.environ:return
    target=Path(os.environ["SALTGLASS_EVIDENCE"]).resolve()
    if target.is_relative_to(K) or not target.is_dir():raise ValueError('Supply an empty folder outside the package')
    out=target/(tag+'.png')
    with out.open("xb") as f:f.write(page.screenshot(animations='disabled'))

@contextmanager
def launch(base,w=1280,h=720,touch=False,reduce=True,init=None):
    args=['--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run','--disable-extensions','--disable-crash-reporter','--disable-breakpad','--disable-features=Translate,OptimizationHints,MediaRouter']
    if os.getenv('SALTGLASS_SW')=='1':args+=['--use-gl=angle','--use-angle=swiftshader']
    binary=os.getenv('SALTGLASS_EXE')
    channel=os.getenv('SALTGLASS_CHANNEL')
    if binary:
        if not (Path(binary).is_absolute() and Path(binary).is_file()):
            raise RuntimeError('Set SALTGLASS_EXE to the absolute path of your installed Chromium browser')
        opt={'executable_path':binary}
    else:
        opt={'channel':channel} if channel else {}
    with sync_playwright() as api:
        engine=api.chromium.launch(headless=True,chromium_sandbox=True,args=args,**opt)
        errors=[]
        try:
            ctx=engine.new_context(offline=base.startswith('file:'),locale='zh-CN',viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,reduced_motion='reduce' if reduce else 'no-preference',service_workers='block')
            def route(r):
                if r.request.url.startswith(base) or r.request.url.startswith(('data:','blob:')):r.continue_()
                else:
                    errors.append('outgoing request')
                    r.abort()
            def record(req):
                if not req.url.startswith((base,'data:','blob:')):errors.append('unexpected request')
            ctx.route('**/*',route)
            if init:ctx.add_init_script(script=init)
            page=ctx.new_page()
            page.set_default_timeout(16000)
            page.on('pageerror',lambda e:errors.append(str(e)[:150]))
            page.on('console',lambda e:errors.append(e.text[:150]) if e.type=='error' else None)
            page.on('response',lambda r:errors.append(str(r.status)) if r.status>=400 else None)
            page.on('request',record)
            page.goto(base,wait_until='load')
            yield page,engine.version
            assert not errors,errors[:3]
        finally:engine.close()

def board(p):
    p.wait_for_selector('#lake[data-drawn="1"]')
    assert p.evaluate("!!document.querySelector('#lake').getContext('webgl2')")
def bounds(p):
    # .flag::after is a 14 px connector to the model. Test text overflow on actual label elements.
    out=p.evaluate("""Array.from(document.querySelectorAll('.flag,.pdesc,.skill,.send,.pairs button,.post,.intent,#prompt')).filter(z=>{const b=z.getBoundingClientRect();return b.width&&(b.left<-.1||b.right>innerWidth+.1||b.bottom>innerHeight+.1||(!z.matches(".flag")&&z.scrollWidth-z.clientWidth>2))}).map(z=>z.className)""")
    assert not out,out
    assert p.evaluate("document.body.scrollWidth<=innerWidth")
def button(p,id):
    return p.locator(('dialog[open] 'if p.locator('dialog[open]').count()else '#app > :not(dialog) ')+'button[data-op="'+id+'"]')
def click(p,id):
    button(p,id).click(timeout=5200)
def tape(p):
    data=p.evaluate('localStorage.getItem("saltglass.v3")')
    return json.loads(data)[2]if data else []
def fork(p,prefix,hero=True):
    start=tape(p)
    click(p,'study')
    click(p,'startStudy')
    assert '第 5' in p.inner_text('#round')and '46' in p.inner_text('#pawn-ray .range')
    for code,win in [('arc',False),('seal',True)]:
        if win:click(p,'replayCase')
        click(p,'skill-'+code)
        assert '逆潮'in p.inner_text('#outcome')
        if win or hero:shot(p,prefix+code)
        click(p,'confirm')
        assert p.inner_text('#pawn-ray .range').startswith('34'if win else'25')
        for _ in range(2):
            click(p,'skill-cut')
            click(p,'confirm')
        assert '敌方行动' in p.inner_text('#advance')
        click(p,'confirm')
        if win:
            assert '第 6'in p.inner_text('#round')
            click(p,'actor-hare');click(p,'skill-cut');click(p,'confirm')
            click(p,'skill-break');click(p,'confirm')
        assert p.inner_text('#sheetTitle')==('幼苗抵达花房'if win else'灯火暂熄')
        assert tape(p)==start
        shot(p,prefix+('Y'if win else'N'))
    click(p,'exitStudy')
    assert tape(p)==start
    print('CASE OK',prefix,len(start))
def pick(p,op,by_key):
    def keys(*items):
        for key in items:p.keyboard.press(key)
    a=op[0]
    if a=='choose':
        if not by_key:click(p,'choose-'+op[1]);return
        for _ in range(12):
            if p.evaluate("document.activeElement?.dataset.op")=='choose-'+op[1]:break
            keys('Tab')
        assert p.evaluate("document.activeElement?.dataset.op")=='choose-'+op[1]
        keys('Enter')
        return
    if a=='night':
        if by_key:keys('Enter')
        else:click(p,'confirm')
        return
    if by_key:
        if a=='swap':keys('r')
        who=a if a!='swap'else op[1]
        for _ in range(4):
            if 'held'in button(p,'actor-'+who).get_attribute('class'):break
            keys('e')
        if a!='swap':
            k=button(p,'skill-'+op[1]).locator('kbd').inner_text()
            if not k:k=button(p,'skill-'+op[1]).locator('kbd').text_content()
            keys(k)
        for _ in range(4):
            if 'picked'in button(p,'unit-'+op[-1]).get_attribute('class'):break
            keys('ArrowRight')
        keys('Enter')
    else:
        if a=='swap':
            click(p,'swap')
            click(p,'actor-'+op[1])
        else:
            click(p,'actor-'+a)
            click(p,'skill-'+op[1])
        click(p,'unit-'+op[2])
        click(p,'confirm')
def travel(p,commands,by_key=False,special=None):
    prefix=tape(p)
    for i,op in enumerate(commands):
        try:
            pick(p,op,by_key)
            prefix.append(op)
            assert tape(p)==prefix,(tape(p)[-2:],prefix[-2:])
            if special:special(p,i,op,prefix)
        except:
            print('failure',i,op,p.inner_text('#prompt')[:117],p.evaluate("document.activeElement?.outerHTML?.slice(0,125)"),flush=True)
            shot(p,'inspect-fail')
            raise
def checkmodals(p,i,op,prefix):
    if i in (10,23,39)or op[0]=='choose':
        p.reload()
        p.wait_for_selector('#lake[data-drawn="1"]')
        assert tape(p)==prefix
        if i==10:assert p.locator('dialog[open]').count()==1
    if i in [9,10,18,37,45,49,51]:
        shot(p,'story-'+str(i))
def two_sizes(base):
    for width,height,dev in [(1280,720,'pc'),(390,844,'touch')]:
        with launch(base,width,height,touch=dev=='touch')as(p,v):
            board(p);bounds(p);shot(p,'start-'+dev)
            click(p,'skill-wash')
            click(p,'unit-crab')
            click(p,'confirm')
            assert tape(p)==[['fox','wash','crab']],tape(p)
            assert p.inner_text('#pawn-crab .range')=='37/37'
            click(p,'actor-owl');click(p,'skill-cut');click(p,'unit-spike');click(p,'confirm')
            click(p,'skill-arc')
            p.reload()
            p.wait_for_selector('#lake[data-drawn="1"]')
            assert len(tape(p))==2
            fork(p,'test'+dev)
            click(p,'skill-arc')
            bounds(p);shot(p,'test'+dev+'C')
            click(p,'confirm')
            assert tape(p)[-1]==['hare','arc','spike']
            click(p,'swap')
            click(p,'unit-hare')
            click(p,'confirm')
            assert tape(p)[-1]==['swap','fox','hare']
            click(p,'confirm')
            assert tape(p)[-1]==['night']
            print('TIDE OK',dev,len(tape(p)))
def campaign(base):
    routes=json.loads((K/'tests/routes.json').read_bytes())
    with launch(base)as(p,v):
        board(p)
        travel(p,routes['hinge-a']['actions'],True,checkmodals)
        assert p.inner_text('#sheetTitle')=='幼苗抵达花房'
        p.reload()
        p.wait_for_selector('#sheet[open]')
        assert p.inner_text('#sheetTitle')=='幼苗抵达花房'
        print('UI KEYBOARD incl choices 52 WIN / CAMP-AND-END RELOAD PASS',flush=True)
        click(p,'reset')
        p.get_by_role('button',name='保留进度').click()
        assert p.inner_text('#sheetTitle')=='幼苗抵达花房'
        click(p,'reset');click(p,'fresh')
        assert tape(p)==[]
        travel(p,routes['hinge-b']['actions'],True)
        assert p.inner_text('#sheetTitle')=='灯火暂熄'
        p.reload();p.wait_for_selector('#sheet[open]')
        click(p,'journal')
        assert '逆潮'in p.inner_text('#sheet')
        p.keyboard.press('Escape')
        click(p,'retry')
        prior=tape(p)
        assert prior[-1]==['choose','dew']
        travel(p,routes['hinge-a']['actions'][len(prior):],True)
        assert p.inner_text('#sheetTitle')=='幼苗抵达花房'
        print('UI KEYBOARD incl choices 50 LOSS / RELOAD / REPLAY FROM',len(prior),'WIN PASS',flush=True)
    with launch(base,390,844,touch=True)as(p,v):
        board(p)
        travel(p,routes['sail-fuse']['actions'])
        assert p.inner_text('#sheetTitle')=='幼苗抵达花房'
        print('UI POINTER 390×844 53 WIN AT ROUND 8 PASS',flush=True)
    print('BROWSER',v)

def storage(base):
    raw='[3,1,[["night"]]]'
    with launch(base,init="localStorage.setItem('saltglass.v3',"+json.dumps(raw)+")") as (p,v):
        board(p)
        assert '读不到以前' in p.inner_text('#memo')
        p.keyboard.press('2');p.keyboard.press('Enter');p.keyboard.press('l')
        assert '引潮斩' in p.inner_text('#sheet')
        p.keyboard.press('Escape')
        assert p.evaluate("localStorage.getItem('saltglass.v3')")==raw
        p.locator('header [data-op="settings"]').click()
        click(p,'reset');click(p,'fresh')
        assert p.evaluate("localStorage.getItem('saltglass.v3')")=='[3,0,[]]'
    with launch(base,init="Object.defineProperty(window, 'localStorage',{get(){throw new Error('simulated')}})") as (p,v):
        board(p)
        assert '未开放' in p.inner_text('#memo')
        p.keyboard.press('2');p.keyboard.press('Enter')
        p.keyboard.press('l')
        assert '引潮斩' in p.inner_text('#sheet')
    print('STORAGE malformed / reset / unavailable PASS')

def preview(base):
    with launch(base)as(p,v):
        p.wait_for_selector('canvas[data-drawn="1"]')
        chosen=set()
        for site,count in [('dock',5),('mill',6),('reef',6),('house',6)]:
            p.select_option('#site',site)
            assert p.locator('#person option').count()==count
            for row in p.locator('#person option').all():
                ident=row.get_attribute('value');chosen.add(ident)
                p.select_option('#person',ident)
                assert row.text_content() in p.inner_text('#caption')
        assert len(chosen)==7
        before=p.inner_text('#caption')
        p.click('#row');assert before!=p.inner_text('#caption')
        shot(p,'starter')
        p.click('#act');p.wait_for_timeout(720);p.click('#still')
        assert p.locator('#still').get_attribute('aria-pressed')=='true'
    print('STARTER 4 sites / 7 types / tide / action PASS')

def one():
    with tempfile.TemporaryDirectory(prefix='saltglass-only-')as f:
        dest=Path(f)/'review.html'
        shutil.copyfile(K/'index.html',dest)
        assert list(dest.parent.iterdir())==[dest]
        with launch(dest.resolve().as_uri(),1366,768,reduce=False)as(p,v):
            board(p);bounds(p)
            click(p,'settings');click(p,'motion');p.keyboard.press('Escape')
            assert 'calm'in p.locator('#app').get_attribute('class')
            fork(p,'offline')
            click(p,'book');p.keyboard.press('Escape')
            click(p,'skill-wash');click(p,'confirm')
            assert len(tape(p))==1
            p.reload();board(p);assert len(tape(p))==1
    print('STANDALONE isolated HTML offline / motion / both forks / reload PASS')

def run():
    print('GUI','custom-chromium' if os.getenv('SALTGLASS_EXE') else os.getenv('SALTGLASS_CHANNEL','chromium'),sys.version.split()[0],'playwright',importlib.metadata.version('playwright'))
    side,origin=sys.argv[1:3]
    if not re.fullmatch(r'http://127\.0\.0\.1:\d+/',origin):raise ValueError('local only')
    if side=='starter':preview(origin)
    elif side=='final':
        storage(origin)
        two_sizes(origin)
        campaign(origin)
        one()
    else:raise ValueError('unknown edition')
    print('GUI PASS',side,'no page or console errors, no external requests')
if __name__=='__main__':run()
