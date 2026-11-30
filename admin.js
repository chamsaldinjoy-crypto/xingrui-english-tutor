(function () {
  const $ = id => document.getElementById(id);
  const STORE_KEY = 'tutor_admin_github_config';
  const FILE = 'content.json';
  let cfg = null;
  let currentSha = null;
  let currentContent = null;

  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function showMsg(el, text, ok){ el.className = 'msg ' + (ok?'ok':'err'); el.textContent = text; }

  // ---------- config persistence (local browser only) ----------
  function loadCfg(){
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch(e){ return null; }
  }
  function saveCfg(c){ localStorage.setItem(STORE_KEY, JSON.stringify(c)); }
  function clearCfg(){ localStorage.removeItem(STORE_KEY); }

  function prefill(){
    const c = loadCfg();
    if(c){
      $('cfgOwner').value = c.owner || '';
      $('cfgRepo').value = c.repo || '';
      $('cfgBranch').value = c.branch || 'main';
      $('cfgToken').value = c.token || '';
    }
  }

  // ---------- GitHub API ----------
  function api(path){
    const base = 'https://api.github.com/repos/' + encodeURIComponent(cfg.owner) + '/' + encodeURIComponent(cfg.repo);
    return base + path + (path.indexOf('?')>=0?'&':'?') + 't=' + Date.now();
  }
  function headers(){
    return {
      'Authorization': 'Bearer ' + cfg.token,
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json'
    };
  }
  function utf8ToBase64(str){
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    const chunk = 0x8000;
    for(let i=0;i<bytes.length;i+=chunk){
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i+chunk));
    }
    return btoa(bin);
  }
  function base64ToUtf8(b64){
    const bin = atob((b64||'').replace(/\s/g,''));
    const bytes = new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++) bytes[i]=bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  async function fetchFile(){
    const res = await fetch(api('/contents/' + FILE + '?ref=' + encodeURIComponent(cfg.branch)), { headers: headers() });
    if(res.status === 401) throw new Error('令牌无效或已过期，请检查访问令牌');
    if(res.status === 404) throw new Error('找不到仓库或 content.json 文件，请检查用户名、仓库名和分支');
    if(res.status === 403) throw new Error('没有访问权限，请确认令牌勾选了 repo 权限');
    if(!res.ok) throw new Error('读取失败（HTTP ' + res.status + '）');
    const data = await res.json();
    currentSha = data.sha;
    const text = base64ToUtf8(data.content);
    return JSON.parse(text);
  }

  async function commitFile(obj){
    const contentStr = JSON.stringify(obj, null, 2) + '\n';
    const body = {
      message: '更新网站内容（来自管理后台）',
      content: utf8ToBase64(contentStr),
      branch: cfg.branch
    };
    if(currentSha) body.sha = currentSha;
    const res = await fetch(api('/contents/' + FILE), {
      method: 'PUT', headers: headers(), body: JSON.stringify(body)
    });
    if(res.status === 401) throw new Error('令牌无效，请重新连接');
    if(res.status === 403) throw new Error('令牌没有写入权限，请确认勾选了 repo 权限');
    if(!res.ok){
      let detail = '';
      try { const j = await res.json(); detail = j.message ? ('：' + j.message) : ''; } catch(e){}
      throw new Error('保存失败（HTTP ' + res.status + '）' + detail);
    }
    const data = await res.json();
    if(data && data.content && data.content.sha) currentSha = data.content.sha;
  }

  // ---------- connect ----------
  $('connectBtn').addEventListener('click', async function(){
    const owner = $('cfgOwner').value.trim();
    const repo = $('cfgRepo').value.trim();
    const branch = $('cfgBranch').value.trim() || 'main';
    const token = $('cfgToken').value.trim();
    if(!owner || !repo || !token){ showMsg($('setupMsg'), '请把用户名、仓库名和令牌都填好', false); return; }
    const btn = this; btn.disabled = true; btn.textContent = '连接中…';
    cfg = { owner, repo, branch, token };
    try {
      const content = await fetchFile();
      saveCfg(cfg);
      currentContent = content;
      $('repoLabel').textContent = owner + '/' + repo;
      $('setupView').style.display = 'none';
      $('appView').style.display = 'block';
      buildEditor(content);
    } catch(e){
      showMsg($('setupMsg'), e.message || '连接失败，请检查填写的信息', false);
    } finally {
      btn.disabled = false; btn.textContent = '连接并加载网站内容';
    }
  });

  $('resetBtn').addEventListener('click', function(){
    clearCfg(); cfg = null; currentSha = null;
    $('appView').style.display = 'none';
    $('setupView').style.display = 'block';
    $('cfgToken').value = '';
    showMsg($('setupMsg'), '', true);
  });

  // ---------- editor builders ----------
  function fText(label, path, val, max){
    return `<div class="field"><label>${esc(label)}</label><input type="text" maxlength="${max||300}" data-path="${path}" value="${esc(val)}"></div>`;
  }
  function fArea(label, path, val){
    return `<div class="field"><label>${esc(label)}</label><textarea data-path="${path}">${esc(val)}</textarea></div>`;
  }
  function repeater(label, path, items, fields){
    const html = (items||[]).map((item,i)=>{
      const inner = fields.map(fd=>{
        const p = `${path}.${i}.${fd.key}`;
        return fd.area ? fArea(fd.label, p, item[fd.key]) : fText(fd.label, p, item[fd.key]);
      }).join('');
      return `<div class="repeater-item"><button type="button" class="btn btn-danger del" data-del="${path}" data-index="${i}">删除</button><h4>${esc(label)} ${i+1}</h4>${inner}</div>`;
    }).join('');
    return `<div class="repeater" data-repeater="${path}">${html}<button type="button" class="btn btn-ghost" data-add="${path}">+ 添加${esc(label)}</button></div>`;
  }

  function buildEditor(c){
    $('editor').innerHTML = `
      <div class="card"><h3>网站基本信息</h3><p class="sub">显示在浏览器标题和导航栏。</p>
        <div class="grid2">${fText('网站名称','siteName',c.siteName)}${fText('一句话介绍','siteTagline',c.siteTagline)}</div>
        ${fText('接收咨询的邮箱','contactEmail',c.contactEmail)}
        <p class="hint" style="color:#b91c1c">访客提交的咨询会发到这个邮箱。第一次收到留言时，去邮箱里点一下 FormSubmit 的确认链接即可激活。</p>
      </div>

      <div class="card"><h3>首页横幅</h3>
        <div class="grid2">${fText('小标签','hero.badge',c.hero.badge)}${fText('大标题','hero.title',c.hero.title)}</div>
        ${fArea('副标题描述','hero.subtitle',c.hero.subtitle)}
        <div class="grid2">${fText('主按钮文字','hero.primaryCta',c.hero.primaryCta)}${fText('次按钮文字','hero.secondaryCta',c.hero.secondaryCta)}</div>
        <div class="grid3">
          ${fText('数据1 数字','hero.stat1Value',c.hero.stat1Value)}${fText('数据1 说明','hero.stat1Label',c.hero.stat1Label)}
          ${fText('数据2 数字','hero.stat2Value',c.hero.stat2Value)}${fText('数据2 说明','hero.stat2Label',c.hero.stat2Label)}
          ${fText('数据3 数字','hero.stat3Value',c.hero.stat3Value)}${fText('数据3 说明','hero.stat3Label',c.hero.stat3Label)}
        </div>
      </div>

      <div class="card"><h3>关于我</h3>
        <div class="grid2">${fText('小标题','about.eyebrow',c.about.eyebrow)}${fText('标题','about.title',c.about.title,120)}</div>
        ${fArea('自我介绍 第1段','about.paragraphs.0',c.about.paragraphs[0])}
        ${fArea('自我介绍 第2段','about.paragraphs.1',c.about.paragraphs[1])}
        ${fText('优势标签（用顿号分隔）','about.badgesJoined',(c.about.badges||[]).join('、'),300)}
      </div>

      <div class="card"><h3>课程安排</h3><p class="sub">图标可选：laptop / globe / home</p>
        <div class="grid2">${fText('区块标题','coursesTitle',c.coursesTitle)}${fText('区块副标题','coursesSubtitle',c.coursesSubtitle,120)}</div>
        ${repeater('课程','courses',c.courses,[
          {key:'icon',label:'图标(laptop/globe/home)'},{key:'tag',label:'课程标签'},{key:'title',label:'课程标题'},
          {key:'desc',label:'课程介绍',area:true},{key:'pointsJoined',label:'特点（用顿号分隔）'}
        ])}
      </div>

      <div class="card"><h3>为什么选择我</h3>
        <div class="grid2">${fText('区块标题','whyTitle',c.whyTitle)}${fText('区块副标题','whySubtitle',c.whySubtitle,120)}</div>
        ${repeater('优势','why',c.why,[
          {key:'icon',label:'图标(target/chart/calendar/heart)'},{key:'title',label:'标题'},{key:'desc',label:'说明',area:true}
        ])}
      </div>

      <div class="card"><h3>服务范围</h3>
        ${fText('标题','areaTitle',c.areaTitle)}
        ${fArea('说明文字','areaText',c.areaText)}
      </div>

      <div class="card"><h3>联系方式</h3><p class="sub">留空的项目不会显示在网站上。</p>
        <div class="grid2">${fText('小标题','contact.eyebrow',c.contact.eyebrow)}${fText('标题','contact.title',c.contact.title,120)}</div>
        ${fArea('副标题','contact.subtitle',c.contact.subtitle)}
        <div class="grid2">${fText('电话（留空则不显示）','contact.phone',c.contact.phone)}${fText('微信（留空则不显示）','contact.wechat',c.contact.wechat)}</div>
        ${fText('所在地','contact.address',c.contact.address)}
        ${fText('表单提示语','contact.formNote',c.contact.formNote,120)}
        <p class="hint" style="margin-top:12px;color:#b91c1c">收费标准属于你的私密信息，请勿填写在这里。</p>
      </div>

      <div class="card"><h3>页脚</h3>
        ${fText('版权标语','footer.copyright',c.footer.copyright,120)}
        ${fText('页脚说明','footer.note',c.footer.note,160)}
      </div>`;
    bindRepeaterEvents();
  }

  function bindRepeaterEvents(){
    $('editor').querySelectorAll('[data-add]').forEach(btn=>{
      btn.onclick = ()=>{
        const path = btn.getAttribute('data-add');
        const container = btn.closest('.repeater');
        const idx = container.querySelectorAll('.repeater-item').length;
        const tpl = path==='courses'
          ? {icon:'laptop',tag:'新课程',title:'课程标题',desc:'课程介绍',pointsJoined:'特点一、特点二'}
          : {icon:'target',title:'标题',desc:'说明'};
        const fields = path==='courses'
          ? [{key:'icon',label:'图标(laptop/globe/home)'},{key:'tag',label:'课程标签'},{key:'title',label:'课程标题'},{key:'desc',label:'课程介绍',area:true},{key:'pointsJoined',label:'特点（用顿号分隔）'}]
          : [{key:'icon',label:'图标(target/chart/calendar/heart)'},{key:'title',label:'标题'},{key:'desc',label:'说明',area:true}];
        const inner = fields.map(fd=>{
          const p = `${path}.${idx}.${fd.key}`;
          return fd.area ? fArea(fd.label,p,tpl[fd.key]||'') : fText(fd.label,p,tpl[fd.key]||'');
        }).join('');
        const div = document.createElement('div');
        div.className = 'repeater-item';
        div.innerHTML = `<button type="button" class="btn btn-danger del" data-del="${path}" data-index="${idx}">删除</button><h4>${path==='courses'?'课程':'优势'} ${idx+1}</h4>${inner}`;
        container.insertBefore(div, btn);
        bindRepeaterEvents();
      };
    });
    $('editor').querySelectorAll('[data-del]').forEach(btn=>{
      btn.onclick = ()=>{ btn.closest('.repeater-item').remove(); bindRepeaterEvents(); };
    });
  }

  function setPath(obj, path, value){
    const parts = path.split('.');
    let cur = obj;
    for(let i=0;i<parts.length-1;i++){
      const k = parts[i];
      if(!(k in cur)) cur[k] = /^\d+$/.test(parts[i+1]) ? [] : {};
      cur = cur[k];
    }
    cur[parts[parts.length-1]] = value;
  }
  function splitList(s){ return String(s||'').split(/[、,，]/).map(x=>x.trim()).filter(Boolean); }

  function collectEditor(){
    const c = JSON.parse(JSON.stringify(currentContent));
    $('editor').querySelectorAll('[data-path]').forEach(el=>{
      const p = el.getAttribute('data-path');
      if(/^(courses|why)\.\d+\./.test(p)) return;
      setPath(c, p, el.value);
    });
    ['courses','why'].forEach(key=>{
      const container = $('editor').querySelector(`[data-repeater="${key}"]`);
      if(!container) return;
      const items = [];
      container.querySelectorAll('.repeater-item').forEach(item=>{
        const obj = {};
        item.querySelectorAll('[data-path]').forEach(el=>{
          const field = el.getAttribute('data-path').split('.').pop();
          obj[field] = el.value;
        });
        items.push(obj);
      });
      c[key] = items;
    });
    if(c.about.badgesJoined !== undefined){ c.about.badges = splitList(c.about.badgesJoined); delete c.about.badgesJoined; }
    (c.courses||[]).forEach(x=>{
      if(x.pointsJoined!==undefined){ x.points = splitList(x.pointsJoined); delete x.pointsJoined; }
    });
    return c;
  }

  $('saveBtn').addEventListener('click', async function(){
    const btn = this;
    const st = $('saveStatus');
    const obj = collectEditor();
    btn.disabled = true; btn.textContent = '保存中…'; st.className = 'status';
    try {
      await commitFile(obj);
      currentContent = obj;
      st.className = 'status ok';
      st.textContent = '已发布！约 1 分钟后刷新你的网站就能看到新内容。';
    } catch(e){
      st.className = 'status err';
      st.textContent = (e.message || '保存失败，请重试');
    } finally {
      btn.disabled = false; btn.textContent = '保存并发布';
    }
  });

  // auto-restore session
  const saved = loadCfg();
  if(saved && saved.owner && saved.repo && saved.token){
    cfg = saved;
    $('connectBtn').click();
  } else {
    prefill();
  }
})();
