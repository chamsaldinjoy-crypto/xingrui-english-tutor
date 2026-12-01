(function(){
  const SVG={
    arrow:'<svg viewBox="0 0 24 24"><path d="M5 19L19 5M8 5h11v11"/></svg>',
    laptop:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>',
    pin:'<svg viewBox="0 0 24 24"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    check:'<svg viewBox="0 0 24 24"><path d="M4 12l5 5L20 6"/></svg>'
  };
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const inlineEm=s=>esc(s).replace(/&lt;em&gt;(.*?)&lt;\/em&gt;/g,'<em>$1</em>');

  function render(c){
    const h=c.hero;
    document.title=c.brand.name+' · '+c.brand.cn;
    document.getElementById('mark').textContent=c.brand.mark;
    document.getElementById('brandName').textContent=c.brand.name;
    document.getElementById('brandCn').textContent=c.brand.cn;

    document.getElementById('hero').innerHTML=`
      <div>
        <h1>${inlineEm(h.titleLine1)}<br>${inlineEm(h.titleLine2)}</h1>
        <p class="lede">${esc(h.lede)}</p>
        <div class="hero-actions">
          <a href="consult.html" class="btn btn-primary">${esc(h.primaryCta)} ${SVG.arrow}</a>
          <a href="#faculty" class="btn btn-quiet">${esc(h.secondaryCta)}</a>
        </div>
        <div class="hero-note">
          <span>${SVG.check}${esc(h.note1)}</span>
          <span>${SVG.check}${esc(h.note2)}</span>
          <span>${SVG.check}${esc(h.note3)}</span>
        </div>
      </div>
      <div class="hero-art">
        <div class="frame"></div>
        <div class="photo"><img src="assets/photos/hero-online.webp" alt="在线英语学习场景"></div>
        <div class="badge-float"><b>1:1</b><small>专属辅导</small></div>
        <div class="caption"><span class="dot"></span><span><b>真实场景，真实提升</b><small>线上线下均可 · 小学到高中</small></span></div>
      </div>`;

    document.getElementById('modesBody').innerHTML=`
      <div class="section-top reveal">
        <h2 class="sec-title">${esc(c.modesTitle)}</h2>
        <p class="sec-desc">${esc(c.modesDesc)}</p>
      </div>
      <div class="modes">
        ${(c.modes||[]).map(m=>`
          <article class="mode reveal">
            <div class="mode-head">
              <span class="mode-kicker">${esc(m.kicker)}</span>
              <span class="mode-glyph">${SVG[m.glyph]||SVG.laptop}</span>
            </div>
            <h3>${esc(m.title)}</h3>
            <p>${esc(m.desc)}</p>
            <div class="mode-tags">${(m.tags||[]).map(t=>`<span>${esc(t)}</span>`).join('')}</div>
          </article>`).join('')}
      </div>`;

    document.getElementById('facultyBody').innerHTML=`
      <div class="section-top reveal">
        <h2 class="sec-title">${esc(c.facultyTitle)}</h2>
        <p class="sec-desc">${esc(c.facultyDesc)}</p>
      </div>
      <div class="faculty-rail reveal">
        ${(c.teachers||[]).map((t,i)=>{
          const photo=t.photo?`<img class="teacher-photo" src="${esc(t.photo)}" alt="${esc(t.name)}">`:`<div class="teacher-initial g${(i%6)+1}">${esc((t.name||'?').charAt(0))}</div>`;
          const certs=(t.certificates||[]).length?`<div class="teacher-certs">${t.certificates.map(cp=>`<img src="${esc(cp)}" alt="证书">`).join('')}</div>`:'';
          return `<article class="teacher${i===0?' is-active':''}" data-index="${i}" tabindex="0">
            <div class="teacher-media">${photo}<div class="teacher-veil"></div>
              <span class="teacher-badge">${esc(t.badge)}</span>
              <div class="teacher-copy">
                <div class="teacher-name">${esc(t.name)}</div>
                <div class="teacher-role">${esc(t.role)} · ${esc(t.cn)}</div>
                <div class="teacher-detail">${esc(t.detail)}</div>
                <div class="teacher-tags">${(t.tags||[]).map(x=>`<span>${esc(x)}</span>`).join('')}</div>
                ${certs}
              </div>
            </div>
          </article>`;
        }).join('')}
      </div>
      <div class="faculty-controls">
        <span class="faculty-tip" id="facultyTip">${esc(c.facultyTip)}</span>
        <div class="teacher-nav">
          <button class="prev" id="teacherPrev" aria-label="上一位老师">${SVG.arrow}</button>
          <button class="next" id="teacherNext" aria-label="下一位老师">${SVG.arrow}</button>
        </div>
      </div>`;

    const st=c.statement||[];
    document.getElementById('aboutBody').innerHTML=`
      <h2 class="sec-title reveal" style="margin-bottom:var(--s-8)">${esc(c.statementTitle)}</h2>
      <div class="manifesto reveal">
        <div class="manifesto-mark" aria-hidden="true">“</div>
        <div class="manifesto-body">
          <p class="manifesto-lead">${inlineEm(st[0]||'')}</p>
          <div class="manifesto-support">
            ${st.slice(1).map(line=>`<p>${inlineEm(line)}</p>`).join('')}
          </div>
        </div>
      </div>
      <div class="statement-grid reveal">
        ${(c.stats||[]).map(s=>`<div><div class="stat-value">${esc(s.value)}</div><div class="stat-label">${esc(s.label)}</div></div>`).join('')}
      </div>`;

    // credentials
    const cr=c.credentials;
    if(cr){
      document.getElementById('credentialsBody').innerHTML=`
        <div class="cred-head reveal">
          <h2 class="sec-title">${esc(cr.title)}</h2>
          <p class="sec-desc">${esc(cr.desc)}</p>
        </div>
        <div class="cred-grid reveal">
          ${(cr.items||[]).map(x=>`
            <div class="cred-item">
              <div class="cred-label">${esc(x.label)}</div>
              <div class="cred-value">${esc(x.value)}</div>
              ${x.year?`<span class="cred-year">${esc(x.year)}</span>`:''}
            </div>`).join('')}
        </div>
        <h3 class="cred-gallery-title reveal">${esc(cr.galleryTitle)}</h3>
        <div class="cred-gallery reveal">
          ${(cr.gallery||[]).map(x=>`
            <div class="cred-shot" data-src="${esc(x.src)}" data-cap="${esc(x.caption)}">
              <img src="${esc(x.src)}" alt="${esc(x.caption)}" loading="lazy">
              <span>${esc(x.caption)}</span>
            </div>`).join('')}
        </div>
        <p class="cred-philosophy reveal">${esc(cr.philosophy)}</p>`;
    }

    document.getElementById('coursesBody').innerHTML=`
      <div class="section-top reveal"><h2 class="sec-title">${esc(c.coursesTitle)}</h2></div>
      <div class="course-list">
        ${(c.courses||[]).map(x=>`
          <div class="course-row reveal">
            <div class="course-num">${esc(x.num)}</div>
            <h3>${esc(x.title)}</h3>
            <p>${esc(x.desc)}</p>
            <span class="course-go">${SVG.arrow}</span>
          </div>`).join('')}
      </div>`;

    const email=c.contactEmail||'';
    const ready=email&&!/YOUR_EMAIL/.test(email);
    const action=ready?'https://formsubmit.co/'+email.replace(/\s/g,''):'';
    const ct=c.contact;
    const lines=[];
    if(ct.phone)lines.push(`<div class="contact-line"><dt>电话</dt><dd>${esc(ct.phone)}</dd></div>`);
    if(ct.wechat)lines.push(`<div class="contact-line"><dt>微信</dt><dd>${esc(ct.wechat)}</dd></div>`);
    lines.push(`<div class="contact-line"><dt>所在地</dt><dd>${esc(ct.address)}</dd></div>`);

    document.getElementById('contactBody').innerHTML=`
      <div class="reveal">
        <h2 class="contact-title">${esc(ct.title)}</h2>
        <p class="contact-desc">${esc(ct.desc)}</p>
        <dl class="contact-list">${lines.join('')}</dl>
        <a href="consult.html" class="btn btn-quiet" style="margin-top:var(--s-6)">填写详细咨询表 ${SVG.arrow}</a>
      </div>
      <form class="form-card reveal" id="form" ${action?`action="${esc(action)}" method="POST"`:''}>
        <input type="hidden" name="_subject" value="家长咨询 - Joy Jia English">
        <input type="hidden" name="_captcha" value="false">
        <input type="hidden" name="_template" value="table">
        <input type="hidden" name="_next" value="https://xingrui-english-tutor.pages.dev/thankyou.html">
        <div class="form-row">
          <div class="field"><label>家长称呼 *</label><input name="家长称呼" required maxlength="40" placeholder="怎么称呼您"></div>
          <div class="field"><label>联系电话 *</label><input name="联系电话" required maxlength="60" placeholder="手机号 / 微信"></div>
        </div>
        <div class="form-row">
          <div class="field"><label>孩子年级</label><select name="年级"><option value="">请选择</option><option>小学</option><option>初中</option><option>高中</option></select></div>
          <div class="field"><label>想补的科目</label><select name="科目"><option value="">请选择</option><option>英语综合</option><option>语法</option><option>阅读理解</option><option>口语/听力</option><option>单词词汇</option><option>写作</option><option>应试冲刺</option></select></div>
        </div>
        <div class="form-row">
          <div class="field"><label>上课方式</label><select name="上课方式"><option value="">请选择</option><option>线上授课</option><option>线下上门</option><option>都可以</option></select></div>
          <div class="field"><label>心仪的老师</label><select name="心仪老师"><option value="">暂未决定</option>${(c.teachers||[]).map(t=>`<option>${esc(t.name)} · ${esc(t.cn)}</option>`).join('')}</select></div>
        </div>
        <div class="field"><label>孩子现在的情况 / 想达成的目标</label><textarea name="补充说明" maxlength="800" placeholder="比如：目前成绩、薄弱的地方、希望达到什么目标、方便的上课时间……"></textarea></div>
        <p class="form-note">${esc(ct.formNote)}</p>
        <button type="submit" class="btn btn-primary" style="width:100%">发送咨询 ${SVG.arrow}</button>
        <div class="form-status" id="status"></div>
      </form>`;

    if(!ready){
      const st=document.getElementById('status');
      st.className='form-status err';
      st.textContent='请直接拨打上方电话联系，表单邮箱待站长配置。';
      document.getElementById('form').addEventListener('submit',e=>{e.preventDefault();alert('请直接拨打页面上的电话联系我。');});
    }

    document.getElementById('footer').innerHTML=`
      <div class="footer-brand">${esc(c.brand.name)} <em>·</em> ${esc(c.brand.cn)}</div>
      <div class="footer-note">${esc(c.footer.note)}</div>`;

    setupReveal();setupNav();setupTeacherNav();setupLightbox();setupTeacherModal(c);
  }

  function setupReveal(){
    const els=document.querySelectorAll('.reveal');
    if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('in'));return;}
    const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}}),{threshold:.1});
    els.forEach(e=>io.observe(e));
  }
  function setupNav(){
    const nav=document.getElementById('nav');
    const onScroll=()=>nav.classList.toggle('scrolled',window.scrollY>30);
    window.addEventListener('scroll',onScroll,{passive:true});onScroll();
    document.getElementById('menuBtn').addEventListener('click',()=>document.getElementById('navLinks').classList.toggle('open'));
    document.querySelectorAll('.nav-links a').forEach(a=>a.addEventListener('click',()=>document.getElementById('navLinks').classList.remove('open')));
  }
  function setupTeacherNav(){
    const rail=document.querySelector('.faculty-rail');
    const prev=document.getElementById('teacherPrev');
    const next=document.getElementById('teacherNext');
    if(!rail||!prev||!next)return;
    const tip=document.getElementById('facultyTip');
    if(tip && (window.matchMedia('(hover: none)').matches || window.innerWidth<=600)){
      tip.textContent='点击卡片查看介绍，左右滑动浏览老师';
    }
    const cards=[...rail.querySelectorAll('.teacher')];
    const step=()=>{
      const c=cards[0];
      if(!c)return 280;
      const cs=getComputedStyle(c);
      return parseFloat(cs.flexBasis)+parseFloat(getComputedStyle(rail).columnGap||cs.gap||16);
    };
    let current=0;
    const activate=i=>{
      current=Math.max(0,Math.min(cards.length-1,i));
      cards.forEach((c,k)=>c.classList.toggle('is-active',k===current));
      const c=cards[current];
      if(c){
        const target=c.offsetLeft-(rail.clientWidth-c.offsetWidth)/2;
        rail.scrollTo({left:Math.max(0,target),behavior:'smooth'});
      }
    };
    next.addEventListener('click',()=>activate(current+1));
    prev.addEventListener('click',()=>activate(current-1));
    cards.forEach((c,i)=>{
      c.style.cursor='pointer';
      c.addEventListener('click',()=>{activate(i);if(typeof window.openTeacher==='function')window.openTeacher(i);});
      c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate(i);if(typeof window.openTeacher==='function')window.openTeacher(i);}});
    });
    // touch swipe: activate nearest card after scroll settles
    let t;
    rail.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(()=>{
      const center=rail.scrollLeft+rail.clientWidth/2;
      let best=0,dist=Infinity;
      cards.forEach((c,i)=>{const mid=c.offsetLeft+c.offsetWidth/2,d=Math.abs(mid-center);if(d<dist){dist=d;best=i;}});
      cards.forEach((c,k)=>c.classList.toggle('is-active',k===best));
      current=best;
      prev.disabled=current<=0;
      next.disabled=current>=cards.length-1;
    },140);},{passive:true});
    activate(0);
  }

  function setupLightbox(){
    if(document.getElementById('lightbox'))return;
    const box=document.createElement('div');
    box.className='lightbox';box.id='lightbox';
    box.innerHTML='<button class="lb-close" aria-label="关闭">×</button><img><div class="lb-cap"></div>';
    document.body.appendChild(box);
    box.querySelector('.lb-close').onclick=()=>box.classList.remove('open');
    box.onclick=e=>{if(e.target===box)box.classList.remove('open');};
    document.addEventListener('keydown',e=>{if(e.key==='Escape')box.classList.remove('open');});
    window.openLightbox=(src,cap)=>{
      box.querySelector('img').src=src;
      box.querySelector('.lb-cap').textContent=cap||'';
      box.classList.add('open');
    };
    document.querySelectorAll('.cred-shot').forEach(el=>{
      el.onclick=()=>window.openLightbox(el.getAttribute('data-src'),el.getAttribute('data-cap'));
    });
  }

  function setupTeacherModal(c){
    if(document.getElementById('teacherModal'))return;
    const box=document.createElement('div');
    box.className='teacher-modal';box.id='teacherModal';
    box.innerHTML='<div class="tm-card"><button class="tm-close" aria-label="关闭">×</button><div id="tmInner"></div></div>';
    document.body.appendChild(box);
    const close=()=>box.classList.remove('open');
    box.querySelector('.tm-close').onclick=close;
    box.onclick=e=>{if(e.target===box)close();};
    document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
    window.openTeacher=i=>{
      const t=(c.teachers||[])[i];if(!t)return;
      const photo=t.photo?`<img src="${esc(t.photo)}" alt="${esc(t.name)}">`:esc((t.name||'?').charAt(0));
      const certs=(t.certificates||[]).length?`
        <div class="tm-certs"><h4>资质证书</h4><div class="tm-certs-row">
          ${t.certificates.map(cp=>`<img src="${esc(cp)}" alt="证书" data-cert="${esc(cp)}">`).join('')}
        </div></div>`:'';
      document.getElementById('tmInner').innerHTML=`
        <div class="tm-top">
          <div class="tm-photo">${photo}</div>
          <div>
            <h3>${esc(t.name)}</h3>
            <div class="tm-role">${esc(t.role)} · ${esc(t.cn)}</div>
            <span class="tm-badge">${esc(t.badge)}</span>
            <div class="tm-detail">${esc(t.detail)}</div>
            <div class="tm-tags">${(t.tags||[]).map(x=>`<span>${esc(x)}</span>`).join('')}</div>
          </div>
        </div>
        ${certs}
        <a href="consult.html" class="btn btn-primary tm-cta">咨询 ${esc(t.name)} 的课程</a>`;
      box.classList.add('open');
      box.querySelectorAll('[data-cert]').forEach(img=>{
        img.style.cursor='pointer';
        img.onclick=()=>window.openLightbox(img.getAttribute('data-cert'),'资质证书');
      });
    };
  }

  fetch('content.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.json();}).then(render)
    .catch(()=>{document.body.innerHTML='<div style="padding:80px 20px;text-align:center;font-family:sans-serif"><h2>内容加载失败</h2><p>请确认 content.json 与页面在同一目录。</p></div>';});
})();
