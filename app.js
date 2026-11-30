(function () {
  let content = null;

  const ICONS = {
    laptop: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z"/></svg>',
    wechat: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>'
  };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

  function render(c) {
    content = c;
    document.title = c.siteName + ' · ' + c.siteTagline;
    const h = c.hero, a = c.about, ct = c.contact, f = c.footer;
    const teacherName = a.title.replace(/^你好[，,]?\s*我是/, '');

    document.getElementById('logoText').textContent = c.siteName;
    document.getElementById('logoMark').textContent = (c.siteName || '英').trim().charAt(0);

    document.getElementById('hero').innerHTML = `
      <div class="container hero-inner">
        <div>
          <span class="badge"><span class="badge-dot"></span>${esc(h.badge)}</span>
          <h1>${esc(h.title)}</h1>
          <p class="subtitle">${esc(h.subtitle)}</p>
          <div class="hero-buttons">
            <a href="#contact" class="btn btn-primary">${esc(h.primaryCta)}</a>
            <a href="#courses" class="btn btn-ghost">${esc(h.secondaryCta)}</a>
          </div>
          <div class="stats">
            <div><div class="stat-value">${esc(h.stat1Value)}</div><div class="stat-label">${esc(h.stat1Label)}</div></div>
            <div><div class="stat-value">${esc(h.stat2Value)}</div><div class="stat-label">${esc(h.stat2Label)}</div></div>
            <div><div class="stat-value">${esc(h.stat3Value)}</div><div class="stat-label">${esc(h.stat3Label)}</div></div>
          </div>
        </div>
        <div class="hero-card">
          <div class="hero-card-top">
            <div class="hero-card-avatar">${esc(teacherName.charAt(0) || '贾')}</div>
            <div><div class="hero-card-name">${esc(teacherName)}</div><div class="hero-card-role">英语家教 · 线上一对一 / 线下上门</div></div>
          </div>
          <div class="hero-card-tags">${(a.badges||[]).slice(0,4).map(b=>`<span class="tag">${esc(b)}</span>`).join('')}</div>
          <div class="hero-card-note"><span>✦</span><span>${esc(a.paragraphs[0]||'')}</span></div>
        </div>
      </div>`;

    document.getElementById('aboutBody').innerHTML = `
      <div class="container about-grid">
        <div class="about-visual">
          <div class="big-q">“</div>
          <div class="about-visual-block">
            <span class="eyebrow">${esc(a.eyebrow)}</span>
            <h3>${esc(a.paragraphs[1]||a.paragraphs[0]||'')}</h3>
            <p>—— ${esc(teacherName)}</p>
          </div>
        </div>
        <div class="about-text">
          <span class="eyebrow">${esc(a.eyebrow)}</span>
          <h2>${esc(a.title)}</h2>
          ${(a.paragraphs||[]).map(p=>`<p>${esc(p)}</p>`).join('')}
          <div class="badges">${(a.badges||[]).map(b=>`<span class="badge-pill"><span class="tick">✓</span>${esc(b)}</span>`).join('')}</div>
        </div>
      </div>`;

    document.getElementById('coursesBody').innerHTML = `
      <div class="container">
        <div class="section-head"><span class="eyebrow">COURSES</span><h2>${esc(c.coursesTitle)}</h2><p>${esc(c.coursesSubtitle)}</p></div>
        <div class="course-grid">
          ${(c.courses||[]).map(co=>`
            <div class="course-card">
              <div class="course-icon">${ICONS[co.icon]||ICONS.laptop}</div>
              <div class="course-tag">${esc(co.tag)}</div>
              <h3>${esc(co.title)}</h3>
              <div class="desc">${esc(co.desc)}</div>
              <ul class="course-points">${(co.points||[]).map(p=>`<li>${esc(p)}</li>`).join('')}</ul>
            </div>`).join('')}
        </div>
        <p class="course-note">※ 具体课程安排与费用，欢迎联系沟通，我们会根据你的情况详细说明。</p>
      </div>`;

    document.getElementById('whyBody').innerHTML = `
      <div class="container">
        <div class="section-head"><span class="eyebrow">WHY ME</span><h2>${esc(c.whyTitle)}</h2><p>${esc(c.whySubtitle)}</p></div>
        <div class="why-grid">
          ${(c.why||[]).map(w=>`
            <div class="why-card"><div class="why-icon">${ICONS[w.icon]||ICONS.target}</div><h3>${esc(w.title)}</h3><p>${esc(w.desc)}</p></div>`).join('')}
        </div>
      </div>`;

    document.getElementById('areaBody').innerHTML = `
      <div class="container">
        <h2>${esc(c.areaTitle)}</h2>
        <p>${esc(c.areaText)}</p>
        <div class="area-chips"><span class="area-chip">线上一对一 · 不限地点</span><span class="area-chip">线下上门 · 嘉祥县及周边</span><span class="area-chip">小学 / 初中 / 高中</span></div>
      </div>`;

    const contactItems = [];
    if (ct.phone) contactItems.push(`<div class="contact-item"><div class="contact-item-icon">${ICONS.phone}</div><div><div class="contact-item-label">电话</div><div class="contact-item-value">${esc(ct.phone)}</div></div></div>`);
    if (ct.wechat) contactItems.push(`<div class="contact-item"><div class="contact-item-icon">${ICONS.wechat}</div><div><div class="contact-item-label">微信</div><div class="contact-item-value">${esc(ct.wechat)}</div></div></div>`);
    contactItems.push(`<div class="contact-item"><div class="contact-item-icon">${ICONS.pin}</div><div><div class="contact-item-label">所在地</div><div class="contact-item-value">${esc(ct.address)}</div></div></div>`);

    const email = c.contactEmail || '';
    const formAction = email && !/YOUR_EMAIL/.test(email) ? 'https://formsubmit.co/' + email.replace(/\s/g, '') : '';
    const formReady = !!formAction;

    document.getElementById('contactBody').innerHTML = `
      <div class="container contact-grid">
        <div class="contact-info">
          <span class="eyebrow">${esc(ct.eyebrow)}</span>
          <h2>${esc(ct.title)}</h2>
          <p class="subtitle">${esc(ct.subtitle)}</p>
          ${contactItems.join('')}
        </div>
        <form class="form-card" id="inquiryForm" ${formAction ? `action="${esc(formAction)}" method="POST"` : ''}>
          <input type="hidden" name="_subject" value="网站咨询 - 兴睿英语">
          <input type="hidden" name="_captcha" value="false">
          <div class="form-row">
            <div class="field"><label>你的称呼 *</label><input name="name" maxlength="40" required placeholder="怎么称呼你"></div>
            <div class="field"><label>联系方式 *</label><input name="phone" maxlength="60" required placeholder="手机号或微信号"></div>
          </div>
          <div class="form-row">
            <div class="field"><label>年级</label><select name="grade"><option value="">请选择</option><option>小学</option><option>初中</option><option>高中</option></select></div>
            <div class="field"><label>感兴趣的方式</label><select name="course_type"><option value="">请选择</option><option>线上一对一</option><option>外教口语</option><option>线下上门</option><option>都可以</option></select></div>
          </div>
          <div class="field"><label>想说的话</label><textarea name="message" maxlength="600" placeholder="比如：想补哪个年级、哪一门、目前的成绩情况……"></textarea></div>
          <p class="form-note">${esc(ct.formNote)}</p>
          <button type="submit" class="btn btn-primary" style="width:100%">提交咨询</button>
          <div class="form-status" id="formStatus"></div>
        </form>
      </div>`;

    if (!formReady) {
      const st = document.getElementById('formStatus');
      st.className = 'form-status err';
      st.textContent = '提示：站长还未配置接收邮箱，暂时无法通过表单提交。请先在后台填写接收邮箱。';
      document.getElementById('inquiryForm').addEventListener('submit', e => {
        e.preventDefault();
        alert('站长还未配置接收邮箱，暂时无法提交。');
      });
    }

    document.getElementById('footer').innerHTML = `
      <div class="container"><h3>${esc(f.copyright)}</h3><p>${esc(f.note)}</p></div>`;
  }

  document.getElementById('menuBtn').addEventListener('click', function(){
    document.getElementById('navLinks').classList.toggle('open');
  });

  // Load site content from local content.json (no backend required)
  fetch('content.json', { cache: 'no-store' })
    .then(r => { if (!r.ok) throw new Error('content.json not found'); return r.json(); })
    .then(render)
    .catch(() => {
      document.body.innerHTML = '<div style="padding:60px 20px;text-align:center;font-family:sans-serif"><h2>网站内容加载失败</h2><p>请确认 content.json 文件与 index.html 在同一目录。</p></div>';
    });
})();
