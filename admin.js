(function () {
  const $ = id => document.getElementById(id);
  const STORE_KEY = 'joyjia_admin_github_config';
  const FILE = 'content.json';
  let cfg = null, currentSha = null, currentContent = null;

  const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function showMsg(el,text,ok){el.className='msg '+(ok?'ok':'err');el.textContent=text;}
  function loadCfg(){try{return JSON.parse(localStorage.getItem(STORE_KEY)||'null');}catch(e){return null;}}
  function saveCfg(c){localStorage.setItem(STORE_KEY,JSON.stringify(c));}
  function clearCfg(){localStorage.removeItem(STORE_KEY);}

  function api(path){const base='https://api.github.com/repos/'+encodeURIComponent(cfg.owner)+'/'+encodeURIComponent(cfg.repo);return base+path+(path.indexOf('?')>=0?'&':'?')+'t='+Date.now();}
  function headers(){return{'Authorization':'Bearer '+cfg.token,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'};}
  function utf8ToBase64(str){const bytes=new TextEncoder().encode(str);let bin='';const chunk=0x8000;for(let i=0;i<bytes.length;i+=chunk)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+chunk));return btoa(bin);}
  function base64ToUtf8(b64){const bin=atob((b64||'').replace(/\s/g,''));const bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return new TextDecoder().decode(bytes);}

  async function fetchFile(){
    const res=await fetch(api('/contents/'+FILE+'?ref='+encodeURIComponent(cfg.branch)),{headers:headers()});
    if(res.status===401)throw new Error('令牌无效或已过期');
    if(res.status===404)throw new Error('找不到仓库或 content.json，请检查用户名、仓库名、分支');
    if(res.status===403)throw new Error('没有访问权限，请确认令牌勾选了 repo 权限');
    if(!res.ok)throw new Error('读取失败（HTTP '+res.status+'）');
    const data=await res.json();currentSha=data.sha;
    return JSON.parse(base64ToUtf8(data.content));
  }
  async function commitFile(obj){
    const body={message:'更新网站内容（来自管理后台）',content:utf8ToBase64(JSON.stringify(obj,null,2)+'\n'),branch:cfg.branch};
    if(currentSha)body.sha=currentSha;
    const res=await fetch(api('/contents/'+FILE),{method:'PUT',headers:headers(),body:JSON.stringify(body)});
    if(res.status===401)throw new Error('令牌无效，请重新连接');
    if(res.status===403)throw new Error('令牌没有写入权限，请确认勾选 repo 权限');
    if(!res.ok){let d='';try{const j=await res.json();d=j.message?('：'+j.message):'';}catch(e){}throw new Error('保存失败（HTTP '+res.status+'）'+d);}
    const data=await res.json();if(data&&data.content&&data.content.sha)currentSha=data.content.sha;
  }

  $('connectBtn').addEventListener('click',async function(){
    const owner=$('cfgOwner').value.trim(),repo=$('cfgRepo').value.trim(),branch=$('cfgBranch').value.trim()||'main',token=$('cfgToken').value.trim();
    if(!owner||!repo||!token){showMsg($('setupMsg'),'请填好用户名、仓库名和令牌',false);return;}
    const btn=this;btn.disabled=true;btn.textContent='连接中…';
    cfg={owner,repo,branch,token};
    try{
      const content=await fetchFile();saveCfg(cfg);currentContent=content;
      $('repoLabel').textContent=owner+'/'+repo;
      $('setupView').style.display='none';$('appView').style.display='block';
      buildEditor(content);
    }catch(e){showMsg($('setupMsg'),e.message||'连接失败',false);}
    finally{btn.disabled=false;btn.textContent='连接并加载网站内容';}
  });
  $('resetBtn').addEventListener('click',()=>{clearCfg();cfg=null;currentSha=null;$('appView').style.display='none';$('setupView').style.display='block';$('cfgToken').value='';});

  function fText(label,path,val,max){return `<div class="field"><label>${esc(label)}</label><input type="text" maxlength="${max||300}" data-path="${path}" value="${esc(val)}"></div>`;}
  function fArea(label,path,val){return `<div class="field"><label>${esc(label)}</label><textarea data-path="${path}">${esc(val)}</textarea></div>`;}
  function repeater(label,path,items,fields,ph){
    const html=(items||[]).map((item,i)=>{
      const inner=fields.map(fd=>{
        const p=`${path}.${i}.${fd.key}`;
        if(fd.photo)return `<div class="field"><label>${esc(fd.label)}</label><input type="text" data-path="${p}" value="${esc(item[fd.key])}" placeholder="留空则显示渐变占位"><div class="hint">照片请上传到仓库，或直接填图片网址（https://...）</div></div>`;
        return fd.area?fArea(fd.label,p,item[fd.key]):fText(fd.label,p,item[fd.key]);
      }).join('');
      return `<div class="repeater-item"><button type="button" class="btn btn-danger del" data-del="${path}">删除</button><h4>${esc(label)} ${i+1}</h4>${inner}</div>`;
    }).join('');
    return `<div class="repeater" data-repeater="${path}">${html}<button type="button" class="btn btn-ghost" data-add="${path}">+ 添加${esc(label)}</button></div>`;
  }

  const TEACHER_FIELDS=[
    {key:'badge',label:'标签（如：主讲·国内教师）'},
    {key:'name',label:'英文名'},
    {key:'nameCn',label:'中文名/称呼'},
    {key:'role',label:'身份（英文，如 Founding Tutor）'},
    {key:'photo',label:'照片网址（可留空）',photo:true},
    {key:'detail',label:'简介',area:true},
    {key:'tagsJoined',label:'擅长领域（用顿号分隔）'}
  ];
  const MODE_FIELDS=[
    {key:'icon',label:'图标（laptop / pin）'},
    {key:'num',label:'编号（如 01）'},
    {key:'title',label:'标题'},
    {key:'desc',label:'描述',area:true},
    {key:'tagsJoined',label:'标签（用顿号分隔）'}
  ];

  function buildEditor(c){
    $('editor').innerHTML=`
      <div class="card"><h3>品牌信息</h3>
        <div class="grid3">${fText('中文名','brand.nameCn',c.brand.nameCn)}${fText('英文名','brand.nameEn',c.brand.nameEn)}${fText('标志字母','brand.mark',c.brand.mark)}</div>
        ${fText('接收咨询邮箱','contactEmail',c.contactEmail)}
        <p class="hint" style="color:#b91c1c">访客表单会发到这个邮箱。收费标准属私密信息，请勿填在任何字段。</p>
      </div>

      <div class="card"><h3>首页</h3>
        ${fText('小标签','hero.eyebrow',c.hero.eyebrow)}
        ${fText('标题第一行','hero.titleLine1',c.hero.titleLine1)}${fText('标题第二行（金色）','hero.titleLine2',c.hero.titleLine2)}
        ${fArea('副标题','hero.subtitle',c.hero.subtitle)}
        <div class="grid2">${fText('主按钮','hero.primaryCta',c.hero.primaryCta)}${fText('次按钮','hero.secondaryCta',c.hero.secondaryCta)}</div>
        <div class="grid3">${fText('数据1','hero.meta1Value',c.hero.meta1Value)}${fText('数据2','hero.meta2Value',c.hero.meta2Value)}${fText('数据3','hero.meta3Value',c.hero.meta3Value)}</div>
        <div class="grid3">${fText('数据1说明','hero.meta1Label',c.hero.meta1Label)}${fText('数据2说明','hero.meta2Label',c.hero.meta2Label)}${fText('数据3说明','hero.meta3Label',c.hero.meta3Label)}</div>
      </div>

      <div class="card"><h3>上课方式（线上 / 线下）</h3>
        ${fText('区块标题','modesTitle',c.modesTitle)}${fArea('区块副标题','modesSubtitle',c.modesSubtitle)}
        ${repeater('上课方式','modes',c.modes,MODE_FIELDS)}
      </div>

      <div class="card"><h3>老师团队（悬停放大的卡片）</h3><p class="sub">可增删老师。照片：上传到 GitHub 仓库后填文件名，或填完整图片网址。留空显示渐变占位。</p>
        ${fText('区块标题','facultyTitle',c.facultyTitle)}${fText('区块副标题','facultySubtitle',c.facultySubtitle,120)}${fText('提示文字','facultyHint',c.facultyHint)}
        ${repeater('老师','teachers',c.teachers,TEACHER_FIELDS)}
      </div>

      <div class="card"><h3>理念声明</h3>
        ${fText('小标题','statement.eyebrow',c.statement.eyebrow)}
        ${fText('第一句','statement.bigLine1',c.statement.bigLine1,120)}
        ${fText('第二句（用<em>标签强调）','statement.bigLine2',c.statement.bigLine2,120)}
        ${fText('第三句（用<em>标签强调）','statement.bigLine3',c.statement.bigLine3,120)}
      </div>

      <div class="card"><h3>课程内容</h3>
        ${fText('区块标题','coursesTitle',c.coursesTitle)}
        ${repeater('课程','courses',c.courses,[{key:'num',label:'编号'},{key:'title',label:'标题'},{key:'desc',label:'说明',area:true}])}
      </div>

      <div class="card"><h3>联系方式</h3>
        <div class="grid2">${fText('小标题','contact.eyebrow',c.contact.eyebrow)}${fArea('标题（可换行）','contact.title',c.contact.title)}</div>
        ${fArea('副标题','contact.subtitle',c.contact.subtitle)}
        <div class="grid2">${fText('电话','contact.phone',c.contact.phone)}${fText('微信','contact.wechat',c.contact.wechat)}</div>
        ${fText('所在地','contact.address',c.contact.address)}
        ${fText('表单提示','contact.formNote',c.contact.formNote,120)}
      </div>

      <div class="card"><h3>页脚</h3>${fText('标语','footer.tagline',c.footer.tagline,120)}</div>`;
    bindEvents();
  }

  function templates(path){
    if(path==='teachers')return{badge:'国内教师',name:'New',nameCn:'新老师',role:'Tutor',photo:'',detail:'老师介绍',tagsJoined:'语法、阅读'};
    if(path==='modes')return{icon:'laptop',num:'03',title:'新方式',desc:'描述',tagsJoined:'标签一、标签二'};
    return{num:'05',title:'新课程',desc:'说明'};
  }
  function fieldsFor(path){
    if(path==='teachers')return TEACHER_FIELDS;
    if(path==='modes')return MODE_FIELDS;
    return[{key:'num',label:'编号'},{key:'title',label:'标题'},{key:'desc',label:'说明',area:true}];
  }
  function bindEvents(){
    $('editor').querySelectorAll('[data-add]').forEach(btn=>{
      btn.onclick=()=>{
        const path=btn.getAttribute('data-add'),container=btn.closest('.repeater');
        const idx=container.querySelectorAll('.repeater-item').length,tpl=templates(path),fields=fieldsFor(path);
        const inner=fields.map(fd=>{const p=`${path}.${idx}.${fd.key}`;
          if(fd.photo)return `<div class="field"><label>${esc(fd.label)}</label><input type="text" data-path="${p}" value="" placeholder="留空显示渐变占位"></div>`;
          return fd.area?fArea(fd.label,p,tpl[fd.key]||''):fText(fd.label,p,tpl[fd.key]||'');
        }).join('');
        const div=document.createElement('div');div.className='repeater-item';
        const label=path==='teachers'?'老师':path==='modes'?'上课方式':'课程';
        div.innerHTML=`<button type="button" class="btn btn-danger del" data-del="${path}">删除</button><h4>${label} ${idx+1}</h4>${inner}`;
        container.insertBefore(div,btn);bindEvents();
      };
    });
    $('editor').querySelectorAll('[data-del]').forEach(btn=>{btn.onclick=()=>{btn.closest('.repeater-item').remove();bindEvents();};});
  }

  function setPath(obj,path,value){const parts=path.split('.');let cur=obj;for(let i=0;i<parts.length-1;i++){const k=parts[i];if(!(k in cur))cur[k]=/^\d+$/.test(parts[i+1])?[]:{};cur=cur[k];}cur[parts[parts.length-1]]=value;}
  const splitList=s=>String(s||'').split(/[、,，]/).map(x=>x.trim()).filter(Boolean);

  function collect(){
    const c=JSON.parse(JSON.stringify(currentContent));
    $('editor').querySelectorAll('[data-path]').forEach(el=>{const p=el.getAttribute('data-path');if(/^(teachers|modes|courses)\.\d+\./.test(p))return;setPath(c,p,el.value);});
    ['teachers','modes','courses'].forEach(key=>{
      const container=$('editor').querySelector(`[data-repeater="${key}"]`);if(!container)return;
      const items=[];
      container.querySelectorAll('.repeater-item').forEach(item=>{const obj={};item.querySelectorAll('[data-path]').forEach(el=>{const f=el.getAttribute('data-path').split('.').pop();obj[f]=el.value;});items.push(obj);});
      c[key]=items;
    });
    (c.teachers||[]).forEach(x=>{if(x.tagsJoined!==undefined){x.tags=splitList(x.tagsJoined);delete x.tagsJoined;}});
    (c.modes||[]).forEach(x=>{if(x.tagsJoined!==undefined){x.tags=splitList(x.tagsJoined);delete x.tagsJoined;}});
    return c;
  }

  $('saveBtn').addEventListener('click',async function(){
    const btn=this,st=$('saveStatus'),obj=collect();btn.disabled=true;btn.textContent='保存中…';st.className='status';
    try{await commitFile(obj);currentContent=obj;st.className='status ok';st.textContent='已发布！约 1 分钟后刷新网站即可看到新内容。';}
    catch(e){st.className='status err';st.textContent=e.message||'保存失败';}
    finally{btn.disabled=false;btn.textContent='保存并发布';}
  });

  const saved=loadCfg();
  if(saved&&saved.owner&&saved.repo&&saved.token){cfg=saved;$('connectBtn').click();}
  else{$('cfgOwner').value='chamsaldinjoy-crypto';$('cfgRepo').value='xingrui-english-tutor';}
})();
