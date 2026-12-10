/* Hawkeye 站点公共交互：试用申请弹层 + 渠道来源记录
   静态托管（GitHub Pages）没有后端，所以提交动作不联网：
   把表单内容整理成一段结构化文本，用户复制给微信，或一键转成邮件草稿。
   这样既不需要第三方表单服务，也不会因为接口不可用而丢线索。 */
(function () {
  'use strict';

  var MAIL = '445052471@qq.com';
  var WECHAT = '445052471';

  var TEXT = {
    zh: {
      eyebrow: '30 天全功能试用',
      title: '先在你自己的机器上跑一遍，再决定买不买',
      desc: '试用授权功能无限制。到期后媒体服务自动暂停，已有录像与配置不受影响，购买后原地恢复。个人版 ¥399 买断，不含硬件。',
      meta: '邮箱 ' + MAIL + ' · 微信 ' + WECHAT,
      cta: '申请试用',
      cta2: '直接发邮件',
      mTitle: '试用申请',
      mHint: '填完点「生成申请」，会得到一段可直接发送的文本：复制给微信，或一键转成邮件。',
      fName: '怎么称呼',
      fScene: '使用场景',
      fCh: '摄像头路数',
      fContact: '联系方式',
      fNote: '补充说明（可选）',
      mSubmit: '生成申请',
      mCancel: '取消',
      rHint: '把下面这段复制发给微信 ' + WECHAT + '，或点「用邮件发送」。',
      rCopy: '复制',
      rCopied: '已复制',
      rMail: '用邮件发送',
      rNote: '我们会在 1 个工作日内回复，附安装包、部署清单和激活说明。激活需在运行机生成申请文件后发回签发。',
      reqName: '请填写称呼和联系方式'
    },
    en: {
      eyebrow: '30-DAY FULL-FEATURE TRIAL',
      title: 'Run it on your own machine first, then decide',
      desc: 'The trial license has no feature limits. When it ends, media services pause automatically; existing recordings and settings are untouched and restore in place after purchase. Personal license is a one-time ¥399, hardware excluded.',
      meta: 'Email ' + MAIL + ' · WeChat ' + WECHAT,
      cta: 'Request trial',
      cta2: 'Email us',
      mTitle: 'Trial request',
      mHint: 'Fill this in and press “Generate”. You get a ready-to-send block: copy it to WeChat, or turn it into an email draft.',
      fName: 'Your name',
      fScene: 'Scenario',
      fCh: 'Number of cameras',
      fContact: 'Contact',
      fNote: 'Notes (optional)',
      mSubmit: 'Generate',
      mCancel: 'Cancel',
      rHint: 'Send the block below to WeChat ' + WECHAT + ', or press “Send by email”.',
      rCopy: 'Copy',
      rCopied: 'Copied',
      rMail: 'Send by email',
      rNote: 'We reply within one business day with the installer, deployment checklist and activation steps. Activation needs a request file generated on the target machine.',
      reqName: 'Please fill in your name and contact'
    }
  };

  function lang() {
    return document.documentElement.lang === 'en' ? 'en' : 'zh';
  }

  function applyText() {
    var dict = TEXT[lang()];
    document.querySelectorAll('[data-he]').forEach(function (el) {
      var k = el.getAttribute('data-he');
      if (dict[k] != null) el.textContent = dict[k];
    });
  }

  function track() {
    var q = new URLSearchParams(location.search);
    var src = q.get('utm_source') || q.get('from') || '';
    var med = q.get('utm_medium') || '';
    var camp = q.get('utm_campaign') || '';
    var ref = document.referrer || '';
    var bits = [];
    if (src) bits.push(src + (med ? '/' + med : '') + (camp ? '/' + camp : ''));
    return { utm: bits.join(' · '), ref: ref, page: location.pathname + location.search };
  }

  function buildText(form) {
    var d = new FormData(form);
    var t = track();
    var lines = [
      'Hawkeye 试用申请',
      '称呼：' + (d.get('name') || ''),
      '场景：' + (d.get('scene') || ''),
      '路数：' + (d.get('channels') || ''),
      '联系方式：' + (d.get('contact') || '')
    ];
    var note = (d.get('note') || '').trim();
    if (note) lines.push('补充：' + note);
    lines.push('来源：' + (t.utm || '直接访问'));
    if (t.ref) lines.push('引荐：' + t.ref);
    lines.push('落地页：' + t.page);
    return lines.join('\n');
  }

  function openModal() {
    var m = document.getElementById('heModal');
    if (!m) return;
    m.hidden = false;
    var first = m.querySelector('input[name="name"]');
    if (first) first.focus();
    document.documentElement.style.overflow = 'hidden';
    applyText();
  }

  function closeModal() {
    var m = document.getElementById('heModal');
    if (!m) return;
    m.hidden = true;
    document.documentElement.style.overflow = '';
    var r = document.getElementById('heResult');
    var f = document.getElementById('heForm');
    var hint = document.querySelector('.he-modal-box .he-modal-hint');
    if (hint) hint.hidden = false;
    if (r) r.hidden = true;
    if (f) {
      f.hidden = false;
      f.reset();
    }
  }

  function copy(text, btn) {
    var done = function () {
      var dict = TEXT[lang()];
      btn.textContent = dict.rCopied;
      setTimeout(function () { btn.textContent = dict.rCopy; }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text, done); });
    } else {
      fallback(text, done);
    }
  }

  function fallback(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { /* 交给用户手动选中 */ }
    document.body.removeChild(ta);
  }

  function init() {
    applyText();

    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-he-open]')) {
        e.preventDefault();
        openModal();
        return;
      }
      if (e.target.closest('[data-he-close]')) {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.target.closest('[data-he-copy]')) {
        var pre = document.getElementById('heResultText');
        if (pre) copy(pre.textContent, e.target.closest('[data-he-copy]'));
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeModal();
    });

    var form = document.getElementById('heForm');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var d = new FormData(form);
        var name = (d.get('name') || '').trim();
        var contact = (d.get('contact') || '').trim();
        if (!name || !contact) {
          alert(TEXT[lang()].reqName);
          return;
        }
        var text = buildText(form);
        var pre = document.getElementById('heResultText');
        var res = document.getElementById('heResult');
        var mail = document.getElementById('heMail');
        if (pre) pre.textContent = text;
        if (mail) {
          mail.href = 'mailto:' + MAIL +
            '?subject=' + encodeURIComponent('Hawkeye 试用申请 - ' + name) +
            '&body=' + encodeURIComponent(text);
        }
        form.hidden = true;
        var hint = document.querySelector('.he-modal-box .he-modal-hint');
        if (hint) hint.hidden = true;
        if (res) res.hidden = false;
        applyText();
      });
    }

    // 渠道文案可直接用 #apply 打开申请弹层
    if (location.hash === '#apply') openModal();

    // 站点语言切换会改 html[lang]，跟着换掉组件文案
    if (window.MutationObserver) {
      new MutationObserver(applyText).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['lang']
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();