"""ウルトラパックの 動く 壁紙（WebGL）6つ：見本ページ（作業場の <名前>/site/index.html の 壁紙の ブロック）を、アプリで 動かす 形（ksgl_<id>.js）に 直す。
     python3 kisekae/ultra/gl_conv.py [作業場のフォルダ（既定 /home/claude/work/pack）]   → kisekae/ultra/gl/<id>.js（リポジトリに 入れる：コードだけ・絵は 入れない）
   直す こと（中身の 動きは かえない）
     ・cv（キャンバス）・msg（字）・stage（入れもの）は アプリが わたす（ページの id を 見ない）
     ・見本の ボタン（今すぐ…・スロー・一時停止・アプリの大きさ）と なめらかさの 表示は 外す。ためし用の window.__… は もどす 値（api）に する
     ・絵と 形の ファイル名に 頭（kg_<id>_）を 付ける（アプリの 中の ファイルは 1つの 場所に 並ぶ）
     ・document／window に 付けた 見はりと IntersectionObserver・ResizeObserver は 消せる ように 覚えて おく（テーマを かえた ときに 片づける）
     ・アプリから 止める（ctl.hold）・控えめ（ctl.reduce：動きを へらす 設定と 同じ）・読めた（ctl.onReady）・GL が なくなった（ctl.onLost）"""
import os
import re
import sys

K = os.path.dirname(os.path.abspath(__file__))
WORK = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/pack'
# アプリの テーマの id → 見本の フォルダ（ラベル：見本の 壁紙の ブロックの 名前）
DEMOS = {'gear': 'clock', 'farm': 'nemuri', 'eclipse': 'wings', 'tcb': 'sando', 'moon': 'tsuki', 'dawn': 'kumo'}


def block(src):
    """壁紙の ブロック（label: { … }）の 中身と ラベル"""
    lines = src.split('\n')
    i0 = next(i for i, l in enumerate(lines) if re.fullmatch(r'[a-z]+: \{', l))
    label = lines[i0].split(':')[0]
    stop = next((i for i, l in enumerate(lines) if i > i0 and (l == 'fx: {' or l.strip() == '</script>')), None)
    j = next(i for i in range(stop - 1, i0, -1) if lines[i] == '}')
    return label, '\n'.join(lines[i0 + 1:j])


def cut(body, start_re, end_re, what):
    """start_re の 行から end_re の 行の 前まで を 消す（end_re の 行は 残す）"""
    lines = body.split('\n')
    a = next((i for i, l in enumerate(lines) if re.search(start_re, l)), None)
    assert a is not None, (what, 'start')
    b = next((i for i in range(a + 1, len(lines)) if re.search(end_re, lines[i])), None)
    assert b is not None, (what, 'end')
    return '\n'.join(lines[:a] + lines[b:])


def convert(tid, folder):
    src = open(os.path.join(WORK, folder, 'site', 'index.html'), encoding='utf-8').read()
    label, b = block(src)
    n0 = b.count('\n')
    # 1) キャンバス・字・入れもの は アプリが わたす
    b, k = re.subn(r"^  const cv = document\.getElementById\('cv'\), msg = document\.getElementById\('msg'\), stage = document\.getElementById\('stage'\);\n", '', b, flags=re.M)
    assert k == 1, (tid, 'cv')
    # 2) 動きを へらす：OS の 設定 か アプリの 控えめ
    b, k = re.subn(r"const REDUCE = !!\(window\.matchMedia && matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches\);",
                   "const REDUCE = !!ctl.reduce || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);", b)
    assert k == 1, (tid, 'reduce')
    # 3) なめらかさの 表示は 出さない
    b, k = re.subn(r"const fpsEl = document\.getElementById\('fps'\);", "const fpsEl = { textContent: '' };", b)
    assert k == 1, (tid, 'fps')
    # 4) 見本の ボタン：bApp から ためし用（window.__…）の 前まで
    b = cut(b, r"^  const bApp = document\.getElementById\('appsz'\)", r"^  (// ためし用|window\.__[a-z]+ = \{)", tid + ' buttons')
    # 5) ためし用 → api
    b, k = re.subn(r"^  window\.__[a-z]+ = \{", '  API = { kick: () => schedule(), halt: () => halt(),', b, flags=re.M)
    assert k == 1, (tid, 'hook')
    # 6) 説明の 字（hint）を かえる 行は 外す
    b = re.sub(r"\n[ ]+if \(REDUCE\) \{ const p = document\.getElementById\('hint'\);[^\n]*\}", '', b)
    b = re.sub(r"\n[ ]+if \(REDUCE\) document\.getElementById\('hint'\)\.textContent = [^\n]*;", '', b)
    # 7) 見はりを 覚える（片づけ用）
    b = b.replace('document.addEventListener(', 'on(document, ').replace('window.addEventListener(', 'on(window, ')
    # 8) 止める：アプリの hold・片づけた あと
    b, k = re.subn(r"const running = \(\) => ready && !paused && visible && !covered && seen\.size > 0;",
                   "const running = () => ready && !paused && visible && !covered && seen.size > 0 && !ctl.hold && !ctl.dead;", b)
    assert k == 1, (tid, 'running')
    # 9) 絵と 形の ファイル名
    b, k1 = re.subn(r"loadImg\('([^']+)'\)", lambda m: f"loadImg(B('{m.group(1)}'))", b)
    b, k2 = re.subn(r"fetch\('([^']+)'\)", lambda m: f"fetch(B('{m.group(1)}'))", b)
    b, k3 = re.subn(r"im\.src = '([^']+\.webp)'", lambda m: f"im.src = B('{m.group(1)}')", b)
    b = b.replace('stage.insertBefore(im, msg)', 'stage.appendChild(im)')
    # 第4.280版：翼の 形（wing.json：base64 の 中身）は アプリでは 中身 そのままの wing.bin（kisekae/ultra/collect_assets.py：文字の 検査で 偶然の 字が 出ない・読むのも 速い）
    b = re.sub(r"fetch\(B\('wing\.json'\)\)\.then\(r => \{ if \(!r\.ok\) throw new Error\('wing\.json'\); return r\.json\(\); \}\)\s*\.then\(j => \{ const t = atob\(j\.data\), u = new Uint8Array\(t\.length\); for \(let i = 0; i < t\.length; i\+\+\) u\[i\] = t\.charCodeAt\(i\); return u\.buffer; \}\)",
               "fetch(B('wing.bin')).then(r => { if (!r.ok) throw new Error('wing.bin'); return r.arrayBuffer(); })", b)
    # 10) 読めた
    b, k = re.subn(r"ready = true; msg\.style\.display = 'none';", "ready = true; msg.style.display = 'none'; Promise.resolve().then(() => { try { if (!ctl.dead && ctl.onReady) ctl.onReady(); } catch (e) { } });", b)
    assert k == 1, (tid, 'ready')
    left = re.findall(r"document\.getElementById\('[a-z]+'\)|window\.__[a-z]+", b)
    assert not left, (tid, left)
    body = '\n'.join(('  ' + l if l else l) for l in b.split('\n'))
    out = f"""// ウルトラパックの 動く 壁紙「{tid}」（kisekae/ultra/gl_conv.py が 見本ページから 作る：手で 直さない）
(function () {{
  'use strict';
  const KSGL = window.KSGL = window.KSGL || {{}};
  KSGL[{tid!r}] = function (stage, base, ctl) {{
    ctl = ctl || {{}};
    const B = n => base + String(n).replace(/^theme\\//, 't_');
    const OFF = [], OBS = [];
    const on = (t, ev, fn, o) => {{ t.addEventListener(ev, fn, o); OFF.push(() => t.removeEventListener(ev, fn, o)); }};
    const IntersectionObserver = window.IntersectionObserver ? function (cb, o) {{ const x = new window.IntersectionObserver(cb, o); OBS.push(x); return x; }} : undefined;
    const ResizeObserver = window.ResizeObserver ? function (cb) {{ const x = new window.ResizeObserver(cb); OBS.push(x); return x; }} : undefined;
    const cv = document.createElement('canvas'); cv.width = 4; cv.height = 2; cv.setAttribute('aria-hidden', 'true'); stage.appendChild(cv);
    const msg = {{ style: {{}}, get textContent() {{ return ctl.err || ''; }}, set textContent(v) {{ ctl.err = String(v || ''); try {{ if (ctl.err && ctl.fail) ctl.fail(ctl.err); }} catch (e) {{ }} }} }};
    on(cv, 'webglcontextlost', e => {{ e.preventDefault(); ctl.lost = true; try {{ if (ctl.onLost) ctl.onLost(); }} catch (x) {{ }} }});
    let API = null;
    {label}: {{
{body}
    }}
    const api = API || {{}};
    return {{
      api: api, canvas: cv,
      kick() {{ try {{ if (api.kick) api.kick(); }} catch (e) {{ }} }},
      destroy() {{
        ctl.dead = true;
        try {{ if (api.halt) api.halt(); }} catch (e) {{ }}
        OBS.forEach(o => {{ try {{ o.disconnect(); }} catch (e) {{ }} }}); OBS.length = 0;
        OFF.forEach(f => {{ try {{ f(); }} catch (e) {{ }} }}); OFF.length = 0;
        try {{ const g = cv.getContext('webgl2') || cv.getContext('webgl'); const x = g && g.getExtension('WEBGL_lose_context'); if (x && !ctl.lost) x.loseContext(); }} catch (e) {{ }}
        if (cv.parentNode) cv.parentNode.removeChild(cv);
      }}
    }};
  }};
}})();
"""
    return out, n0


if __name__ == '__main__':
    os.makedirs(os.path.join(K, 'gl'), exist_ok=True)
    for tid, folder in DEMOS.items():
        js, n = convert(tid, folder)
        open(os.path.join(K, 'gl', tid + '.js'), 'w', encoding='utf-8').write(js)
        print(tid, folder, n, 'lines →', js.count('\n'))
