#!/usr/bin/env node
// Інструмент скіла dnd-drow. Дані лежать поруч, у data/.
//   say "Я знайду тебе"        українська → дроу, з читанням і розбором
//   back "Oloth plynn dos"     дроу → українська, слово за словом
//   find друг                  слова й готові фрази
//   name [zorn] [oloth]        ім'я: випадкове або з названих частин
//   write "Дос орн ел"        напис письмом дроу → PNG і SVG у теку «написи дроу» (текст як є; латиницею теж можна)
//        --tr перекласти спершу, --color #a01c3c, --bg #ffffff, --size 200, --out тека
//   tr "Я знайду тебе"         простий перекладач: лише відповідь, в обидва боки
//   settings [назва] [значення] налаштування: режим, читання, символи, слова_гравця
//   rules [розділ]             правила мови
//
//
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
// дані: у проєкті автора живі, без нього копія поруч, у data/ (її оновлює збірка)
const LIVE=path.resolve(__dirname,'../../../..','61 Код і інструменти/drow'),PKG=!fs.existsSync(path.join(LIVE,'words.txt')),K=PKG?path.join(__dirname,'../data'):LIVE,rd=f=>fs.readFileSync(path.join(K,f),'utf8').replace(/\r/g,'');
// налаштування: базові в settings.json, особисті в домашній теці, щоб оновлення скіла їх не стирало
const SET0=JSON.parse(fs.readFileSync(path.join(__dirname,'../settings.json'),'utf8')),MY=path.join(require('os').homedir(),'.dnd-drow.json'),SET={...SET0,...(fs.existsSync(MY)?JSON.parse(fs.readFileSync(MY,'utf8')):{})};
const own=l=>SET.слова_гравця!=='ні'||l[0]==='#'||(l.split('|')[2]||'').trim()!=='s';
const E=require(path.join(K,'engine.js'))(rd('words.txt').split('\n').filter(own).join('\n')),[cmd,...raw]=process.argv.slice(2),opt={},r=[];
for(let i=0;i<raw.length;i++)raw[i]==='--tr'?opt.tr=1:/^--(color|bg|size|out)$/.test(raw[i])?opt[raw[i].slice(2)]=raw[++i]:r.push(raw[i]);
const arg=r.join(' ').trim(),SRC=E.S;
const nz=s=>s.toLowerCase().replace(/[’ʼ`'!]/g,''),PH=rd('phrases.txt').split('\n').filter(own).filter(l=>l.includes('|')&&l[0]!=='#').map(l=>l.split('|').map(x=>x.trim()));
const only=()=>console.log('Ця команда є лише в проєкті автора.');
const need=()=>arg||(console.error('Бракує тексту в лапках'),process.exit(1));
const two=(l,r)=>SET.читання==='латиниця'?l+'\n'+r:r+'\n'+l;
const run={
  say(){if(SET.режим==='перекладач')return run.tr();need();const x=E.say(arg);console.log(two(x.line,x.read)+'\n');for(const t of x.t)console.log('  '+(t.miss?`НЕМАЄ: ${t.ua}${t.near.length?', схожі: '+t.near.map(n=>n.w+' ('+n.ua+')').join('; '):''}`:`${t.w}: ${t.ua}${t.e?` [${SRC[t.e.src]}]`:''}`));if(x.miss.length)process.exitCode=2},
  back(){need();console.log(E.readAll(arg)+'\n');for(const t of E.back(arg))console.log(`  ${t.w} (${t.read}): ${t.miss?'НЕМАЄ в словнику':t.ua}`)},
  tr(){need();if(/[а-яіїєґ]/i.test(arg)){const p=PH.find(x=>nz(x[0]).replace(/[.?…,]/g,'')===nz(arg).replace(/[.?…,]/g,'')),x=p?{line:p[1],read:E.readAll(p[1]),miss:[]}:E.say(arg);console.log(two(x.line,x.read));if(x.miss.length){console.log('Немає у словнику: '+x.miss.map(m=>m.ua).join(', '));process.exitCode=2}}
    else{const p=PH.find(x=>nz(x[1])===nz(arg));console.log(E.readAll(arg)+'\n'+(p?p[0]:E.back(arg).map(t=>t.miss?'['+t.w+'?]':t.ua.split(',')[0]).join(' · ')))}},
  settings(){const [k,...v]=r,OK={режим:['повний','перекладач'],читання:['українська','латиниця'],символи:['так','ні'],слова_гравця:['так','ні']};
    if(k){if(!OK[k]||!OK[k].includes(v.join(' '))){console.error('Можна так: '+Object.entries(OK).map(([a,b])=>a+' '+b.join('|')).join('; '));process.exit(1)}SET[k]=v.join(' ');fs.writeFileSync(MY,JSON.stringify(SET,null,2))}
    for(const x in OK)console.log(`${x}: ${SET[x]}  (${OK[x].join(' або ')})`)},
  find(){const q=nz(need()),s=q.length>5?q.slice(0,-1):q,fw=/^[^\s]+$/.test(arg)&&E.word(arg);if(fw){const x=E.say(arg);console.log(`«${arg}» → ${x.read} · ${x.line}\n`)}for(const w of E.words)if(w===fw||nz(w.w+' '+w.ua+' '+w.f.join(' ')).includes(s))console.log(`${w.w} (${w.r||E.read(w.w)}): ${w.ua} [${SRC[w.src]}]${w.note?' ← '+w.note:''}`);const p=PH.filter(x=>nz(x[0]+' '+x[1]).includes(s));if(p.length)console.log('\nФрази:');for(const x of p)console.log(`${x[0]}: ${x[1]} (${E.readAll(x[1])})`)},
  name(){const N=require(path.join(K,'names.data.js')),pick=(l,q)=>q?l.find(x=>x[0].toLowerCase()===q.toLowerCase())||(console.error('Немає частини '+q+'. Є: '+l.map(x=>x[0]).join(', ')),process.exit(1)):l[Math.floor(Math.random()*l.length)];
    for(let i=0;i<(r.length?1:5);i++){const a=pick(N.first,r[0]),b=pick(N.second,r[1]);console.log(`${a[0]}'${b[0]} (${E.read(a[0])}-${E.read(b[0])}): ${a[1]} ${b[1]}`)}},
  write(){need();let t=arg,d='';
    if(opt.tr&&/[а-яіїєґ]/i.test(t)){const x=E.say(t);if(x.miss.length){console.error('Немає у словнику: '+x.miss.map(m=>m.ua).join(', ')+'. Перефразуй');process.exit(2)}d=x.line;t=x.read}
    else if(/[a-z]/i.test(t)&&!/[а-яіїєґ]/i.test(t)){d=t;t=E.readAll(t)}
    console.log((d?d+'\n':'')+t);t=t.replace(/\u0301/g,'').replace(/(\p{L})-(?=\p{L})/gu,'$1’');
    const dir=path.resolve(opt.out||(PKG?'написи дроу':path.join(__dirname,'../../../..','_tmp/drow')));fs.mkdirSync(dir,{recursive:true});
    const f=path.join(dir,t.replace(/[^\p{L}\d ]/gu,'').slice(0,40).trim()||'напис');
    if(PKG){try{console.log(require(path.join(K,'draw.js')).draw({text:t,ttf:path.join(__dirname,'../font/Ilythiiri.ttf'),family:'Ilythiiri',file:f,color:opt.color||'#231d2c',bg:opt.bg,size:+opt.size||200}).join('\n'))}catch(e){console.error('Напис не вийшов: '+e.message);process.exitCode=1}return}
    const p=spawnSync('py',['-3','-X','utf8',path.join(K,'script/write.py'),t,f,opt.color||'#231d2c',opt.bg||'-',opt.size||'200'],{encoding:'utf8'});
    if(p.error||p.status){console.error('Напис не вийшов: '+(p.error?.message||p.stdout+p.stderr));process.exit(1)}console.log(p.stdout.trim())},
  rules(){for(const s of require(path.join(K,'rules.data.js')))if(!arg||s[0]===arg){console.log(`\n## ${s[2]} (${s[0]})\n${s[3]}`);for(const x of s[4])console.log(`- ${x[0]}: ${x[1]}${x[2].map(e=>`\n    ${e[0]} = ${e[1]}`).join('')}`)}},
  check(){if(PKG)return only();process.exitCode=spawnSync(process.execPath,[path.join(K,'build.js'),'check'],{stdio:'inherit'}).status||require(path.join(K,'../github-tools/sync-skills.js'))('drow',true)},
  build(){if(PKG)return only();process.exitCode=spawnSync(process.execPath,[path.join(K,'build.js')],{stdio:'inherit'}).status},
};
run[cmd]?run[cmd]():console.log(fs.readFileSync(__filename,'utf8').split('\n').slice(1,13).map(l=>l.replace(/^\/\/ ?/,'')).join('\n'));
