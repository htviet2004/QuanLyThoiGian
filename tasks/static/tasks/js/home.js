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

document.addEventListener('DOMContentLoaded',()=>{
  const csrftoken=getCookie('csrftoken');

  document.querySelectorAll('.task-item .toggle').forEach(cb=>{
    cb.addEventListener('change',async(e)=>{
      const li=e.target.closest('.task-item');
      const id=li.dataset.id;
      try{
        const res=await fetch(`/${id}/toggle/`,{
          method:'POST',
          headers:{'X-CSRFToken':csrftoken,'X-Requested-With':'XMLHttpRequest'}
        });
        const data=await res.json();
        const span=li.querySelector('.title');
        if(data.is_completed) span.classList.add('done'); else span.classList.remove('done');
        updateProgress();
      }catch(err){
        console.error(err);
        e.target.checked=!e.target.checked;
      }
    });
  });

  document.querySelectorAll('.delete-form').forEach(f=>{
    f.addEventListener('submit',(e)=>{ if(!confirm('Xoá công việc này?')) e.preventDefault(); });
  });

  updateProgress();
});