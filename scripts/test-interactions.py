import json, pathlib
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
checks=[]
def check(name, passed, detail=''):
    checks.append({'name':name,'pass':bool(passed),'detail':detail})
    print(name,passed,detail,flush=True)
    assert passed,name
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':1000});errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.goto('http://127.0.0.1:5178/?quality=low');page.wait_for_function('window.__INFERNO__?.getState().ready',timeout=180000)
    state=lambda:page.evaluate('window.__INFERNO__.getState()')
    check('boot',not errors and state()['ready'],str(errors));check('quality-low',state()['quality']=='low')
    check('all-agents',len(state()['agents'])==14 and all(a['status']=='NOT CREATED' for a in state()['agents']))
    for id in range(1,15):
        page.locator(f'[data-agent="{id}"]').click(force=True)
        check('select-'+str(id),state()['selected']==id and 'NOT CREATED' in page.locator('#detail').inner_text())
    for g,n in [('A',3),('B',3),('C',2),('D',2),('E',2)]:
        page.locator(f'[data-group="{g}"]').click(force=True)
        check('filter-'+g,state()['focused']==g and page.locator('.roster-row').count()==n)
    page.locator('#pause').click(force=True);before=state();page.wait_for_timeout(700);after=state()
    check('pause',after['paused'] and before['time']==after['time'] and before['agents']==after['agents'])
    page.locator('#pause').click(force=True);page.wait_for_function('(t)=>window.__INFERNO__.getState().time>t',arg=after['time'],timeout=30000);check('resume',state()['time']>after['time'])
    page.locator('#speed').select_option('2');check('speed',state()['speed']==2)
    page.locator('#reset').click(force=True);page.wait_for_timeout(4000);check('reset',state()['focused']=='ALL' and page.locator('.roster-row').count()==14)
    page.locator('#labels-toggle').click(force=True);check('labels-toggle','labels-hidden' in page.locator('body').get_attribute('class'))
    page.locator('#labels-toggle').click(force=True)
    check('routes',state()['routeValid'] and [e['from'] for e in state()['edges'] if e['to']==0]==[12])
    page.screenshot(path=str(ROOT/'docs/low-desktop.png'))
    stats=page.evaluate('window.__INFERNO__.frameStats()');print('render',stats)
    check('rendering',stats['frame']>1)
    page.set_viewport_size({'width':390,'height':844});page.locator('#mobile-nav').click();page.locator('[data-group="E"]').click(force=True)
    page.locator('#mobile-nav').click();page.locator('[data-agent="14"]').click(force=True)
    check('mobile-selection',state()['selected']==14 and page.locator('#detail').is_visible())
    check('mobile-no-overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    page.screenshot(path=str(ROOT/'docs/low-mobile.png'))
    check('no-errors',not errors,str(errors))
    json.dump({'checks':checks,'render':stats,'errors':errors},open(ROOT/'docs/INTERACTION_TESTS.json','w'),indent=2)
    browser.close()
