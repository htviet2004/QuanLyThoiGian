document.addEventListener('DOMContentLoaded', function() {
  const taskList = document.getElementById('task-list');
  const progressBar = document.getElementById('progress-bar');
  const progressLabel = document.getElementById('progress-label');
  const rewardCard = document.getElementById('reward-card');
  const rewardImg = document.getElementById('reward-img');

  // CSRF
  function getCookie(name){const value=`; ${document.cookie}`;const parts=value.split(`; ${name}=`);if(parts.length===2)return parts.pop().split(';').shift();}

  // Toggle complete via AJAX
  if (taskList) {
    taskList.addEventListener('change', async (e) => {
      if (!e.target.classList.contains('toggle')) return;
      const li = e.target.closest('.task-item');
      const id = li.getAttribute('data-id');
      try {
        const res = await fetch(`${id}/toggle/`, { method: 'POST', headers: {'X-CSRFToken': csrfToken, 'X-Requested-With':'XMLHttpRequest'} });
        if (!res.ok) throw new Error('Toggle failed');
        const data = await res.json();
        li.querySelector('.title').classList.toggle('done', data.is_completed);
        updateProgress();
        if (data.is_completed) scheduleReminder(id);
        checkReward();
      } catch(err){ console.error(err); e.target.checked = !e.target.checked; }
    });
  }

  // Progress update
  function updateProgress(){
    const list=document.getElementById('task-list');
    const bar=document.getElementById('progress-bar');
    const label=document.getElementById('progress-label');
    if(!list||!bar||!label) return;
    const items=[...list.querySelectorAll('.task-item')];
    const total=items.length;
    const done=items.filter(i=>i.querySelector('.toggle')?.checked).length;
    const percent=total?Math.round((done/total)*100):0;
    bar.style.width=percent+'%';
    label.textContent=percent+'%';
  }
  updateProgress();

  // Reward when all complete
  const rewardImages = [
    'https://media.giphy.com/media/111ebonMs90YLu/giphy.gif',
    'https://media.giphy.com/media/5GoVLqeAOo6PK/giphy.gif',
    'https://media.giphy.com/media/l0ExnZUvfRrUO/giphy.gif'
  ];
  function checkReward(){
    if (!taskList || !rewardCard) return;
    const any = taskList.querySelector('.task-item');
    if (!any) return;
    const allDone = Array.from(taskList.querySelectorAll('.toggle')).every(cb => cb.checked);
    if (allDone){
      rewardImg && (rewardImg.src = rewardImages[Math.floor(Math.random()*rewardImages.length)]);
      rewardCard.hidden = false;
    } else {
      rewardCard.hidden = true;
    }
  }
  checkReward();

  // Reminder after completion
  const reminderKey = 'task_reminders_v1';
  function loadReminders(){ try{ return JSON.parse(localStorage.getItem(reminderKey))||{} } catch{ return {} } }
  function saveReminders(map){ localStorage.setItem(reminderKey, JSON.stringify(map)) }
  function scheduleReminder(id){
    const map = loadReminders();
    const at = Date.now() + 10*60*1000; // 10 minutes
    map[id] = at; saveReminders(map);
    armTimeout(id, at);
  }
  function armTimeout(id, at){
    const delay = Math.max(0, at - Date.now());
    setTimeout(() => reminderPrompt(id), delay);
  }
  function reminderPrompt(id){
    const li = taskList?.querySelector(`.task-item[data-id="${id}"]`);
    if (!li) return;
    const stillDone = li.querySelector('.toggle')?.checked;
    const ok = confirm('Task đã hoàn thành chưa?');
    if (!ok || !stillDone){
      // schedule again in 30 minutes
      const at = Date.now() + 30*60*1000;
      const map = loadReminders(); map[id] = at; saveReminders(map); armTimeout(id, at);
    } else {
      const map = loadReminders(); delete map[id]; saveReminders(map);
    }
  }
  // Re-arm pending reminders on load
  const pending = loadReminders(); Object.entries(pending).forEach(([id, at])=> armTimeout(id, at));

  // Pomodoro timer
  const display = document.getElementById('timer-display');
  const btnStart = document.getElementById('btn-start');
  const btnPause = document.getElementById('btn-pause');
  const btnResume = document.getElementById('btn-resume');
  const btnReset = document.getElementById('btn-reset');
  const shortBreak = document.getElementById('short-break');
  const pomodoroCount = document.getElementById('pomodoro-count');

  let timerId = null; let remaining = 25*60; let running = false; let inWork=true;
  function render(){ if (display){ const m=Math.floor(remaining/60).toString().padStart(2,'0'); const s=(remaining%60).toString().padStart(2,'0'); display.textContent=`${m}:${s}`; } }
  function tick(){ remaining -= 1; render(); if (remaining<=0){ clearInterval(timerId); timerId=null; running=false; onTimerEnd(); }}
  function start(){ if (running) return; inWork=true; remaining=25*60; render(); timerId=setInterval(tick,1000); running=true; }
  function pause(){ if (!running) return; clearInterval(timerId); timerId=null; running=false; }
  function resume(){ if (running || remaining<=0) return; timerId=setInterval(tick,1000); running=true; }
  function reset(){ clearInterval(timerId); timerId=null; running=false; inWork=true; remaining=25*60; render(); }
  function onTimerEnd(){
    try{ new Audio('data:audio/wav;base64,UklGRhQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA=').play(); }catch{}
    if (inWork){
      // completed a pomodoro
      if (pomodoroCount){ pomodoroCount.textContent = String(Number(pomodoroCount.textContent||'0')+1); }
      // switch to break
      const breakMins = shortBreak && shortBreak.checked ? 5 : 5;
      inWork=false; remaining = breakMins*60; render(); timerId=setInterval(tick,1000); running=true;
    } else {
      // break finished -> ready for next work session
      inWork=true; remaining=25*60; render();
    }
  }
  btnStart && btnStart.addEventListener('click', start);
  btnPause && btnPause.addEventListener('click', pause);
  btnResume && btnResume.addEventListener('click', resume);
  btnReset && btnReset.addEventListener('click', reset);
  render();

  // Weekly chart (simple canvas bars)
  const canvas = document.getElementById('weekly-chart');
  async function loadWeekly(){
    if (!canvas) return;
    try{
      const res = await fetch('stats/weekly/');
      if (!res.ok) return;
      const data = await res.json();
      drawChart(canvas, data.labels, data.completed, data.totals);
    }catch(e){ console.warn('weekly stats failed', e); }
  }
  function drawChart(cv, labels, completed, totals){
    const ctx = cv.getContext('2d');
    const w = cv.width; const h = cv.height; ctx.clearRect(0,0,w,h);
    const max = Math.max(1, ...totals);
    const pad = 24; const n=labels.length; const barW = (w - pad*2) / (n*1.5);
    labels.forEach((label, idx)=>{
      const x = pad + idx * (barW*1.5);
      const totalH = (totals[idx]/max) * (h - pad*2);
      const compH = (completed[idx]/max) * (h - pad*2);
      // total bar
      ctx.fillStyle = '#1f2937'; ctx.fillRect(x, h-pad-totalH, barW, totalH);
      // completed bar
      ctx.fillStyle = '#10b981'; ctx.fillRect(x, h-pad-compH, barW, compH);
      // label
      ctx.fillStyle = '#a8b3c7'; ctx.font = '12px Inter'; ctx.textAlign = 'center';
      ctx.fillText(label, x+barW/2, h-6);
    });
  }
  // ensure proper canvas width on HiDPI
  if (canvas){ const ratio = window.devicePixelRatio||1; canvas.width = canvas.clientWidth*ratio; canvas.height = canvas.clientHeight*ratio; canvas.getContext('2d').scale(ratio, ratio); }
  loadWeekly();
});