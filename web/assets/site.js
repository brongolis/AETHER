'use strict';
const $ = (s) => document.querySelector(s);
const menu = $('.menu'), nav = $('#navigation');
function closeMenu() { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
menu.addEventListener('click', () => { const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); });
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); } });
const tabs = [...document.querySelectorAll('.demo-tabs [role=tab]')];
function selectTab(tab, focus = false) {
  tabs.forEach(t => { const selected = t === tab; t.setAttribute('aria-selected', String(selected)); t.tabIndex = selected ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !selected; });
  if (focus) tab.focus();
}
tabs.forEach((t,i) => { t.addEventListener('click', () => selectTab(t)); t.addEventListener('keydown', e => { let next; if (e.key==='ArrowRight'||e.key==='ArrowDown') next=(i+1)%tabs.length; else if(e.key==='ArrowLeft'||e.key==='ArrowUp') next=(i+tabs.length-1)%tabs.length; else if(e.key==='Home') next=0; else if(e.key==='End') next=tabs.length-1; else return; e.preventDefault(); selectTab(tabs[next],true); }); });
const themes = [ ['Obsidian','#0e1117','#1d2430','#94bff0'], ['Graphite','#111316','#242930','#a7b0bc'], ['Midnight','#090f1a','#15243a','#7898c8'], ['Frost','#101820','#202f3c','#91b9cf'], ['Eclipse','#0d1018','#1d2636','#8b98b4'], ['Dusk','#15121a','#282030','#b69db7'], ['Signal','#0b1517','#183032','#84b9b2'], ['Haze','#151718','#2d3030','#b4bab4'] ];
const swatches = $('#swatches'), win = $('#app-window');
for (const [name,base,surface,accent] of themes) {
  const button = document.createElement('button'); button.type='button'; button.setAttribute('aria-pressed', String(name==='Eclipse')); button.setAttribute('aria-label', `Preview ${name} theme`);
  const sample=document.createElement('i'); sample.setAttribute('aria-hidden','true'); for (const [key,val] of [['--sw-base',base],['--sw-surface',surface],['--sw-accent',accent]]) sample.style.setProperty(key,val);
  button.append(sample,document.createTextNode(name)); swatches.append(button);
  button.addEventListener('click', () => { for (const [key,val] of [['--demo-base',base],['--demo-surface',surface],['--demo-accent',accent]]) win.style.setProperty(key,val); $('#theme-label').textContent=name; swatches.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button))); });
}
// The permanent download URL works independently of the optional metadata request.
// GitHub can rate-limit anonymous API requests; never disable downloads just for that.
(async function loadRelease() {
  const config = window.AETHER_RELEASE;
  if (!config || config.repository !== 'brongolis/AETHER' || config.asset !== 'AETHER.exe') return;
  const repo = `https://github.com/${config.repository}`;
  try {
    const response = await fetch(`https://api.github.com/repos/${config.repository}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(7000)
    });
    if (!response.ok) return;
    const release = await response.json();
    if (release.draft || release.prerelease) return;
    const asset = Array.isArray(release.assets) && release.assets.find(a => a.name === config.asset && a.state === 'uploaded');
    const version = typeof release.tag_name === 'string' && /^v?\d+\.\d+\.\d+$/.test(release.tag_name) ? release.tag_name.replace(/^v?/, 'v') : 'Latest release';
    const link = $('#release-download');
    if (!asset) {
      link.href = `${repo}/releases/latest`;
      link.querySelector('span').textContent = 'View latest release';
      $('#release-status').textContent = 'Executable not attached';
      $('#release-note').textContent = 'The latest release does not include AETHER.exe. Check GitHub for available files.';
      return;
    }
    $('#release-version').textContent = version;
    $('#release-status').textContent = 'Published release';
    $('.release-status').style.color = 'var(--green)';
    const size = Number.isFinite(asset.size) && asset.size > 0 ? ` · ${(asset.size/1048576).toFixed(1)} MiB` : '';
    $('#release-note').textContent = `${version}${size} · Windows x64`;
    const digest = typeof asset.digest === 'string' && /^sha256:[a-f0-9]{64}$/i.test(asset.digest) ? asset.digest.slice(7) : null;
    if (digest) {
      $('#checksum').hidden = false; $('#sha').textContent = digest;
      $('.copy').addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(digest); $('#copy-status').textContent = ' Copied.'; }
        catch { const range = document.createRange(); range.selectNodeContents($('#sha')); const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range); $('#copy-status').textContent = ' Selected. Press Ctrl+C to copy.'; }
      });
    }
  } catch { /* Offline or API unavailable: retain the permanent GitHub download and release links. */ }
})();
