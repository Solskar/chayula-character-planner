from pathlib import Path
import json, tempfile, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('chromium'),headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1400,'height':900})
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_content((root/'Chayula_Character_Planner_V11.0.html').read_text(),wait_until='load',timeout=60000)
    print('title:',page.title(),'errors:',errors)
    assert page.title()=='Chayula Character Planner V11.0', errors
    before=page.evaluate('JSON.stringify([...S])')
    page.locator('#atlas11nav').click()
    graph={'schema':'poe2-preview-graph-v1','baseline':'poe2-05-10preview-20261130-1137','nodes':[{'id':'A','oldId':'O52980','x':10,'y':20,'identityStatus':'visuellement identique','change':'visual_match','projectedHistoricalStats':['fake test value']},{'id':'B','oldId':'O10364','x':20,'y':30,'identityStatus':'probable','change':'visual_match'}],'edges':[{'a':'A','b':'B','status':'confirmed'}],'projectedEdges':[],'adjacencyConfirmed':{'A':['B'],'B':['A']}}
    page.locator('#atlas11file').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps(graph).encode()})
    page.wait_for_function("document.getElementById('atlas11status').textContent.startsWith('Importé')")
    assert page.locator('#atlas11out').inner_text().find('113 points')>=0
    assert page.locator('#atlas11out').inner_text().find('identité visuelle')>=0
    assert page.evaluate('JSON.stringify([...S])')==before
    with page.expect_download() as dl: page.locator('#atlas11export').click()
    print('download:',dl.value.suggested_filename)
    page.locator('#atlas11scope').select_option('active')
    assert 'Allocation active' in page.locator('#atlas11out').inner_text()
    page.locator('#atlas11file').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':b'{"schema":"wrong"}'})
    page.wait_for_function("document.getElementById('atlas11status').textContent.startsWith('Import refusé')")
    assert page.locator('#atlas11export').is_disabled()
    page.locator('#atlas11close').click()
    assert page.evaluate('JSON.stringify([...S])')==before
    print('final errors:',errors)
    assert not errors,errors
    expected=json.loads((root/'reference/Chayula_beta_stats_resultats_V10.7.json').read_text())
    for mode in ('historical','filtered'):
        actual=page.evaluate('(mode)=>window.computeBeta107(mode,false)',mode)
        assert actual==expected[mode], f'Regression: {mode}'
    print('All eight reference simulation cases match.')
    page.locator('#combatAudit11nav').click()
    assert 'Sans cible' in page.locator('#combatAudit11').inner_text()
    audit=page.evaluate('window.runCombatAudit11()')
    assert len(audit)==5
    assert audit[1]['metrics']['projectedDps']==0
    assert audit[1]['metrics']['admissibleDps'] is None
    assert page.evaluate('JSON.stringify([...S])')==before
    assert not errors,errors
    browser.close()
