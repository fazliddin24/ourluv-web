const SUPABASE_URL="https://gvfkanxylngfncnrprqa.supabase.co";
const SUPABASE_ANON_KEY="sb_publishable_l8cTyjzleMVcPdG8D61oZQ_b0vjK2PI";
const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
const $=id=>document.getElementById(id);
function show(id){['loading','login','denied','dashboard'].forEach(x=>$(x).classList.toggle('hidden',x!==id));$('logout').classList.toggle('hidden',id==='login'||id==='loading');}
function date(v){if(!v)return '—';return new Date(v).toLocaleString('uz-UZ',{dateStyle:'medium',timeStyle:'short'});}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function msg(t){$('dashboardMessage').textContent=t||'';}
async function rpc(name,args={}){const {data,error}=await db.rpc(name,args);if(error)throw error;return data;}
async function verifyAndLoad(){show('loading');try{const {data:{session}}=await db.auth.getSession();if(!session){show('login');return;}const d=await rpc('love_admin_dashboard');if(!d?.is_super_admin){show('denied');return;}show('dashboard');renderStats(d.stats||{});await loadUsers();}catch(e){console.error(e);show('login');$('loginMessage').textContent='Ulanish yoki SQL migratsiya xatosi: '+e.message;}}
function renderStats(s){for(const [id,key] of Object.entries({activeUsers:'active_users',todayVisitors:'today_visitors',totalVisitors:'total_visitors',totalUsers:'total_users',totalCouples:'total_couples',totalMemories:'total_memories'}))$(id).textContent=Number(s[key]||0).toLocaleString('uz-UZ');}
async function loadUsers(){const users=await rpc('love_admin_users',{p_search:$('userSearch').value.trim()});$('usersRows').innerHTML=users.length?users.map(u=>`<tr><td>${esc(u.email||'—')}<small class="uid">${esc(u.id)}</small></td><td>${date(u.created_at)}</td><td>${date(u.last_sign_in_at)}</td><td><span class="status ${u.blocked?'blocked':'ok'}">${u.blocked?'Bloklangan':'Faol'}</span></td><td><button class="small-action ${u.blocked?'unblock':'block'}" data-user="${esc(u.id)}" data-blocked="${u.blocked?'true':'false'}">${u.blocked?'Blokdan chiqarish':'Bloklash'}</button></td></tr>`).join(''):'<tr><td colspan="5">Foydalanuvchi topilmadi.</td></tr>';}
async function loadCouples(){const couples=await rpc('love_admin_couples');$('couplesList').innerHTML=couples.length?couples.map(c=>`<article class="couple-item"><strong>${esc(c.partner_one_name)} &amp; ${esc(c.partner_two_name)}</strong><small>${date(c.created_at)} · ${Number(c.memory_count||0)} xotira · ID: ${esc(c.id)}</small><div class="member-list">${(c.members||[]).map(m=>`<span>${esc(m.email||m.user_id)} (${esc(m.role)})</span>`).join('')}</div><p class="couple-story">${esc(c.story||'')}</p></article>`).join(''):'Hozircha juftlik yo‘q.';}
async function loadAnnouncements(){const items=await rpc('love_get_announcements');$('announcementsList').innerHTML=items.length?items.map(a=>{const t=a.translations||{};return `<article class="couple-item"><strong>${esc(a.title)}</strong><small>${date(a.created_at)}</small><p>${esc(a.body)}</p><div class="translation-preview"><b>UZ:</b> ${esc(t.uz?.title||a.title)} — ${esc(t.uz?.body||a.body)}<br><b>EN:</b> ${esc(t.en?.title||'No translation')} — ${esc(t.en?.body||'')}<br><b>RU:</b> ${esc(t.ru?.title||'Нет перевода')} — ${esc(t.ru?.body||'')}</div><button class="small-action block" data-announcement="${esc(a.id)}">O‘chirish</button></article>`}).join(''):'Faol e’lon yo‘q.';}
async function loadLogs(){const logs=await rpc('love_admin_recent_logs');$('logsRows').innerHTML=logs.length?logs.map(l=>`<tr><td>${date(l.created_at)}</td><td>${esc(l.action)}</td><td>${esc(l.target_user_id||'—')}</td><td>${esc(JSON.stringify(l.details||{}))}</td></tr>`).join(''):'Hozircha yozuv yo‘q.';}
$('loginForm').addEventListener('submit',async e=>{e.preventDefault();$('loginMessage').textContent='Tekshirilmoqda…';const {error}=await db.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});if(error){$('loginMessage').textContent=error.message;return;}await verifyAndLoad();});
$('refresh').addEventListener('click',async()=>{try{const d=await rpc('love_admin_dashboard');renderStats(d.stats||{});await loadUsers();msg('Ma’lumotlar yangilandi.');}catch(e){msg(e.message);}});
$('logout').addEventListener('click',async()=>{await db.auth.signOut();show('login');});
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',async()=>{document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.tab-panel').forEach(x=>x.classList.add('hidden'));$('tab-'+b.dataset.tab).classList.remove('hidden');try{if(b.dataset.tab==='couples')await loadCouples();if(b.dataset.tab==='announcements')await loadAnnouncements();if(b.dataset.tab==='logs')await loadLogs();}catch(e){msg(e.message);}}));
$('searchUsers').addEventListener('click',()=>loadUsers().catch(e=>msg(e.message)));$('userSearch').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();loadUsers().catch(x=>msg(x.message));}});
$('usersRows').addEventListener('click',async e=>{const b=e.target.closest('[data-user]');if(!b)return;const id=b.dataset.user,was=b.dataset.blocked==='true';let reason='';if(!was){reason=prompt('Bloklash sababini kiriting:','Qoidabuzarlik');if(reason===null)return;if(!reason.trim())return alert('Sababni kiriting.');}if(!confirm(was?'Ushbu foydalanuvchini blokdan chiqarasizmi?':'Ushbu foydalanuvchini bloklaysizmi?'))return;try{await rpc('love_admin_set_user_block',{p_user_id:id,p_blocked:!was,p_reason:reason});await loadUsers();msg(was?'Foydalanuvchi blokdan chiqarildi.':'Foydalanuvchi bloklandi.');}catch(err){msg(err.message);}});
$('loadCouples').addEventListener('click',()=>loadCouples().catch(e=>msg(e.message)));
$('announcementForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const title = $('announcementTitle').value.trim(), body = $('announcementBody').value.trim();
  const button = $('publishAnnouncement'), status = $('announcementTranslationStatus');
  if (!title || !body) { status.textContent = 'Sarlavha va xabarni kiriting.'; return; }
  button.disabled = true; button.textContent = 'Tarjima qilinmoqda...'; status.textContent = 'Tarjima qilinmoqda...';
  try {
    const translationEnabled = true;
    if (!translationEnabled) throw new Error('Tarjima xizmati hali yoqilmagan.');
    const translate = async (value, lang) => { const params = new URLSearchParams({client:'gtx', sl:'auto', tl:lang, dt:'t', q:value}); const response = await fetch('https://translate.googleapis.com/translate_a/single?' + params); if (!response.ok) throw new Error('Tarjima xizmati javob bermadi.'); const data = await response.json(); const result = data?.[0]?.map(part => part[0] || '').join(''); if (!result) throw new Error('Tarjima olinmadi.'); return result; };
    const translations = Object.fromEntries(await Promise.all(['uz','en','ru'].map(async lang => [lang, {title:await translate(title, lang), body:await translate(body, lang)}])));
    if (!confirm(Object.entries(translations).map(([lang, item]) => lang.toUpperCase() + ': ' + item.title + '\n' + item.body).join('\n\n') + "\n\nBarcha foydalanuvchilarga yuborasizmi?")) { status.textContent = 'Yuborish bekor qilindi.'; return; }
    status.textContent = "E'lon saqlanmoqda...";

      await rpc('love_admin_publish_announcement',{
      p_title:translations.uz.title,
      p_body:translations.uz.body,
      p_translations:translations
    });
    $('announcementForm').reset();
    await loadAnnouncements();
    status.textContent='E’lon UZ / EN / RU tillarida muvaffaqiyatli joylandi.';
    msg('E’lon uch tilda joylandi.');
  }catch(err){
    console.error(err);
    status.textContent='Xatolik: '+(err.message||'E’lonni joylash amalga oshmadi.');
    msg(status.textContent);
  }finally{
    button.disabled=false;button.textContent='Uch tilda e’lonni yuborish';
  }
});
$('announcementsList').addEventListener('click',async e=>{const b=e.target.closest('[data-announcement]');if(!b)return;if(!confirm('E’lonni o‘chirasizmi?'))return;try{await rpc('love_admin_delete_announcement',{p_id:b.dataset.announcement});await loadAnnouncements();msg('E’lon o‘chirildi.');}catch(err){msg(err.message);}});
$('loadLogs').addEventListener('click',()=>loadLogs().catch(e=>msg(e.message)));
window.addEventListener("lovestory:language", () => { if (typeof applyLoveLanguage === "function") applyLoveLanguage(); });
db.auth.onAuthStateChange(()=>setTimeout(async()=>{await verifyAndLoad(); if (typeof applyLoveLanguage==="function") applyLoveLanguage();},0));verifyAndLoad().then(()=>{ if (typeof applyLoveLanguage==="function") applyLoveLanguage(); });