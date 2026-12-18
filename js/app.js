(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const pad = n => String(n).padStart(2, '0');
  const current = Number(document.documentElement.dataset.page);
  const { levels, page, finish } = quest;
  const level = levels[current - 1];
  const home = current === 0;
  const done = current === finish;
  const storage = 'kent-game:';
  const icons = {
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    back: '<path d="M20 12H4m6 6-6-6 6-6"/>',
    sound: '<path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    muted: '<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
    expand: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
    shrink: '<path d="M4 9h5V4m11 5h-5V4M9 20v-5H4m16 0h-5v5"/>',
    rules: '<path d="M12 6C9 4 6 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-4-1-7 0-10 2Zm0 0v15"/>',
    levels: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    close: '<path d="M5 5l14 14M19 5 5 19"/>',
    key: '<circle cx="16.5" cy="7.5" r="5.5"/><path d="M12.5 11.5 2 22m2-2 3 3m0-6 3 3M16 7.5h1"/>',
    hint: '<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zm.5 3h5M11 23h2M12 17v-6m-2-2 2 2 2-2"/>',
    inspect: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
    mail: '<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
    reset: '<path d="M3 4v6h6M3.4 10a9 9 0 1 1 .8 6"/>'
  };

  function icon(name) {
    return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;
  }

  const crest = `<div class="crest" aria-hidden="true">
    <svg viewBox="0 0 100 94" fill="none" stroke="currentColor" stroke-width="1.6">
      <path d="M19 83h62M26 82V49Q26 30 50 15q24 15 24 34v33M33 82V49q0-15 17-26 17 11 17 26v33M39 82V50q0-11 11-20 11 9 11 20v32"/>
      <path d="M23 74h13m28 0h13M22 52h14m28 0h14M28 88h44M42 93h16"/>
      <path fill="currentColor" stroke="none" d="M50 0l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM50 43l2 11 8 3-8 3-2 12-2-12-8-3 8-3zM11 26l2 7 5 2-5 2-2 7-2-7-5-2 5-2zM89 26l2 7 5 2-5 2-2 7-2-7-5-2 5-2z"/>
    </svg></div>`;

  // 不依赖存储来判题。即使存储被浏览器禁用，仍可通过各关的文件地址游玩。
  function read(key) {
    try { return localStorage.getItem(storage + key); } catch { return null; }
  }

  function save(key, value) {
    try { localStorage.setItem(storage + key, value); } catch { /* 仅本页生效 */ }
  }

  function progress() {
    const n = Number(read('unlocked'));
    return Number.isInteger(n) && n >= 1 && n <= finish ? n : 1;
  }

  let unlocked = Math.max(progress(), level || done ? current : 1);
  if (unlocked > progress()) save('unlocked', unlocked);
  let sound = read('sound') !== 'off';
  let audio;
  let advancing = false;

  function chime(notes) {
    if (!sound || !window.AudioContext) return;
    try {
      audio ??= new AudioContext();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      notes.forEach((frequency, index) => {
        const at = audio.currentTime + index * 0.09;
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(0.055, at + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.45);
        oscillator.connect(gain).connect(audio.destination);
        oscillator.start(at);
        oscillator.stop(at + 0.46);
      });
    } catch { /* 音效不可用不影响解题 */ }
  }

  function menu() {
    const label = unlocked === finish ? '查看结局' : unlocked > 1 ? '继续游戏' : '开始游戏';
    return `<section class="menu" aria-labelledby="title">
      ${crest}
      <h1 id="title" lang="en">Kent Game</h1>
      <p class="tagline">十二道谜题，十二扇门。</p>
      <a class="gold start" href="${page(unlocked)}">${icon('key')}${label}</a>
      ${unlocked > 1 ? `<p class="saved">已解开 ${unlocked - 1} / ${levels.length} 道谜题</p>` : ''}
      <div class="row links">
        <button data-dialog="levels">${icon('levels')}选择关卡</button>
        <button data-dialog="rules">${icon('rules')}游戏规则</button>
      </div>
    </section>`;
  }

  function puzzle() {
    const content = level.image
      ? `<a class="image-clue" href="${level.image}" download><img src="${level.image}" alt="第 8 关的 7-Zip 图标">${icon('download')}下载原图</a>`
      : level.question;
    return `<section class="puzzle" aria-labelledby="question">
      <button data-dialog="levels" class="stage">${icon('levels')}第 ${pad(current)} 关 <span>/ ${levels.length}</span></button>
      <div class="path" aria-hidden="true">${levels.map((_, i) =>
        `<i class="${i + 1 === current ? 'here' : i + 1 < unlocked ? 'lit' : ''}"></i>`).join('')}</div>
      <h1 id="question" class="${level.question?.length > 15 ? 'long' : ''}">${content}</h1>
      <form class="answer" autocomplete="off">
        <div class="entry">
          <label for="guess">${icon('key')}<span class="sr">答案</span></label>
          <input id="guess" type="text" maxlength="100" spellcheck="false" autocapitalize="off" autocorrect="off" enterkeyhint="go" placeholder="输入答案" aria-describedby="feedback" required>
          <span class="suffix" aria-hidden="true">.html</span>
          <button class="submit" aria-label="提交答案" title="提交答案">${icon('arrow')}</button>
        </div>
        <p id="feedback" role="status" aria-live="polite"></p>
      </form>
      <div class="row links">
        <button data-dialog="hint">${icon('hint')}查看提示</button>
        ${level.tool ? `<button data-dialog="tool">${icon('inspect')}检查线索</button>` : ''}
        <button data-dialog="rules">${icon('rules')}规则</button>
      </div>
    </section>`;
  }

  function ending() {
    return `<section class="menu ending">
      ${crest}<p class="eyebrow">12 / 12</p>
      <h1>恭喜通关</h1>
      <p class="tagline">十二扇门已全部开启，感谢游玩。</p>
      <button class="gold start" data-dialog="levels">${icon('levels')}回顾关卡</button>
      <div class="row links">
        <a href="index.html">${icon('back')}返回首页</a>
        <button data-dialog="reset">${icon('reset')}重新开始</button>
      </div>
    </section>`;
  }

  function missing() {
    return `<section class="menu"><div class="ghost" aria-hidden="true"></div>
      <h1>404</h1><p class="tagline">没找到这扇门，请检查答案和大小写。</p>
      <a class="gold start" href="${page(unlocked)}">${icon('back')}返回游戏</a>
      <div class="row links"><a href="index.html">回到首页</a></div></section>`;
  }

  function draw() {
    const content = home ? menu() : done ? ending() : level ? puzzle() : missing();
    $('#app').innerHTML = `
      <nav class="toolbar" aria-label="游戏工具">
        ${level ? `<a href="index.html" class="home">${icon('back')}返回首页</a>` : ''}
        <button class="round" id="sound"></button>
        ${document.fullscreenEnabled ? '<button class="round" id="expand"></button>' : ''}
      </nav>
      ${content}
      <footer><button data-dialog="about">© ${new Date().getFullYear()} BenckyC <span>·</span> 关于与投稿</button></footer>
      <dialog aria-labelledby="dialog-title">
        <button class="close" aria-label="关闭">${icon('close')}</button>
        <h2 id="dialog-title"></h2><div class="detail"></div>
      </dialog>`;
    toolbar();
    if (level) bindAnswer();
    $('dialog').addEventListener('click', event => {
      if (event.target !== $('dialog')) return;
      const { top, bottom, left, right } = $('dialog').getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) $('dialog').close();
    });
  }

  function toolbar() {
    const toggle = (button, glyph, label) => {
      button.innerHTML = icon(glyph);
      button.setAttribute('aria-label', label);
      button.title = label;
    };
    toggle($('#sound'), sound ? 'sound' : 'muted', sound ? '关闭音效' : '开启音效');
    if ($('#expand')) toggle($('#expand'), document.fullscreenElement ? 'shrink' : 'expand',
      document.fullscreenElement ? '退出全屏' : '进入全屏');
  }

  function bindAnswer() {
    const input = $('#guess');
    const feedback = $('#feedback');
    input.addEventListener('input', () => {
      feedback.textContent = '';
      input.removeAttribute('aria-invalid');
      $('.suffix').hidden = /\.html$/i.test(input.value.trim());
    });
    $('.answer').addEventListener('submit', event => {
      event.preventDefault();
      if (advancing) return;
      const problem = quest.check(current, input.value);
      if (problem) {
        input.setAttribute('aria-invalid', 'true');
        feedback.textContent = problem;
        input.focus();
        input.select();
        chime([247, 196]);
        return;
      }

      advancing = true;
      input.readOnly = true;
      input.blur();
      $('.submit').disabled = true;
      $('.submit').innerHTML = icon('check');
      feedback.textContent = current === levels.length ? '最后一扇门已开启' : '回答正确，下一扇门已开启';
      document.body.classList.add('correct');
      chime([523, 659, 784, 1047]);
      save('unlocked', Math.max(progress(), current + 1));
      // 只跳转到题库中存在的页面，绝不把用户输入当作网址。
      setTimeout(() => location.assign(page(current + 1)), 660);
    });
  }

  function chapters() {
    const cells = levels.map((_, i) => {
      const n = i + 1;
      if (n > unlocked) return `<button class="cell" disabled aria-label="第 ${n} 关未解锁">${pad(n)}${icon('lock')}</button>`;
      const state = n < unlocked ? '已解开' : '已解锁';
      return `<a href="${page(n)}" class="cell" aria-label="第 ${n} 关，${state}"
        ${current === n ? 'aria-current="page"' : ''}>${pad(n)}${n < unlocked ? icon('check') : icon('arrow')}</a>`;
    }).join('');
    return `<p class="count">已解开 ${unlocked - 1} / ${levels.length} 道谜题</p>
      <div class="chapters">${cells}</div>
      ${unlocked > 1 ? `<button class="quiet" data-dialog="reset">${icon('reset')}重置进度</button>` : ''}`;
  }

  // 让没有桌面开发者工具的玩家也能检查题目本身的线索。
  function inspect() {
    switch (level.tool) {
      case 'source': {
        const note = Array.from(document.body.childNodes).find(node => node.nodeType === Node.COMMENT_NODE);
        return `<p>本页源代码节选</p><pre>&lt;!-- ${note.data.trim()} --&gt;</pre>`;
      }
      case 'title':
        return `<p>当前标签页标题</p><pre>${document.title}</pre>`;
      case 'script':
        return `<p>本关载入了一个名为 Hello_world.js 的脚本。</p>
          <details><summary>查看脚本</summary><pre>answer='${window.answer}'</pre></details>`;
      case 'console':
        return `<p>输入变量名查看结果。这里只能读取本关线索。</p>
          <form class="terminal"><label for="variable">&gt;</label><input id="variable" placeholder="变量名" autocapitalize="off" autocomplete="off" spellcheck="false">
          <button aria-label="读取变量">${icon('arrow')}</button></form>
          <pre id="output" role="status"></pre><details><summary>可用变量</summary><code>rewsna</code></details>`;
      case 'contrast':
        return `<p>试试更换下方文字的背景色。</p>
          <div class="paper">${$('.hidden-ink').textContent}</div>
          <button class="quiet" id="contrast" aria-pressed="false">切换背景色</button>`;
      case 'file':
        return `<p>文件名 <code>level_8.jpg</code></p>
          <p>格式 <code>PNG</code>　尺寸 <code>256 × 256</code></p>
          <details><summary>查看文件尾部的文本</summary><pre>IEND … answer:${page(current + 1)}</pre></details>`;
    }
  }

  function openDialog(name) {
    let title, text;
    switch (name) {
      case 'rules':
        title = '游戏规则';
        text = `<p>解开当前谜题，答案就是下一关的文件名。共十二关，答案区分大小写，请保留标点。</p>
          <h3>在页面内答题</h3><p>输入答案后按回车或点击箭头。可以省略 <code>.html</code>。</p>
          <h3>在地址栏答题</h3><p>例如答案为 <code>index</code>，就把地址的最后一段换成 <code>index.html</code>。</p>
          <h3>遇到难题</h3><p>线索也可能藏在网页源代码、标题或文件里。部分关卡设有「检查线索」，手机上也能查看。</p>`;
        break;
      case 'about':
        title = '关于 Kent Game';
        text = `<p>由 BenckyC 创作的十二道网页谜题，灵感来自 Nazo Game。线索涉及计算机、语言和数学，欢迎查阅资料。</p>
          <p>有新题或解谜素材想分享？欢迎联系作者。</p>
          <div class="row contact"><a href="mailto:bencky1017@qq.com?subject=Kent%20Game">${icon('mail')}邮件投稿</a>
          <a href="https://github.com/bencky1017/KentGame" target="_blank" rel="noopener noreferrer">原作仓库 ↗</a></div>`;
        break;
      case 'levels':
        title = '选择关卡';
        text = chapters();
        break;
      case 'reset':
        title = '重新开始？';
        text = `<p>将清除本浏览器中的关卡进度，从第一关重新出发。</p>
          <div class="row confirm"><button class="cancel">取消</button><button id="reset">确定重置</button></div>`;
        break;
      case 'hint':
        title = '第 ' + pad(current) + ' 关 · 提示';
        text = `<p>${level.hint === '没有提示' ? '原题没有附加提示。' : level.hint}</p>
          <details><summary>进一步提示</summary><p>${level.guide}</p></details>`;
        break;
      case 'tool':
        title = '检查线索';
        text = inspect();
        break;
      default: return;
    }
    $('#dialog-title').textContent = title;
    $('.detail').innerHTML = text;
    const modal = $('dialog');
    if (!modal.open) modal.showModal();
    else $('.close').focus();
    if ($('.terminal')) {
      $('.terminal').addEventListener('submit', event => {
        event.preventDefault();
        const variable = $('#variable').value.trim();
        $('#output').textContent = variable === 'rewsna' ? window.rewsna : '未找到变量';
      });
    }
  }

  $('#app').addEventListener('click', async event => {
    const control = event.target.closest('button');
    if (!control || advancing) return;
    if (control.dataset.dialog) {
      openDialog(control.dataset.dialog);
      chime([660]);
    } else if (control.matches('.close, .cancel')) {
      $('dialog').close();
    } else if (control.id === 'reset') {
      save('unlocked', 1);
      location.replace(page(1));
    } else if (control.id === 'sound') {
      sound = !sound;
      save('sound', sound ? 'on' : 'off');
      toolbar();
      chime([659, 988]);
    } else if (control.id === 'expand') {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch { control.hidden = true; }
    } else if (control.id === 'contrast') {
      const dark = $('.paper').classList.toggle('dark');
      control.setAttribute('aria-pressed', String(dark));
    }
  });

  document.addEventListener('fullscreenchange', toolbar);
  // 浏览器返回上一页时，清除旧的答对状态及已打开的对话框。
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    advancing = false;
    document.body.classList.remove('correct');
    unlocked = Math.max(progress(), level || done ? current : 1);
    sound = read('sound') !== 'off';
    draw();
  });

  draw();
})();
