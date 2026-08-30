(function () {
  const DAY = window.DAY;
  const IPA_MAP = window.IPA_MAP || {};

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function itemText(item) {
    return typeof item === "string" ? item : item.en;
  }

  function itemZh(item) {
    return typeof item === "string" ? "" : (item.zh || "");
  }

  function itemNote(item) {
    return typeof item === "string" ? "" : (item.note || "");
  }

  function collocCard(item) {
    const text = itemText(item);
    const zh = itemZh(item);
    const note = itemNote(item);
    const ipa = IPA_MAP[text] || "";
    return '<div class="colloc-card">' +
      '<div class="colloc-en">' + esc(text) + (ipa ? '<span class="ipa">' + esc(ipa) + '</span>' : '') + '</div>' +
      '<div class="colloc-body">' +
      (zh ? '<div class="colloc-zh">' + esc(zh) + '</div>' : '') +
      (note ? '<div class="colloc-note">' + esc(note) + '</div>' : '<div class="colloc-note">中文与辨析待补。</div>') +
      '</div></div>';
  }

  function revealCard(cn, en, cls, label) {
    return '<div class="card">' +
      (label ? '<div class="label ' + cls + '">' + esc(label) + '</div>' : '') +
      '<div class="cn">' + esc(cn) + '</div>' +
      '<div class="en ' + cls + ' hidden" data-en="' + esc(en) + '"></div>' +
      '</div>';
  }

  function render() {
    let h = '<h2>Day ' + DAY.day + ' · ' + esc(DAY.theme) + ' · ' + esc(DAY.angle) + '</h2>';
    h += '<h3>核心词族</h3>';
    (DAY.families || []).forEach(f => h += collocCard(f));
    h += '<h3>高频搭配</h3>';
    (DAY.collocations || []).forEach(c => h += collocCard(c));
    h += '<h3>完整句式</h3>';
    (DAY.frames || []).forEach(f => h += revealCard(f.cn, f.en, 'speak', ''));
    h += '<h3>口语示范</h3>';
    (DAY.speaking || []).forEach(s => h += revealCard(s.cn, s.en, 'speak', s.tag));
    h += '<h3>写作段落 · PEEL</h3>';
    (DAY.writing || []).forEach(w => h += revealCard(w.cn, w.en, 'write', w.label));
    h += '<h3>主动输出任务</h3>';
    if (DAY.tasks && DAY.tasks.speak) h += '<div class="quote"><strong>口语：</strong>' + esc(DAY.tasks.speak) + '</div>';
    if (DAY.tasks && DAY.tasks.write) h += '<div class="essay" style="margin-top:12px"><strong>写作：</strong>' + esc(DAY.tasks.write) + '</div>';
    document.getElementById('content').innerHTML = h;
    bind();
  }

  function bind() {
    document.querySelectorAll('.colloc-card').forEach(card => {
      card.addEventListener('click', () => card.classList.toggle('open'));
    });
    document.querySelectorAll('.en').forEach(el => {
      const content = el.dataset.en;
      el.innerHTML = content;
      el.classList.add('hidden');
      const btn = document.createElement('button');
      btn.textContent = '显示英文';
      btn.className = el.classList.contains('write') ? 'write-btn' : '';
      btn.style.marginTop = '8px';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        el.classList.remove('hidden');
      });
      el.addEventListener('click', () => el.classList.toggle('hidden'));
      el.after(btn);
    });
  }

  function findIpa(text) {
    const exact = IPA_MAP[text];
    if (exact) return exact;
    const key = Object.keys(IPA_MAP).find(k => k.toLowerCase().includes(text.toLowerCase()));
    return key ? IPA_MAP[key] : null;
  }

  function findInfo(sel) {
    const lower = sel.trim().toLowerCase();
    let best = null;
    document.querySelectorAll('.card, .colloc-card').forEach(card => {
      const cn = card.querySelector('.cn');
      const en = card.querySelector('.en');
      const ce = card.querySelector('.colloc-en');
      const note = card.querySelector('.colloc-note');
      const zh = card.querySelector('.colloc-zh');
      if (en && en.textContent.trim().toLowerCase() === lower) {
        best = { zh: cn ? cn.textContent.trim() : '', en: en.textContent.trim(), note: note ? note.textContent.trim() : '' };
      }
      if (cn && cn.textContent.trim() === sel.trim()) {
        best = { zh: cn.textContent.trim(), en: en ? en.textContent.trim() : '', note: note ? note.textContent.trim() : '' };
      }
      if (ce && ce.textContent.trim().toLowerCase().includes(lower)) {
        if (!best || ce.textContent.trim().length < (best.sourceLength || 9999)) {
          best = { zh: zh ? zh.textContent.trim() : '', en: ce.textContent.trim(), note: note ? note.textContent.trim() : '', sourceLength: ce.textContent.trim().length };
        }
      }
    });
    return best;
  }

  const popup = document.createElement('div');
  popup.className = 'sel-popup';
  popup.innerHTML = '<button class="sel-close">×</button><div class="sel-body"></div>';
  document.body.appendChild(popup);
  popup.querySelector('.sel-close').addEventListener('click', () => popup.style.display = 'none');

  document.addEventListener('mouseup', (e) => {
    const sel = window.getSelection().toString().trim();
    if (sel && sel.length >= 2 && !popup.contains(e.target)) {
      const info = findInfo(sel);
      const ipa = findIpa(sel);
      let html = '<div class="sel-word">' + esc(sel) + '</div>';
      if (ipa) html += '<span class="sel-ipa">' + esc(ipa) + '</span>';
      if (info && info.zh) html += '<div class="sel-zh">' + esc(info.zh) + '</div>';
      if (info && info.en && info.en.toLowerCase() !== sel.toLowerCase()) html += '<div class="sel-en">' + esc(info.en) + '</div>';
      if (info && info.note) html += '<div class="sel-note">' + esc(info.note) + '</div>';
      if (!info || (!info.zh && !info.note)) html += '<div class="sel-note">这个表达暂时没有独立收录，告诉我，我补上。</div>';
      popup.querySelector('.sel-body').innerHTML = html;
      popup.style.display = 'block';
      const w = popup.offsetWidth;
      const h = popup.offsetHeight;
      let left = e.clientX + 10;
      let top = e.clientY + 10;
      if (left + w > window.innerWidth - 10) left = Math.max(10, window.innerWidth - w - 10);
      if (top + h > window.innerHeight - 10) top = Math.max(10, window.innerHeight - h - 10);
      popup.style.left = left + 'px';
      popup.style.top = top + 'px';
    } else if (!popup.contains(e.target)) {
      popup.style.display = 'none';
    }
  });

  document.addEventListener('mousedown', (e) => {
    if (popup.style.display === 'block' && !popup.contains(e.target)) popup.style.display = 'none';
  });

  render();
})();
