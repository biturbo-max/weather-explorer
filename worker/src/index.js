const BASE = 'https://apihub.kma.go.kr';
const ROUTES = {
  surface: { path: '/api/typ01/url/kma_sfctm2.php', params: ['tm','stn','help'] },
  marine: { path: '/api/typ01/url/sea_obs.php', params: ['tm','stn','help'] },
  radar: { path: '/api/typ01/url/rdr_cmp_file_list.php', params: ['tm','help'] },
  satellite: { path: '/api/typ01/url/sat_file_data_list.php', params: ['tm1','tm2','data','area','help'] },
  typhoon: { path: '/api/typ01/url/typ_lst.php', params: ['yy','help'] },
  forecast: { path: '/api/typ01/url/fct_afs_dl2.php', params: ['reg','tmfc','tmfd','help'] },
  aviation: { path: '/api/typ01/url/air_metar_dec.php', params: ['icao','tm','help'] },
  upper: { path: '/api/typ01/url/upper_obs.php', params: ['tm','stn','help'] },
  earthquake: { path: '/api/typ01/url/eqk_list.php', params: ['tm1','tm2','help'] },
  model: { path: '/api/typ01/url/nph-dfs_shrt_grd', params: ['tm','vars','x','y','help'] },
  fusion: { path: '/api/typ01/url/life_index.php', params: ['tm','area','help'] },
  world: { path: '/api/typ01/url/gts_obs.php', params: ['tm','stn','help'] },
  industry: { path: '/api/typ01/url/industry_data.php', params: ['tm','type','area','help'] }
};
const cors = origin => ({'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin'});
function json(data,status,origin){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8',...cors(origin)}})}
export default { async fetch(request, env) {
  const url = new URL(request.url); const origin = request.headers.get('Origin') || '';
  const allowed = (env.ALLOWED_ORIGIN || '*').split(',').map(x=>x.trim());
  if (request.method === 'OPTIONS') return new Response(null,{status:204,headers:{...cors(allowed.includes('*')?'*':origin),'Access-Control-Max-Age':'86400'}});
  if (!allowed.includes('*') && !allowed.includes(origin)) return json({ok:false,error:'Origin not allowed'},403,allowed[0]);
  if (url.pathname === '/api/health') return json({ok:true,service:'weather-explorer-api',keyConfigured:Boolean(env.KMA_API_KEY)},200,allowed.includes('*')?'*':origin);
  const match=url.pathname.match(/^\/api\/data\/([a-z]+)$/); if(!match)return json({ok:false,error:'Not found'},404,allowed.includes('*')?'*':origin);
  const route=ROUTES[match[1]]; if(!route)return json({ok:false,error:'Unsupported data category'},404,allowed.includes('*')?'*':origin);
  if(!env.KMA_API_KEY)return json({ok:false,error:'서버에 KMA_API_KEY 비밀 변수가 설정되지 않았습니다.'},503,allowed.includes('*')?'*':origin);
  const upstream=new URL(BASE+route.path); for(const key of route.params){const value=url.searchParams.get(key);if(value)upstream.searchParams.set(key,value)}
  upstream.searchParams.set('authKey',env.KMA_API_KEY); if(!upstream.searchParams.has('help'))upstream.searchParams.set('help','1');
  try { const response=await fetch(upstream.toString(),{headers:{'Accept':'application/json,text/plain,*/*'}}); const body=await response.text();
    if(!response.ok)return json({ok:false,error:`기상청 API 응답 오류 (${response.status})`},502,allowed.includes('*')?'*':origin);
    let data=body; try{data=JSON.parse(body)}catch{}
    return json({ok:true,category:match[1],retrievedAt:new Date().toISOString(),data},200,allowed.includes('*')?'*':origin);
  } catch(e){return json({ok:false,error:'기상청 API 연결 실패: '+e.message},502,allowed.includes('*')?'*':origin)}
}};
