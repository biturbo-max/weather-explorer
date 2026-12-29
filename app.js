const categories = [
 {id:'surface',name:'지상관측',icon:'🌡️',desc:'기온·습도·기압·바람 등 지상 관측자료',hint:'현재 지상 관측',endpoint:'/api/data/surface'},
 {id:'marine',name:'해양관측',icon:'🌊',desc:'해양기상부이·파고부이·수온·파고',hint:'바다의 기상 정보',endpoint:'/api/data/marine'},
 {id:'radar',name:'레이더',icon:'📡',desc:'레이더 강수량과 강수 영역 자료',hint:'강수 영역 확인',endpoint:'/api/data/radar'},
 {id:'satellite',name:'위성',icon:'🛰️',desc:'천리안 2A호 위성 관측 및 영상 자료',hint:'위성 관측 자료',endpoint:'/api/data/satellite'},
 {id:'typhoon',name:'태풍',icon:'🌀',desc:'태풍 발생 정보와 이동·예측 자료',hint:'태풍 정보 확인',endpoint:'/api/data/typhoon'},
 {id:'forecast',name:'예특보',icon:'📣',desc:'단기예보·중기예보·기상특보',hint:'예보와 특보',endpoint:'/api/data/forecast'},
 {id:'aviation',name:'항공기상',icon:'✈️',desc:'공항 관측 METAR 및 항공 예보',hint:'공항 기상 정보',endpoint:'/api/data/aviation'}
];
const extras = [
 {id:'upper',name:'고층관측',icon:'🎈',desc:'레윈존데·연직바람 등 상층 대기 관측'},
 {id:'earthquake',name:'지진·화산',icon:'🌋',desc:'국내외 지진과 화산 정보'},
 {id:'model',name:'수치모델',icon:'📈',desc:'수치예보모델과 예측 자료'},
 {id:'fusion',name:'융합기상',icon:'🔗',desc:'에너지·생활·교통 등 융합 데이터'},
 {id:'world',name:'세계기상',icon:'🌐',desc:'세계 지상·고층·해양 관측'},
 {id:'industry',name:'산업특화',icon:'🏭',desc:'에너지·수자원·농업·교통 기상'}
];
const $=s=>document.querySelector(s); let workerUrl=localStorage.getItem('weatherWorkerUrl')||'';let toastTimer;
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2600)}
function makeCard(c,extra=false){const b=document.createElement('button');b.className='weather-card';b.innerHTML=`<span class="card-icon">${c.icon}</span><h3>${c.name}</h3><p>${c.desc}</p><span class="card-meta">${extra?'확장 데이터':'기상청 데이터'}</span><span class="card-arrow">↗</span>`;b.addEventListener('click',()=>openDetail(c));return b}
categories.forEach(c=>$('#main-cards').append(makeCard(c)));extras.forEach(c=>$('#extra-cards').append(makeCard(c,true)));
$('#more-toggle').addEventListener('click',()=>{const open=$('#more-toggle').getAttribute('aria-expanded')!=='true';$('#more-toggle').setAttribute('aria-expanded',String(open));$('#extra-cards').classList.toggle('hidden',!open)});
function showDialog(id){$('#'+id).showModal()}document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$('#'+b.dataset.close).close()));
function openSettings(){ $('#worker-url').value=workerUrl;showDialog('settings-dialog');updateConnection(''); }
$('#open-settings').addEventListener('click',openSettings);$('#mobile-settings').addEventListener('click',openSettings);
function updateConnection(state,message){$('#connection-dot').className='status-dot '+(state||'');$('#connection-status').textContent=message||(!workerUrl?'서버 주소 미설정':'서버 연결 확인 필요')}
async function testWorker(){if(!workerUrl){updateConnection('error','서버 주소를 입력하세요.');return false}try{const r=await fetch(workerUrl.replace(/\/$/,'')+'/api/health');if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json();if(!j.ok)throw new Error('서버 응답 오류');updateConnection('ok','중계 서버 연결 정상');return true}catch(e){updateConnection('error','연결 실패: '+e.message);return false}}
$('#save-worker').addEventListener('click',async()=>{workerUrl=$('#worker-url').value.trim().replace(/\/$/,'');localStorage.setItem('weatherWorkerUrl',workerUrl);await testWorker();if(workerUrl)toast('중계 서버 주소를 저장했습니다.');});
function kstStamp(){const d=new Date(Date.now()+9*3600000);return d.toISOString().slice(0,16).replace(/[-T:]/g,'')}
async function openDetail(c){$('#detail-icon').textContent=c.icon;$('#detail-title').textContent=c.name;$('#detail-desc').textContent=c.desc;$('#detail-body').innerHTML='<div class="loading">기상청 데이터 확인 중…</div>';showDialog('detail-dialog');if(!workerUrl){$('#detail-body').innerHTML='<div class="error-box">API 중계 서버가 아직 설정되지 않았습니다.<br>오른쪽 위 ⚙ 설정에서 Cloudflare Worker 주소를 먼저 등록하세요.</div>';return}
 const stn=$('#region').value;const params=new URLSearchParams({stn,tm:kstStamp()});try{const r=await fetch(workerUrl+c.endpoint+'?'+params.toString());const payload=await r.json();if(!r.ok||!payload.ok)throw new Error(payload.error||'데이터를 불러오지 못했습니다.');renderPayload(payload)}catch(e){$('#detail-body').innerHTML=`<div class="error-box">데이터를 불러오지 못했습니다.<br>${escapeHtml(e.message)}<br><br>해당 API의 이용 신청 여부와 인증키, 요청 조건을 확인해 주세요.</div>`}}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderPayload(p){const rows=Array.isArray(p.data)?p.data:Array.isArray(p.data?.items)?p.data.items:null;if(rows&&rows.length){const keys=Object.keys(rows[0]).slice(0,5);let html='<table class="data-table"><thead><tr>'+keys.map(k=>`<th>${escapeHtml(k)}</th>`).join('')+'</tr></thead><tbody>';rows.slice(0,30).forEach(row=>{html+='<tr>'+keys.map(k=>`<td>${escapeHtml(row[k]??'-')}</td>`).join('')+'</tr>'});html+='</tbody></table>';$('#detail-body').innerHTML=html+'<p class="data-note">표시 항목은 API 원본 응답을 기준으로 합니다. 전체 응답은 브라우저 개발자 도구에서 확인할 수 있습니다.</p>';return}
 const text=typeof p.data==='string'?p.data:JSON.stringify(p.data,null,2);$('#detail-body').innerHTML=`<pre style="white-space:pre-wrap;overflow-wrap:anywhere;font-size:11px;color:#526e89;max-height:360px;overflow:auto">${escapeHtml(text||'응답 데이터가 없습니다.')}</pre><p class="data-note">일부 영상·격자 API는 별도 파일 처리 또는 이미지 표시 기능이 추가로 필요합니다.</p>`}
$('#refresh').addEventListener('click',()=>{const t=$('#updated');t.textContent='새로고침 '+new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'});toast('화면을 새로고침했습니다.');});
if(workerUrl)testWorker();
