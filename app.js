(function () {
  const ICONS = {
    laptop:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>',
    pin:'<svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    arrow:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M7 17L17 7M7 7h10v10"/></svg>'
  };
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const nl2br = s => esc(s).replace(/\n/g,'<br>');

  function render(c){
    const b=c.brand,h=c.hero,ct=c.contact,f=c.footer;
    document.title='Joy Jia English · 兴睿英语';
    document.getElementById('brandMark').textContent=b.mark;
    document.getElementById('brandName').textContent='Joy Jia English';

    document.getElementById('hero').innerHTML=`
      <div class="eyebrow">${esc(h.eyebrow)}</div>
      <h1><span class="dim">${esc(h.titleLine1)}</span><br><span class="gold">${esc(h.titleLine2)}</span></h1>
      <p class="hero-sub">${esc(h.subtitle)}</p>
      <div class="hero-actions">
        <a href="#contact" class="btn btn-solid">${esc(h.primaryCta)} ${ICONS.arrow}</a>
        <a href="#faculty" class="btn btn-outline">${esc(h.secondaryCta)}</a>
      </div>
      <div class="hero-meta">
        <div><div class="m-val">${esc(h.meta1Value)}</div><div class="m-lab">${esc(h.meta1Label)}</div></div>
        <div><div class="m-val">${esc(h.meta2Value)}</div><div class="m-lab">${esc(h.meta2Label)}</div></div>
        <div><div class="m-val">${esc(h.meta3Value)}</div><div class="m-lab">${esc(h.meta3Label)}</div></div>
      </div>`;

    document.getElementById('modesBody').innerHTML=`
      <div class="sec-head reveal"><div class="eyebrow">How we meet</div><h2>${esc(c.modesTitle)}</h2><p>${esc(c.modesSubtitle)}</p></div>
      <div class="mode-grid">
        ${(c.modes||[]).map(m=>`
          <a href="#contact" class="mode-card reveal">
            <span class="mode-num">${esc(m.num)}</span>
            <span class="mode-arrow">${ICONS.arrow}</span>
            <div class="mode-icon">${ICONS[m.icon]||ICONS.laptop}</div>
            <h3>${esc(m.title)}</h3>
            <p>${esc(m.desc)}</p>
            <div class="mode-tags">${(m.tags||[]).map(t=>`<span class="mode-tag">${esc(t)}</span>`).join('')}</div>
          </a>`).join('')}
      </div>`;

    document.getElementById('facultyBody').innerHTML=`
      <div class="faculty-intro reveal">
        <div class="sec-head" style="margin-bottom:0"><div class="eyebrow">The faculty</div><h2>${esc(c.facultyTitle)}</h2><p>${esc(c.facultySubtitle)}</p></div>
        <div class="faculty-hint"><span class="dot"></span>${esc(c.facultyHint)}</div>
      </div>
      <div class="faculty-rail">
        ${(c.teachers||[]).map((t,i)=>{
          const initials=(t.name||'?').trim().charAt(0).toUpperCase();
          const photo=t.photo?`<img src="${esc(t.photo)}" alt="${esc(t.name)}">`:`<div class="ph g${(i%6)+1}">${esc(initials)}</div>`;
          return `<article class="teacher">
            <div class="teacher-photo">${photo}<span class="teacher-badge">${esc(t.badge)}</span>
              <div class="teacher-info">
                <div class="teacher-name">${esc(t.name)}</div>
                <div class="teacher-role">${esc(t.role)} · ${esc(t.nameCn)}</div>
                <div class="teacher-detail">${esc(t.detail)}</div>
                <div class="teacher-tags">${(t.tags||[]).map(x=>`<span>${esc(x)}</span>`).join('')}</div>
              </div>
            </div>
          </article>`;
        }).join('')}
      </div>
      <div class="faculty-foot"><span>← 左右滑动浏览 →</span><span>6 位老师 · 总有一位适合你</span></div>`;

    document.getElementById('aboutBody').innerHTML=`
      <div class="eyebrow reveal">${esc(c.statement.eyebrow)}</div>
      <div class="big reveal" style="margin-top:26px">
        ${esc(c.statement.bigLine1)}<br>
        ${c.statement.bigLine2.replace(/<em>(.*?)<\/em>/g,'<em>$1</em>')}<br>
        ${c.statement.bigLine3.replace(/<em>(.*?)<\/em>/g,'<em>$1</em>')}
      </div>
      <div class="statement-grid reveal">
        ${(c.statement.stats||[]).map(s=>`<div><div class="sg-num">${esc(s.value)}</div><div class="sg-lab">${esc(s.label)}</div></div>`).join('')}
      </div>`;

    document.getElementById('coursesBody').innerHTML=`
      <div class="sec-head reveal"><div class="eyebrow">Curriculum</div><h2>${esc(c.coursesTitle)}</h2></div>
      <div class="course-list">
        ${(c.courses||[]).map(x=>`
          <div class="course-row reveal">
            <div class="cr-num">${esc(x.num)}</div>
            <h3>${esc(x.title)}</h3>
            <p>${esc(x.desc)}</p>
            <span class="cr-go">${ICONS.arrow}</span>
          </div>`).join('')}
      </div>`;

    const email=c.contactEmail||'';
    const formReady=email && !/YOUR_EMAIL/.test(email);
    const action=formReady?'https://formsubmit.co/'+email.replace(/\s/g,''):'';
    const contactLines=[];
    if(ct.phone) contactLines.push(`<div class="cl"><span class="k">电话</span><span class="v">${esc(ct.phone)}</span></div>`);
    if(ct.wechat) contactLines.push(`<div class="cl"><span class="k">微信</span><span class="v">${esc(ct.wechat)}</span></div>`);
    contactLines.push(`<div class="cl"><span class="k">所在地</span><span class="v">${esc(ct.address)}</span></div>`);

    document.getElementById('contactBody').innerHTML=`
      <div class="contact-left reveal">
        <div class="eyebrow">${esc(ct.eyebrow)}</div>
        <h2 style="margin-top:22px">${nl2br(ct.title)}</h2>
        <p>${esc(ct.subtitle)}</p>
        <div class="contact-lines">${contactLines.join('')}</div>
      </div>
      <form class="form-card reveal" id="inquiryForm" ${action?`action="${esc(action)}" method="POST"`:''}>
        <input type="hidden" name="_subject" value="网站咨询 - Joy Jia English">
        <input type="hidden" name="_captcha" value="false">
        <div class="frow">
          <div class="field"><label>你的称呼 *</label><input name="name" required maxlength="40" placeholder="怎么称呼你"></div>
          <div class="field"><label>联系方式 *</label><input name="phone" required maxlength="60" placeholder="手机号 / 微信"></div>
        </div>
        <div class="frow">
          <div class="field"><label>年级</label><select name="grade"><option value="">请选择</option><option>小学</option><option>初中</option><option>高中</option></select></div>
          <div class="field"><label>上课方式</label><select name="mode"><option value="">请选择</option><option>线上授课</option><option>线下上门</option><option>都可以</option></select></div>
        </div>
        <div class="field"><label>选择的老师</label><select name="teacher"><option value="">暂未决定</option>${(c.teachers||[]).map(t=>`<option>${esc(t.name)} · ${esc(t.nameCn)}</option>`).join('')}</select></div>
        <div class="field"><label>想说的话</label><textarea name="message" maxlength="600" placeholder="比如：年级、科目、目前情况、希望达到的目标……"></textarea></div>
        <p class="form-note">${esc(ct.formNote)}</p>
        <button type="submit" class="btn btn-solid" style="width:100%">提交咨询 ${ICONS.arrow}</button>
        <div class="form-status" id="formStatus"></div>
      </form>`;

    if(!formReady){
      const st=document.getElementById('formStatus');
      st.className='form-status err';
      st.textContent='提示：请直接拨打上方电话联系，表单邮箱待站长配置。';
      document.getElementById('inquiryForm').addEventListener('submit',e=>{e.preventDefault();alert('请直接拨打页面上的电话联系我。');});
    }

    document.getElementById('footer').innerHTML=`
      <div class="footer-brand">Joy Jia <span>English</span></div>
      <div class="footer-note">${esc(b.tagline)} · ${esc(f.tagline)} · 嘉祥县</div>`;

    setupReveal();
    setupNav();
  }

  function setupReveal(){
    const els=document.querySelectorAll('.reveal');
    if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('in'));return;}
    const io=new IntersectionObserver(entries=>{
      entries.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}});
    },{threshold:.12});
    els.forEach(e=>io.observe(e));
  }
  function setupNav(){
    const nav=document.getElementById('nav');
    window.addEventListener('scroll',()=>nav.classList.toggle('scrolled',window.scrollY>40));
    document.getElementById('menuBtn').addEventListener('click',()=>document.getElementById('navLinks').classList.toggle('open'));
    document.querySelectorAll('.nav-links a').forEach(a=>a.addEventListener('click',()=>document.getElementById('navLinks').classList.remove('open')));
  }

  fetch('content.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.json();}).then(render)
    .catch(()=>{document.body.innerHTML='<div style="padding:80px 20px;color:#fff;font-family:sans-serif;text-align:center"><h2>内容加载失败</h2><p>请确认 content.json 与页面在同一目录。</p></div>';});
})();
