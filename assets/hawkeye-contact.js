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
      cta2: '复制邮箱',
      mTitle: '试用申请',
      mHint: '填完点「生成申请」，会生成一段文本：复制给微信 445052471，或复制后邮件发到 445052471@qq.com。',
      fName: '怎么称呼',
      fScene: '使用场景',
      fCh: '摄像头路数',
      fContact: '联系方式',
      fNote: '补充说明（可选）',
      phName: '张工 / 王老板',
      phContact: '微信号或邮箱',
      phNote: '现有摄像头品牌、有没有服务器或 NAS、想解决什么问题',
      fTip: '只用于回复这次申请，不进群发名单，也不会转给第三方。',
      mClose: '关闭',
      mSubmit: '生成申请',
      mCancel: '取消',
      rHint: '把上面这段复制发给微信 ' + WECHAT + '；也可以直接邮件发到 ' + MAIL + '。',
      rCopy: '复制',
      rCopied: '已复制',
      addrToast: '邮箱地址已复制：' + MAIL + '。打开邮箱粘贴即可，也可以点「申请试用」填表。',
      addrTry: '仍要打开邮件客户端',
      rNote: '我们会在 1 个工作日内回复，附安装包、部署清单和激活说明。激活需在运行机生成申请文件后发回签发。',
      reqName: '请填写称呼和联系方式'
    },
    en: {
      eyebrow: '30-DAY FULL-FEATURE TRIAL',
      title: 'Run it on your own machine first, then decide',
      desc: 'The trial license has no feature limits. When it ends, media services pause automatically; existing recordings and settings are untouched and restore in place after purchase. Personal license is a one-time ¥399, hardware excluded.',
      meta: 'Email ' + MAIL + ' · WeChat ' + WECHAT,
      cta: 'Request trial',
      cta2: 'Copy email',
      mTitle: 'Trial request',
      mHint: 'Fill this in and press Generate, then copy the result to WeChat 445052471 or email it to 445052471@qq.com.',
      fName: 'Your name',
      fScene: 'Scenario',
      fCh: 'Number of cameras',
      fContact: 'Contact',
      fNote: 'Notes (optional)',
      phName: 'Jane / Mr. Wang',
      phContact: 'WeChat ID or email',
      phNote: 'Camera brands, any existing server or NAS, what you want to solve',
      fTip: 'Used only to reply to this request — never added to a mailing list, never shared with third parties.',
      mClose: 'Close',
      mSubmit: 'Generate',
      mCancel: 'Cancel',
      rHint: 'Copy the block above to WeChat ' + WECHAT + ', or email it to ' + MAIL + '.',
      rCopy: 'Copy',
      rCopied: 'Copied',
      addrToast: 'Address copied: ' + MAIL + '. Paste it into your mail app, or press “Request trial”.',
      addrTry: 'Open mail app anyway',
      rNote: 'We reply within one business day with the installer, deployment checklist and activation steps. Activation needs a request file generated on the target machine.',
      reqName: 'Please fill in your name and contact'
    }
  };

  function lang() {
    return document.documentElement.lang === 'en' ? 'en' : 'zh';
  }

  function applyText() {
    var dict = TEXT[lang()];
    var isEn = lang() === 'en';
    document.querySelectorAll('[data-he]').forEach(function (el) {
      var k = el.getAttribute('data-he');
      if (dict[k] != null) el.textContent = dict[k];
    });
    // 下拉选项：中文原文留在 data-zh，切到英文时替换文案
    document.querySelectorAll('[data-en]').forEach(function (el) {
      if (el.getAttribute('data-zh') == null) el.setAttribute('data-zh', el.textContent);
      el.textContent = isEn ? el.getAttribute('data-en') : el.getAttribute('data-zh');
    });
    document.querySelectorAll('[data-he-ph]').forEach(function (el) {
      var ph = dict[el.getAttribute('data-he-ph')];
      if (ph) el.setAttribute('placeholder', ph);
    });
    document.querySelectorAll('[data-he-aria]').forEach(function (el) {
      var k = el.getAttribute('data-he-aria');
      if (dict[k]) el.setAttribute('aria-label', dict[k]);
    });
    // 选中项文案变了，按钮上显示的值也要跟着改
    document.querySelectorAll('[data-he-select]').forEach(function (root) {
      var on = root.querySelector('[role="option"][aria-selected="true"]');
      var label = root.querySelector('.he-select-label');
      if (on && label) label.textContent = on.textContent.trim();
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

  // mailto 依赖本机已注册的邮件应用，且长正文会超出系统命令行上限：
  // 没有客户端时浏览器会跳到空白页，所以统一改成"复制到剪贴板 + 提示"。
  function copySilent(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        if (done) done();
      }, function () {
        fallback(text, done);
      });
    } else {
      fallback(text, done);
    }
  }

  function toast(msg, actionText, onAction) {
    var el = document.querySelector('.he-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'he-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.innerHTML = '<span class="he-toast-msg"></span>' +
        '<button type="button" class="he-toast-act" hidden></button>';
      document.body.appendChild(el);
    }
    el.querySelector('.he-toast-msg').textContent = msg;
    var act = el.querySelector('.he-toast-act');
    act.hidden = !actionText;
    act.textContent = actionText || '';
    act.onclick = onAction || null;
    el.classList.add('is-on');
    clearTimeout(el._timer);
    el._timer = setTimeout(function () { el.classList.remove('is-on'); },
      actionText ? 12000 : 7000);
  }

  function initSelects() {
    document.querySelectorAll('[data-he-select]').forEach(function (root) {
      if (root.getAttribute('data-ready')) return;
      root.setAttribute('data-ready', '1');

      var btn = root.querySelector('.he-select-btn');
      var label = root.querySelector('.he-select-label');
      var list = root.querySelector('.he-select-list');
      var hidden = root.querySelector('input[type="hidden"]');
      var opts = Array.prototype.slice.call(list.querySelectorAll('[role="option"]'));
      var active = 0;

      opts.forEach(function (o, i) { o.id = root.getAttribute('data-he-select') + '-opt-' + i; });
      opts.forEach(function (o, i) {
        if (o.getAttribute('aria-selected') === 'true') active = i;
      });

      function paint() {
        opts.forEach(function (o, i) { o.classList.toggle('active', i === active); });
        btn.setAttribute('aria-activedescendant', opts[active].id);
        if (opts[active].scrollIntoView) opts[active].scrollIntoView({ block: 'nearest' });
      }
      function open() {
        list.hidden = false;
        btn.setAttribute('aria-expanded', 'true');
        paint();
      }
      function close() {
        list.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
        btn.removeAttribute('aria-activedescendant');
      }
      function choose(i) {
        active = i;
        opts.forEach(function (o, k) {
          o.setAttribute('aria-selected', k === i ? 'true' : 'false');
        });
        label.textContent = opts[i].textContent.replace('✓', '').trim();
        hidden.value = opts[i].getAttribute('data-value') || opts[i].textContent.trim();
        close();
        btn.focus();
      }

      btn.addEventListener('click', function (e) {
        e.preventDefault();
        if (list.hidden) open(); else close();
      });
      list.addEventListener('click', function (e) {
        var li = e.target.closest('[role="option"]');
        if (li) choose(opts.indexOf(li));
      });
      btn.addEventListener('keydown', function (e) {
        var k = e.key;
        if (k === 'ArrowDown' || k === 'ArrowUp') {
          e.preventDefault();
          if (list.hidden) { open(); return; }
          active = k === 'ArrowDown'
            ? Math.min(active + 1, opts.length - 1)
            : Math.max(active - 1, 0);
          paint();
        } else if ((k === 'Enter' || k === ' ') && !list.hidden) {
          e.preventDefault();
          choose(active);
        } else if (k === 'Escape' && !list.hidden) {
          e.preventDefault();
          e.stopPropagation();
          close();
        } else if (k === 'Tab') {
          close();
        }
      });
      document.addEventListener('click', function (e) {
        if (!root.contains(e.target)) close();
      });
    });
  }

  function errorNode(form) {
    var el = form.querySelector('.he-error');
    if (el) return el;
    el = document.createElement('p');
    el.className = 'he-error';
    el.hidden = true;
    var actions = form.querySelector('.he-modal-actions');
    form.insertBefore(el, actions);
    return el;
  }

  function init() {
    applyText();
    initSelects();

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
        return;
      }
      // 页面里所有 mailto 链接：先复制地址并提示，要不要真去唤起客户端由用户点第二下决定
      var mailA = e.target.closest('a[href^="mailto:"]');
      if (mailA) {
        e.preventDefault();
        var dict = TEXT[lang()];
        copySilent(MAIL);
        toast(dict.addrToast, dict.addrTry, function () {
          location.href = mailA.getAttribute('href');
        });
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
        var err = errorNode(form);
        var isEn = lang() === 'en';
        if (!name) {
          err.textContent = isEn ? 'Please tell us how to address you.' : '请先填个称呼，回访时好称呼你。';
          err.hidden = false;
          var n = form.querySelector('[name="name"]');
          if (n) n.focus();
          return;
        }
        if (!contact) {
          err.textContent = isEn ? 'A WeChat ID or email is required — otherwise we cannot send the license.' : '留个微信或邮箱，否则授权发不过去。';
          err.hidden = false;
          var c = form.querySelector('[name="contact"]');
          if (c) c.focus();
          return;
        }
        err.hidden = true;
        var text = buildText(form);
        var pre = document.getElementById('heResultText');
        var res = document.getElementById('heResult');
        if (pre) pre.textContent = text;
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