"""Exercise the actual static chat UI with isolated sessions and no network.
Run after build: python scripts/check-agent-dialogues.py /tmp/results.jsonl
Requires Playwright with Chromium. Pass fixture names after the output path.
Each line: [language, domain, [question, required patterns], ...].
& joins required checks, | separates alternatives. ! forbids a match.
These checks flag candidates for review, not proof of full correctness.
"""
import collections
import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import shutil
import sys
import threading
import unicodedata

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]


def normalize(text):
    return "".join(c for c in unicodedata.normalize("NFKD", text.lower()) if not unicodedata.combining(c)).replace("ı", "i").replace("ß", "ss")


def matches(text, expected):
    norm = normalize(text)
    if not norm or re.search("guvenilir bir yanit|guvenilir bir cevap|yerel olarak dogrulayamadim|couldn.t (?:answer|verify)|keine verlassliche antwort|keine zuverlassige antwort|无法在本地确认|无法可靠回答", norm):
        return False
    if re.fullmatch(r"-?\d+", expected):
        return bool(re.search(r"(?<!\d)" + expected + r"(?!\d)", norm))
    return all(bool(re.search(rule.lstrip("!"), norm)) != rule.startswith("!") for rule in expected.split("&"))


class Local(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=root/"out", **kwargs)


def reset(page):
    page.evaluate("""()=>{const b=Array.from(document.querySelectorAll(".rail-new,button.ai-compact")).find(x=>x.offsetWidth);
      if(!b)throw Error("Missing new conversation control"); b.click()}""")
    page.wait_for_function("()=>!document.querySelector('.agent-turn')")


def ask(page, goal):
    return page.evaluate("""async goal=>{
      const wait=async f=>{
        const start=performance.now();
        while(!f()){
          if(performance.now()-start>10000) throw Error('Chat timeout: '+goal);
          await new Promise(resolve=>setTimeout(resolve,10));
        }
      };
      const q=selector=>document.querySelector(selector);
      const textarea=q('.agent-composer textarea');
      const now=performance.now();
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(textarea,goal);
      textarea.dispatchEvent(new Event('input',{bubbles:true}));
      await wait(()=>q('.agent-composer button.primary-button:enabled'));
      const previous=q('.agent-turn:last-child');
      q('.agent-composer button.primary-button').click();
      const turn=()=>Array.from(document.querySelectorAll('.agent-turn:not(.current)')).at(-1);
      await wait(()=>turn() && turn()!==previous && turn().querySelector('.user p')?.textContent===goal && turn().querySelector('.assistant')?.textContent.trim());
      const body=turn().querySelector('.assistant').cloneNode(true);
      const local=!!body.querySelector('.agent-response-mode.local');
      body.querySelectorAll('button,svg,details,.agent-response-mode,.agent-context-actions,.agent-message-actions,.brief-actions,.text-link,.agent-upgrade-answer').forEach(e=>e.remove());
      body.querySelectorAll('p,li,dt,dd,div,h3,h4,br,pre').forEach(e=>e.append('\\n'));
      return {local,answer:body.textContent.trim().replace(/\\n+/g,'\\n'),ms:Math.round(performance.now()-now),
              overflow:document.documentElement.scrollWidth>innerWidth+2};
    }""", goal)


def evaluate(path, fixtures):
    cases = []
    for name in fixtures:
        for index, line in enumerate((root/f'tests/fixtures/agent-{name}.jsonl').read_text().splitlines(), 1):
            lang, domain, *steps = json.loads(line)
            cases.append((name,index,lang,domain,steps))
    singles = [normalize(steps[0][0]) for *_, steps in cases if len(steps)==1]
    assert len(set(singles)) == len(singles), "duplicate questions"
    ThreadingHTTPServer.request_queue_size=128
    errors=[]
    totals=collections.Counter()
    with ThreadingHTTPServer(("127.0.0.1",0), Local) as server, sync_playwright() as pw, open(path,"x",encoding="utf-8") as out:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url="http://127.0.0.1:"+str(server.server_port)
        browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=["--no-sandbox"])
        for language in sorted(set(row[2] for row in cases),reverse=True):
            context=browser.new_context(viewport={"width":390,"height":840},service_workers="block",reduced_motion="reduce")
            context.route("**/*",lambda r:r.continue_() if r.request.url.startswith(url+"/") else r.abort())
            page=context.new_page()
            page.on("pageerror",lambda err:errors.append(str(err)[:100]))
            page.set_default_timeout(12000)
            page.goto(url+("/ajan/" if language=="tr" else "/"+language+"/agent/"),wait_until="load")
            page.wait_for_timeout(530)
            if page.locator(".consent-button:visible").count():
                page.locator(".consent-button:visible").first.click()
            page.locator(".agent-web").click()
            page.locator(".bq-research .search-choice").nth(2).click()
            for name,index,lang,domain,steps in cases:
                if lang!=language:
                    continue
                if page.locator(".agent-turn").count():
                    reset(page)
                passed=True
                for step,(goal,expected) in enumerate(steps,1):
                    result=ask(page,goal)
                    ok=matches(result["answer"],expected)
                    passed &= ok
                    out.write(json.dumps(dict(name=name,id=index,lang=lang,domain=domain,step=step,goal=goal,expected=expected,passed=ok,**result),ensure_ascii=False)+"\n")
                    out.flush()
                totals[name,passed]+=1
            context.close()
        browser.close()
        server.shutdown()
    print(dict(totals), "JS errors",errors[:2])
    if errors or any(not passed for _,passed in totals):
        sys.exit(1)


if __name__=="__main__":
    evaluate(sys.argv[1],sys.argv[2:] or ["legacy","transfer","threads"])
