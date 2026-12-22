(() => {
 const data = window.GEEK_BLAZE_CONTENT || {videos:[],apps:[],articles:[],products:[]};
 const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const validUrl = u => { try { const x = new URL(u); return ['http:','https:','mailto:'].includes(x.protocol) ? x.href : '#'; } catch { return '#'; } };
 const visual = (item, type) => item.image ? `<img src="${esc(validUrl(item.image))}" alt="${esc(item.title)}" loading="lazy">` : `<div class="placeholder ${type}"><span>${type==='video'?'▶':type==='app'?'✦':type==='blog'?'▤':'⌁'}</span><small>GEEK<span>BLAZE</span></small></div>`;
 const card = (item,type) => `<article class="content-card"><a class="card-image" href="${esc(validUrl(item.url))}" target="_blank" rel="noopener">${visual(item,type)}<span class="image-arrow">↗</span></a><div class="card-body"><div class="card-meta"><span>${esc(item.category || type)}</span><time>${esc(item.date || '')}</time></div><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p><a class="card-link" href="${esc(validUrl(item.url))}" target="_blank" rel="noopener">${esc(item.button || (type==='video'?'Watch now':type==='blog'?'Read article':'Explore'))} <b>↗</b></a></div></article>`;
 const render = (id,arr,type) => { const el=document.getElementById(id); if(el) el.innerHTML=(arr||[]).length?arr.map(x=>card(x,type)).join(''):`<p class="empty">New ${type} content coming soon.</p>`; };
 render('videoGrid',data.videos,'video'); render('appGrid',data.apps,'app'); render('blogGrid',data.articles,'blog'); render('productGrid',data.products,'product');

 // Automatically load the latest public uploads from the GeekBlaze YouTube channel.
 const videoGrid = document.getElementById('videoGrid');
 if (videoGrid) {
   videoGrid.innerHTML = '<p class="empty">Loading latest GeekBlaze videos…</p>';
   fetch('/api/videos')
     .then(response => { if (!response.ok) throw new Error('Video feed unavailable'); return response.json(); })
     .then(payload => {
       const latest = Array.isArray(payload.videos) ? payload.videos : [];
       if (latest.length) render('videoGrid', latest, 'video');
       else videoGrid.innerHTML = '<p class="empty">No public videos found yet. <a href="https://www.youtube.com/@geekblazeyt" target="_blank" rel="noopener">Visit GeekBlaze on YouTube ↗</a></p>';
     })
     .catch(() => {
       videoGrid.innerHTML = '<p class="empty">Could not load videos right now. <a href="https://www.youtube.com/@geekblazeyt" target="_blank" rel="noopener">Watch GeekBlaze on YouTube ↗</a></p>';
     });
 }
 document.getElementById('year').textContent = new Date().getFullYear();
 const email = data.email || 'hello@geekblaze.in'; document.getElementById('contactEmail').href=`mailto:${email}`;
 const nav=document.getElementById('nav'); document.getElementById('menuBtn').addEventListener('click',()=>nav.classList.toggle('open')); nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
 document.querySelectorAll('#appFilters .chip').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('#appFilters .chip').forEach(b=>b.classList.remove('active'));btn.classList.add('active');const f=btn.dataset.filter;render('appGrid',f==='All'?data.apps:data.apps.filter(x=>x.category===f),'app');}));
 const overlay=document.getElementById('searchOverlay'), input=document.getElementById('searchInput'), results=document.getElementById('searchResults');
 const open=()=>{overlay.classList.add('show');overlay.setAttribute('aria-hidden','false');input.focus();}, close=()=>{overlay.classList.remove('show');overlay.setAttribute('aria-hidden','true');};
 document.getElementById('searchOpen').addEventListener('click',open);document.getElementById('searchClose').addEventListener('click',close);overlay.addEventListener('click',e=>{if(e.target===overlay)close();});document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
 input.addEventListener('input',()=>{const q=input.value.trim().toLowerCase();if(!q){results.innerHTML='<p>Start typing to search the website.</p>';return;}const all=[...(data.videos||[]).map(x=>({...x,_type:'Video'})),...(data.apps||[]).map(x=>({...x,_type:'App / Link'})),...(data.articles||[]).map(x=>({...x,_type:'Article'})),...(data.products||[]).map(x=>({...x,_type:'Gear'}))];const found=all.filter(x=>[x.title,x.category,x.description].join(' ').toLowerCase().includes(q));results.innerHTML=found.length?found.map(x=>`<a class="search-result" href="${esc(validUrl(x.url))}" target="_blank" rel="noopener"><span>${esc(x._type)}</span><strong>${esc(x.title)}</strong><small>↗</small></a>`).join(''):'<p>No results found. Try another keyword.</p>';});
})();
