(function(){
  const $=id=>document.getElementById(id);
  const KEY='joyjia_v3_admin';
  let cfg=null,contentSha=null,inboxSha=null,current=null,inquiries=[];

  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const msg=(el,t,ok)=>{el.className='msg '+(ok?'ok':'err');el.textContent=t;};
  const loadCfg=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){return null;}};
  const saveCfg=c=>localStorage.setItem(KEY,JSON.stringify(c));

  function api(p){const b='https://api.github.com/repos/'+encodeURIComponent(cfg.owner)+'/'+encodeURIComponent(cfg.repo);return b+p+(p.includes('?')?'&':'?')+'_='+Date.now();}
  const headers=()=>({'Authorization':'Bearer '+cfg.token,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'});
  function b64(str){const bytes=new TextEncoder().encode(str);let s='';for(let i=0;i<bytes.length;i+=0x8000)s+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));return btoa(s);}
  function unb64(x){const bin=atob((x||'').replace(/\s/g,''));const a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new TextDecoder().decode(a);}

  async function getFile(name){
    const res=await fetch(api('/contents/'+name+'?ref='+encodeURIComponent(cfg.branch)),{headers:headers()});
    if(res.status===404)return{data:null,sha:null};
    if(res.status===401)throw new Error('令牌无效');
    if(res.status===403)throw new Error('无权限，请确认令牌勾选 repo');
    if(!res.ok)throw new Error('读取失败（'+res.status+'）');
    const j=await res.json();return{data:JSON.parse(unb64(j.content)),sha:j.sha};
  }
  async function putFile(name,obj,sha){
    const body={message:'更新网站（管理后台）',content:b64(JSON.stringify(obj,null,2)+'\n'),branch:cfg.branch};
    if(sha)body.sha=sha;
    const res=await fetch(api('/contents/'+name),{method:'PUT',headers:headers(),body:JSON.stringify(body)});
    if(res.status===401)throw new Error('令牌无效，请重新连接');
    if(res.status===403)throw new Error('无写入权限，请确认令牌勾选 repo');
    if(!res.ok){let d='';try{const j=await res.json();d=j.message?'：'+j.message:'';}catch(e){}throw new Error('保存失败（'+res.status+'）'+d);}
    const j=await res.json();return j&&j.content&&j.content.sha?j.content.sha:sha;
  }

  $('connectBtn').addEventListener('click',async function(){
    cfg={owner:$('cfgOwner').value.trim(),repo:$('cfgRepo').value.trim(),branch:$('cfgBranch').value.trim()||'main',token:$('cfgToken').value.trim()};
    if(!cfg.owner||!cfg.repo||!cfg.token){msg($('setupMsg'),'请填好全部信息',false);return;}
    const btn=this;btn.disabled=true;btn.textContent='连接中…';
    try{
      const c=await getFile('content.json');const i=await getFile('inquiries.json');
      if(!c.data)throw new Error('找不到 content.json，请检查仓库和分支');
      current=c.data;contentSha=c.sha;inquiries=Array.isArray(i.data)?i.data:[];inboxSha=i.sha;
      saveCfg(cfg);$('repoLabel').textContent=cfg.owner+'/'+cfg.repo;
      $('setupView').style.display='none';$('appView').style.display='block';
      buildEditor(current);renderInbox();
    }catch(e){msg($('setupMsg'),e.message||'连接失败',false);}
    finally{btn.disabled=false;btn.textContent='连接';}
  });
  $('resetBtn').addEventListener('click',()=>{localStorage.removeItem(KEY);cfg=null;$('appView').style.display='none';$('setupView').style.display='block';$('cfgToken').value='';});

  /* ---------- content editor ---------- */
  const fT=(l,p,v,m)=>`<div class="field"><label>${esc(l)}</label><input data-path="${p}" maxlength="${m||300}" value="${esc(v)}"></div>`;
  const fA=(l,p,v)=>`<div class="field"><label>${esc(l)}</label><textarea data-path="${p}">${esc(v)}</textarea></div>`;
  function rep(label,path,items,fields,tpl){
    const body=(items||[]).map((it,i)=>repItem(label,path,i,it,fields)).join('');
    return `<div class="repeater" data-repeater="${path}">${body}<button type="button" class="btn btn-ghost" data-add="${path}" data-tpl="${esc(tpl)}">+ 添加${esc(label)}</button></div>`;
  }
  function repItem(label,path,i,it,fields){
    const inner=fields.map(fd=>{
      const p=`${path}.${i}.${fd.k}`;
      if(fd.photo)return `<div class="field"><label>${esc(fd.l)}</label><input data-path="${p}" value="${esc(it[fd.k])}" placeholder="留空显示渐变占位"><div class="hint">填图片网址或仓库内路径，如 photos/joy.jpg</div></div>`;
      return fd.a?fA(fd.l,p,it[fd.k]):fT(fd.l,p,it[fd.k]);
    }).join('');
    return `<div class="repeater-item"><button type="button" class="btn btn-danger del">删除</button><h4>${esc(label)} ${i+1}</h4>${inner}</div>`;
  }
  const TF=[{k:'glyph',l:'图标(laptop/pin)'},{k:'kicker',l:'名称'},{k:'title',l:'标题'},{k:'desc',l:'描述',a:1},{k:'tagsJoined',l:'标签（顿号分隔）'}];
  const CHF=[{k:'badge',l:'标签'},{k:'name',l:'英文名'},{k:'cn',l:'中文名'},{k:'role',l:'身份(英文)'},{k:'photo',l:'大头照',photo:1},{k:'detail',l:'简介',a:1},{k:'tagsJoined',l:'擅长（顿号分隔）'},{k:'certsJoined',l:'证书图片（用顿号分隔多个路径）'}];
  const COF=[{k:'num',l:'编号'},{k:'title',l:'标题'},{k:'desc',l:'说明',a:1}];

  function buildEditor(c){
    (c.teachers||[]).forEach(t=>{if(t.certsJoined===undefined)t.certsJoined=(t.certificates||[]).join('、');});
    $('editor').innerHTML=`
      <div class="card"><h3>品牌</h3>
        <div class="grid3">${fT('英文名','brand.name',c.brand.name)}${fT('中文名','brand.cn',c.brand.cn)}${fT('标志字母','brand.mark',c.brand.mark)}</div>
        ${fT('接收咨询邮箱','contactEmail',c.contactEmail)}
        <p class="hint" style="color:var(--accent)">家长表单发到这个邮箱。收费标准属私密信息，请勿填在任何字段。</p>
      </div>
      <div class="card"><h3>首页</h3>
        ${fT('标题第一行','hero.titleLine1',c.hero.titleLine1)}${fT('标题第二行（用&lt;em&gt;强调）','hero.titleLine2',c.hero.titleLine2)}
        ${fA('介绍','hero.lede',c.hero.lede)}
        <div class="grid2">${fT('主按钮','hero.primaryCta',c.hero.primaryCta)}${fT('次按钮','hero.secondaryCta',c.hero.secondaryCta)}</div>
        <div class="grid3">${fT('要点1','hero.note1',c.hero.note1)}${fT('要点2','hero.note2',c.hero.note2)}${fT('要点3','hero.note3',c.hero.note3)}</div>
      </div>
      <div class="card"><h3>上课方式</h3>
        ${fT('标题','modesTitle',c.modesTitle)}${fA('说明','modesDesc',c.modesDesc)}
        ${rep('方式','modes',c.modes,TF,'mode')}
      </div>
      <div class="card"><h3>老师团队</h3><p class="sub">悬停放大的卡片。照片：上传到仓库后填路径（如 photos/joy.jpg）或填图片网址，留空显示渐变。</p>
        ${fT('标题','facultyTitle',c.facultyTitle)}${fA('说明','facultyDesc',c.facultyDesc)}${fT('滑动提示','facultyTip',c.facultyTip)}
        ${rep('老师','teachers',c.teachers,CHF,'teacher')}
      </div>
      <div class="card"><h3>理念</h3>
        ${fT('标题','statementTitle',c.statementTitle)}
        ${fT('第一句（&lt;em&gt;强调）','statement.0',c.statement[0])}
        ${fT('第二句（&lt;em&gt;强调）','statement.1',c.statement[1])}
        ${fT('第三句（&lt;em&gt;强调）','statement.2',c.statement[2])}
        <div class="grid3">${fT('数据1','stats.0.value',c.stats[0].value)}${fT('数据2','stats.1.value',c.stats[1].value)}${fT('数据3','stats.2.value',c.stats[2].value)}${fT('数据4','stats.3.value',c.stats[3].value)}</div>
        <div class="grid3">${fT('说明1','stats.0.label',c.stats[0].label)}${fT('说明2','stats.1.label',c.stats[1].label)}${fT('说明3','stats.2.label',c.stats[2].label)}${fT('说明4','stats.3.label',c.stats[3].label)}</div>
      </div>
      <div class="card"><h3>课程</h3>
        ${fT('标题','coursesTitle',c.coursesTitle)}
        ${rep('课程','courses',c.courses,COF,'course')}
      </div>
      <div class="card"><h3>联系方式</h3>
        ${fA('标题（可换行）','contact.title',c.contact.title)}${fA('说明','contact.desc',c.contact.desc)}
        <div class="grid2">${fT('电话','contact.phone',c.contact.phone)}${fT('微信','contact.wechat',c.contact.wechat)}</div>
        ${fT('所在地','contact.address',c.contact.address)}${fT('表单提示','contact.formNote',c.contact.formNote)}
      </div>
      <div class="card"><h3>页脚</h3>${fA('说明','footer.note',c.footer.note)}</div>`;
    bindEditor();
  }
  function bindEditor(){
    $('editor').querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{
      const path=b.getAttribute('data-add'),kind=b.getAttribute('data-tpl'),box=b.closest('.repeater');
      const idx=box.querySelectorAll('.repeater-item').length;
      const tpl=kind==='mode'?{glyph:'laptop',kicker:'新方式',title:'标题',desc:'描述',tagsJoined:'标签一、标签二'}:kind==='teacher'?{badge:'国内教师',name:'New',cn:'新老师',role:'Tutor',photo:'',detail:'介绍',tagsJoined:'擅长一、擅长二',certsJoined:''}:{num:'05',title:'新课程',desc:'说明'};
      const fields=kind==='mode'?TF:kind==='teacher'?CHF:COF;
      const div=document.createElement('div');div.className='repeater-item';
      div.innerHTML=`<button type="button" class="btn btn-danger del">删除</button><h4>${kind==='mode'?'方式':kind==='teacher'?'老师':'课程'} ${idx+1}</h4>`+fields.map(fd=>{
        const p=`${path}.${idx}.${fd.k}`;
        return fd.photo?`<div class="field"><label>${esc(fd.l)}</label><input data-path="${p}" value="" placeholder="留空显示渐变占位"></div>`:fd.a?fA(fd.l,p,tpl[fd.k]||''):fT(fd.l,p,tpl[fd.k]||'');
      }).join('');
      box.insertBefore(div,b);bindEditor();
    });
    $('editor').querySelectorAll('.del').forEach(b=>b.onclick=()=>{b.closest('.repeater-item').remove();bindEditor();});
  }
  function setPath(o,p,v){const a=p.split('.');let c=o;for(let i=0;i<a.length-1;i++){if(!(a[i] in c))c[a[i]]=/^\d+$/.test(a[i+1])?[]:{};c=c[a[i]];}c[a[a.length-1]]=v;}
  const split=s=>String(s||'').split(/[、,，]/).map(x=>x.trim()).filter(Boolean);
  function collectContent(){
    const c=JSON.parse(JSON.stringify(current));
    $('editor').querySelectorAll('[data-path]').forEach(el=>{const p=el.getAttribute('data-path');if(/^(modes|teachers|courses)\.\d+\./.test(p))return;setPath(c,p,el.value);});
    ['modes','teachers','courses'].forEach(k=>{
      const box=$('editor').querySelector(`[data-repeater="${k}"]`);if(!box)return;const arr=[];
      box.querySelectorAll('.repeater-item').forEach(it=>{const o={};it.querySelectorAll('[data-path]').forEach(el=>{o[el.getAttribute('data-path').split('.').pop()]=el.value;});arr.push(o);});c[k]=arr;
    });
    (c.teachers||[]).forEach(x=>{
      if(x.tagsJoined!==undefined){x.tags=split(x.tagsJoined);delete x.tagsJoined;}
      if(x.certsJoined!==undefined){x.certificates=split(x.certsJoined);delete x.certsJoined;}
    });
    (c.modes||[]).forEach(x=>{if(x.tagsJoined!==undefined){x.tags=split(x.tagsJoined);delete x.tagsJoined;}});
    return c;
  }
  $('saveBtn').addEventListener('click',async function(){
    const b=this,st=$('saveStatus');b.disabled=true;st.className='status';
    try{contentSha=await putFile('content.json',collectContent(),contentSha);current=collectContent();st.className='status ok';st.textContent='已发布！约 1 分钟后刷新网站可见。';}
    catch(e){st.className='status err';st.textContent=e.message;}
    finally{b.disabled=false;}
  });

  /* ---------- inbox ---------- */
  function renderInbox(){
    $('inqCount').textContent=inquiries.length?'('+inquiries.length+')':'';
    const box=$('inqList');
    if(!inquiries.length){box.innerHTML='<div class="empty">还没有咨询记录。家长提交表单后会发到你邮箱，也可在这里手动添加。</div>';return;}
    box.innerHTML=inquiries.map((x,i)=>{
      if(x.editing){
        return `<div class="inq" data-idx="${i}">
          <div class="inq-head"><span class="inq-name">编辑咨询记录</span>
            <span class="inq-time"><button class="btn btn-danger" data-rm="${i}">删除</button></span></div>
          <div class="grid2">
            ${fT('家长称呼',`inq.${i}.name`,x.name)}${fT('电话',`inq.${i}.phone`,x.phone)}
            ${fT('年级',`inq.${i}.grade`,x.grade)}${fT('科目',`inq.${i}.subject`,x.subject)}
            ${fT('上课方式',`inq.${i}.mode`,x.mode)}${fT('心仪老师',`inq.${i}.teacher`,x.teacher)}
          </div>
          ${fA('需求描述',`inq.${i}.message`,x.message)}
          <button class="btn btn-ghost" data-done="${i}">完成编辑</button>
        </div>`;
      }
      return `<div class="inq">
        <div class="inq-head"><span class="inq-name">${esc(x.name||'未填写')}</span>
          <span class="inq-time">${esc(x.time||'')} <button class="btn btn-danger" data-rm="${i}">删除</button></span></div>
        <div class="inq-meta">${x.phone?`<span>${esc(x.phone)}</span>`:''}${x.grade?`<span>${esc(x.grade)}</span>`:''}${x.subject?`<span>${esc(x.subject)}</span>`:''}${x.mode?`<span>${esc(x.mode)}</span>`:''}${x.teacher?`<span>${esc(x.teacher)}</span>`:''}</div>
        ${x.message?`<div class="inq-msg">${esc(x.message)}</div>`:''}
      </div>`;
    }).join('');
    box.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{inquiries.splice(Number(b.getAttribute('data-rm')),1);renderInbox();});
    box.querySelectorAll('[data-done]').forEach(b=>b.onclick=()=>{
      const i=Number(b.getAttribute('data-done'));
      const node=box.querySelector(`[data-idx="${i}"]`);
      node.querySelectorAll('[data-path]').forEach(el=>{
        const key=el.getAttribute('data-path').split('.').pop();
        inquiries[i][key]=el.value;
      });
      delete inquiries[i].editing;
      renderInbox();
    });
  }
  $('refreshInq').addEventListener('click',async()=>{
    try{const i=await getFile('inquiries.json');inquiries=Array.isArray(i.data)?i.data:[];inboxSha=i.sha;renderInbox();}catch(e){alert('刷新失败：'+e.message);}
  });
  $('addInq').addEventListener('click',()=>{
    inquiries.unshift({name:'',phone:'',grade:'',subject:'',mode:'',teacher:'',message:'',time:new Date().toLocaleString('zh-CN',{hour12:false}),editing:true});
    renderInbox();
    $('inqList').scrollIntoView({behavior:'smooth',block:'start'});
  });
  $('saveInqBtn').addEventListener('click',async function(){
    const b=this;b.disabled=true;
    try{inboxSha=await putFile('inquiries.json',inquiries,inboxSha);alert('收件箱已保存。');}
    catch(e){alert('保存失败：'+e.message);}
    finally{b.disabled=false;}
  });

  document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{
    document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(x=>x.classList.remove('active'));
    t.classList.add('active');
    $('panel'+t.getAttribute('data-tab').charAt(0).toUpperCase()+t.getAttribute('data-tab').slice(1)).classList.add('active');
  });

  const saved=loadCfg();
  if(saved&&saved.owner&&saved.repo&&saved.token){cfg=saved;$('connectBtn').click();}
  else{$('cfgOwner').value='chamsaldinjoy-crypto';$('cfgRepo').value='xingrui-english-tutor';}
})();
