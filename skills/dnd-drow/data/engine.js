// Рушій мови дроу: читання українськими буквами, переклад туди й назад. Працює і в сторінці, і в Node.
// Правил тут рівно стільки, скільки в «Правилах» на сторінці. Слова лежать у words.txt.
function DROW(TXT){
const S={b:'книга',f:'мережевий словник',s:'Селфейн',o:'наше'};
const words=[];let group='';
for(const l of TXT.split('\n')){const t=l.trim();if(!t||t[0]==='#')continue;if(t.startsWith('==')){group=t.slice(2).trim();continue}
  const [w,p,src,ua,f='',note='']=t.split('|').map(x=>x.trim());words.push({w,p,src,ua,f:f.split(' ').filter(Boolean).map(x=>x.replace(/'/g,'')),note,group})}

/* ---- читання: важке стає простим */
const OVER={lloth:'Лолс',eilistraee:'Ейлістре́я',vhaerun:'Ве́рун',menzoberranzan:'Мензоберранза́н',ghaunadaur:'Гонада́р',fainn:'фейн',fainnen:'фе́йнен',naerys:'не́йріс',elyr:'ела́йр'};
const V='аеиіїоуяюєй',vow=c=>'aeiou'.includes(c);
function read(word){
  const s=word.toLowerCase().replace(/[’`ʼ]/g,"'");if(OVER[s])return OVER[s];
  if(s.split("'").some(x=>OVER[x]))return s.split("'").filter(Boolean).map(read).join('-');let o='',i=0;
  const M=[['sss','сс'],['jh','дж'],['wh','в'],['ai','ай'],['ssh','ш'],['sh','ш'],['ch','ч'],['ck','к'],['zh','ж'],['kh','х'],['ph','ф'],['th','т'],['gh','ґ'],["qu'",'ку-'],['qu','кв'],['aa','а'],['ee','і'],['ii','і'],['oo','у'],['uu','у']];
  const ONE={a:'а',b:'б',c:'к',d:'д',e:'е',f:'ф',g:'ґ',h:'г',i:'і',j:'дж',k:'к',l:'л',m:'м',n:'н',o:'о',p:'п',q:'к',r:'р',s:'с',t:'т',u:'у',v:'в',w:'в',x:'кс',z:'з',"'":'-'};
  while(i<s.length){const m=M.find(x=>s.startsWith(x[0],i));if(m){o+=m[1];i+=m[0].length;continue}
    const c=s[i],n=s[i+1]||'',pr=s[i-1]||'';
    if(c==='y'){if(n&&vow(n)){const con=pr&&pr!=="'"&&!vow(pr);const T=con?{a:'я',o:'ьо',u:'ю',e:'є',i:'і'}:{a:'я',o:'йо',u:'ю',e:'є',i:'ї'};o+=T[n];i+=2;continue}o+='і';i++;continue}
    if(c==='i'&&pr&&vow(pr)&&s[i-2]!=='q'){o+='ї';i++;continue}
    if(c===n&&c!=="'"&&!vow(c)){i++;continue}
    o+=ONE[c]??c;i++}
  o=o.replace(/^кс/,'з').replace(/-кс/g,'-з').replace(/([аеиіоу])г(?=-|$)/g,'$1').replace(/^-|-$/g,'').replace(/-+/g,'-');
  const vs=[...o].map((c,k)=>'аеиіїоуяює'.includes(c)?k:-1).filter(k=>k>=0);
  if(vs.length>1){const k=vs[vs.length-2];o=o.slice(0,k+1)+'\u0301'+o.slice(k+1)}
  return o}
const readAll=s=>s.replace(/[A-Za-z][A-Za-z'’]*/g,m=>{const r=read(m);return /^[A-Z]/.test(m)?r[0].toUpperCase()+r.slice(1):r});

/* ---- форми */
const irrPl={rivvil:'rivvin',haszak:'haszakkin',gol:'goln',yingil:'yingilin',hargluk:'harglukkin',brorn:'brorna',rath:'ratha',ilythiiri:'ilythiiri',darthiir:'darthiir',duergar:'duergar',"tagnik'zur":"tagnik'zur",fainn:'fainnen',"c'rintri":"c'rintrin"};
const endV=w=>/[aeiouy]'?$/.test(w);
const plural=w=>irrPl[w]||(endV(w)?w.replace(/'$/,'')+'n':w+'en');
const past=w=>w==='tlu'?'zhahus':/u$/.test(w)?w+'s':w+'us';
const third=w=>w==='tlu'?'zhah':/e$/.test(w)?w:w+'e';
const degree=(w,k)=>w==='al'||w==='alur'?(k===1?'alur':'alurl'):/'urn$/.test(w)?(k===1?'mzild ':'mzilst ')+w:w.replace(/a$/,'')+(k===1?'ur':'url');
const ofForm=w=>"d'"+w, theForm=w=>"l'"+w;

/* ---- пошук українського слова */
const NOUN=/^(а|я|о|е|у|ю|і|ї|и|ь|й|ом|ем|єм|ям|ою|ею|єю|ю|ові|еві|єві|ів|їв|ам|ами|ями|ах|ях|ей|ець|ень|яти|ята|ят|нем|ні|ня|ну|ни|на|но|ма|ми|мі|ття|тя)?$/;
const ADJ=/^(ий|ій|а|я|е|є|і|ї|ого|ього|ому|ьому|ої|ьої|у|ю|ою|им|їм|іх|их|їх|ими|о)$/;
const CMP=/^(і?ш)(ий|а|е|і|ого|ому|ої|ій|у|ою|им|их|ими)$/;
const EX={};for(const w of words)if(w.p==='d')for(const f of w.f)if(!(f in EX))EX[f]=w;
const STEM=[];for(const w of words)if('nva'.includes(w.p))for(const f of w.f){const pf=f[0]==='!';STEM.push({w,s:f.replace('!','').replace(/_/g,' '),pf})}
STEM.sort((a,b)=>b.s.length-a.s.length);
const VB=[[/(ти|тися|тись|ть?ся)$/,t=>/(ти|тися|тись)$/.test(t)?'inf':null],[/(в|вся|вся|вши|ла|ло|ли|лася|лося|лися|лась|лись|лось)$/,()=>'past'],[/(єш|еш|иш|їш|єшся|ешся|ишся|їшся|аси|даси)$/,()=>'2s'],[/(ємо|емо|имо|їмо|єм|ем|їм|ємося|емося|имося|їмося|ємось|емось|имось|ймо|ймося|імо|імося|мося)$/,()=>'1p'],[/(єте|ете|ите|їте|єтеся|етеся|итеся|їтеся)$/,()=>'2p'],[/(уть|ють|ать|ять|уться|ються|аться|яться)$/,()=>'3p'],[/(іть|йте|іться|йтеся|йтесь|ьте|ьтеся)$/,()=>'impp'],[/(ить|їть|є|е|иться|їться|ється|еться|сть)$/,()=>'3s'],[/(ю|у|юся|уся|юсь|усь)$/,()=>'1s'],[/(и|й|ь|ись|йся|ися|ься|ж|ш|ч)$/,()=>'imp']];
const XV={'молись':'imp','мели':'imp',мій:0,їм:'1s',їж:'imp','дай':'imp','дам':'1s','міг':'past','мав':'past','ріж':'imp','помер':'past','умер':'past','стій':'imp','пий':'imp','стріляй':'imp','дасть':'3s','дасиш':'2s','біжи':'imp','вір':'imp','повір':'imp','сядь':'imp','встань':'imp','продам':'1s','віддам':'1s','їдять':'3p','приніс':'past','втік':'past','утік':'past','може':'3s','можемо':'1p','каже':'3s','залиш':'imp','залишся':'imp','облиш':'imp','спали':'imp','глянь':'imp','ходи':'imp','запали':'imp','біг':'past','побіг':'past','ліг':'past','виріс':'past','ріс':'past','зник':'past','щез':'past','покинь':'imp'};
function vform(t){if(XV[t])return XV[t];if(/[аеиіуяїо][тн](ий|а|і|ого|ому|ою|ої|их|им|ими|о)$/.test(t))return'part';for(const [r,f] of VB)if(r.test(t)){const x=f(t);if(x)return x}return null}
const norm=t=>t.toLowerCase().replace(/[’ʼ`']/g,'').replace(/ґ/g,'г');
function look(tok,hint){
  const t=norm(tok);
  if(t in EX&&!(hint==='v'&&STEM.some(x=>x.w.p==='v'&&t.startsWith(x.s)&&vform(t))))return{w:EX[t],k:'d'};
  const c=[];let neg=t.startsWith('най')?t.slice(3):null;
  for(const x of STEM){const u=norm(x.s);
    if(x.w.p==='a'){for(const [b,sup] of [[t,0],[neg,1]]){if(!b||!b.startsWith(u))continue;const r=b.slice(u.length);if(!sup&&(ADJ.test(r)||!r&&/(ен|ій|ня|нє|ні|ього|ьої|ьому|ню)$/.test(u)))c.push({w:x.w,k:'a',deg:0,l:u.length+.2});else if(CMP.test(r))c.push({w:x.w,k:'a',deg:sup?2:1,l:u.length+.2})}continue}
    if(!t.startsWith(u))continue;const r=t.slice(u.length);
    if(x.w.p==='n'){if(NOUN.test(r))c.push({w:x.w,k:'n',r,l:u.length+(hint==='n'?1:0),t})}
    else{const f=vform(t);if(f&&r.length<=6)c.push({w:x.w,k:'v',f,pf:x.pf,l:u.length+(hint==='v'?2:0)+(f==='inf'?1:0)-.1})}}
  c.sort((a,b)=>b.l-a.l);return c[0]||null}

/* ---- імена: кирилиця → латиниця */
const NAMES={кестанану:'Kestananu',рудеус:'Rudeus',хідан:'Hidan',малакай:'Malakai',лолс:'Lloth',ллос:'Lloth',ейлістрея:'Eilistraee',ейлістреї:'Eilistraee',ейлістрею:'Eilistraee',мензоберранзан:'Menzoberranzan',сал:'Sal',фейн:'Fainn',селфейн:"Sal'Fainn",зарн:'Zarn'};
const LAT={а:'a',б:'b',в:'v',г:'g',ґ:'g',д:'d',е:'e',є:'ye',ж:'zh',з:'z',и:'y',і:'i',ї:'yi',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ь:'',ю:'yu',я:'ya',"'":"'",'-':"'"};
const latin=t=>{const k=t.toLowerCase();if(NAMES[k])return NAMES[k];const r=[...k].map(c=>LAT[c]??c).join('');return r[0].toUpperCase()+r.slice(1)};

/* ---- українська → дроу */
const G=(w,ua,x={})=>({w,ua,...x}); // готова плитка
const SUBJ={'я':['usstan','1s'],'ти':['dos','2s'],'ви':['dos','2s'],'він':['uk','3s'],'вона':['il','3s'],'ми':['udos','1p'],'вони':['nind','3p'],'воно':['uk','3s']};
const DAT={'мені':'ussa','тобі':'dos','нам':'udossa','вам':'dos','йому':'ukta','їй':'ilta','їм':'nina'},DSUB={'мені':'usstan','тобі':'dos','нам':'udos','вам':'dos','йому':'uk','їй':'il','їм':'nind'};
const HAVE={'мене':'usstan','тебе':'dos','нього':'uk','неї':'il','нас':'udos','вас':'dos','них':'nind'};
const OBJ={'мене':'ussa','тебе':'dos','його':'ukta','її':'ilta','нас':'udossa','вас':'dos','їх':'nina','мені':'ussa','тобі':'dos','йому':'ukta','їй':'ilta','їм':'nina','нам':'udossa','вам':'dos'};
const QW=/^(хто|що|де|чий|чия|чиє|чиї|який|яка|яке|які|куди|звідки|коли)$/, NEGW=/^(naukhel|naubol|naust|nau'draeval)$/;
const ADV={'вночі':"wun oloth'draeval",'уночі':"wun oloth'draeval",'вдень':"wun ssun'draeval",'додому':"ulu qu'ellar",'вдома':"wun qu'ellar",'навколішки':"harl'il'cik"};
const cop={'1s':'tlun','2s':'phuul','1p':'phuul','3p':'phuul','3s':'zhah'};
const PREP={'з':1,'зі':1,'із':1};
const instr=t=>/(ом|ем|єм|ою|ею|єю|ами|ями|им|ими|мною)$/.test(t);
const MASS=/^(niar|vlos|oloth|ssussun|jhinrae|veldrin|belaern|obsul|sharriss|dro|khaless|faer)$/;
function clause(src,cont,qm){
  const T=src.map(x=>({t:x,n:norm(x)})),out=[];let subj=null,verb=false,fut=false,neg=false,be=false,i=0;const wait=[];
  const push=(w,ua,x)=>out.push(G(w,ua,x)),nx=k=>T[i+k]?.n;
  const isNoun=t=>{const r=t&&look(t);return r&&r.k==='n'};
  // «я» без дієслова → треба «є»
  const later=k=>T.slice(k).some((x,q)=>{const r=look(x.t,!q||T[k+q-1]?.n==='не'?'v':null);return r&&r.k==='v'&&r.f!=='part'||/^(є|немає|нема|буду|будеш|буде|будемо|будете|будуть|був|була|було|були|треба|потрібно|мушу|мусиш|можна)$/.test(x.n)});
  const isV=k=>{const r=T[k]&&look(T[k].t,k&&(/^не$/.test(T[k-1].n)||SUBJ[T[k-1].n]||OBJ[T[k-1].n])?'v':null);return r&&r.k==='v'&&r.f!=='part'};const vAhead=k=>{for(let q=k;q<T.length;q++)if(isV(q))return true;return false};
  const flush=()=>{while(wait.length)push(...wait.shift())};
  const noVerb=!later(0)&&!T.some((x,k)=>isV(k));
  const put=(r,tok)=>{const n=norm(tok),pv=norm(T[i-1]?.t||''),sg=/^(и|і|ї)$/.test(r.r||'')&&/(ої|єї|ії)$/.test(pv)&&!/^(мо|тво|сво)ї$/.test(pv)||/^(и|і)$/.test(r.r||'')&&/^(до|від|без|для|біля|після|проти|з|зі|із)$/.test(pv);let w=r.w.w,x={src:r.w.src,e:r.w};
    if(r.k==='n'){const base=r.w.f.some(f=>norm(f)===n),pl=/(ів|їв|ам|ям|ами|ями|ах|ях)$/.test(r.r||'')||/^(і|ї|и)$/.test(r.r||'')&&!(out.at(-1)?.e?.p==='n'||out.at(-1)?.prep)&&!(/[ая]$/.test(r.w.ua.split(',')[0])&&(out.some(x=>/^(naut|xuat|nau)$/.test(x.w))||/^kailorn|^kyorl/.test(out.at(-1)?.w||'')))||/^(друз|діт|люди|очі|очей)/.test(n)||n==='люди';
      const pn=out.at(-1);
      if(!pn?.prep&&pn&&(pn.e?.p==='n')&&!base&&!instr(r.r||'')){w=pl&&!MASS.test(w)&&(/(ів|їв)$/.test(r.r)||r.r===''&&0)?plural(w):w;w=ofForm(w)}
      else if(pl&&!sg&&!MASS.test(w))w=plural(w);
      if(instr(r.r||'')&&!out.some((p,k)=>p.prep&&k>=out.length-2)&&!['люди'].includes(n)&&verb&&!be)push('xuil','з, чим',{e:EXW('xuil')});
    }
    if(r.k==='a'&&r.deg)w=degree(w,r.deg);
    push(w,tok,x)};
  while(i<T.length){const {t,n}=T[i];
    if(n==='мене'&&nx(1)==='звати'||n==='мене'&&nx(1)==='звуть'){push('usstan',t);push('tlun','є');verb=true;i+=2;continue}
    if(n==='як'&&/^(тебе|вас|його|її|їх)$/.test(nx(1)||'')&&/^зв(ати|уть)$/.test(nx(2)||'')){push("vel'uss",'хто');const w={тебе:'dos',вас:'dos',його:'uk',її:'il',їх:'nind'}[nx(1)];push(w==='uk'||w==='il'?'zhah':'phuul','є');push(w,T[i+1].t);verb=true;i+=3;continue}
    if(ADV[n]){for(const w of ADV[n].split(' '))push(w,t,{prep:/^(wun|ulu)$/.test(w)});i++;continue}
    if(cont&&i===0&&n==='як'){push('saph',t,{e:EXW('saph')});i++;continue}
    if(cont&&i===0&&n==='що'&&!qm){push('nindel',t,{e:EXW('nindel')});i++;continue}
    if(i===0&&noVerb&&QW.test(n)&&T.length>1){const r=look(t),p=SUBJ[nx(1)];push(r.w.w,t,{e:r.w,src:r.w.src});i++;if(/^(є|\u2013)$/.test(nx(0)||''))i++;
      if(/^як/.test(n)&&!/^(це|цей|ця)$/.test(nx(0))){}else{push(p?cop[p[1]]:/^(мої|твої|наші|ваші|ці|ті|вони|всі)$/.test(nx(0))?'phuul':'zhah','є');verb=true;if(p){push(p[0],T[i].t);i++}}continue}
    if(OBJ[n]&&!((n==='у'||n==='в')&&0)&&!/^(треба|потрібно|слід)$/.test(nx(1)||'')&&!out.at(-1)?.prep){
      const b=T[i+1]&&look(T[i+1].t),pos=/^(його|її|їх)$/.test(n)&&b&&(b.k==='n'||b.k==='a')&&!isV(i+1);
      if(!pos&&vAhead(i+1)&&!(DAT[n]&&out.at(-1)?.e?.p==='v')){wait.push([OBJ[n],t]);i++;continue}}
    if(SUBJ[n]){const [w,p]=SUBJ[n];subj=p;push(w,t,{e:EXW(w)});i++;
      let j=i;if(nx(0)==='не')j++;
      if(!later(j)&&T[j]){if(nx(0)==='не'){push(cop[p],'є');push('naut','не');i++}else if(nx(0)!=='\u2014')push(cop[p],'є')}
      continue}
    if((n==='у'||n==='в')&&HAVE[nx(1)]&&/^(є|немає|нема|був|була|було|були|буде)$/.test(nx(2)||'')){const f=nx(2);push(HAVE[nx(1)],T[i+1].t);if(f==='буде')push('orn','знак майбутнього');push(f==='є'||f==='немає'||f==='нема'||f==='буде'?(/^(uk|il)$/.test(HAVE[nx(1)])&&f!=='буде'?'inbale':'inbal'):'inbalus','мати',{e:EXW('inbal')});if(f[0]==='н')push('nau','немає');verb=true;i+=3;continue}
    if(DAT[n]&&/^потрібн/.test(nx(1)||'')){push(DSUB[n],t);push('zhal','треба');push('inbal','мати');verb=true;i+=2;continue}
    if(DAT[n]&&i===0&&T.length===2){const a=look(T[1].t);if(a&&a.k==='a'){const w=DSUB[n];push(w,t);push(w==='usstan'?'tlun':/^(uk|il)$/.test(w)?'zhah':'phuul','є');push(a.w.w,T[1].t,{e:a.w});verb=true;i+=2;continue}}
    if(DAT[n]){if(/^(треба|потрібно|слід)$/.test(nx(1)||'')){push(DSUB[n],t);push('zhal','мусити');subj='1s';verb=true;i+=2;continue}
      if(out.at(-1)?.e?.p==='v'){push(DAT[n],t)}else{push('ulu','до',{prep:1});push(DAT[n],t)}i++;continue}
    if(n==='його'||n==='її'||n==='їх'){const b=T[i+1]&&look(T[i+1].t);const p=b&&(b.k==='n'||b.k==='a');push(n==='його'?(p?'ukt':'ukta'):n==='її'?(p?'ilt':'ilta'):'nina',t);i++;continue}
    if(/^сво(го|єї|є|ї|ю|їм|їх|єму|їми|єю)$|^свій$|^своя$/.test(n)){push({'1s':'ussta','2s':'dossta','1p':'udossta','3p':'ninta','3s':out[0]?.w==='il'?'ilt':'ukt'}[subj]||(/^(jal|nind)$|en$/.test(out[0]?.w||'')?'ninta':'dossta'),t);i++;continue}
    if(n==='не'){if(nx(1)==='можна'||nx(1)==='смій'){push('xuat','не смій');verb=true;neg=false;i+=2;continue}
      const r=T[i+1]&&look(T[i+1].t,'v');if(r&&r.k==='v'){neg=true;i++;continue}push('naut',t);i++;continue}
    if(/^(буду|будеш|буде|будемо|будете|будуть)$/.test(n)){const p={буду:'usstan',будеш:'dos',будемо:'udos'}[n];if(!subj&&p&&!out.some(x=>x.e?.p==='n'))push(p,'підмет');push('orn','знак майбутнього');const r=T[i+1]&&look(T[i+1].t,'v');if(neg){push('naut','не');neg=false}if(!(r&&r.k==='v'&&r.f==='inf')&&!T.slice(i+1).some(x=>{const q=look(x.t);return q&&q.f==='inf'}))push('tlu','бути'),be=true;else fut=true;verb=true;i++;continue}
    if(/^(був|була|було)$/.test(n)){if(neg)push('naut','не'),neg=false;push('zhahus',t);verb=be=true;i++;continue}
    if(n==='були'){push('zhahen',t);verb=be=true;i++;continue}
    if(n==='є'&&!out.length&&T[1]){push('gaer','там');push('zhah','є');verb=true;i++;continue}
    if(n==='є'||n==='\u2014'||n==='\u2013'||n==='-'){if(out.length&&T[i+1]){push(cop[subj||'3s'],'є');verb=true}i++;if(nx(0)==='це')i++;continue}
    if(n==='будь'&&nx(1)==='ласка'){push('elamshinae','будь ласка',{e:EXW('elamshinae'),src:'f'});i+=2;continue}
    if(n==='будь'){push('tlu','будь');verb=be=true;i++;continue}
    if(/^(хай|нехай|би|б|ж|же|ось|ну|давай|лиш)$/.test(n)&&!(n==='б')){i++;continue}
    if(n==='на'&&/^кол/.test(nx(1)||'')){push("harl'il'cik",'на коліна');verb=true;i+=2;continue}
    if(n==='на'&&/^(чека|див|зачека|подив|чекай)/.test(norm(out.at(-1)?.ua||''))){i++;continue}
    if(/^(в|у)$/.test(n)&&/^(luth|zotreth)/.test(out.at(-1)?.w||'')){i++;continue}
    if(n==='на'&&out.at(-1)?.w==='indar'){push('saph','на');i++;continue}
    if(/^кошту/.test(n)){push('belaern','ціна');push('whol','за');verb=true;i++;continue}
    if(n==='немає'||n==='нема'){push('nau',t);verb=true;i++;continue}
    if(n==='є'&&i===0){push('gaer','там');push('zhah','є');verb=true;i++;continue}
    if(/^ма(ю|єш|є|ємо|єте|ють)$/.test(n)&&T[i+1]&&look(T[i+1].t,'v')?.f==='inf'){if(!subj&&!out.length)push({ю:'usstan',єш:'dos',ємо:'udos',єте:'dos'}[n.slice(2)]||'nind','підмет');push('zhal','мусити');verb=true;i++;continue}
    if(PREP[n]){const q=T.slice(i+1,i+4).map(x=>x.n);push(q.some(x=>instr(x)&&x!=='тим')?'xuil':'dal',t,{prep:1});i++;continue}
    if(n==='тому'&&nx(1)==='що'){push("p'wal",'тому що');i+=2;continue}
    if(n==='ще'&&nx(1)==='не'){push('quin','ще не');push('naut','не');i+=2;continue}
    if(n==='більше'&&nx(1)==='не'){i++;continue}
    if(n==='чи'&&!out.length){i++;continue}
    if(n==='як'&&!out.length&&T.length>1){push("vel'izil",t,{e:EXW("vel'izil"),src:'o'});i++;continue}
    if(n==='коли'&&out.length){push("vel'drav",t);i++;continue}
    if(n==='що'&&out.length){push('nindel',t);i++;continue}
    const cap=/^[А-ЯІЇЄҐ]/.test(t)&&(NAMES[n]||i>0||!vform(n));
    if(cap&&(NAMES[n]||i>0&&!look(t))){const b=out.at(-1);push((b?.e?.p==='n'&&!b.p&&!verb?"d'":'')+latin(t),t,{name:1});i++;continue}
    const r=look(t,neg||subj&&!verb&&!out.at(-1)?.prep?'v':out.at(-1)?.prep||out.at(-1)?.e?.p==='a'||i===T.length-1&&i===0&&!neg&&/ю$/.test(n)?'n':null);
    if(!r){push(cap?(out.at(-1)?.e?.p==='n'&&!verb?"d'":'')+latin(t):t,t,cap?{name:1}:{miss:1,near:near(t)});i++;continue}
    if(r.k==='v'&&r.f==='part'){if(neg)push('naut','не'),neg=false;push(past(r.w.w),t,{e:r.w,src:r.w.src,part:1});i++;continue}
    if(r.k==='v'){const w=r.w.w;let f=r.f;if(f==='inf'&&neg&&!out.length){push('xuat','не смій');neg=false;push(w,t,{e:r.w,src:r.w.src});flush();verb=true;i++;continue}
      if(neg&&out.some(x=>NEGW.test(x.w)))neg=false;const fl=()=>{if(f!=='inf'&&T[i+1]&&look(T[i+1].t)?.f==='inf')return;flush()};
      const nounSub=out.some(x=>x.e?.p==='n'||x.e?.p==='a'||x.name||/^(naukhel|foluss|vel'uss|jaluss|nindel|rilbol|naubol|jal)$/.test(x.w));
      if(!subj&&!nounSub&&!verb){const p={'1s':'usstan','2s':'dos','2p':'dos','1p':'udos','3p':'nind'}[f];if(p){const at=out.findIndex(x=>x.vocative);push(p,'підмет')}}
      const per=subj||f;
      if(f==='imp'||f==='impp'){if(subj&&f==='imp'&&/[ж]$/.test(n))f='3s';if(neg)push('xuat','не смій'),neg=false;push(w,t,{e:r.w,src:r.w.src})}
      else if(f==='inf'){if(neg)push('naut','не'),neg=false;const pr=out.at(-1);if(!fut&&pr&&pr.e?.p==='v'&&!/^phuul're/.test(pr.w))push('ulu','знак «-ти»');push(w,t,{e:r.w,src:r.w.src})}
      else if(f==='past'){if(neg)push('naut','не'),neg=false;push(past(w),t,{e:r.w,src:r.w.src})}
      else if(r.pf){push('orn','знак майбутнього');if(neg)push('naut','не'),neg=false;push(w,t,{e:r.w,src:r.w.src})}
      else{if(neg)push('naut','не'),neg=false;push(per==='3s'||f==='3s'?third(w):w,t,{e:r.w,src:r.w.src})}
      fl();fut=false;verb=true;i++;continue}
    if(r.k==='d'){push(r.w.w,t,{e:r.w,src:r.w.src,prep:/^(wun|wund|pholor|harl|phor|rathrae|dal|ulu|whol|xuileb|tu'fyr|tu'suul|naudal|qua'laen|bauth|p'luin|p'los)$/.test(r.w.w)});i++;continue}
    put(r,t);i++}
  if(neg)push('naut','не');flush();
  if(!verb&&!subj&&out.length>1&&!QW.test(T[0].n)){ // «Зірки гарні», «Душа моя»: бракує «є»
    const ni=out.findIndex(x=>x.e?.p==='n'||/^(nindol|nindel|jal|rilbol)$/.test(x.w)),last=out.at(-1);let k=out.length-1;
    if(ni>=0&&ni<k&&(last.e?.p==='a'||last.part||/^(ussta|dossta|ukt|ilt|udossta|ninta)$/.test(last.w)||/^(nindol|nindel)$/.test(out[0].w)&&T.length>2&&0)){while(k>ni+1&&/^(mzilt|naut|mzild|mzilst)$/.test(out[k-1].w))k--;
      if(last.w==='ussta')last.w='usst';if(last.w==='dossta')last.w='dosst';if(last.w==='udossta')last.w='udosst';
      out.splice(k,0,G(/^[іиї]/.test(norm(last.ua).slice(-1))?'phuul':'zhah','є'))}}
  if(!verb&&!subj&&out.length>1&&!QW.test(T[0].n)&&!out.some(x=>/^(zhah|phuul)$/.test(x.w))){ // «Це мій дім», «Темрява мій друг»
    const a=out[0],b=out[1],P=/^(ussta|dossta|ukt|ilt|udossta|ninta|naut)$/;
    if(/^nindol$/.test(a.w)&&/^(це|то)$/.test(norm(a.ua))&&!a.p||a.e?.p==='n'&&P.test(b.w)&&out.slice(2).some(x=>x.e?.p==='n'))out.splice(1,0,G(/en$/.test(a.w)?'phuul':'zhah','є'))}
  return out}
const EXW=w=>words.find(x=>x.w===w);
const word=t=>{const n=norm(t),p=SUBJ[n]?.[0]||OBJ[n];return p?EXW(p):look(t)?.w||null}; // будь-яка українська форма → слово
function near(t){const a=norm(t);return STEM.filter(x=>x.s.length>2&&(a.startsWith(x.s.slice(0,3)))).slice(0,3).map(x=>x.w).filter((x,i,q)=>q.indexOf(x)===i)}
function say(text){
  const parts=text.replace(/\s+-\s+/g,' \u2013 ').split(/([.!?,;:]+)/),out=[];
  for(let k=0;k<parts.length;k+=2){const toks=parts[k].match(/[а-яіїєґА-ЯІЇЄҐ0-9'’ʼ-]+|\u2013/g);const p=(parts[k+1]||'').trim();
    if(toks)out.push(...clause(toks.map(x=>x.replace(/^['’-]+|['’-]+$/g,'')||x),k>0&&!/[.!?]/.test(parts[k-1]),/\?/.test(p)&&k===0));if(p&&out.length)out.at(-1).p=p}
  let s='',up=true;for(const g of out){let w=g.w;if(up&&!g.miss)w=w[0].toUpperCase()+w.slice(1);s+=(s?' ':'')+(g.miss?'['+g.ua+']':w)+(g.p||'');up=/[.!?]/.test(g.p||'')}
  for(const g of out)if(!g.e)g.e=EXW(g.w);
  return{line:s,read:s.replace(/\[[^\]]+\]|[A-Za-z][A-Za-z'’]*/g,m=>m[0]==='['?m:readAll(m)),t:out,miss:out.filter(g=>g.miss)}}

/* ---- дроу → українська: розбір слова на частини */
const BYW={};for(const w of words)(BYW[w.w]??=[]).push(w);
const FORM={olot:['oloth','темрява (коротко)'],phuul:['tlu','є (ти, ми, вони)'],"ph'":['tlu','є'],tlun:['tlu','є (я)'],uil:['tlu','є (я), мензоберранзанське'],zhah:['tlu','є (він, вона, воно)'],zhahus:['tlu','був, була'],zhahen:['tlu','були'],inbalus:['inbal','мав'],alus:['alu','пішов'],"iz'":['izil','як'],xunor:['xun','зроблено']};
for(const [s,p] of Object.entries(irrPl))if(p!==s)FORM[p]=[s,'множина'];
function parse(tok,deep=0){
  const t=tok.toLowerCase().replace(/[’`ʼ]/g,"'").replace(/^'+/,'');if(BYW[t])return{w:BYW[t],ua:BYW[t][0].ua};
  const t2=t.replace(/'$/,'');if(BYW[t2])return{w:BYW[t2],ua:BYW[t2][0].ua};
  if(BYW[t+"'"])return{w:BYW[t+"'"],ua:BYW[t+"'"][0].ua};
  if(FORM[t])return{w:BYW[FORM[t][0]],ua:FORM[t][1]+(FORM[t][1]==='множина'?': '+BYW[FORM[t][0]][0].ua:'')};
  if(deep<2)for(const [p,u] of [["l'",''],["d'",'чого: '],["lu'",'і '],["ph'",'є '],["da'",'від ']])if(t.startsWith(p)&&t.length>p.length){const r=parse(t.slice(p.length),deep+1);if(r)return{w:r.w,ua:u+r.ua}}
  const T=(b,u,ok)=>{for(const x of [b,b+"'"])if(BYW[x]&&BYW[x].some(w=>ok.includes(w.p))){const q=BYW[x].filter(w=>ok.includes(w.p));return{w:q,ua:u+q[0].ua}}};
  let r;
  if(t.endsWith("'s")&&(r=T(t.slice(0,-2),'чий: ','n')))return r;
  if(t.endsWith('en')&&(r=T(t.slice(0,-2),'множина: ','na')))return r;
  if(t.endsWith('n')&&(r=T(t.slice(0,-1),'множина: ','n')))return r;
  if(t.endsWith('us')&&(r=T(t.slice(0,-2),'минуле: ','v')||T(t.slice(0,-1),'минуле: ','v')))return r;
  if(t.endsWith('in')&&(r=T(t.slice(0,-2),'саме зараз: ','v')))return r;
  if(t.endsWith('e')&&(r=T(t.slice(0,-1),'він, вона: ','v')))return r;
  if(t.endsWith('url')&&(r=T(t.slice(0,-3),'най-: ','ad')||T(t.slice(0,-3)+'a','най-: ','a')))return r;
  if(t.endsWith('ur')&&(r=T(t.slice(0,-2),'більш: ','ad')||T(t.slice(0,-2)+'a','більш: ','a')))return r;
  const ps=t.split("'").filter(Boolean);if(ps.length>1&&deep<2){const q=ps.map(x=>BYW[x]);if(q.every(Boolean))return{w:q[0],ua:q.map(x=>x[0].ua.split(',')[0]).join(' + ')}}
  return null}
const PROPER=/^(Lloth|Eilistraee|Vhaerun|Menzoberranzan|Ghaunadaur)$/;
function back(text){return (text.match(/[A-Za-z][A-Za-z'’]*/g)||[]).map(t=>{const pn=t.replace(/^[dl]'/i,'');if(PROPER.test(pn))return{w:t,ua:pn==='Lloth'?'Лолс':pn==='Eilistraee'?'Ейлістрея':pn,read:read(t)};const r=parse(t);return{w:t,ua:r?r.ua:'',e:r?.w[0],read:read(t),miss:!r}})}
return{words,degree,read,readAll,say,back,parse,look,word,plural,past,third,S}}
if(typeof module!=='undefined')module.exports=DROW;
