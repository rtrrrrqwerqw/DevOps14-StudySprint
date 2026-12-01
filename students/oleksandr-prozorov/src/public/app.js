'use strict';
(() => {
  const key = 'studysprint.tasks.v1';
  const get = id => document.getElementById(id);
  let tasks = [];
  try {
    const stored = JSON.parse(localStorage.getItem(key) || '[]');
    if (Array.isArray(stored)) tasks = stored.filter(t => t && typeof t.text === 'string').slice(0,100);
  } catch {}
  function save() { try { localStorage.setItem(key, JSON.stringify(tasks)); } catch {} }
  function render() {
    get('task-list').replaceChildren();
    tasks.forEach(task => {
      const li = document.createElement('li');
      li.className = 'task-item' + (task.done ? ' done' : '');
      const label = document.createElement('label');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox'; checkbox.checked = Boolean(task.done);
      checkbox.addEventListener('change', () => { task.done = checkbox.checked; save(); render(); });
      const span = document.createElement('span'); span.textContent = task.text;
      label.append(checkbox, span);
      const remove = document.createElement('button');
      remove.className = 'delete'; remove.type = 'button'; remove.textContent = '×';
      remove.setAttribute('aria-label', 'Видалити: ' + task.text);
      remove.addEventListener('click', () => { tasks = tasks.filter(t => t.id !== task.id); save(); render(); });
      li.append(label, remove); get('task-list').append(li);
    });
    const done = tasks.filter(t => t.done).length;
    const pct = tasks.length ? Math.round(done * 100 / tasks.length) : 0;
    get('task-empty').hidden = tasks.length !== 0;
    get('count').textContent = done + ' / ' + tasks.length;
    get('progress-text').textContent = pct + '%';
    get('progress-bar').style.width = pct + '%';
  }
  get('task-form').addEventListener('submit', e => {
    e.preventDefault();
    const input = get('task-input'), text = input.value.trim();
    if (!text || tasks.length >= 100) return;
    tasks.unshift({id: Date.now() + '-' + Math.random().toString(36).slice(2,8), text, done:false});
    input.value = ''; save(); render(); input.focus();
  });
  let remaining = 1500, currentMinutes = 25, running = false, lastTick = 0, intervalId = null;
  const start = get('timer-start'), caption = get('timer-caption');
  function drawTimer() { get('timer').textContent = String(Math.floor(remaining/60)).padStart(2,'0') + ':' + String(remaining%60).padStart(2,'0'); }
  function stop() { running = false; clearInterval(intervalId); intervalId = null; start.textContent = '▶ Почати'; }
  function tick() {
    const elapsed = Math.floor((Date.now()-lastTick)/1000);
    if (elapsed < 1) return;
    remaining = Math.max(0, remaining-elapsed); lastTick += elapsed*1000; drawTimer();
    if (!remaining) { stop(); caption.textContent = 'Готово! Час відпочити ✨'; }
  }
  start.addEventListener('click', () => {
    if (running) { tick(); stop(); return; }
    if (!remaining) remaining = currentMinutes*60;
    running = true; lastTick = Date.now(); start.textContent = 'Ⅱ Пауза'; caption.textContent = 'Тримай фокус';
    intervalId = setInterval(tick,250); drawTimer();
  });
  get('timer-reset').addEventListener('click', () => { stop(); remaining=currentMinutes*60; drawTimer(); caption.textContent='Час попрацювати'; });
  document.querySelectorAll('[data-minutes]').forEach(btn => btn.addEventListener('click', () => {
    stop(); currentMinutes=Number(btn.dataset.minutes); remaining=currentMinutes*60; drawTimer();
    caption.textContent=currentMinutes===25?'Час попрацювати':'Відпочинь трохи';
    document.querySelectorAll('[data-minutes]').forEach(b=>b.classList.toggle('active',b===btn));
  }));
  get('year').textContent=new Date().getFullYear();
  fetch('/api/health').then(r=>{if(!r.ok) throw Error('not ok'); return r.json();}).then(()=>{get('service-status').textContent='Сервер працює';}).catch(()=>{get('service-status').textContent='Немає зʼєднання';});
  fetch('/api/tip').then(r=>r.json()).then(({tip})=>{if(typeof tip==='string') get('daily-tip').textContent=tip;}).catch(()=>{});
  render(); drawTimer();
})();
