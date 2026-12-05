(function(){
  const SVG={
    arrow:'<svg viewBox="0 0 24 24"><path d="M5 19L19 5M8 5h11v11"/></svg>',
    award:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M8.5 12.5L7 21l5-2.5L17 21l-1.5-8.5"/></svg>',
    laptop:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>',
    pin:'<svg viewBox="0 0 24 24"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    check:'<svg viewBox="0 0 24 24"><path d="M4 12l5 5L20 6"/></svg>',
    target:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>',
    heart:'<svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z"/></svg>',
    chart:'<svg viewBox="0 0 24 24"><path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/></svg>',
    calendar:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    globe:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>'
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
        <span class="eyebrow-line">${esc(h.eyebrow||'英语一对一辅导')}</span>
        <h1>${inlineEm(h.titleLine1)}<br>${inlineEm(h.titleLine2)}</h1>
        <p class="lede">${esc(h.lede)}</p>
        <div class="hero-actions">
          <a href="consult.html" class="btn btn-primary">${esc(h.primaryCta)} ${SVG.arrow}</a>
          <a href="#modes" class="btn btn-quiet">${esc(h.secondaryCta)}</a>
        </div>
        <div class="hero-note">
          <span>${SVG.check}${esc(h.note1)}</span>
          <span>${SVG.check}${esc(h.note2)}</span>
          <span>${SVG.check}${esc(h.note3)}</span>
        </div>
        <div class="hero-audience">
          <span class="ha-label">适合</span>
          ${(h.audience||[]).map(x=>`<span class="ha-chip">${esc(x)}</span>`).join('')}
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
      ${(c.about&&c.about.paragraphs||[]).length?`
      <div class="method-block reveal">
        <h3 class="method-title">${esc(c.about.eyebrow||'我怎么教')}</h3>
        <div class="method-list">
          ${c.about.paragraphs.map((p,i)=>{
            const parts=p.split('：');
            return `<div class="method-row"><span class="method-num">0${i+1}</span><div><h4>${esc(parts[0]||'')}</h4><p>${esc(parts[1]||p)}</p></div></div>`;
          }).join('')}
        </div>
        <div class="method-badges">${(c.about.badges||[]).map(b=>`<span>${esc(b)}</span>`).join('')}</div>
      </div>`:''}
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
        <h3 class="cred-gallery-title reveal">${esc(cr.galleryTitle)} <span class="cred-hint">← 左右滑动浏览 · 点击看大图 →</span></h3>
        <div class="cred-gallery reveal" id="credRail">
          <div class="cred-shot ielts-card" data-cap="Java · 雅思 IELTS 7.0 实力认证">
            <div class="ielts-inner">
              <span class="ielts-tag">IELTS</span>
              <div class="ielts-score">7.0</div>
              <div class="ielts-name">Java · Sharifov Javohir</div>
              <div class="ielts-desc">雅思成绩 · 流利英文沟通</div>
            </div>
          </div>
          ${(cr.gallery||[]).map(x=>`
            <div class="cred-shot" data-src="${esc(x.src)}" data-cap="${esc(x.caption)}">
              <img src="${esc(x.src)}" alt="${esc(x.caption)}" loading="lazy">
              <span>${esc(x.caption)}</span>
            </div>`).join('')}
        </div>
        <div class="cred-controls">
          <button type="button" id="credPrev" aria-label="上一张">←</button>
          <button type="button" id="credNext" aria-label="下一张">→</button>
        </div>
        <p class="cred-philosophy reveal">${esc(cr.philosophy)}</p>`;
    }

    // advantages
    if(c.advantages){
      document.getElementById('advantagesBody').innerHTML=`
        <div class="sec-head reveal"><h2 class="sec-title">${esc(c.advantages.title)}</h2><p class="sec-desc">${esc(c.advantages.desc)}</p></div>
        <div class="adv-grid">
          ${(c.advantages.items||[]).map((a,i)=>`
            <div class="adv-item reveal">
              <span class="adv-num">0${i+1}</span>
              <div class="adv-icon">${SVG[a.icon]||SVG.target}</div>
              <h3>${esc(a.title)}</h3>
              <p>${esc(a.desc)}</p>
            </div>`).join('')}
        </div>`;
    }

    // process
    if(c.process){
      document.getElementById('processBody').innerHTML=`
        <div class="sec-head reveal"><h2 class="sec-title">${esc(c.process.title)}</h2><p class="sec-desc">${esc(c.process.desc)}</p></div>
        <div class="process-grid">
          ${(c.process.steps||[]).map(s=>`
            <div class="process-step reveal">
              <span class="process-dot"></span>
              <div class="process-num">${esc(s.num)}</div>
              <h3>${esc(s.title)}</h3>
              <p>${esc(s.desc)}</p>
            </div>`).join('')}
        </div>`;
    }

    // quotes (cinematic)
    if(c.quotes){
      const qs=c.quotes.items||[];
      document.getElementById('quotesBody').innerHTML=`
        <div class="quotes-head reveal">
          <h2 class="sec-title">${esc(c.quotes.title)}</h2>
          <p class="sec-desc">${esc(c.quotes.subtitle)}</p>
        </div>
        <div class="quote-stage reveal">
          <div class="quote-slides">
            ${qs.map((q,i)=>`
              <div class="quote-slide${i===0?' active':''}" data-i="${i}">
                <img class="bg" src="${esc(q.photo)}" alt="${esc(q.name)}">
                <div class="veil"></div>
                <div class="quote-content">
                  <div class="quote-mark">“</div>
                  <div class="quote-en">${esc(q.quote)}</div>
                  <div class="quote-cn">${esc(q.quoteCn)}</div>
                  <div class="quote-person">
                    <img class="quote-avatar" src="${esc(q.photo)}" alt="">
                    <div><div class="quote-name">${esc(q.name)} · ${esc(q.nameCn)}</div><div class="quote-role">${esc(q.role)}</div></div>
                  </div>
                </div>
              </div>`).join('')}
          </div>
          <div class="quote-dots">
            ${qs.map((_,i)=>`<button class="${i===0?'on':''}" data-dot="${i}" aria-label="第${i+1}位"></button>`).join('')}
          </div>
          <div class="quote-controls">
            <button class="prev-q" aria-label="上一位">${SVG.arrow}</button>
            <span class="quote-count">01 / ${String(qs.length).padStart(2,'0')}</span>
            <button class="next-q" aria-label="下一位">${SVG.arrow}</button>
          </div>
        </div>`;
    }

    // method tabs (clickable)
    if(c.methodTabs){
      const mt=c.methodTabs;
      document.getElementById('methodTabBody').innerHTML=`
        <div class="sec-head reveal"><h2 class="sec-title">${esc(mt.title)}</h2><p class="sec-desc">${esc(mt.desc)}</p></div>
        <div class="mt-layout reveal">
          <div class="mt-tabs" role="tablist">
            ${(mt.tabs||[]).map((t,i)=>`<button class="mt-tab${i===0?' active':''}" data-mt="${i}" role="tab"><span class="mt-tab-num">0${i+1}</span><span>${esc(t.label)}</span></button>`).join('')}
          </div>
          <div class="mt-panels">
            ${(mt.tabs||[]).map((t,i)=>`
              <div class="mt-panel${i===0?' active':''}" data-mtpanel="${i}">
                <h3>${esc(t.title)}</h3>
                <p>${esc(t.desc)}</p>
                <ul>${(t.points||[]).map(p=>`<li>${esc(p)}</li>`).join('')}</ul>
              </div>`).join('')}
          </div>
        </div>`;
    }

    // FAQ accordion
    if(c.faq){
      document.getElementById('faqBody').innerHTML=`
        <div class="sec-head reveal"><h2 class="sec-title">${esc(c.faq.title)}</h2><p class="sec-desc">${esc(c.faq.desc)}</p></div>
        <div class="faq-list reveal">
          ${(c.faq.items||[]).map((f,i)=>`
            <div class="faq-item${i===0?' open':''}">
              <button class="faq-q" aria-expanded="${i===0}">
                <span class="faq-num">0${i+1}</span>
                <span class="faq-text">${esc(f.q)}</span>
                <span class="faq-icon"></span>
              </button>
              <div class="faq-a"><div><p>${esc(f.a)}</p></div></div>
            </div>`).join('')}
        </div>`;
    }

    document.getElementById('coursesBody').innerHTML=`
      <div class="section-top reveal"><h2 class="sec-title">${esc(c.coursesTitle)}</h2></div>
      <div class="course-list">
        ${(c.courses||[]).map(x=>`
          <div class="course-row reveal${(x.outline||[]).length?' expandable':''}">
            <div class="course-num">${esc(x.num)}</div>
            <div class="course-main">
              <h3>${esc(x.title)}</h3>
              <p>${esc(x.desc)}</p>
              <div class="course-points">${esc(x.points||'')}</div>
              ${(x.outline||[]).length?`<div class="course-outline"><ul>${x.outline.map(o=>`<li>${esc(o)}</li>`).join('')}</ul></div>`:''}
            </div>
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
        <div class="field"><label>所在地区（线下上门用）</label>
          <div class="location-row" id="locRow">
            <select id="locProvince" aria-label="省份"><option value="">省份</option></select>
            <select id="locCity" aria-label="城市" disabled><option value="">城市</option></select>
            <select id="locDistrict" aria-label="区县" disabled><option value="">区县</option></select>
            <input type="hidden" name="所在地区" id="locFull" value="">
          </div>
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
    setupHeroSlides();setupQuotes();setupScrollEffects();setupMethodTabs();setupFaq();setupCourseExpand();setupLocation();
  }

  function setupReveal(){
    const els=document.querySelectorAll('.reveal');
    if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('in'));return;}
    const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}}),{threshold:.1});
    els.forEach(e=>io.observe(e));
  }
  function setupLocation(){
    const data=window.CHINA_REGIONS||{};
    const prov=document.getElementById('locProvince');
    const city=document.getElementById('locCity');
    const dist=document.getElementById('locDistrict');
    const full=document.getElementById('locFull');
    if(!prov||!city||!dist||!full)return;
    const fill=(el,items,ph)=>{
      el.innerHTML=`<option value="">${ph}</option>`+items.map(x=>`<option value="${x}">${x}</option>`).join('');
      el.disabled=items.length===0;
    };
    fill(prov,Object.keys(data),'省份');
    const sync=()=>{full.value=[prov.value,city.value,dist.value].filter(Boolean).join(' / ');};
    prov.onchange=()=>{
      fill(city,Object.keys(data[prov.value]||{}),'城市');
      fill(dist,[],'区县');
      sync();
    };
    city.onchange=()=>{
      fill(dist,(data[prov.value]||{})[city.value]||[],'区县');
      sync();
    };
    dist.onchange=sync;
    // 独立咨询页的级联（前缀不同）
    setupLocationFor('cProvince','cCity','cDistrict','cLocation');
  }

  function setupLocationFor(pId,cId,dId,fId){
    const data=window.CHINA_REGIONS||{};
    const prov=document.getElementById(pId),city=document.getElementById(cId),dist=document.getElementById(dId),full=document.getElementById(fId);
    if(!prov||!city||!dist||!full)return;
    const fill=(el,items,ph)=>{el.innerHTML=`<option value="">${ph}</option>`+items.map(x=>`<option value="${x}">${x}</option>`).join('');el.disabled=items.length===0;};
    fill(prov,Object.keys(data),'省份');
    const sync=()=>{full.value=[prov.value,city.value,dist.value].filter(Boolean).join(' / ');};
    prov.onchange=()=>{fill(city,Object.keys(data[prov.value]||{}),'城市');fill(dist,[],'区县');sync();};
    city.onchange=()=>{fill(dist,(data[prov.value]||{})[city.value]||[],'区县');sync();};
    dist.onchange=sync;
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
    document.querySelectorAll('.cred-shot[data-src]').forEach(el=>{
      el.onclick=()=>window.openLightbox(el.getAttribute('data-src'),el.getAttribute('data-cap'));
    });
    const rail=document.getElementById('credRail');
    const prev=document.getElementById('credPrev');
    const next=document.getElementById('credNext');
    if(rail&&prev&&next){
      const step=()=>316;
      next.onclick=()=>rail.scrollBy({left:step(),behavior:'smooth'});
      prev.onclick=()=>rail.scrollBy({left:-step(),behavior:'smooth'});
    }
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

  function setupQuotes(){
    const stage=document.querySelector('.quote-stage');
    if(!stage)return;
    const slides=[...stage.querySelectorAll('.quote-slide')];
    const dots=[...stage.querySelectorAll('[data-dot]')];
    const count=stage.querySelector('.quote-count');
    if(!slides.length)return;
    let idx=0,timer=null;
    const show=i=>{
      idx=(i+slides.length)%slides.length;
      slides.forEach((s,k)=>s.classList.toggle('active',k===idx));
      dots.forEach((d,k)=>d.classList.toggle('on',k===idx));
      if(count)count.textContent=String(idx+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
    };
    const play=()=>{clearInterval(timer);timer=setInterval(()=>show(idx+1),6000);};
    stage.querySelector('.next-q')?.addEventListener('click',()=>{show(idx+1);play();});
    stage.querySelector('.prev-q')?.addEventListener('click',()=>{show(idx-1);play();});
    dots.forEach((d,k)=>d.addEventListener('click',()=>{show(k);play();}));
    // pause when out of view
    if('IntersectionObserver' in window){
      new IntersectionObserver(es=>{
        es.forEach(e=>{if(e.isIntersecting)play();else clearInterval(timer);});
      },{threshold:.3}).observe(stage);
    } else play();
  }

  function setupScrollEffects(){
    // progress bar
    if(!document.getElementById('scrollProgress')){
      const bar=document.createElement('div');
      bar.id='scrollProgress';
      bar.style.cssText='position:fixed;top:0;left:0;height:3px;background:var(--primary);z-index:150;width:0;transition:width .1s linear';
      document.body.appendChild(bar);
      const nav=document.getElementById('nav');
      const onScroll=()=>{
        const h=document.documentElement.scrollHeight-window.innerHeight;
        bar.style.width=(h>0?(window.scrollY/h*100):0)+'%';
      };
      window.addEventListener('scroll',onScroll,{passive:true});onScroll();
    }
    // process dots light up
    const steps=[...document.querySelectorAll('.process-step')];
    if(steps.length && 'IntersectionObserver' in window){
      const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('on');}),{threshold:.4});
      steps.forEach(s=>io.observe(s));
    }
    // hero parallax on scroll
    const art=document.querySelector('.hero-art');
    if(art){
      let ticking=false;
      window.addEventListener('scroll',()=>{
        if(ticking)return;ticking=true;
        requestAnimationFrame(()=>{
          const y=window.scrollY;
          if(y<window.innerHeight)art.style.transform='translateY('+(y*0.12)+'px)';
          ticking=false;
        });
      },{passive:true});
    }
  }

  function setupMethodTabs(){
    const wrap=document.querySelector('.mt-layout');if(!wrap)return;
    const tabs=[...wrap.querySelectorAll('.mt-tab')];
    const panels=[...wrap.querySelectorAll('.mt-panel')];
    tabs.forEach((t,i)=>t.addEventListener('click',()=>{
      tabs.forEach((x,k)=>x.classList.toggle('active',k===i));
      panels.forEach((p,k)=>p.classList.toggle('active',k===i));
    }));
  }
  function setupFaq(){
    const items=[...document.querySelectorAll('.faq-item')];
    items.forEach(item=>{
      item.querySelector('.faq-q').addEventListener('click',()=>{
        const willOpen=!item.classList.contains('open');
        items.forEach(x=>{x.classList.remove('open');x.querySelector('.faq-q').setAttribute('aria-expanded','false');});
        if(willOpen){item.classList.add('open');item.querySelector('.faq-q').setAttribute('aria-expanded','true');}
      });
    });
  }
  function setupCourseExpand(){
    document.querySelectorAll('.course-row.expandable').forEach(row=>{
      row.style.cursor='pointer';
      const toggle=()=>row.classList.toggle('expanded');
      row.addEventListener('click',toggle);
      row.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}});
      row.tabIndex=0;
    });
  }

  function setupHeroSlides(){
    const slides=[...document.querySelectorAll('.hero-slide')];
    const box=document.getElementById('heroDots');
    if(!slides.length||!box)return;
    slides.forEach((_,i)=>{
      const b=document.createElement('button');
      b.type='button';b.setAttribute('aria-label',`切换首屏图片 ${i+1}`);
      b.addEventListener('click',()=>go(i,true));
      box.appendChild(b);
    });
    const dots=[...box.querySelectorAll('button')];
    let cur=0,timer=null;
    const go=(i,manual)=>{
      cur=(i+slides.length)%slides.length;
      slides.forEach((el,j)=>el.classList.toggle('active',j===cur));
      dots.forEach((el,j)=>el.classList.toggle('on',j===cur));
      if(manual)restart();
    };
    const restart=()=>{clearInterval(timer);timer=setInterval(()=>go(cur+1),5200);};
    go(0);restart();
    const hero=document.querySelector('.hero');
    hero.addEventListener('mouseenter',()=>clearInterval(timer));
    hero.addEventListener('mouseleave',restart);
  }

  fetch('content.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.json();}).then(render)
    .catch((err)=>{console.error('RENDER_ERROR',err);document.body.innerHTML='<div style="padding:80px 20px;text-align:center;font-family:sans-serif"><h2>内容加载失败</h2><p>请确认 content.json 与页面在同一目录。</p></div>';});
})();
