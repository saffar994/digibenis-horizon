/* DigiBenis Horizon — تعامل‌های سبک سایت
   همه‌چیز تدریجی است: بدون جاوااسکریپت هم همه‌ی محتوا و فرم کار می‌کند. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function toFa(value) {
    var digits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    return String(value).replace(/\d/g, function (d) {
      return digits[Number(d)];
    });
  }

  /* ---------- هدر: حالت اسکرول ---------- */
  var header = doc.getElementById('site-header');
  if (header) {
    var onScrollHeader = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    onScrollHeader();
    window.addEventListener('scroll', onScrollHeader, { passive: true });
  }

  /* ---------- منوی موبایل ---------- */
  var toggle = doc.querySelector('.nav-toggle');
  var menu = doc.getElementById('site-menu');
  if (toggle && menu) {
    var setMenu = function (open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'بستن منو' : 'باز کردن منو');
      if (open) {
        menu.hidden = false;
      } else {
        menu.hidden = true;
      }
    };
    toggle.addEventListener('click', function () {
      setMenu(menu.hidden);
    });
    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });
    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !menu.hidden) {
        setMenu(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1100 && !menu.hidden) setMenu(false);
    });
    doc.addEventListener('click', function (event) {
      if (!menu.hidden && !menu.contains(event.target) && !toggle.contains(event.target)) {
        setMenu(false);
      }
    });
  }

  /* ---------- نمایش تدریجی بخش‌ها ---------- */
  var revealItems = Array.prototype.slice.call(doc.querySelectorAll('[data-reveal]'));
  if (revealItems.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach(function (el) {
        el.classList.add('is-visible');
      });
    } else {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
      );
      revealItems.forEach(function (el) {
        observer.observe(el);
      });
    }
  }

  /* ---------- نوار پیشرفت مطالعه و فهرست شماره ---------- */
  var prose = doc.querySelector('.prose');
  var progress = doc.querySelector('.progress-bar span');
  var tocLinks = Array.prototype.slice.call(doc.querySelectorAll('.toc-list a'));
  var headings = prose
    ? Array.prototype.slice.call(prose.querySelectorAll('h2[id]'))
    : [];

  if (prose && (progress || tocLinks.length)) {
    var ticking = false;
    var updateReading = function () {
      ticking = false;
      var layout = prose.closest('.article-layout') || prose;
      if (progress) {
        var rect = layout.getBoundingClientRect();
        var total = rect.height - window.innerHeight * 0.65;
        var passed = -rect.top + window.innerHeight * 0.25;
        var ratio = total > 0 ? Math.min(1, Math.max(0, passed / total)) : 0;
        progress.style.width = (ratio * 100).toFixed(2) + '%';
      }
      if (tocLinks.length && headings.length) {
        var offset = (header ? header.offsetHeight : 70) + 110;
        var current = headings[0].id;
        for (var i = 0; i < headings.length; i++) {
          if (headings[i].getBoundingClientRect().top <= offset) {
            current = headings[i].id;
          }
        }
        tocLinks.forEach(function (link) {
          var isCurrent = link.getAttribute('href') === '#' + current;
          link.classList.toggle('is-current', isCurrent);
          if (isCurrent) {
            link.setAttribute('aria-current', 'true');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      }
    };
    var requestReading = function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateReading);
      }
    };
    updateReading();
    window.addEventListener('scroll', requestReading, { passive: true });
    window.addEventListener('resize', requestReading);
  }

  /* ---------- فیلتر آرشیو ---------- */
  var filterBar = doc.querySelector('.filter-bar');
  if (filterBar) {
    var filterButtons = Array.prototype.slice.call(filterBar.querySelectorAll('.filter-btn'));
    var cards = Array.prototype.slice.call(doc.querySelectorAll('.archive-grid .issue-card'));
    var countEl = doc.getElementById('filter-count');
    var emptyEl = doc.getElementById('filter-empty');

    var applyFilter = function (key) {
      var shown = 0;
      cards.forEach(function (card) {
        var tags = (card.getAttribute('data-filters') || '').split(' ');
        var match = key === 'all' || tags.indexOf(key) !== -1;
        card.hidden = !match;
        if (match) shown++;
      });
      filterButtons.forEach(function (btn) {
        var selected = btn.getAttribute('data-filter') === key;
        btn.classList.toggle('is-selected', selected);
        btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
      if (countEl) {
        countEl.textContent =
          shown === 0 ? 'شماره‌ای با این محور هنوز منتشر نشده است.' : 'نمایش ' + toFa(shown) + ' شماره';
      }
      if (emptyEl) emptyEl.hidden = shown !== 0;
    };

    filterBar.addEventListener('click', function (event) {
      var btn = event.target.closest('.filter-btn');
      if (!btn) return;
      applyFilter(btn.getAttribute('data-filter') || 'all');
    });
    applyFilter('all');
  }

  /* ---------- فرم «سؤالت را بفرست» ---------- */
  var form = doc.getElementById('ask-form');
  if (form) {
    var statusEl = doc.getElementById('form-status');
    var copyBtn = doc.getElementById('copy-question');
    var email = form.getAttribute('data-email') || 'Digibenis@gmail.com';

    var fields = {
      name: form.elements.name,
      topic: form.elements.topic,
      question: form.elements.question,
      contact: form.elements.contact,
    };

    var setStatus = function (message, isError) {
      if (!statusEl) return;
      statusEl.textContent = message;
      statusEl.classList.toggle('is-error', !!isError);
    };

    var buildBody = function () {
      var name = fields.name.value.trim();
      var topic = fields.topic.value.trim();
      var question = fields.question.value.trim();
      var contact = fields.contact.value.trim();
      var lines = [];
      lines.push('سلام،');
      if (name) lines.push('من ' + name + ' هستم.');
      lines.push('');
      lines.push('محور سؤال: ' + (topic || 'موضوع دیگر'));
      lines.push('');
      lines.push('سؤال من:');
      lines.push(question);
      if (contact) {
        lines.push('');
        lines.push('راه ارتباطی: ' + contact);
      }
      return lines.join('\n');
    };

    var buildSubject = function () {
      var topic = fields.topic.value.trim();
      return 'سؤال از سایت DigiBenis Horizon' + (topic ? ' — ' + topic : '');
    };

    var validate = function () {
      if (!fields.question.value.trim()) {
        setStatus('لطفاً اول سؤالت را بنویس؛ حتی در یک یا دو جمله.', true);
        fields.question.focus();
        return false;
      }
      return true;
    };

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!validate()) return;
      var link =
        'mailto:' +
        email +
        '?subject=' +
        encodeURIComponent(buildSubject()) +
        '&body=' +
        encodeURIComponent(buildBody());
      setStatus('در حال باز کردن برنامه‌ی ایمیل تو… متن سؤال از قبل پر شده است. اگر پنجره‌ای باز نشد، دکمه‌ی «کپی متن سؤال» را بزن و متن را از راه‌های تماس دیگر برای ما بفرست.');
      window.location.href = link;
    });

    var copyText = function (text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text);
      }
      return new Promise(function (resolve, reject) {
        try {
          var area = doc.createElement('textarea');
          area.value = text;
          area.setAttribute('readonly', '');
          area.style.position = 'fixed';
          area.style.top = '-1000px';
          doc.body.appendChild(area);
          area.select();
          var ok = doc.execCommand('copy');
          doc.body.removeChild(area);
          ok ? resolve() : reject(new Error('copy failed'));
        } catch (err) {
          reject(err);
        }
      });
    };

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (!validate()) return;
        var text = 'سؤال برای DigiBenis Horizon\n\n' + buildBody() + '\n\nارسال به: ' + email;
        copyText(text)
          .then(function () {
            setStatus('متن سؤال کپی شد. حالا می‌توانی آن را برای ' + email + ' بفرستی یا به یکی از شماره‌های تماس پیام بدهی.');
          })
          .catch(function () {
            try {
              fields.question.focus();
              fields.question.select();
            } catch (err) {}
            setStatus('کپی خودکار ممکن نشد؛ متن سؤال انتخاب شد. با Ctrl+C (یا دکمه‌ی کپی گوشی) آن را کپی کن.', true);
          });
      });
    }
  }
})();
