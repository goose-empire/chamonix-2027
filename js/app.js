import { FIREBASE } from './config.js';
const DEMO = !FIREBASE.apiKey || new URLSearchParams(location.search).has('demo');
const IMG = 'assets/img/';
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const ICON = IOS && navigator.standalone === true; // відкрито іконкою з головного екрана айфона
const MAILK = 'chamonix-mail';
let INVO = ''; // вкладка, де відкрито картку запрошення
let BE = null, AUTH = null, READY = false, SEEN = {}, P = null, MODEL = null;

const K='chamonix-proto-v16';
const AV=['🪿','🦊','🐧','🐼','🦉','🐨','🐺','🦌','🐰','🐯','🦁','🐸','🦔','🦦','🐙'];
const EM={'Інгліш брекфаст':'🥓','Тости з сиром і шинкою':'🥪','Тости з авокадо':'🥑','Тости з хумусом':'🧆','Тости з джемом або Nutella':'🍯','Мюслі з йогуртом':'🥣','Овочі й фрукти':'🍅','Омлет':'🍳','Сирники':'🥞','Млинці':'🥞','Вівсянка':'🥛','Круасан і кава':'🥐','Раклет':'🫕','Паста з песто і капрезе':'🍝','Паста з вершками й грибами':'🍄','Чилі сін карне з рисом':'🌶️','Стир-фрай з тофу і рисом':'🥦','Печена картопля з білими сосисками':'🥔','Вареники з картоплею і грибами':'🥟','Фламкухен':'🍕','Борщ із пампушками':'🍲'};
const emo=x=>EM[x]||'🍽️';
const dinL=x=>x.poll?(sees('poll')?'🗳 Голосуємо за страву':'🍽️ Страву оберемо разом'):x.din?emo(x.din)+' '+x.din:'🍷 В місті';const dish=x=>emo(x)+' '+x;
// Перші сім — з того, що купували на сніданки минулого разу.
const BRK=['Інгліш брекфаст','Тости з сиром і шинкою','Тости з авокадо','Тости з хумусом','Тости з джемом або Nutella','Мюслі з йогуртом','Овочі й фрукти','Омлет','Сирники','Млинці','Вівсянка','Круасан і кава'];
// Старі назви сніданків: хто вже вибрав, той не втрачає вибір.
const BRKOLD={'Яєчня з беконом':'Інгліш брекфаст','Бутерброди':'Тости з сиром і шинкою','Гранола з йогуртом':'Мюслі з йогуртом','Фрукти':'Овочі й фрукти'};
const brkNew=a=>[...new Set((a||[]).map(x=>BRKOLD[x]||x))];
// Мапи курортів у PDF і СПА живуть у коді, а не в базі.
const PDFB='assets/pdf/';
const PDFS={bt:'balme.pdf',bf:'brevent-flegere.pdf',gm:'grands-montets.pdf'};
const pdfOf=r=>r.pdf||(PDFS[r.id]?PDFB+PDFS[r.id]:'');
const MAPOLD='domaineschamonix.montblancnaturalresort.com/en/access-and-maps/';
// Прокат: у коді, а не в seed(), бо жива база вже заповнена старими цінами. Рядок: рівень, лижі/борд, черевики, шолом
const RENT={n:'Ekosport-Rent Bellevue Sport',p:'12 rue de Bellevue, Les Houches · 8:30–19:00',u:'https://www.ekosport-rent.com/en/stores/1343-ekosport-rent-bellevue-sport',
 ski:[['Новачок',57.95,27.45,20],['Середній',104.8,34.4,20],['Сильний',124.5,41.5,20],['Експерт',148,44,20],['Преміум',176.3,49.02,20]],
 brd:[['Середній',106.11,34.83,20],['Сильний',127.5,42.5,20]]};
const PROMO={code:'EKOCADEAU26',end:new Date(2027,0,4)}; // діє для бронювань по 3 січня включно, 4-го плашка зникає
const SPA=[{n:'Deep Nature · Les Granges d’en Haut',u:'https://www.deepnature.fr/dn_fr/spa-les-granges-d-en-haut',img:'https://www.deepnature.fr/media/contentmanager/content/galerie-photos-2-chamonix-1.jpg'}];
const DIN=['Раклет','Паста з песто і капрезе','Паста з вершками й грибами','Чилі сін карне з рисом','Стир-фрай з тофу і рисом','Печена картопля з білими сосисками','Вареники з картоплею і грибами','Фламкухен','Борщ із пампушками'];
const LV=['Перший раз','Зелені й сині','Впевнено червоні','Чорні й офпіст'];
const WD=['Сб','Нд','Пн','Вт','Ср','Чт','Пт','Сб'];
const SLEN=()=>S?.slotLen||15;
const WIN=k=>(S?.shWin||{m:[420,540],e:[1080,1200]})[k];
const SL={m:{get s(){return WIN('m')[0]},t:'Ранок',get n(){const w=WIN('m');return Math.floor((w[1]-w[0])/SLEN())}},e:{get s(){return WIN('e')[0]},t:'Вечір',get n(){const w=WIN('e');return Math.floor((w[1]-w[0])/SLEN())}}};
const CL={g:'зелена',b:'синя',r:'червона',k:'чорна'};
const TG={must:'Must have',beg:'Для новачків',avoid:'Новачкам уникати','':'Без тегу'};
const PRE=[['7:30','Підйом'],['8:00','Сніданок'],['9:00','Виїзд на курорт','dep'],['9:30','Починаємо кататись'],['16:30','Останній спуск']];
const sv=(lvl,gear,rent,instr,sauna,food,allergy,brk,din)=>({lvl,gear,rent,instr,sauna,food,allergy,brk:brk||[],din:din||[]});
const ski=(dep='9:00')=>PRE.map(([t,l,k])=>({t:k==='dep'?dep:l==='Починаємо кататись'?tm(mins(dep)+30):t,l,k}));
function seed(){return{v:16,hsub:'house',theme:'system',prefs:{vib:true,shRem:true,pollRem:false},feat:{sched:false,shower:false,rooms:false,poll:false,checkin:false},shWin:{m:[420,540],e:[1080,1200]},fresh:{},slotLen:15,gsub:'people',role:'admin',tab:'today',page:null,sel:21,today:21,shDay:21,shSes:'m',tg:'https://t.me/',spotify:'https://open.spotify.com/',deezer:'https://www.deezer.com/',
alert:null,
baths:['Ванна','Душова'],
users:[{id:'u1',adm:true,email:'vados@gmail.com',name:'Вадос',ava:'🪿',s:sv(3,'Лижі','Своє','Ні','Так','Їм усе','',['Омлет','Круасан і кава'],['Чилі сін карне з рисом','Фламкухен','Борщ із пампушками'])},
{id:'u2',email:'olya@gmail.com',name:'Оля',ava:'🦊',s:sv(1,'Борд','Потрібен','Подумаю','Так','Вегетаріанське','Горіхи',['Мюслі з йогуртом','Овочі й фрукти'],['Паста з песто і капрезе','Стир-фрай з тофу і рисом','Вареники з картоплею і грибами'])},
{id:'u3',name:'Макс',ava:'🐧',s:sv(2,'Лижі','Своє','Ні','Подумаю','Їм усе','',['Інгліш брекфаст'],['Печена картопля з білими сосисками','Чилі сін карне з рисом'])},
{id:'u4',name:'Іра',ava:'🐼',s:sv(0,'Лижі','Потрібен','Так','Так','Їм усе','Лактоза',['Вівсянка','Овочі й фрукти'],['Стир-фрай з тофу і рисом','Борщ із пампушками'])},
{id:'u5',name:'Тарас',ava:'🦉',s:sv(3,'Борд','Своє','Ні','Ні','Їм усе','',['Круасан і кава'],['Фламкухен','Чилі сін карне з рисом','Паста з вершками й грибами'])},
{id:'u6',name:'Соня',ava:'🐨',s:sv(2,'Лижі','Потрібен','Ні','Так','Їм усе','',['Сирники','Млинці'],['Вареники з картоплею і грибами','Борщ із пампушками','Паста з песто і капрезе'])},
{id:'u7',name:'Дмитро',ava:'🐺',s:sv(2,'Борд','Своє','Ні','Так','Їм усе','',[],['Печена картопля з білими сосисками','Фламкухен'])},
{id:'u8',name:'Катя',ava:'🦌',s:sv(1,'Лижі','Потрібен','Подумаю','Подумаю','Вегетаріанське','',['Тости з авокадо'],['Паста з песто і капрезе','Вареники з картоплею і грибами','Шакшука'])},
{id:'u9',name:'Богдан',ava:'🐯',s:sv(2,'Борд','Потрібен','Ні','Так','Їм усе','',['Тости з сиром і шинкою','Інгліш брекфаст'],['Чилі сін карне з рисом','Борщ із пампушками'])}],
rooms:[{n:'Спальня 1',beds:'Ліжко queen size',cap:2,sh:false,ppl:['u1','u6']},{n:'Спальня 2',beds:'Два односпальні ліжка',cap:2,sh:false,ppl:['u3','u7']},{n:'Спальня 3',beds:'Двоспальне ліжко',cap:2,sh:true,ppl:['u2','u8']},{n:'Спальня 4',beds:'Двоспальне на антресолі й односпальне розкладне внизу',cap:3,sh:false,ppl:['u4','u5']}],
days:[{d:20,res:'',title:'Приліт і заселення',note:'',items:[{t:'18:00',l:'Збір в аеропорту Женеви'},{t:'18:15',l:'Їдемо в Шамоні, близько години'},{t:'19:30',l:'Заселення в шале'}],dinT:'20:30',din:'Вареники з картоплею і грибами',eve:[]},
{d:21,res:'bt',title:'',note:'',items:ski(),dinT:'19:30',din:'Раклет',eve:[]},
{d:22,res:'bf',title:'',note:'',items:ski(),dinT:'19:00',din:'',poll:{opts:['Фламкухен','Паста з вершками й грибами','Вареники з картоплею і грибами'],votes:{u3:'Фламкухен',u5:'Фламкухен',u6:'Вареники з картоплею і грибами',u7:'Фламкухен',u9:'Паста з вершками й грибами'}},eve:[{t:'20:30',l:'Гуляємо вечірнім Шамоні'}]},
{d:23,res:'gm',title:'',note:'',items:ski(),dinT:'21:00',din:'Чилі сін карне з рисом',eve:[{t:'18:30',l:'Сауна з термальними джакузі'},{t:'22:00',l:'Настолки біля каміна'}]},
{d:24,res:'gms',title:'',note:'Їхати далі, тому виїзд раніше',items:ski('8:30'),dinT:'19:30',din:'Паста з песто і капрезе',eve:[{t:'20:30',l:'Вільний вечір'}]},
{d:25,res:'gm',title:'',note:'',items:ski(),dinT:'19:00',din:'',eve:[]},
{d:26,res:'bf',title:'',note:'Курорт можемо змінити за погодою',items:ski(),dinT:'19:30',din:'Борщ із пампушками',eve:[{t:'21:00',l:'Прощальна вечірка'}]},
{d:27,res:'',title:'Додому',note:'',items:[{t:'7:30',l:'Підйом'},{t:'8:00',l:'Сніданок'},{t:'8:30',l:'Пакуємось і прибираємо'},{t:'10:30',l:'Виїзд у Женеву'},{t:'13:00',l:'Аеропорт Женеви'}],din:null,dinT:'',eve:[]}],
res:[{id:'bt',name:'Le Tour — Balme — Vallorcine',short:'Balme',lvl:2,alt:'1462–2321 м',cnt:'27',tag:'Вид на долину',imgs:['assets/img/r-balme.jpg'],map:'https://lumiplay.link/application/interactive_map/chamonix_balme_hiver',pdf:'',demo:false,
 text:'Сюди їдуть заради неймовірного виду на долину. Один бік повністю білий, без дерев, інший у лісі, там класно зупинитись на пікнік. Траси широкі, добре підходять новачкам. Прокат є біля підйомників у селі Le Tour і у Vallorcine.',
 runs:[{c:['g'],n:'Vormaine',t:'Траса для новачків.',tags:['beg']},
 {c:['r'],n:'Les Ecuries + Charamillon',t:'Класна довга траса! Є невеликі трампліни, природні хафпайпи і слалом на час: купуєш прохід, твій заїзд знімають і засікають час, а потім дивишся його на сайті.',tags:['must']},
 {c:['r'],lift:1,n:'Tête de Balme (Belle Place Haut)',t:'Крутіші траси і чудовий офпіст між деревами.',tags:['avoid']},
 {c:['r','b'],lift:1,n:'Aiguillette des Posettes',t:'Великі відкриті поля з пухляком ліворуч донизу до траси Esserts.',warn:'Ця зона дуже лавинонебезпечна!',tags:['avoid']}],
 food:[{n:'Alpages des Balmes',t:'Чудовий вид і один із найкращих глінтвейнів (vin chaud) у долині!',url:'https://maps.app.goo.gl/AKwqYsREXwTrzLFw6'}]},
{id:'bf',name:'Brévent — Flégère',short:'Brévent',lvl:3,alt:'1894–2525 м',cnt:'32',tag:'Вид на Монблан',imgs:['assets/img/r-brevent.jpg'],map:'https://lumiplay.link/application/interactive_map/chamonix_brevent-flegere_hiver',pdf:'',demo:false,
 text:'Два сектори, з’єднані канаткою. Brévent найзручніший з центру Шамоні: до підйомника Planpraz можна дійти пішки. Є траси всіх рівнів, а вид з вершини Brévent не забудеш. Flégère — одна з найкращих зон для фрірайду в Шамоні.',
 runs:[{sec:'Brévent, ліва частина',c:['b'],n:'Source',t:'Підготовлена траса.',tags:[]},
 {sec:'Brévent, ліва частина',c:['r'],n:'Charlanon',t:'Підготовлена траса.',tags:[]},
 {sec:'Brévent, ліва частина',c:['b'],n:'Tetras',t:'Підготовлена траса.',tags:[]},
 {sec:'Brévent, ліва частина',c:['r'],n:'Cornu',t:'Для дня зі свіжим пухляком.',tags:[]},
 {sec:'Brévent, ліва частина',c:['b'],n:'Parsa',t:'Підготовлена траса.',tags:[]},
 {sec:'Brévent, ліва частина',c:['k'],lift:1,n:'Charles Bozon',t:'Тільки якщо впевнено їдеш червоні. Вартує підйому гондолою на саму гору: вид і відчуття краю світу.',warn:'Лавинна небезпека! Не їдьте пізно вдень у теплі дні.',tags:['must','avoid']},
 {sec:'Flégère, права частина',c:['r'],n:'Index',t:'Широкі відкриті схили, де можна розігнатись, а далі донизу до крісельного Trappe, який вертає до підйомника Index.',tags:['must']},
 {sec:'Flégère, права частина',c:['r'],n:'Lachenal',t:'Починай тут у день зі свіжим снігом: класний рельєф для фрірайду, широкі відкриті ділянки вгорі.',tags:[]},
 {sec:'Flégère, права частина',c:['r'],n:'Trappe',t:'Якщо пробуєш офпіст уперше, під крісельним Trappe є веселий рельєф: дерева й хороший сніг дають скуштувати офпіст неподалік від зелених трас.',tags:[]},
 {sec:'Flégère, права частина',c:['r'],n:'Pylones',t:'Добре підходить новачкам.',tags:['beg']},
 {sec:'Flégère, права частина',c:['r'],n:'Floria-Crochues',t:'Величезна неукатана зона.',warn:'Будь дуже обережним! Деякі спуски ведуть до великих скельних обривів. Переконайся, що бачиш маршрут донизу, перш ніж розганятись.',tags:['avoid']}],
 food:[{n:'Altitude 2000',t:'Рекомендую на обід.',url:'https://maps.app.goo.gl/DDiNqNAkaR1LcgNe6'}]},
{id:'gm',name:'Argentière — Grands Montets',short:'Grands Montets',lvl:4,alt:'1252–2765 м',cnt:'17',tag:'Для сильних',imgs:['assets/img/r-gm2.jpg','assets/img/r-gm1.jpg'],map:'https://lumiplay.link/application/interactive_map/chamonix_grands-montets_hiver',pdf:'',demo:false,
 text:'Найвідоміший курорт Шамоні, буває людно. Траси середньої й високої складності, чудовий офпіст. Новачкам тут не рекомендують. Цього сезону найвища точка — Bochard, 2765 м: підйомник на вершину (3275 м) ще будують. З Argentière нагору їдуть Plan Joran і нова гондола на Lognan.',
 runs:[{sec:'Bochard',c:['r'],lift:1,n:'Bochard',t:'Довга укатана траса з найвищої точки курорту. Їдь зранку, поки вельвет свіжий.',tags:['must']},
 {sec:'Herse',c:['r'],lift:1,n:'Combes',t:'Довга укатана червона від крісельного Herse.',tags:['must']},
 {sec:'Lognan',c:['g'],lift:1,n:'Le Pré + Écuries + Croix de Lognan',t:'Навчальна зона біля верхньої станції гондоли Lognan, є два бугелі.',tags:['beg']},
 {sec:'Tabé',c:['b'],lift:1,n:'Coqs + Tabé',t:'Легкі сині від крісельного Tabé.',tags:['beg']},
 {sec:'Tabé',c:['b'],n:'Marmottons',t:'Веде від Tabé до Lognan. Зранку тут тисняво.',tags:[]},
 {sec:'Pendant',c:['b'],n:'Arolles',t:'Довга синя, коли на Coqs уже впевнено. Назад крісельним Retour Pendant.',tags:[]},
 {sec:'Спуск у долину',c:['r'],n:'Pierre à Ric',t:'Довгий спуск від Lognan аж до Argentière.',warn:'Під кінець дня тут людно. Якщо ноги втомлені, спускайся гондолою.',tags:['avoid']},
 {sec:'Bochard',c:['k'],lift:1,n:'Chamois',t:'Довга бугриста чорна з Bochard через Combe de la Pendant.',tags:['avoid']},
 {sec:'Herse',c:['k'],lift:1,n:'Blanchots + Pylônes',t:'Розмічені, але неукатані чорні від крісельного Herse.',tags:['avoid']},
 {sec:'Pendant',c:['k'],n:'Remuaz',t:'Коротка крута вздовж крісельного Retour Pendant.',tags:['avoid']},
 {sec:'Herse',c:['k'],n:'Variante Hôtel',t:'Продовження Blanchots через ліс до Pierre à Ric, бувають великі бугри.',tags:['avoid']}],
 food:[{n:'Plan Joran',t:'Великий фудкорт на горі, є тераса.',url:'https://www.google.com/maps/search/?api=1&query=Restaurant%20Plan%20Joran%20Argenti%C3%A8re'}]},
{id:'gms',name:'Le Grand Massif',short:'Grand Massif',lvl:2,alt:'700–2500 м',cnt:'139',tag:'Великий регіон',price:'окремий, 1 день — 63 € (2026/27)',imgs:['assets/img/r-gms.jpg'],map:'https://m.itinemap.com/fr/grand-massif',pdf:'',demo:false,text:'П’ять з’єднаних курортів поза долиною Шамоні: Flaine, Les Carroz, Morillon, Samoëns і Sixt. Найбільше синіх трас, багато лісу, а з верху Flaine видно Монблан. Переїзди між курортами закриваються близько 16:00, тож вертайся на свій бік завчасно.',
 runs:[{sec:'Flaine',c:['b'],lift:1,n:'Serpentine',t:'Широка, довга і швидка синя з Grandes Platières (2500 м), з видом на Монблан.',tags:['must']},
 {sec:'Flaine → Sixt',c:['r'],lift:1,n:'Les Cascades',t:'14 км з вершини Flaine через заповідник до Sixt.',warn:'Підйомника назад немає: автобусом до Samoëns, звідти гондолою. Відкривають, лише коли внизу досить снігу. Зранку перевір трасу й час останнього автобуса.',tags:['must']},
 {sec:'Morillon',c:['g'],lift:1,n:'Marvel',t:'Близько 5 км лісом, найкраща довга траса для новачків.',tags:['beg']},
 {sec:'Flaine',c:['g'],n:'Épicéa + Mélèze',t:'Спокійні зелені внизу Flaine.',tags:['beg']},
 {sec:'Samoëns',c:['b'],lift:1,n:'Dahu',t:'Довга звивиста синя, дорогою шале La Luge à Téran.',tags:[]},
 {sec:'Les Carroz',c:['b'],n:'Combe',t:'Довга й широка синя.',tags:[]},
 {sec:'Les Carroz',c:['r'],n:'Timalets',t:'Дуже широка й нескладна червона.',tags:[]},
 {sec:'Flaine',c:['r','b'],lift:1,n:'Méphisto',t:'Верх червоний, низ синій. У тіні, тому сніг довго добрий.',tags:[]},
 {sec:'Flaine',c:['r'],lift:1,n:'Faust',t:'Вгорі швидка й відкрита, далі дві круті стінки.',tags:['avoid']},
 {sec:'Flaine',c:['k'],lift:1,n:'Diamant Noir',t:'Неукатана чорна.',tags:['avoid']},
 {sec:'Combe de Gers',c:['k'],lift:1,n:'Onyx + Jais',t:'800 м перепаду неукатаним схилом.',warn:'Тільки для досвідчених і тільки коли відкрито.',tags:['avoid']}],
 food:[{n:'Le Désert Blanc',t:'На вершині Grandes Platières, вид на Монблан, є вегетаріанське.',url:'https://www.google.com/maps/search/?api=1&query=Le%20D%C3%A9sert%20Blanc%20Flaine'},
 {n:'La Luge à Téran',t:'Затишне шале на трасі Dahu, савойська кухня.',url:'https://www.google.com/maps/search/?api=1&query=La%20Luge%20%C3%A0%20T%C3%A9ran%20Samo%C3%ABns'},
 {n:'Lou Caboëns',t:'Біля верхньої станції Grand Massif Express у Samoëns 1600, є вегетаріанське.',url:'https://www.google.com/maps/search/?api=1&query=Lou%20Cabo%C3%ABns%20Samo%C3%ABns'}]}],
info:{tips:['Курорти долини не з’єднані між собою, крім Brévent і Flégère: між ними канатка.','Новачкам: Le Tour — Balme, частково Brévent — Flégère.','Не для новачків: Grands Montets.','Сюди їдуть не лише за трасами: таких видів, як у Шамоні, більше ніде в Альпах.']},
house:{addr:'Servoz, точну адресу надішлю ближче до поїздки',wifi:'Безкоштовний, пароль скажу на місці',in:'Сб 20 лют, після 16:00 (ми приїдемо близько 19:30)',out:'Сб 27 лют, до 10:00',washer:'У хаті є пральна машина і сушарка.'},
wash:[['Термобілизна','Делікатне','Délicat','30°','800'],['Мериноса','Вовна','Laine','30°','600'],['Куртка й штани','Спорт','Sport / Synthétique','30°','600'],['Шкарпетки, бафи','Синтетика','Synthétique','40°','800']],
book:{'21-m-0-0':'u3','21-m-0-1':'u6','21-m-0-3':'u1','21-m-0-5':'u4','21-m-1-0':'u2','21-m-1-2':'u5','21-m-1-4':'u7','21-m-1-6':'u8','21-e-0-1':'u2','21-e-0-2':'u5','21-e-1-0':'u4','21-e-1-3':'u6','22-m-0-2':'u1','22-m-1-1':'u2','22-e-0-0':'u7','23-m-1-2':'u3'}}}
const tm=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
const mins=t=>{if(!t)return 9999;const[a,b]=String(t).split(':').map(Number);return a*60+(b||0)};
const DOCS={u3:{last:'KOVALENKO',first:'MAKSYM',dob:'12.03.1992',pob:'Kyiv, Ukraine',nat:'Ukraine',dtype:'Паспорт',dnum:'FX123456',addr:'Torstraße 15, Wohnung 4',city:'Berlin',zip:'10119',country:'Germany',phone:'+49 151 2345 6789',email:'maks@example.com',arr:'20.02.2027',dep:'27.02.2027',ok:true},u5:{last:'NOWAK',first:'TARAS',dob:'04.11.1989',pob:'Lviv, Ukraine',nat:'Poland',dtype:'ID-картка',dnum:'ABC123456',addr:'ul. Długa 7/3',city:'Kraków',zip:'31-147',country:'Poland',phone:'+48 600 123 456',email:'taras@example.com',arr:'20.02.2027',dep:'27.02.2027',ok:true},u6:{last:'MÜLLER',first:'SOFIA ANNA',dob:'30.07.2010',pob:'Wien, Österreich',nat:'Austria',dtype:'Паспорт',dnum:'P4567890',addr:'Mariahilfer Straße 21/8',city:'Wien',zip:'1060',country:'Austria',phone:'+43 660 765 4321',email:'sonia@example.com',arr:'20.02.2027',dep:'26.02.2027',ok:true}};
const LOCAL=['tab','sel','shDay','shSes','gsub','hsub','theme','prefs','role','uid'];
const LK=DEMO?'chamonix-ui-demo':'chamonix-ui';
const tripDay=()=>{const n=new Date(),d=n.getDate();return n.getFullYear()===2027&&n.getMonth()===1&&d>=20&&d<=27?d:null};
function defaults(){const x=seed();x.alert=null;x.users=[];x.book={};x.rooms.forEach(r=>r.ppl=[]);x.days.forEach(d=>{if(d.poll){d.poll=null;d.din=''}});x.tg='';x.spotify='';x.deezer='';x.fresh={};return x}
let S=DEMO?seed():defaults();
if(DEMO)S.users.forEach(u=>{if(DOCS[u.id]&&!u.doc)u.doc=DOCS[u.id]});
try{const L=JSON.parse(localStorage.getItem(LK)||'{}');LOCAL.forEach(k=>{if(L[k]!==undefined)S[k]=L[k]})}catch(e){}
if(!DEMO){const td=tripDay();S.today=td||20;if(td&&!S._selSet){S.sel=td;S.shDay=td}}
const save=()=>{try{const L={};LOCAL.forEach(k=>L[k]=S[k]);localStorage.setItem(LK,JSON.stringify(L))}catch(e){}persist()};
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// VIEW: адмін дивиться апку очима учасника. Права в базі не змінюються, після перезапуску вимикається.
let VIEW=false;
const isA=()=>DEMO?S.role==='admin':!!AUTH?.admin&&!VIEW;
const EYE='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg>';
const me=()=>DEMO?(isA()?'u1':(S.uid&&S.users.some(u=>u.id===S.uid)?S.uid:'u2')):AUTH?.uid;
const U=id=>S.users.find(u=>u.id===id)||{name:'?',ava:'❔',s:{}};
const R=id=>S.res.find(r=>r.id===id);
const D=d=>S.days.find(x=>x.d===d);
const wd=d=>WD[d-20];
const stars=n=>n?'★'.repeat(n)+'<i class="so">'+'★'.repeat(4-n)+'</i>':'';
const E=(tag,k,v,cls='')=>{const a=isA(),em=!v;return `<${tag} class="${cls}${a&&em?' ph':''}"${a?` contenteditable="true" data-k="${k}"${em?' data-ph="1"':''}`:''}>${esc(v||(a?'додай':'—'))}</${tag}>`};
const ses=d=>d===20?['e']:d===27?['m']:['m','e'];
const dtitle=x=>x.title||(x.res?R(x.res)?.name:'')||'';
const normT=v=>{v=String(v||'').trim().replace(/[.,\s-]/g,':');if(/^\d{3,4}$/.test(v))v=v.slice(0,-2)+':'+v.slice(-2);if(/^\d{1,2}$/.test(v))v+=':00';const m=v.match(/^(\d{1,2}):(\d{2})$/);if(!m||+m[1]>23||+m[2]>59)return '';return (+m[1])+':'+m[2]};
const pad5=t=>t?String(t).padStart(5,'0'):'';
const TGI='<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.4 3.6 2.9 10.7c-1.3.5-1.2 1.3-.2 1.6l4.7 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.4-1.5zM9.6 13.4l8.6-5.4c.4-.3.8-.1.5.2l-7.1 6.4-.3 3.3z"/></svg>';
const SPI='<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.6 14.4a.6.6 0 0 1-.9.2c-2.4-1.5-5.4-1.8-9-1a.6.6 0 1 1-.3-1.2c3.9-.9 7.2-.5 9.9 1.1.3.2.4.6.3.9zm1.2-2.7a.8.8 0 0 1-1.1.3c-2.7-1.7-6.9-2.2-10.2-1.2a.8.8 0 1 1-.4-1.5c3.7-1.1 8.3-.6 11.4 1.3.4.2.5.7.3 1.1zm.1-2.8C14.7 9 9.4 8.8 6.3 9.7a.9.9 0 1 1-.5-1.8c3.5-1.1 9.4-.9 13.1 1.4a.9.9 0 0 1-.9 1.6z"/></svg>';
const DZI='<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="2" y="15" width="4" height="5" rx="1"/><rect x="7.3" y="10" width="4" height="10" rx="1"/><rect x="12.6" y="6" width="4" height="14" rx="1"/><rect x="18" y="3" width="4" height="17" rx="1"/></svg>';
const LIFT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-label="підйомник"><path d="M2 4l20 4M12 6v4"/><rect x="6" y="10" width="12" height="9" rx="2"/><path d="M6 14h12"/></svg>';
const WARN='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 3 2 20h20zM12 10v4M12 17v.5"/></svg>';
const BACKI='<svg class="chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const FWDI='<svg class="chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const EXTI='<svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
const PINI='<svg class="chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21.5s7-6.3 7-11.5a7 7 0 0 0-14 0c0 5.2 7 11.5 7 11.5z"/><circle cx="12" cy="10" r="2.5"/></svg>';
const SEENI='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Прочитано"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const FORK='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 21V3c-2 1-3 4-3 8h3"/></svg>';
const IC={set:'<path d="M5.6 9.4A3.1 3.1 0 1 1 9.3 5.3a9.5 9.5 0 0 1 5.4 0 3.1 3.1 0 1 1 3.7 4.1A7.6 7.6 0 0 1 20 13.6C20 18 16.4 20.5 12 20.5S4 18 4 13.6a7.6 7.6 0 0 1 1.6-4.2z"/><path stroke-width="2.4" d="M9 12v.01M15 12v.01"/><path d="M9.6 15.4a2.8 2.8 0 0 0 4.8 0"/>',today:'<path d="M4 7h16v13H4zM4 11h16M9 4v5M15 4v5"/>',shower:'<path d="M4 21V7.5A3.5 3.5 0 0 1 7.5 4h3A3.5 3.5 0 0 1 14 7.5V9"/><path d="M8.5 13.5a5.5 4.5 0 0 1 11 0z"/><path d="M10 17l-.6 1.6M14 17v1.8M18 17l.6 1.6M11.8 20.5v.6M16.2 20.5v.6"/>',res:'<path d="M2 20 9 8l4 6 3-4 6 10z"/><path d="M9 8l2 3"/>',house:'<path d="M3 11 12 4l9 7M6 9.5V20h12V9.5M10 20v-6h4v6"/>',group:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.6 3-5.5 6-5.5s5.4 1.9 6 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14.6c2.4.2 4 1.9 4.5 5.4"/>'};
const TABS=[['today','Сьогодні'],['res','Курорти'],['house','Хата'],['group','Група'],['set','Профіль']];

function myBook(d){return ses(d).map(s=>{const k=Object.keys(S.book).find(k=>k.startsWith(d+'-'+s+'-')&&S.book[k]===me());if(!k)return null;const[, ,b,i]=k.split('-');return SL[s].t+' '+tm(SL[s].s+SLEN()*i)+' · '+S.baths[b]}).filter(Boolean)}
function strip(cur,act,mark){return '<div class="strip">'+S.days.map(x=>`<button data-a="${act}" data-v="${x.d}" aria-pressed="${x.d===cur}" class="${x.d===S.today?'tod':''}"><span>${wd(x.d)}</span><b>${x.d}</b>${mark&&mark(x.d)?'<i class="mk" aria-label="є бронювання">✓</i>':''}</button>`).join('')+'</div>'}
const sortT=a=>[...a].sort((x,y)=>mins(x.t)-mins(y.t));

const START=Date.UTC(2027,1,20,17,0);
function cdParts(){let ms=Math.max(0,START-Date.now());const d=Math.floor(ms/864e5);ms-=d*864e5;const h=Math.floor(ms/36e5);ms-=h*36e5;const m=Math.floor(ms/6e4);ms-=m*6e4;return [d,h,m,Math.floor(ms/1e3)]}
const pl=(n,a,b,c)=>{const t=n%10,h=n%100;return t===1&&h!==11?a:t>=2&&t<=4&&(h<12||h>14)?b:c};
function cdHTML(){const[d,h,m,sx]=cdParts(),u=[[d,pl(d,'день','дні','днів')],[h,pl(h,'година','години','годин')],[m,'хв'],[sx,'сек']];
 return `<div class="cd" id="cd"><p>До зустрічі в Женеві</p><div class="cdg">${u.map(([n,l],i)=>`<div><b data-i="${i}">${i?String(n).padStart(2,'0'):n}</b><span>${l}</span></div>`).join('')}</div><small>Сб 20 лютого, 18:00 · аеропорт Женеви</small></div>`}
setInterval(()=>{const el=$('cd');if(!el)return;const v=cdParts();el.querySelectorAll('b[data-i]').forEach(b=>{const i=+b.dataset.i,t=i?String(v[i]).padStart(2,'0'):String(v[i]);if(b.textContent!==t){b.textContent=t;pop(b,'tick')}})},1000);
const FEAT=[['sched','📅','Розклад днів','Куди їдемо щодня, коли виїзд і що ввечері','today'],['shower','🚿','Бронювання душу','Забукай собі слот зранку чи ввечері','house'],['rooms','🛏️','Спальні','Обери кімнату й сусідів','house'],['poll','🗳','Голосування за вечерю','Щодня обираємо страву з топу ваших уподобань','group'],['checkin','🛂','Дані для чекіну','Паспортні дані для реєстрації в шале','today']];
const FD=f=>FEAT.find(x=>x[0]===f);
const on=f=>!!S.feat?.[f];
const sees=f=>on(f)||isA();
const unseen=f=>on(f)&&S.fresh?.[f]&&!S.fresh[f].seen.includes(me());
function markSeen(){FEAT.forEach(([f,,,,tab])=>{if(!unseen(f)||S.page)return;if(S.tab===tab&&(f!=='poll'||S.gsub==='food')&&(f!=='shower'||S.hsub==='shower')&&(f!=='rooms'||S.hsub!=='shower'))S.fresh[f].seen.push(me())})}
const lockbar=f=>isA()&&!on(f)?`<div class="lockbar"><span>🔒 Учасники ще не бачать: ${esc(FD(f)[2].toLowerCase())}</span><button data-a="featOn" data-v="${f}">Відкрити</button></div>`:'';
const locked=f=>{const[,ic,t,d]=FD(f);return `<div class="lock"><span class="li">${ic}</span><h3>${t} — згодом</h3><p>${d}. Відкриється за кілька днів до поїздки, я повідомлю.</p></div>`};
function newCard(){const n=FEAT.filter(([f])=>unseen(f));if(!n.length||isA())return '';return `<div class="newc"><h3>✨ Нове в подорожі</h3>${n.map(([f,ic,t,d,tab])=>`<button data-a="openFeat" data-v="${f}"><span>${ic}</span><span><b>${t}</b><small>${d}</small></span><i>${FWDI}</i></button>`).join('')}</div>`}
function linksHTML(){const ad=isA(),b=(k,cls,ic,l)=>linkOK(k)?`<a class="btn ${cls}" href="${esc(S[k])}" target="_blank" rel="noopener">${ic}${l}</a>`:ad?`<button class="btn addl" data-a="adminLinks">+ ${l}</button>`:'';
 const tg=b('tg','tg',TGI,'Чат у Telegram'),sp=b('spotify','sp',SPI,'Spotify'),dz=b('deezer','dz',DZI,'Deezer');
 if(!tg&&!sp&&!dz)return '';return `<div class="links2">${tg}${sp||dz?`<h3 class="plh">Плейліст поїздки</h3>${sp}${dz}`:''}</div>`}
const ciTodo=()=>{const d=ciDone(U(me()));return `<button data-a="ciMe" class="${d?'':'need'}"><span>🛂</span><span><b>Дані для чекіну</b><small>${d?'Заповнено ✓ · можна змінити':'Потрібні власнику шале — 2 хвилини'}</small></span><i>${FWDI}</i></button>`};
function vToday(){if(!sees('sched'))return vPre();return newCard()+lockbar('sched')+(sees('checkin')&&!ciDone(U(me()))?`<div class="todo" style="margin-top:14px">${ciTodo()}</div>`:'')+vTodayFull()}
function vPre(){const soon=FEAT.filter(([f])=>!on(f));
 return (Date.now()<START?cdHTML():'')+newCard()+`<section class="sec"><h2>Що вже можна</h2></section><div class="todo">${sees('checkin')?ciTodo():''}
 <button data-a="editMe"><span>✍️</span><span><b>Перевір свою анкету</b><small>Рівень, прокат, інструктор</small></span><i>${FWDI}</i></button>
 <button data-a="goTaste"><span>😋</span><span><b>Відміть, що любиш їсти</b><small>З топу оберемо вечері</small></span><i>${FWDI}</i></button>
 <button data-a="tab" data-v="res"><span>🏔️</span><span><b>Подивись курорти й траси</b><small>Must have і що оминати новачкам</small></span><i>${FWDI}</i></button>
 <button data-a="hsub0" data-v="house"><span>🏡</span><span><b>Глянь на нашу хату</b><small>Фото, адреса, прання</small></span><i>${FWDI}</i></button></div>
 ${soon.length?`<div class="soonc"><span>🔒</span><p>Більше деталей і функцій відкриється ближче до подорожі. Я повідомлю!</p></div>`:''}
 ${linksHTML()}`}
function vTodayFull(){const x=D(S.sel),r=R(x.res),mb=myBook(x.d);
 return (Date.now()<START?cdHTML():'')+strip(S.sel,'sel')+`<section class="dayhead"><p class="lbl">${wd(x.d)}, ${x.d} лютого${x.d===S.today?' · сьогодні':''}</p><h2>${esc(dtitle(x))}</h2>${x.note?`<p class="note">${esc(x.note)}</p>`:''}</section>
 ${r?`<button class="rcard" data-a="openRes" data-v="${r.id}" data-f="day"><img src="${r.imgs?.[0]||'assets/img/valley.jpg'}" alt=""><div><b>${esc(r.name)}</b><span>${esc(r.alt||r.tag)}${r.lvl?' · <span class="stars" style="display:inline">'+stars(r.lvl)+'</span>':''}</span><span class="go">Сторінка курорту ${FWDI}</span></div></button>`:''}
 <ol class="tl">${sortT(x.items).map(it=>`<li><time>${esc(it.t)}</time><span>${esc(it.k==='dep'&&r&&it.l==='Виїзд на курорт'?'Виїзд на '+r.short:it.l)}</span></li>`).join('')}</ol>
 ${(ev=>ev.length?`<h3 class="h3">Вечір</h3><ol class="tl">${ev.map(e=>e.dn?`<li class="dnl"><time>${esc(e.t)}</time><span><small>${e.home?'Вечеря вдома':'Вечеря'}</small><button class="${e.poll?'lnkpoll':'lnkdish'}" data-a="goFood">${esc(e.l)} ${FWDI}</button></span></li>`:`<li><time>${esc(e.t)}</time><span>${esc(e.l)}</span></li>`).join('')}</ol>`:'')(sortT([...x.eve,...(x.din==null?[]:[{t:x.dinT||'',l:dinL(x),dn:1,home:!!x.din||!!x.poll,poll:!!x.poll}])]))}
 ${isA()?`<div class="edit"><button class="btn ghost wide" data-a="editDay">Редагувати сторінку дня</button></div>`:''}
 ${sees('shower')?`<div class="card"><h3>Мій душ</h3>${mb.length?`<ul class="mine-list">${mb.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:'<p class="note" style="margin:0 0 10px">На цей день ще немає броні</p>'}<button class="btn" data-a="goShower">${mb.length?'Змінити':'Забронювати слот'}</button></div>`:''}
 ${linksHTML()}
 `}

let ED=null,LISTY=0;
// Перетягування: години стоять на місці, рухаються лише самі пункти, тож день завжди за порядком часу
function edMove(g,i,j){edSync();const a=ED[g],ts=sortT(a.map(x=>({t:x.t}))).map(x=>x.t),b=a.map(({t,...x})=>x);b.splice(j,0,...b.splice(i,1));ED[g]=b.map((x,k)=>({t:ts[k],...x}));render()}
let DG=null;
function dgMove(){if(!DG)return;const{rows,i,tops}=DG,v=$('view');let dy=DG.y-DG.y0+v.scrollTop-DG.s0;dy=Math.max(tops[0]-tops[i],Math.min(tops[tops.length-1]-tops[i],dy));
 const c=tops[i]+dy;let j=0;tops.forEach((t,k)=>{if(Math.abs(t-c)<Math.abs(tops[j]-c))j=k});DG.j=j;
 rows.forEach((r,k)=>r.style.setProperty('--dy',(k===i?dy:k>i&&k<=j?tops[k-1]-tops[k]:k<i&&k>=j?tops[k+1]-tops[k]:0)+'px'))}
function dgTick(){if(!DG)return;const v=$('view'),b=v.getBoundingClientRect(),up=b.top+56-DG.y,dn=DG.y-(b.bottom-120);if(up>0||dn>0){v.scrollTop+=up>0?-Math.min(10,up/4):Math.min(10,dn/4);dgMove()}requestAnimationFrame(dgTick)}
function dgEnd(ok){if(!DG)return;const{g,i,j,rows}=DG;DG=null;rows.forEach(r=>{r.classList.remove('drag');r.style.removeProperty('--dy')});rows[0]?.parentElement.classList.remove('dragging');
 if(ok&&j!==i){edMove(g,i,j);pop(document.querySelector(`#view [data-g="${g}"]`)?.children[j])}}

const GRIP='<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="5.5" r="1.8"/><circle cx="15" cy="5.5" r="1.8"/><circle cx="9" cy="12" r="1.8"/><circle cx="15" cy="12" r="1.8"/><circle cx="9" cy="18.5" r="1.8"/><circle cx="15" cy="18.5" r="1.8"/></svg>';
const elist=g=>`<div class="elist" data-g="${g}">${ED[g].map((it,i)=>erow(g,i,it)).join('')}</div>`;
const erow=(g,i,it)=>`<div class="erow"><input class="in" type="text" inputmode="numeric" maxlength="5" placeholder="19:30" aria-label="Час" data-r="${g}.${i}.t" value="${esc(it.t)}"><button class="grip" data-grip="${i}" aria-label="Перетягнути: ${esc(it.l||'пункт')}">${GRIP}</button><input class="in" aria-label="Що відбувається" data-r="${g}.${i}.l" value="${esc(it.l)}" placeholder="Що відбувається"><button class="x" data-a="edDel" data-v="${g}.${i}" aria-label="Видалити">✕</button></div>`;
function vDayEdit(){const x=ED,miss=PRE.map((p,i)=>[p,i]).filter(([p])=>!x.items.some(it=>it.l===p[1]||(p[2]&&it.k===p[2])));
 return `<div class="back"><button data-a="edCancel">${BACKI}Скасувати</button></div>
 <section class="sec" style="margin-top:4px"><h2>${wd(x.d)}, ${x.d} лютого</h2><p>Сторінка дня: усе, що побачать учасники</p></section>
 <div class="pad">
 <label class="f"><span>Курорт</span><select class="in" data-r="res"><option value="">Без курорту</option>${S.res.map(r=>`<option value="${r.id}" ${r.id===x.res?'selected':''}>${esc(r.name)}</option>`).join('')}</select></label>
 <label class="f"><span>Назва дня</span><input class="in" data-r="title" value="${esc(x.title)}" placeholder="Порожньо — назва курорту"></label>
 <label class="f"><span>Примітка для всіх</span><input class="in" data-r="note" value="${esc(x.note)}" placeholder="Необов’язково"></label>
 <h3 style="font-size:17px;margin-top:24px">Розклад</h3>${x.items.length>1?'<p class="note">Перетягуй за крапки: пункти міняються місцями, час лишається</p>':''}${elist('items')}
 ${miss.length?`<div class="quick">${miss.map(([p,i])=>`<button data-a="edPre" data-v="${i}">+ ${esc(p[1])}</button>`).join('')}</div>`:''}
 <div class="btns"><button class="btn ghost" data-a="edAdd" data-v="items">+ Свій пункт</button></div>
 <h3 style="font-size:17px;margin-top:24px">Вечеря</h3>
 <div class="erow" style="grid-template-columns:104px minmax(0,1fr)"><input class="in" type="text" inputmode="numeric" maxlength="5" placeholder="19:30" aria-label="Час вечері" data-r="dinT" value="${esc(x.dinT)}"><select class="in" data-r="din" aria-label="Страва"><option value="__none" ${x.din==null&&!x.poll?'selected':''}>Без вечері</option><option value="" ${x.din===''&&!x.poll?'selected':''}>🍷 Вечеря в місті</option><option value="__poll" ${x.poll?'selected':''}>🗳 Голосування групи</option>${[...new Set([...pool('din',DIN),...(x.din?[x.din]:[])])].map(d=>`<option value="${esc(d)}" ${d===x.din&&!x.poll?'selected':''}>${esc(dish(d))}</option>`).join('')}</select></div>
 <input class="in" style="margin-top:8px" data-r="dinX" placeholder="Або своя страва" maxlength="40">
 <div class="btns"><button class="btn ghost" data-a="edPoll">🗳 ${x.poll?'Варіанти голосування: '+x.poll.opts.map(emo).join(' '):'Налаштувати голосування'}</button></div>
 <p class="note">${x.poll?'Зараз іде голосування. Вибери «Вечеря в місті» чи страву — і воно вимкнеться.':'«Голосування групи» — люди самі виберуть страву з трьох найпопулярніших.'}</p><p class="note">Голоси групи за вечері — на вкладці Група → Їжа.</p>
 <h3 style="font-size:17px;margin-top:24px">Вечір</h3>${x.eve.length?elist('eve'):'<p class="note">Планів ще нема</p>'}
 <div class="btns"><button class="btn ghost" data-a="edAdd" data-v="eve">+ План на вечір</button></div>
 <p class="note">Пункти самі стануть за часом після збереження.</p></div>
 <div class="savebar"><button class="btn wide" data-a="edSave">Зберегти день</button></div>`}
function edSync(){document.querySelectorAll('#view [data-r]').forEach(el=>{const p=el.dataset.r.split('.');if(p.length===1)ED[p[0]]=el.value;else{const v=p[2]==='t'?normT(el.value):el.value;ED[p[0]][+p[1]][p[2]]=v}})}

function vShower(){if(!sees('shower'))return locked('shower');return lockbar('shower')+vShowerFull()}
const SESI={m:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>',e:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.6 8.6 0 0 1 9.8 3.5a8.6 8.6 0 1 0 10.7 10.7z"/></svg>'};
function vShowerFull(){const d=S.shDay,ss=ses(d);if(!ss.includes(S.shSes))S.shSes=ss[0];const s=S.shSes,c=SL[s];let free=0;
 const rows=Array.from({length:c.n},(_,i)=>`<div class="gr"><time>${tm(c.s+SLEN()*i)}</time>${[0,1].map(b=>{const k=`${d}-${s}-${b}-${i}`,u=S.book[k];
  if(!u){free++;return `<button class="slot" data-k="${k}" data-a="book" data-v="${k}">Вільно</button>`}
  if(u===me())return `<button class="slot mine" data-k="${k}" data-a="unbook" data-v="${k}"><b>Ти</b><span>скасувати</span></button>`;
  const p=U(u);return `<button class="slot busy" data-k="${k}" ${isA()?`data-a="free" data-v="${k}"`:'disabled'}><span class="av">${p.ava}</span><span class="nm">${esc(p.name)}</span></button>`}).join('')}</div>`).join('');
 const mine=k=>{const x=Object.keys(S.book).find(q=>q.startsWith(d+'-'+k+'-')&&S.book[q]===me());return x?tm(SL[k].s+SLEN()*x.split('-')[3]):''};
 return strip(d,'shDay',x=>myBook(x).length>0)+`<div class="seg">${['m','e'].map(k=>{const mt=mine(k);return `<button data-a="ses" data-v="${k}" aria-pressed="${k===s}" ${ss.includes(k)?'':'disabled'}><span class="sgi">${SESI[k]}${SL[k].t}</span><small class="${mt?'ok':''}">${ss.includes(k)?(mt?'✓ ти о '+mt:'ще без броні'):'—'}</small></button>`}).join('')}</div>
 
 <div class="grid"><div class="gh"><span></span>${E('span','baths.0',S.baths[0])}${E('span','baths.1',S.baths[1])}</div>${rows}</div>
 <div class="legend"><span><i style="background:var(--st)"></i>Твій</span><span><i style="background:var(--soft)"></i>Зайнято</span><span><i style="border:1.5px dashed var(--line)"></i>Вільно</span></div>
 ${shNote()}${isA()?`<section class="adm-sh"><h3>Налаштування душу</h3><p class="note">Назви ванних міняються тапом у шапці розкладу. Тап по вільному слоту — собі, по чужому — звільнити, довгий тап — призначити людину.</p>
 <p class="lblx">Тривалість слота</p><div class="seg" style="margin:6px 0 0">${[15,20].map(m=>`<button data-a="slotLen" data-v="${m}" aria-pressed="${SLEN()===m}">${m} хв · ${(n=>n+' '+pl(n,'слот','слоти','слотів'))(['m','e'].reduce((a,k)=>a+Math.floor((WIN(k)[1]-WIN(k)[0])/m),0)*2)}</button>`).join('')}</div>
 <p class="lblx">Час душу</p>${['m','e'].map(k=>`<div class="win"><span>${SL[k].t}</span><input class="in" data-w="${k}0" value="${tm(WIN(k)[0])}" inputmode="numeric" maxlength="5" aria-label="${SL[k].t}: початок"><i>–</i><input class="in" data-w="${k}1" value="${tm(WIN(k)[1])}" inputmode="numeric" maxlength="5" aria-label="${SL[k].t}: кінець"></div>`).join('')}
 <div class="btns"><button class="btn ghost" data-a="winApply">Застосувати час</button></div>
 <p class="note">Якщо зміна зачепить чиєсь бронювання, апка спершу покаже, чиє саме.</p><div id="sl-warn" class="fwarn0"></div></section>`:''}`}
function shNote(){const r=S.rooms.find(x=>x.sh);if(!r)return '';const who=r.ppl.map(id=>U(id).name).join(' і ');return `<div class="card"><p class="pre">${esc(S.baths[1])} — при кімнаті «${esc(r.n)}»${who?', там живуть '+esc(who):''}. Стукайте, коли йдете в душ.</p></div>`}
function assignSheet(k){const[d,s,b,i]=k.split('-'),cur=S.book[k];
 const other=id=>{const x=Object.keys(S.book).find(q=>q!==k&&q.startsWith(d+'-'+s+'-')&&S.book[q]===id);if(!x)return '';const[, ,bb,ii]=x.split('-');return 'вже о '+tm(SL[s].s+SLEN()*ii)+' · '+S.baths[bb]};
 sheet(`<h2>${SL[s].t} ${tm(SL[s].s+SLEN()*i)} · ${esc(S.baths[b])}</h2><p class="note">${wd(+d)}, ${d} лютого. Хто йде в душ?</p>
 <ul class="pick">${S.users.map(u=>`<li><button data-a="assign" data-v="${k}|${u.id}" aria-pressed="${u.id===cur}"><span class="av">${u.ava}</span><span><b>${esc(u.name)}</b><small>${u.id===cur?'зараз у цьому слоті':esc(other(u.id))}</small></span></button></li>`).join('')}</ul>
 <div class="btns">${cur?`<button class="btn ghost" data-a="assign" data-v="${k}|">Звільнити слот</button>`:''}<button class="btn ghost" data-a="close">Скасувати</button></div>`)}

const GAL=[['assets/img/h-outside.jpg','Шале ззовні'],['assets/img/h-yard.jpg','Вхід і подвір’я'],['assets/img/h-living.jpg','Вітальня з підвісним каміном'],['assets/img/h-lounge.jpg','Вітальня'],['assets/img/h-kitchen.jpg','Кухня'],['assets/img/h-bed1.jpg','Спальня під дахом'],['assets/img/h-bed2.jpg','Спальня'],['assets/img/h-kids.jpg','Кімната з двома ліжками'],['assets/img/h-bath.jpg','Ванна кімната'],['assets/img/h-shower.jpg','Душова']];
const lnk=x=>`<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${x.img?`<img src="${esc(x.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<div><b>${esc(x.n)}</b>${x.p?`<span>${esc(x.p)}</span>`:''}</div><i>${EXTI}</i></a></li>`;

const eur=n=>n.toFixed(2).replace('.',',').replace(',00','')+'<i>€</i>';
const rentT=(h,c,l)=>`<div class="wt rt"><div class="wh"><b>${h}</b><span>${c}</span><span>Боти</span><span>Шолом</span><span>Разом</span></div>${l.map(([n,...x])=>`<div class="wr"><b>${n}</b>${x.map(v=>`<span>${eur(v)}</span>`).join('')}<span class="tot">${eur(x.reduce((a,v)=>a+v,0))}</span></div>`).join('')}</div>`;
const INSUR=[
 {e:'🏥',n:'Лікар і лікарня',b:'Auslandskranken\u00adversicherung',p:'І повернення додому',u:'https://www.allianz.de/reise-und-freizeit/auslandskrankenversicherung/eu-laender/'},
 {e:'🚁',n:'Зняти зі схилу',b:'DSV Basic · 35\u00a0€/\u2060рік',p:'Рятувальники до 10\u00a0000\u00a0€ + вкрадена чи поламана дошка',u:'https://www.ski-online.de/skiversicherung/dsv-basic.html'},
 {e:'💥',n:'Збили когось на трасі?',b:'Privathaftpflicht',p:'Немає? У DSV Basic є до 3\u00a0млн\u00a0€',u:'https://www.verbraucherzentrale-niedersachsen.de/themen/versicherungen/reise-kfz-versicherung/gut-versichert-den-skiurlaub'},
 {e:'🇺🇦',n:'Живеш в Україні',b:'Туристичний поліс «Спорт»',p:'З порятунком на схилі',u:'https://greentravel.ua/ua/strahovka-dlja-snoubordingu/'}];
const cards=l=>`<ul class="ins">${l.map(x=>`<li><a href="${x.u}" target="_blank" rel="noopener"><span class="ie">${x.e}</span><div><b>${x.n}</b><em>${x.b}</em><small>${x.p}</small></div><i>${EXTI}</i></a></li>`).join('')}</ul>`;
const rentHTML=()=>`<ul class="links">${lnk(RENT)}</ul>`+(Date.now()<PROMO.end?`<button class="promo" data-a="promo"><b>−10 % · ${PROMO.code}</b><small>Бронюй до 3 січня · тап, щоб скопіювати</small></button>`:'')+rentT('⛷️ Лижі','Ціна',RENT.ski)+rentT('🏂 Сноуборд','Ціна',RENT.brd);
// Le Pass плаває (день 49–76,50 €, 5 днів 235–346 €), ≈ 70 € це верхня межа 5 днів на день.
// Скіпаси: ціни зими 2026/27 для дорослих з офіційних сайтів (перевірено 30.12.2026).
const PASS=[
 {e:'🎫',n:'Chamonix Le Pass',b:'70\u00a0€ / день',p:'На всі три курорти Шамоні: 98\u00a0км трас, 44\u00a0підйомники',u:'https://domaineschamonix.montblancnaturalresort.com/en/ticketing/chamonix-lepass'},
 {e:'🏔️',n:'Grand Massif',b:'63\u00a0€ / день',p:'У десятці найбільших у Франції: 265\u00a0км трас, 60\u00a0підйомників',u:'https://www.grand-massif.com/en/ski-offers/package-rates/'}];
function vResList(){return `<section class="sec" style="margin-top:18px"><h2>Курорти</h2></section>
 <button class="map" data-a="map" data-v="assets/img/valley.jpg" data-t="Мапа долини"><img src="assets/img/valley.jpg" alt="Мапа долини Шамоні"><span>Мапа долини на весь екран</span></button>
 <ul class="rl">${S.res.map(r=>{const w=S.days.filter(x=>x.res===r.id).map(x=>wd(x.d)+' '+x.d).join(', ');return `<li><button data-a="openRes" data-v="${r.id}"><b>${esc(r.name)}</b><span>${r.lvl?'<span class="stars" style="display:inline;color:var(--st)">'+stars(r.lvl)+'</span> · ':''}${esc(r.alt||r.tag)}</span>${sees('sched')?`<span>${w?'Їдемо: '+esc(w):'Поки не в розкладі'}</span>`:''}<span class="arr">${FWDI}</span></button></li>`}).join('')}</ul>
 <div class="lgnd">${Object.entries(CL).map(([k,v])=>`<span><i class="dot c-${k}"></i>${v}</span>`).join('')}</div>
 <section class="sec"><h2>Скіпас</h2><p>Ціни зими 2026/27</p>${cards(PASS)}</section>
 <section class="sec"><h2>Прокат</h2><p>6 днів, 21–26 лютого</p>${rentHTML()}</section>
 <section class="sec"><h2>Страховка</h2><p>Хто заплатить, якщо щось станеться</p>${cards(INSUR)}</section>
 <section class="sec"><h2>СПА</h2><ul class="links pics">${SPA.map(lnk).join('')}</ul></section>`}

function vResort(){const r=R(S.page.id),ri=S.res.indexOf(r),when=S.days.filter(x=>x.res===r.id),ad=isA();
 const has=(u,t)=>(u.tags||[]).includes(t);
 const dots=u=>`<div class="dots">${u.c.map(c=>`<i class="dot c-${c}" title="${CL[c]}"></i>`).join('')}${u.lift?LIFT:''}</div>`;
 const runC=(u,ui)=>`<li class="run ${has(u,'must')?'must':''}">${dots(u)}<div>${u.sec?`<small class="secl">${esc(u.sec)}</small>`:''}${E('b',`res.${ri}.runs.${ui}.n`,u.n)}${E('p',`res.${ri}.runs.${ui}.t`,u.t)}${u.warn?`<p class="warn">${WARN}${E('span',`res.${ri}.runs.${ui}.warn`,u.warn)}</p>`:''}
  ${ad?`<div class="arow">${['must','beg','avoid'].map(t=>`<button data-a="tagT" data-v="${ri}.${ui}.${t}" aria-pressed="${has(u,t)}">${TG[t]}</button>`).join('')}<button data-a="runCol" data-v="${ri}.${ui}">Колір</button><button data-a="runLift" data-v="${ri}.${ui}">${u.lift?'Без підйомника':'Підйомник'}</button><button data-a="runDel" data-v="${ri}.${ui}">Видалити</button></div>`:''}</div></li>`;
 const ix=r.runs.map((u,ui)=>[u,ui]),must=ix.filter(([u])=>has(u,'must')),beg=ix.filter(([u])=>has(u,'beg')),avoid=ix.filter(([u])=>has(u,'avoid')),rest=ix.filter(([u])=>!has(u,'must')&&!has(u,'beg'));
 const grp=(h,c,l)=>l.length?`<section class="grp"><h3><i style="background:${c}"></i>${h}</h3><ul class="runs">${l.map(([u,ui])=>runC(u,ui)).join('')}</ul></section>`:'';
 const img0=r.imgs[0]||'assets/img/valley.jpg';
 return `<div class="back"><button data-a="back">${BACKI}${S.page.from==='day'?'До дня':'Усі курорти'}</button></div>
 <div class="rhero" style="background-image:url(${img0})"><h2>${esc(r.name)}</h2></div>
 <div class="f4"><div><span>Висота</span>${E('b',`res.${ri}.alt`,r.alt)}</div><div><span>Рівень</span><b class="stars" ${ad?`data-a="lvl" data-v="${ri}" role="button" tabindex="0" style="cursor:pointer"`:''}>${stars(r.lvl)||'—'}</b></div>
 <div><span>Кількість трас</span>${E('b',`res.${ri}.cnt`,r.cnt)}</div><div><span>Їдемо</span><b>${(sees('sched')?when:[]).map(x=>`<button class="lnk" data-a="toDay" data-v="${x.d}">${wd(x.d)} ${x.d}</button>`).join('')||'—'}</b></div></div>
 <div class="btns" style="margin:12px 16px 0">${pdfOf(r)?`<a class="btn" href="${esc(pdfOf(r))}" target="_blank" rel="noopener">PDF курорту</a>`:''}${r.map?`<a class="btn ghost" href="${esc(r.map)}" target="_blank" rel="noopener">Інтерактивна мапа${EXTI}</a>`:''}</div>
 <div class="thumbs">${(r.imgs.length?r.imgs:['assets/img/valley.jpg']).map((im,i,a)=>`<button data-a="map" data-v="${im}" data-t="${esc(r.short)}: мапа"><img src="${im}" alt="Мапа трас ${esc(r.short)}"><span>${a.length>1?'Мапа '+(i+1):'Мапа трас на весь екран'}</span></button>`).join('')}</div>
 <div class="rbody">${E('p',`res.${ri}.text`,r.text)}${r.price?`<p class="note">Скіпас: ${esc(r.price)}</p>`:''}</div>
 ${r.demo?'<p class="demo">Контент цього курорту — демо, заміниш своїм.</p>':''}
 ${r.runs.length?'':'<div class="card"><p class="pre">Конкретних трас тут ще не додано. Дивись інтерактивну мапу курорту.</p></div>'}
 ${grp('Must have обкатати','var(--ok)',must)}${grp('Добре для новачків','var(--st)',beg)}
 ${avoid.length?`<section class="grp"><h3><i style="background:var(--acc)"></i>Новачкам краще уникати</h3><ul class="av">${avoid.map(([u])=>`<li>${dots(u)}<div><b>${esc(u.n)}</b><small>${esc(u.warn||u.t)}</small></div></li>`).join('')}</ul></section>`:''}
 ${grp(must.length||beg.length?'Інші траси':'Траси','var(--mut)',rest)}
 ${ad?`<div class="pad" style="margin-top:12px"><button class="btn ghost wide" data-a="addRun" data-v="${ri}">+ Додати трасу</button></div>`:''}
 ${r.food.length||ad?`<section class="grp"><h3>Де поїсти й випити</h3>${r.food.map((f,fi)=>`<div class="food">${FORK}<div>${E('b',`res.${ri}.food.${fi}.n`,f.n)}${E('p',`res.${ri}.food.${fi}.t`,f.t)}${f.url?`<a href="${esc(f.url)}" target="_blank" rel="noopener">${PINI}На мапі</a>`:''}</div></div>`).join('')}${ad?`<div class="btns"><button class="btn ghost" data-a="addFood" data-v="${ri}">+ Місце</button></div>`:''}</section>`:''}
 ${ad?`<section class="grp"><h3>Посилання (адмін)</h3><label class="f"><span>Інтерактивна мапа</span><input class="in" id="r-map" type="url" value="${esc(r.map)}" placeholder="https://…"></label><div class="btns"><button class="btn" data-a="resLink" data-v="${ri}">Зберегти</button></div>${pdfOf(r)?'':'<p class="note">PDF курорту додамо, коли скинеш файл.</p>'}</section>`:''}`}

function roomsHTML(){const ad=isA(),cap=S.rooms.reduce((a,r)=>a+r.cap,0),placed=S.rooms.flatMap(r=>r.ppl),un=S.users.filter(u=>!placed.includes(u.id));return `<section class="sec"><h2>Спальні</h2><p>${placed.length} з ${S.users.length} людей розселено · ${cap} спальних місць</p></section>
 ${S.rooms.map((r,i)=>{const mine=r.ppl.includes(me());return `<article class="room ${mine?'me':''}"><div class="rh"><div>${E('b',`rooms.${i}.n`,r.n)}${E('span',`rooms.${i}.beds`,r.beds,'rb')}</div>${r.sh?`<em class="shw">з душовою</em>`:''}</div>
 <div class="occ">${Array.from({length:Math.max(r.cap,r.ppl.length)},(_,j)=>{const id=r.ppl[j];if(id){const u=U(id);return `<button class="oc" data-a="unroom" data-v="${i}.${id}" aria-label="Прибрати ${esc(u.name)}"><span>${u.ava}</span>${esc(u.name)}${id===me()?' (ти)':''}<i>✕</i></button>`}return `<button class="oc free" data-a="roomAdd" data-v="${i}">+ Поселити</button>`}).join('')}</div>
 ${ad?`<div class="arow"><button data-a="cap" data-v="${i}.-1" aria-label="Мінус місце">− місце</button><button data-a="cap" data-v="${i}.1" aria-label="Плюс місце">+ місце</button><button data-a="roomSh" data-v="${i}" aria-pressed="${r.sh}">З душовою</button></div>`:''}</article>`}).join('')}
 ${un.length?`<p class="note" style="margin:10px 16px 0">Ще без спальні: ${un.map(u=>u.ava+' '+esc(u.name)).join(', ')}</p>`:''}
 <p class="demo">Розселятися може кожен: тап по вільному місцю — поселити, по людині — прибрати.${ad?' Місця й душову міняє тільки адмін.':''}</p>`}
const HSI={house:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5M10 20v-5.5h4V20"/></svg>',shower:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21V6.8a4.3 4.3 0 0 1 8.6 0V8M7 13.5a5.7 5.7 0 0 1 11.4 0zM9 17.3l-.7 3M12.7 17.3v3M16.4 17.3l.7 3"/></svg>'};
const hseg=()=>`<div class="seg" style="margin-top:16px">${[['house','Хата'],['shower','Душ']].map(([k,l])=>`<button data-a="hsub" data-v="${k}" aria-pressed="${(S.hsub||'house')===k}"><span class="sgi">${HSI[k]}${l}</span></button>`).join('')}</div>`;
function vHouseTab(){return hseg()+(S.hsub==='shower'?vShower():vHouse())}
function applyTheme(){const t=S?.theme||'system';document.documentElement.style.colorScheme=t==='system'?'':t}
function vSet(){const u=U(me()),P=S.prefs||{},sw=(k,l,d)=>`<label class="featrow"><span><b>${l}</b><small>${d}</small></span><input type="checkbox" class="tgl" data-pref="${k}" ${P[k]?'checked':''}></label>`;
 return `<section class="sec" style="margin-top:18px"><div class="meh"><span class="mava">${u.ava}</span><div><h2>${esc(u.name)}</h2><p class="note" style="margin:2px 0 0">${isA()?'Адмін поїздки':esc(LV[u.s.lvl]||'Учасник')+(u.s.gear?' · '+esc(u.s.gear):'')}</p></div></div>
 <div class="setl"><button data-a="editMe"><span>✍️</span><span><b>Профіль і анкета</b><small>Ім’я, ава, рівень, прокат</small></span><i>${FWDI}</i></button>
 ${sees('checkin')?`<button data-a="ciMe"><span>🛂</span><span><b>Дані для чекіну</b><small>${ciDone(u)?'Заповнено ✓':'Ще не заповнено'}</small></span><i>${FWDI}</i></button>`:''}
 <button data-a="goTaste"><span>😋</span><span><b>Мої смаки</b><small>Сніданки й вечері</small></span><i>${FWDI}</i></button>
 ${isA()?`<button data-a="admin"><span>🛠️</span><span><b>Адмінка</b><small>Алерт, що бачать учасники, посилання</small></span><i>${FWDI}</i></button>`:''}</div></section>
 <section class="sec"><h2>Тема</h2><div class="seg" style="margin:10px 0 0;grid-template-columns:repeat(3,minmax(0,1fr))">${[['system','Як у системі'],['light','Світла'],['dark','Темна']].map(([k,l])=>`<button data-a="theme" data-v="${k}" aria-pressed="${(S.theme||'system')===k}">${l}</button>`).join('')}</div></section>
 <section class="sec"><h2>Сповіщення</h2><div class="feats">${sw('vib','Вібрація на алерти','Коротко, коли Вадос пише щось важливе')}${sw('shRem','Нагадати про мій душ','За 10 хв до слоту')}${sw('pollRem','Нагадати проголосувати','Якщо до 17:00 вечерю не обрано')}</div></section>
 <section class="sec"><h2>Акаунт</h2><dl class="facts" style="margin:8px 0 0"><div><dt>Імейл</dt><dd>${esc((DEMO?u.email:AUTH?.email)||'—')} <button class="lnk" data-a="mailEdit">Змінити</button></dd></div></dl>
 <div class="btns"><button class="btn ghost" data-a="logout">Вийти</button></div></section>
 <section class="sec"><h2>Апка на головному екрані</h2><ol class="obhow"><li>iPhone: Safari → «Поділитися» → «На початковий екран»</li><li>Android: Chrome → ⋮ → «Додати на головний екран»</li></ol></section>
 <section class="sec"><p class="note">Покатоси від Вадоса${DEMO?' · демо-режим':''}</p><div class="btns">${isA()?'<button class="btn ghost" data-a="invite">Запросити людину</button>':''}${DEMO?'<button class="btn ghost" data-a="onboard">Показати реєстрацію</button><button class="btn ghost" data-a="reset">Скинути демо-дані</button>':''}</div><div id="inv"></div></section>`}
function vHouse(){const h=S.house,ad=isA(),cap=S.rooms.reduce((a,r)=>a+r.cap,0),placed=S.rooms.flatMap(r=>r.ppl),un=S.users.filter(u=>!placed.includes(u.id));
 return `<section class="sec" style="margin-top:18px"><h2>Хата</h2><p>Servoz · 4 спальні · 2 ванні</p></section>
 <div class="gal" id="gal">${GAL.map(([f,c],i)=>`<figure><button data-a="photo" data-v="${i}"><img src="${f}" alt="${esc(c)}" loading="lazy"></button><figcaption>${esc(c)}</figcaption></figure>`).join('')}</div>
 <div class="galnav"><span>${GAL.length} фото</span><button data-a="gal" data-v="-1" aria-label="Попереднє фото">${BACKI}</button><button data-a="gal" data-v="1" aria-label="Наступне фото">${FWDI}</button></div>
 <dl class="facts">${[['Адреса','addr'],['Wi-Fi','wifi'],['Заселення','in'],['Виселення','out']].map(([l,k])=>`<div><dt>${l}</dt>${E('dd','house.'+k,h[k])}</div>`).join('')}</dl>
 ${sees('rooms')?lockbar('rooms')+roomsHTML():`<div style="margin-top:24px">${locked('rooms')}</div>`}
 <section class="sec"><h2>Ванні</h2><dl class="facts" style="margin:6px 0 0"><div><dt>${esc(S.baths[0])}</dt><dd>Ванна або душ, туалет</dd></div><div><dt>${esc(S.baths[1])}</dt><dd>Тільки душ, туалет. При спальні з душовою</dd></div><div><dt>Туалет</dt><dd>Ще один окремий</dd></div></dl></section>
 <section class="sec"><h2>Прання</h2><p>Пралка й сушарка є</p>
 <div class="wt"><div class="wh"><span>Що</span><span>Режим</span><span>°C</span><span>Віджим<small>Essorage</small></span></div>${S.wash.map(([a,b,f,c,d])=>`<div class="wr"><b>${esc(a)}</b><span>${esc(b)}<small class="fr">${esc(f)}</small></span><span>${esc(c)}</span><span>${esc(d)}</span></div>`).join('')}</div>
 <ul class="wrules"><li><b>🚫</b>Без кондиціонера: термо й мембрана перестають «дихати»</li><li><b>🎫</b>Витягни скіпас, застебни блискавки й липучки</li><li><b>🌡️</b><span>Сушарка — тільки низька температура <i class="fr">Basse température</i>. Мериносу не сушити</span></li><li><b>🔥</b>Не біля каміна: мембрана й клей у швах бояться жару</li></ul></section>
 `}

function roomSheet(ri){const r=S.rooms[ri],where=id=>S.rooms.find(x=>x.ppl.includes(id));
 sheet(`<h2>Хто в «${esc(r.n)}»?</h2><p class="note">${r.ppl.length} з ${r.cap} місць зайнято</p>
 <ul class="pick">${S.users.filter(u=>!r.ppl.includes(u.id)).sort((x,y)=>!!where(x.id)-!!where(y.id)).map(u=>{const w=where(u.id);return `<li><button data-a="roomPut" data-v="${ri}|${u.id}"><span class="av">${u.ava}</span><span><b>${esc(u.name)}</b><small>${w?'зараз: '+esc(w.n)+', перенесемо':'ще без спальні'}</small></span></button></li>`}).join('')}</ul>
 <div class="btns"><button class="btn ghost" data-a="close">Скасувати</button></div>`)}

function survey(s){const ch=(n,opts,v)=>`<div class="ch">${opts.map((o,i)=>{const val=n==='lvl'?i:o;return `<label><input type="radio" name="s-${n}" value="${esc(val)}" ${String(v)===String(val)?'checked':''}><span>${esc(o)}</span></label>`}).join('')}</div>`;
 return `<div class="f"><span>Рівень катання</span>${ch('lvl',LV,s.lvl)}</div>
 <div class="f"><span>Лижі чи борд</span>${ch('gear',['Лижі','Борд'],s.gear)}</div>
 <div class="f"><span>Прокат спорядження (+150 €)</span>${ch('rent',['Потрібен','Своє'],s.rent)}</div>
 <div class="f"><span>Потрібен інструктор?</span>${ch('instr',['Так','Ні','Подумаю'],s.instr)}</div>
 <div class="f"><span>Підеш у сауну?</span><small class="note" style="margin:0">Не голі, в купальниках 😅</small>${ch('sauna',['Так','Ні','Подумаю'],s.sauna)}</div>
 <div class="f"><span>Харчування</span>${ch('food',['Їм усе','Вегетаріанське','Веган','Інше'],s.food)}</div>
 <label class="f"><span>Алергії, непереносимості</span><input class="in" id="s-allergy" value="${esc(s.allergy)}" placeholder="Наприклад, горіхи"></label>
 `}
const pool=(n,base)=>[...new Set([...base,...S.users.flatMap(u=>u.s[n]||[])])];
const mchip=(n,o,on)=>`<label><input type="checkbox" name="s-${n}" value="${esc(o)}" ${on?'checked':''}><span>${esc(dish(o))}</span></label>`;
function multi(n,h,base,vals,live){vals=vals||[];return `<div class="f" ${live?'data-live="1"':''}><span>${h}</span><small class="note" style="margin:0">Можна кілька</small><div class="ch" id="ch-${n}">${pool(n,base).map(o=>mchip(n,o,vals.includes(o))).join('')}</div>
 <div class="addrow"><input class="in" id="add-${n}" data-add="${n}" placeholder="Свій варіант" maxlength="40"><button class="btn ghost" data-a="addOpt" data-v="${n}">Додати</button></div></div>`}
function readSurvey(root){const g=n=>root.querySelector(`input[name="s-${n}"]:checked`)?.value??'';const l=g('lvl');return sv(l===''?'':+l,g('gear'),g('rent'),g('instr'),g('sauna'),g('food'),root.querySelector('#s-allergy').value.trim(),[...root.querySelectorAll('input[name="s-brk"]:checked')].map(x=>x.value),[...root.querySelectorAll('input[name="s-din"]:checked')].map(x=>x.value))}
const avPick=(cur,n='ava',self)=>`<div class="avs">${AV.map(a=>{const o=S.users.find(u=>u.ava===a&&u.id!==self)||(S.avatars?.[a]&&S.avatars[a].uid!==self?{name:'зайнято'}:null);return `<label title="${o?'Вже в '+esc(o.name):''}"><input type="radio" name="${n}" value="${a}" ${a===cur?'checked':''} ${o?'disabled':''}><span>${a}${o?`<small>${esc(o.name)}</small>`:''}</span></label>`}).join('')}</div><small class="note" style="margin:0">Кожна тваринка — тільки в однієї людини</small>`;
const freeAv=()=>AV.find(a=>!S.users.some(u=>u.ava===a)&&!S.avatars?.[a]);

function votes(n,h,base){const t=pool(n,base).map(o=>[o,S.users.filter(u=>(u.s[n]||[]).includes(o)).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);if(!t.length)return '';const mx=t[0][1];
 return `<details class="card votes" ${n==='din'?'open':''}><summary><h3>${h}</h3></summary>${t.map(([o,c])=>`<div class="vr"><span>${esc(dish(o))}</span><b>${c}</b><i style="width:${Math.round(c/mx*100)}%"></i></div>`).join('')}</details>`}
const GSI={people:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/></svg>',food:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3v5a3 3 0 0 0 6 0V3M8 3v18M18 21V3c-2.5 1.5-3.5 4.5-3.5 7.5V14H18"/></svg>'};
const gseg=()=>`<div class="seg" style="margin-top:16px">${[['people','Люди'],['food','Їжа']].map(([k,l])=>`<button data-a="gsub" data-v="${k}" aria-pressed="${S.gsub===k}"><span class="sgi">${GSI[k]}${l}</span></button>`).join('')}</div>`;
function vFood(){const me_=U(me()),T=S.today+1,tm_=D(T),td=D(S.today),ad=isA();
 let top='';
 if(!sees('poll'))top=`<div class="poll"><h3>🗳 Голосування — згодом</h3><p class="pv" style="margin:6px 0 0;font-size:13px">Будемо разом обирати, що буде на вечерю. Тож відміть, що любиш 👇</p></div>`;
 else if(!tm_)top='<div class="card"><p class="pre">Завтра вже додому.</p></div>';
 else if(tm_.poll){const pv=tm_.poll.votes,cnt=o=>Object.values(pv).filter(x=>x===o).length,tot=Object.keys(pv).length,mine=pv[me()];
  top=`<div class="poll"><p class="lbl" style="color:#cfe0f1">Завтра, ${wd(T)} ${T} лютого${tm_.dinT?' · '+esc(tm_.dinT):''}</p><h3>Що їмо на вечерю?</h3><p class="pv">${tot} з ${S.users.length} проголосували${mine?'':' · твій голос ще не віддано'}</p>
  ${tm_.poll.opts.map(o=>{const c=cnt(o),w=tot?Math.round(c/tot*100):0;return `<button class="opt" data-a="vote" data-v="${esc(o)}" aria-pressed="${mine===o}"><i style="width:${w}%"></i><span class="oe">${emo(o)}</span><span class="on">${esc(o)}</span><b>${c}</b></button>`}).join('')}
  ${ad?`<div class="btns"><button class="btn" style="background:#fff;color:#1f3550" data-a="pollClose">Закрити й поставити переможця</button><button class="btn ghost" style="color:#fff;border-color:rgba(255,255,255,.5)" data-a="pollEdit">Змінити варіанти</button><button class="btn ghost" style="color:#fff;border-color:rgba(255,255,255,.5)" data-a="pollCity">Скасувати: їмо в місті</button></div>`:''}</div>`}
 else top=`<div class="poll"><p class="lbl" style="color:#cfe0f1">Завтра, ${wd(T)} ${T} лютого${tm_.dinT?' · '+esc(tm_.dinT):''}</p><h3>На вечерю</h3><div class="big"><span>${tm_.din?emo(tm_.din):tm_.din===''?'🍷':'—'}</span><b>${tm_.din?esc(tm_.din):tm_.din===''?'Вечеряємо в місті':'Без вечері'}</b></div>
  ${ad&&tm_.din!=null?`<div class="btns"><button class="btn" style="background:#fff;color:#1f3550" data-a="pollStart">Запустити голосування</button></div>`:''}</div>`;
 return gseg()+lockbar('poll')+top+`
 ${sees('sched')&&td&&td.din!=null?`<p class="note" style="margin:10px 16px 0">Сьогодні: ${esc(dinL(td))}</p>`:''}
 ${sees('sched')?`<section class="sec"><h2>Меню тижня</h2><div class="menu">${S.days.filter(x=>x.din!=null).map(x=>`<button class="mrow ${x.d===S.today?'tod':''}" data-a="toDay" data-v="${x.d}"><span>${wd(x.d)} ${x.d}</span><b>${esc(dinL(x))}</b></button>`).join('')}</div></section>`:''}
 <section class="sec" id="taste"><h2>Мої смаки</h2><p>Тапай, що любиш — від цього залежить меню й закупки. Інші бачать тільки підсумок.</p>
 ${multi('brk','Сніданки',BRK,me_.s.brk,1)}${multi('din','Вечері',DIN,me_.s.din,1)}</section>
 ${ad?`<section class="sec"><h2>Для закупок</h2><p>Бачиш тільки ти як адмін</p><dl class="facts" style="margin:8px 0 0"><div><dt>Харчування</dt><dd>${esc(Object.entries(S.users.reduce((a,u)=>{if(u.s.food)a[u.s.food]=(a[u.s.food]||0)+1;return a},{})).map(([k,v])=>k+' '+v).join(' · ')||'—')}</dd></div><div><dt>Алергії</dt><dd>${esc(S.users.filter(u=>u.s.allergy).map(u=>u.name+': '+u.s.allergy.toLowerCase()).join(', ')||'немає')}</dd></div></dl></section>${votes('din','Вечері',DIN)}${votes('brk','Сніданки',BRK)}`:''}`}
function vGroup(){if(S.gsub==='food')return vFood();const us=S.users,c=f=>us.filter(f).length;
 const ord=[U(me()),...us.filter(u=>u.id!==me())];
 return gseg()+`<section class="sec" style="margin-top:18px"><h2>Група</h2><p>Хто їде і хто як катає</p></section>
 <div class="stat"><div><b>${us.length}</b><span>людей</span></div><div><b>${c(u=>u.s.gear==='Борд')}</b><span>на борді</span></div><div><b>${c(u=>u.s.rent==='Потрібен')}</b><span>прокат</span></div><div><b>${c(u=>u.s.instr==='Так')}</b><span>інструктор</span></div></div>
 
 ${ord.map(u=>{const s=u.s;return `<article class="pc ${u.id===me()?'me':''}"><div class="pch"><span class="ava">${u.ava}</span><div><b>${esc(u.name)}</b>${u.adm?'<em>адмін</em>':''}${u.id===me()?'<em>ти</em>':''}<div class="lv">${[0,1,2,3].map(i=>`<i class="${s.lvl!==''&&i<=s.lvl?'on':''}"></i>`).join('')}<span>${esc(LV[s.lvl]||'анкета не заповнена')}</span></div></div></div>
 <div class="pills">${(r=>r&&sees('rooms')?`<span class="hl">${esc(r.n)}</span>`:'')(S.rooms.find(x=>x.ppl.includes(u.id)))}${s.gear?`<span>${esc(s.gear)}</span>`:''}${s.rent==='Потрібен'?'<span>Прокат</span>':''}${s.instr==='Так'?'<span class="hl">Інструктор</span>':s.instr==='Подумаю'?'<span>Інструктор?</span>':''}${s.sauna==='Так'?'<span>Сауна</span>':''}</div>
 <dl class="sum"><div><dt>Їжа</dt><dd>${esc(s.food||'—')}</dd></div><div><dt>Алергії</dt><dd class="${s.allergy?'al':''}">${esc(s.allergy||'немає')}</dd></div>${isA()?`<div><dt>Сніданок</dt><dd>${esc((s.brk||[]).map(dish).join(', ')||'—')}</dd></div><div><dt>Вечері</dt><dd>${esc((s.din||[]).map(dish).join(', ')||'—')}</dd></div>`:''}</dl>
</article>`}).join('')}
 ${isA()?'<div class="btns" style="margin:16px 16px 0"><button class="btn" data-a="invite">Запросити людину</button></div><div id="inv" class="pad"></div>':''}`}

let RPEND=false;
function busyView(){const a=document.activeElement;return !!(a&&$('view')?.contains(a)&&(a.matches('input,textarea,select')||a.isContentEditable))}
function renderSoft(){if(busyView()||S.page?.t==='day'){RPEND=true;return}render()}
function render(){if(!READY)return;if(S.tab==='shower'){S.tab='house';S.hsub='shower'}$('adm').hidden=!isA();{const v=$('vw'),off=isA();v.hidden=!off&&!DEMO&&!AUTH?.admin;v.className='vw'+(off?'':' on');v.setAttribute('aria-label',off?'Дивитись як учасник':'Назад в адмін');v.innerHTML=EYE+`<span>${off?'Як учасник':'В адмін'}</span>`}
 {const al=S.alert,rd=al&&(al.read||[]).includes(me());
 $('alert').innerHTML=al?`<button class="alert ${rd?'':'unread'}" role="status" data-a="alertRead"><span class="ai">${WARN}</span><div>${esc(al.text)}<small>Від адміна · ${esc(al.at)}${isA()?` · прочитали ${(al.read||[]).filter(id=>id!==me()).length} з ${S.users.length-1}`:''}</small></div><em>${rd?SEENI:'Зрозуміло'}</em></button>`:'';
 if(al&&!rd&&buzzed!==al.id+me()){buzzed=al.id+me();try{if(S.prefs?.vib!==false)navigator.vibrate?.([35,60,35])}catch(_){}}}
 markSeen();
 {const nf=FEAT.filter(([f])=>unseen(f)).map(x=>x[0]).join();if(nf&&!isA()&&buzzedF!==nf+me()){buzzedF=nf+me();try{if(S.prefs?.vib!==false)navigator.vibrate?.([35,60,35])}catch(_){}}}
 $('tabs').innerHTML=TABS.map(([k,l])=>`<button data-a="tab" data-v="${k}" aria-current="${S.tab===k}">${FEAT.some(f=>f[4]===k&&unseen(f[0]))?'<i class="tdot"></i>':''}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${k==='set'&&S.users.some(u=>u.id===me()&&u.ava)?`<text x="12" y="19" text-anchor="middle" font-size="20" stroke="none" fill="currentColor">${esc(U(me()).ava)}</text>`:IC[k]}</svg>${l}</button>`).join('');
 if(S.page?.t==='day'&&(!ED||!isA()))S.page=null;
 {const pg=S.page?.t==='res'?'resort':S.page?.t==='day'?'day':S.tab==='house'&&S.hsub==='shower'?'shower':S.tab==='group'&&S.gsub==='food'?'food':S.tab;
 $('view').innerHTML=`<div class="pg p-${pg}">${S.page?.t==='res'?vResort():S.page?.t==='day'?vDayEdit():({today:vToday,res:vResList,house:vHouseTab,group:vGroup,set:vSet}[S.tab]||vToday)()}</div>`}save();navSync();if(INVO!==S.tab)INVO='';else if(S.inviteCode&&$('inv'))A.invite()}

let tt,undo,buzzed=null,buzzedF=null;
function toast(msg,un){undo=un;document.querySelector('.toast')?.remove();const t=document.createElement('div');t.className='toast';t.innerHTML=`<span>${esc(msg)}</span>${un?'<button data-a="undo">Повернути</button>':''}`;$('app').append(t);clearTimeout(tt);tt=setTimeout(()=>t.remove(),3500)}
function sheet(html,label){closeSheet();const s=document.createElement('div');s.className='scrim';s.id='scrim';s.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(label||'Діалог')}"><div class="grab"></div>${html}</div>`;$('app').append(s);return s}
function closeSheet(){$('scrim')?.remove()}

// ===== Жест і кнопка «Назад» =====
// Кожен відкритий шар (сторінка, картка, мапа, крок реєстрації) має свій запис в історії браузера.
const obDepth=()=>({mail:1,sent:2,ride:1,food:2,room:3})[ob.step]||0;
const layers=()=>(OBOPEN?obDepth():S.page?1:0)+($('scrim')?1:0)+($('viewer')?1:0);
let NAVW=false,ED0='',WARNT=0;
function navSync(){if(!READY||NAVW)return;const c=history.state?.d||0,w=layers();
 if(w<c){NAVW=true;history.go(w-c)}else for(let i=c+1;i<=w;i++)history.pushState({d:i},'')}
// Незбережене не губимо з першого разу: просимо повторити.
function navKeep(dirty){if(!dirty||Date.now()-WARNT<4000){WARNT=0;document.querySelector('.toast')?.remove();return false}WARNT=Date.now();toast('Не збережено. Ще раз «назад», щоб закрити');return true}
function navBack(){if($('viewer')){$('viewer').remove();return true}
 if($('scrim')){if(navKeep($('scrim').dataset.dirty))return false;closeSheet();return true}
 if(OBOPEN){if(ob.step==='mail')A.obGo('hi');else if(ob.step==='sent')A.obGo('mail');else A.obBack();return true}
 if(S.page?.t==='day'){edSync();if(navKeep(JSON.stringify(ED)!==ED0))return false;A.edCancel();return true}
 if(S.page){A.back();return true}return false}
addEventListener('popstate',()=>{if(NAVW){NAVW=false;navSync();return}
 const to=history.state?.d||0;NAVW=true;while(layers()>to&&navBack());NAVW=false;navSync()});
new MutationObserver(()=>navSync()).observe($('app'),{childList:true});
// Зум самої апки вимкнено: Safari ігнорує user-scalable=no, тож гасимо жест тут. Мапу у .viewer щипок збільшує.
['gesturestart','gesturechange'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
let PZ=null;
const pzAt=(e,p)=>{const[a,b]=e.touches,r=p.getBoundingClientRect();return{d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),x:(a.clientX+b.clientX)/2-r.left,y:(a.clientY+b.clientY)/2-r.top}};
document.addEventListener('touchstart',e=>{PZ=null;const p=e.target.closest('.viewer .pane');if(!p||e.touches.length!==2)return;const i=$('mimg'),t=pzAt(e,p);PZ={p,i,d:t.d,w:parseFloat(i.style.width),fx:(p.scrollLeft+t.x)/i.offsetWidth,fy:(p.scrollTop+t.y)/i.offsetHeight}},{passive:true});
document.addEventListener('touchmove',e=>{if(e.touches.length<2)return;e.preventDefault();if(!PZ)return;const{p,i}=PZ,t=pzAt(e,p);
 i.style.width=Math.min(500,Math.max(innerWidth>=720?30:100,PZ.w*t.d/PZ.d))+'%';p.scrollLeft=PZ.fx*i.offsetWidth-t.x;p.scrollTop=PZ.fy*i.offsetHeight-t.y},{passive:false});
document.addEventListener('touchend',e=>{if(e.touches.length<2)PZ=null});
document.addEventListener('input',e=>{const x=e.target.closest('#scrim');if(x)x.dataset.dirty=1});
function setPath(k,v){const p=k.split('.');let o=S;for(let i=0;i<p.length-1;i++)o=o[p[i]];o[p.at(-1)]=v;save()}
const now=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return p(d.getDate())+'.'+p(d.getMonth()+1)+' о '+tm(d.getHours()*60+d.getMinutes())};
const top0=()=>{$('view').scrollTop=0};
function viewer(src,title,w){const x=document.createElement('div');x.className='viewer';x.id='viewer';x.innerHTML=`<div class="bar"><b>${esc(title)}</b><button data-a="zoom" data-v="-1" aria-label="Зменшити">−</button><button data-a="zoom" data-v="1" aria-label="Збільшити">+</button><button data-a="unmap" aria-label="Закрити">✕</button></div><div class="pane"><img id="mimg" src="${esc(src)}" alt="${esc(title)}" style="width:${w}%;max-width:none"></div>`;$('app').append(x);
 if(innerWidth>=720){const im=$('mimg'),fit=()=>{const p=im.parentElement;if(p)im.style.width=Math.min(100,Math.floor(p.clientHeight*im.naturalWidth/im.naturalHeight/p.clientWidth*100))+'%'};im.complete&&im.naturalWidth?fit():im.onload=fit}}
function pollSuggest(dn){const planned=S.days.filter(x=>x.d!==dn).map(x=>x.din).filter(Boolean),c=o=>S.users.filter(u=>(u.s.din||[]).includes(o)).length,all=pool('din',DIN).sort((a,b)=>c(b)-c(a));return{c,all,planned,top:all.filter(o=>!planned.includes(o)).slice(0,3)}}
const plRow=(o,on,c,inMenu)=>`<label class="pli"><input type="checkbox" value="${esc(o)}" ${on?'checked':''}><span class="oe">${emo(o)}</span><span><b>${esc(o)}</b><small>${c} ${pl(c,'людина любить','людини люблять','людей люблять')}${inMenu?' · вже в меню':''}</small></span></label>`;
function pollSheet(dn,ed){const day=ed?ED:D(dn),cur=day.poll?.opts,{c,all,planned,top}=pollSuggest(dn),sel=cur||top;
 sheet(`<h2>Голосування · ${wd(dn)} ${dn} лютого</h2><p class="note">Обери від 2 до 5 страв. Апка вже відмітила найпопулярніші, яких ще нема в меню.</p>
 <div class="pl" id="pl">${[...new Set([...sel,...all])].map(o=>plRow(o,sel.includes(o),c(o),planned.includes(o))).join('')}</div>
 <div class="addrow"><input class="in" id="pl-add" data-pladd="1" placeholder="Своя страва" maxlength="40"><button class="btn ghost" data-a="plAdd">Додати</button></div>
 <p class="note" id="pl-msg" style="color:var(--acc)"></p>
 <div class="btns" style="position:sticky;bottom:0;background:var(--bg);padding:8px 0"><button class="btn" data-a="plSave" data-v="${dn}|${ed?1:0}">${cur?'Зберегти варіанти':'Запустити голосування'}</button><button class="btn ghost" data-a="close">Скасувати</button></div>`)}
function liveSave(el){const f=el.closest('[data-live]');if(!f)return;const box=f.querySelector('.ch'),n=box.id.slice(3);U(me()).s[n]=[...box.querySelectorAll('input:checked')].map(x=>x.value);save()}
const invUrl=c=>{const u=new URL(location.href);u.search='?i='+c;u.hash='';return u.toString()};
const RI=v=>{const[a,b]=v.split('.').map(Number);return S.res[a].runs[b]};

const LINKS=[['tg','Чат у Telegram',/^https:\/\/t\.me\/\S+$/,'https://t.me/…','Схоже, це не посилання на Telegram (t.me/…)'],['spotify','Плейліст Spotify',/^https:\/\/open\.spotify\.com\/\S+$/,'https://open.spotify.com/playlist/…','Схоже, це не посилання на Spotify'],['deezer','Плейліст Deezer',/^https:\/\/(www\.)?(deezer\.com|link\.deezer\.com|deezer\.page\.link)\/\S+$/,'https://www.deezer.com/playlist/…','Схоже, це не посилання на Deezer']];
const linkOK=k=>{const L=LINKS.find(x=>x[0]===k);return L[2].test(S[k]||'')};
let alertEdit=false,featWarn=null;
function alertBlock(){const al=S.alert;
 if(al&&!alertEdit){const rd=al.read||[],un=S.users.filter(u=>u.id!==me()&&!rd.includes(u.id)),tot=S.users.length-1,n=tot-un.length;
  return `<h3>Алерт</h3><div class="alc"><p class="alt">${esc(al.text)}</p><small>Закріплено ${esc(al.at)}</small>
  <div class="rdbar"><i style="width:${Math.round(n/tot*100)}%"></i></div><p class="rdn">${un.length?`Прочитали ${n} з ${tot}`:'Прочитали всі ✓'}</p>
  ${un.length?`<div class="unr" title="Ще не прочитали">${un.map(u=>`<span title="${esc(u.name)}">${u.ava}</span>`).join('')}<small>ще не прочитали</small></div>`:''}
  <div class="btns"><button class="btn ghost" data-a="alertEdit">Змінити текст</button><button class="btn ghost danger" data-a="alertOff">Зняти</button></div></div>`}
 const v=alertEdit&&al?al.text:'';
 return `<h3>${alertEdit?'Змінити алерт':'Алерт для всіх'}</h3><p class="note" style="margin:0 0 8px">${alertEdit?'Лічильник прочитань збережеться':'Закріпиться вгорі в усіх, телефон завібрує'}</p>
 <textarea class="in" id="a-text" maxlength="140" style="min-height:76px" placeholder="Наприклад: збір коло машини о 16:30">${esc(v)}</textarea>
 <div class="row2" style="margin-top:8px"><small class="cnt" id="a-cnt">${v.length}/140</small><span style="display:flex;gap:8px">${alertEdit?'<button class="btn ghost" data-a="alertCancel">Скасувати</button>':''}<button class="btn" data-a="alertSet" id="a-send" ${v.length?'':'disabled'}>${alertEdit?'Зберегти':'Надіслати всім'}</button></span></div>`}
const featUse=f=>{if(f==='shower'){const n=Object.keys(S.book).length;return n?`${n} ${pl(n,'бронювання','бронювання','бронювань')} в душ`:''}if(f==='rooms'){const n=S.rooms.flatMap(r=>r.ppl).length;return n?`${n} ${pl(n,'людина вже обрала','людини вже обрали','людей вже обрали')} кімнату`:''}if(f==='poll'){const n=S.days.reduce((a,x)=>a+(x.poll?Object.keys(x.poll.votes).length:0),0);return n?`${n} ${pl(n,'голос','голоси','голосів')} за вечерю`:''}return ''};
function featsBlock(){return FEAT.map(([f,ic,t])=>{const fr=S.fresh?.[f],tot=S.users.length-1,n=fr?fr.seen.filter(id=>id!==me()).length:0;
 const st=on(f)?(fr?(n>=tot?'Відкрито · всі побачили ✓':`Відкрито · побачили ${n} з ${tot}`):'Відкрито'):'Приховано';
 return `<div class="featw"><label class="featrow"><span class="fi">${ic}</span><span><b>${t}</b><small>${st}</small></span><input type="checkbox" class="tgl" data-feat="${f}" ${on(f)?'checked':''} aria-label="${t}"></label>
 ${featWarn===f?`<div class="fwarn"><p>${esc(featUse(f))} стануть невидимі для учасників. Дані не зітруться.</p><div class="btns"><button class="btn ghost" data-a="featWarnNo">Скасувати</button><button class="btn danger" data-a="featOff" data-v="${f}">Сховати все одно</button></div></div>`:''}</div>`}).join('')}
function linksBlock(){return LINKS.map(([k,l,,ph])=>`<label class="f"><span>${l}</span><input class="in" type="url" inputmode="url" data-link="${k}" value="${esc(linkOK(k)?S[k]:'')}" placeholder="${ph}"><small class="lmsg" id="lm-${k}">${linkOK(k)?'':'Поки не додано — учасники кнопку не бачать'}</small></label>`).join('')}
function adminSheet(open){alertEdit=false;featWarn=null;
 sheet(`<div class="ah"><h2>Адмінка</h2><button class="x shx" data-a="close" aria-label="Закрити адмінку">✕</button></div>
 <section class="ag" id="ag-alert">${alertBlock()}</section>
 <section class="ag"><h3>Що бачать учасники</h3><p class="note" style="margin:0 0 8px">Вимкнене учасники поки не бачать: для них це «згодом». Ти бачиш усе.</p><div class="feats" id="ag-feats">${featsBlock()}</div></section>
 ${ciAdminBlock()}<details class="ag set" ${open==='links'?'open':''}><summary><span><b>Посилання</b><small>Telegram, Spotify, Deezer · зберігаються самі</small></span></summary>${linksBlock()}</details>
 <p class="note" style="margin:18px 0 0">Душ, курорти, хату й дні редагуєш прямо на їхніх вкладках.</p>`,'Адмінка');
 later(()=>q('.shx')?.focus())}
let pendSh=null;
function shApply(go){const P=pendSh;if(!P)return;const nb={},lost=[],cnt=(w,l)=>Math.floor((w[1]-w[0])/l);
 Object.entries(S.book).sort((a,b)=>a[0]<b[0]?-1:1).forEach(([k,u])=>{const[d,s_,b,i]=k.split('-'),t=SL[s_].s+SLEN()*i,w=P.win[s_],ni=Math.floor((t-w[0])/P.len),nk=`${d}-${s_}-${b}-${ni}`;if(t<w[0]||ni>=cnt(w,P.len)||nb[nk])lost.push([u,d,s_,t]);else nb[nk]=u});
 const el=$('sl-warn');if(lost.length&&!go){if(el){el.innerHTML=`<p>Зніме ${lost.length} ${pl(lost.length,'бронювання','бронювання','бронювань')}: ${lost.map(([u,d,,t])=>esc(U(u).name)+' ('+wd(+d)+' '+tm(t)+')').join(', ')}</p><div class="btns"><button class="btn ghost" data-a="slotNo">Скасувати</button><button class="btn danger" data-a="slotGo">Змінити все одно</button></div>`;pop(el)}return}
 const prev={book:S.book,len:SLEN(),win:S.shWin};S.book=nb;S.slotLen=P.len;S.shWin=P.win;pendSh=null;render();toast('Душ оновлено'+(lost.length?` · знято ${lost.length} ${pl(lost.length,'бронювання','бронювання','бронювань')}`:''),()=>{S.book=prev.book;S.slotLen=prev.len;S.shWin=prev.win})}
const paintAlert=()=>{const e=$('ag-alert');if(e)e.innerHTML=alertBlock()};
const paintFeats=()=>{const e=$('ag-feats');if(e)e.innerHTML=featsBlock()};

const CI_REQ=[['last','Прізвище'],['first','Ім’я'],['dob','Дата народження'],['pob','Місце народження'],['nat','Громадянство'],['addr','Адреса'],['city','Місто'],['country','Країна'],['phone','Телефон'],['email','Імейл']];
const ciDone=u=>!!(u.doc&&u.doc.ok&&CI_REQ.every(([k])=>u.doc[k]));
const parseD=v=>{const m=String(v||'').trim().match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})$/);if(!m)return null;const d=+m[1],mo=+m[2],y=+m[3];const dt=new Date(y,mo-1,d);return dt.getFullYear()===y&&dt.getMonth()===mo-1&&dt.getDate()===d?dt:null};
const fmtD=dt=>String(dt.getDate()).padStart(2,'0')+'.'+String(dt.getMonth()+1).padStart(2,'0')+'.'+dt.getFullYear();
const ageAt=(dob,at)=>{const b=parseD(dob),a=parseD(at);if(!b||!a)return null;let y=a.getFullYear()-b.getFullYear();if(a.getMonth()<b.getMonth()||a.getMonth()===b.getMonth()&&a.getDate()<b.getDate())y--;return y};
const nightsOf=d=>{const a=parseD(d.arr||'20.02.2027'),b=parseD(d.dep||'27.02.2027');return a&&b?Math.max(0,Math.round((b-a)/864e5)):0};
// Дату людина обирає в календарі телефона, а зберігаємо її, як і раніше, текстом ДД.ММ.РРРР.
const isoD=v=>{const t=parseD(v);return t?[t.getFullYear(),t.getMonth()+1,t.getDate()].map((n,i)=>String(n).padStart(i?2:4,'0')).join('-'):''};
const fromIso=v=>v?v.split('-').reverse().join('.'):'';
const dobF=v=>{const iso=isoD(v),n=new Date();return `<label class="f"><span>Дата народження</span><span class="dtw${iso?'':' empty'}"><input type="date" class="in" data-ci="dob" value="${iso}" min="1920-01-01" max="${isoD(fmtD(n))}" autocomplete="bday"></span>${v&&!iso?`<small class="dtold">Було: ${esc(v)}</small>`:''}</label>`};
document.addEventListener('input',e=>{const w=e.target.closest('.dtw');if(w)w.classList.toggle('empty',!e.target.value)});
function ciForm(uid){const u=U(uid),d=u.doc||{},F=(k,l,ph,o={})=>`<label class="f"><span>${l}${o.opt?' <i class="opt">необов’язково</i>':''}</span><input class="in" data-ci="${k}" value="${esc(d[k]||o.def||'')}" placeholder="${esc(ph)}" ${o.im?`inputmode="${o.im}"`:''} ${o.ac?`autocomplete="${o.ac}"`:''} ${o.list?'list="cty" autocomplete="off"':''} maxlength="${o.max||60}"></label>`;
 sheet(`<div class="ah"><h2>Дані для чекіну</h2><button class="x shx" data-a="close" aria-label="Закрити">✕</button></div>
 <p class="note" style="margin:6px 0 0">Треба для туристичного збору. Твої дані бачиш тільки ти і Вадос.</p>
 <p class="cihint">✍️ Все інгліш, будь ласка, як у документах</p>
 <h3>Документ</h3>
 ${F('last','Прізвище','KOVALENKO',{ac:'family-name'})}${F('first','Ім’я (усі, як у документі)','OLHA',{ac:'given-name'})}
 <div class="two">${dobF(d.dob)}${F('nat','Громадянство','Ukraine',{list:1})}</div>
 ${F('pob','Місце народження','Місто, країна')}
 <div class="f"><span>Документ</span><div class="two"><select class="in" data-ci="dtype">${['Паспорт','ID-картка'].map(o=>`<option ${o===(d.dtype||'Паспорт')?'selected':''}>${o}</option>`).join('')}</select><input class="in" data-ci="dnum" value="${esc(d.dnum||'')}" placeholder="Номер" maxlength="20"></div></div>
 <h3>Адреса й контакти</h3>
 ${F('addr','Адреса проживання','Вулиця, будинок, квартира',{ac:'street-address',max:90})}
 <div class="two">${F('city','Місто','Berlin',{ac:'address-level2'})}${F('zip','Індекс','10115',{ac:'postal-code',max:12})}</div>
 ${F('country','Країна проживання','Germany',{list:1})}<datalist id="cty"><option value="Ukraine">Україна</option><option value="Poland">Польща</option><option value="Germany">Німеччина</option><option value="Austria">Австрія</option><option value="France">Франція</option><option value="Czechia">Чехія</option><option value="Slovakia">Словаччина</option><option value="Netherlands">Нідерланди</option><option value="Belgium">Бельгія</option><option value="Italy">Італія</option><option value="Spain">Іспанія</option><option value="Portugal">Португалія</option><option value="Switzerland">Швейцарія</option><option value="United Kingdom">Велика Британія</option><option value="Ireland">Ірландія</option><option value="Denmark">Данія</option><option value="Sweden">Швеція</option><option value="Norway">Норвегія</option><option value="Finland">Фінляндія</option><option value="Lithuania">Литва</option><option value="Latvia">Латвія</option><option value="Estonia">Естонія</option><option value="Hungary">Угорщина</option><option value="Romania">Румунія</option><option value="Moldova">Молдова</option><option value="Bulgaria">Болгарія</option><option value="Croatia">Хорватія</option><option value="Slovenia">Словенія</option><option value="Greece">Греція</option><option value="Luxembourg">Люксембург</option></datalist>
 ${F('phone','Мобільний','+49 …',{im:'tel',ac:'tel',max:24})}${F('email','Імейл','name@mail.com',{im:'email',ac:'email',max:80})}
 <label class="cons"><input type="checkbox" data-ci="ok" ${d.ok?'checked':''}><span>Погоджуюсь, що Вадос передасть ці дані власнику шале для реєстрації й туристичного податку</span></label>
 <div class="obfoot" style="bottom:-20px"><p class="oberr" id="cierr"></p><button class="btn wide" data-a="ciSave" data-v="${uid}">Зберегти</button></div>`,'Дані для чекіну');
 later(()=>q('.sheet input[data-ci]')?.focus())}
function ciRead(uid){const o={},pv=U(uid).doc||{};o.arr=pv.arr||'20.02.2027';o.dep=pv.dep||'27.02.2027';document.querySelectorAll('.sheet [data-ci]').forEach(el=>{o[el.dataset.ci]=el.type==='checkbox'?el.checked:el.type==='date'?fromIso(el.value):el.value.trim()});o.last=o.last.toUpperCase();return o}
function ciCheck(o){const miss=CI_REQ.filter(([k])=>!o[k]).map(x=>x[1]);if(miss.length)return 'Заповни: '+miss.join(', ').toLowerCase();
 if(!parseD(o.dob))return 'Перевір дату народження';if(!parseD(o.arr)||!parseD(o.dep)||parseD(o.dep)<=parseD(o.arr))return 'Перевір дати заїзду й виїзду';
 if(/[а-яіїєґё]/i.test(o.last+o.first))return 'Ім’я й прізвище — латиницею, як у документі';if(/[а-яіїєґё]/i.test(o.nat+o.country+o.city+o.addr+o.pob))return 'Адресу, місто й країни пиши латиницею';if(!/^\S+@\S+\.\S+$/.test(o.email))return 'Схоже, в імейлі помилка';
 if(!o.ok)return 'Постав галочку згоди внизу';return ''}
function ciAdminBlock(){if(!sees('checkin'))return '';const us=S.users,done=us.filter(ciDone),miss=us.filter(u=>!ciDone(u));
 return `<section class="ag"><h3>Дані для чекіну</h3><div class="rdbar"><i style="width:${Math.round(done.length/us.length*100)}%"></i></div><p class="rdn">${miss.length?`Заповнили ${done.length} з ${us.length}`:'Заповнили всі ✓'}</p>
 ${miss.length?`<div class="unr">${miss.map(u=>`<span title="${esc(u.name)}">${u.ava}</span>`).join('')}<small>ще не заповнили</small></div>`:''}
 <div class="btns"><button class="btn" data-a="ciPdf" ${done.length?'':'disabled'}>Завантажити PDF для власника</button><button class="btn ghost" data-a="ciList">Переглянути</button></div><p class="note" id="cimsg">У PDF: список гостей, дані для туристичного податку і бланк на кожного з місцем для підпису.</p></section>`}
function ciListSheet(){const rows=S.users.map(u=>{const d=u.doc;return `<details class="cil"><summary><span class="av">${u.ava}</span><span><b>${esc(u.name)}</b><small>${ciDone(u)?esc(d.last+' '+d.first)+' · '+esc(d.nat):'ще не заповнено'}</small></span><em class="${ciDone(u)?'ok':''}">${ciDone(u)?'✓':'—'}</em></summary>${ciDone(u)?`<dl class="facts">${[['Народження',d.dob+', '+d.pob],['Документ',(d.dnum?d.dtype+' '+d.dnum:'—')],['Адреса',[d.addr,d.zip,d.city,d.country].filter(Boolean).join(', ')],['Контакти',d.phone+' · '+d.email],['Дати',d.arr+' → '+d.dep+' ('+nightsOf(d)+' ноч.)'],['Вік на заїзд',ageAt(d.dob,d.arr)+(ageAt(d.dob,d.arr)<18?' · без податку':'')]].map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`:''}</details>`}).join('');
 sheet(`<div class="ah"><h2>Дані гостей</h2><button class="x shx" data-a="close" aria-label="Закрити">✕</button></div><p class="note">Бачиш тільки ти як адмін</p>${rows}`,'Дані гостей')}
let pdfLib=null;
function loadPdfLib(){if(pdfLib)return pdfLib;pdfLib=new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';sc.onload=()=>res(window.jspdf.jsPDF);sc.onerror=()=>{pdfLib=null;rej(new Error('lib'))};document.head.append(sc)});return pdfLib}
const b64=buf=>{let s='';const a=new Uint8Array(buf);for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)};
async function buildPdf(){const jsPDF=await loadPdfLib();const[r,b]=await Promise.all(['assets/fonts/inter-400.ttf','assets/fonts/inter-700.ttf'].map(f=>fetch(f).then(x=>{if(!x.ok)throw new Error('font');return x.arrayBuffer()})));
 const doc=new jsPDF({unit:'mm',format:'a4'});doc.addFileToVFS('i4.ttf',b64(r));doc.addFont('i4.ttf','Inter','normal');doc.addFileToVFS('i7.ttf',b64(b));doc.addFont('i7.ttf','Inter','bold');
 const G=S.users.filter(ciDone).map(u=>u.doc),W=210,M=16;let y=0;const navy=[31,53,80],grey=[110,120,135];
 const T=(t,x,yy,o={})=>{doc.setFont('Inter',o.b?'bold':'normal');doc.setFontSize(o.s||10);doc.setTextColor(...(o.c||[20,36,58]));doc.text(String(t),x,yy,o.a?{align:o.a,maxWidth:o.w}:{maxWidth:o.w})};
 doc.setFillColor(...navy);doc.rect(0,0,W,30,'F');T('Chalet le Suay · Servoz',M,13,{b:1,s:16,c:[255,255,255]});T('Liste des voyageurs / Guest list',M,21,{s:10,c:[220,230,240]});T('20.02.2027 → 27.02.2027',W-M,13,{b:1,s:11,c:[255,255,255],a:'right'});
 const ad=G.filter(d=>ageAt(d.dob,d.arr)>=18),mi=G.length-ad.length,an=ad.reduce((a,d)=>a+nightsOf(d),0);
 y=42;T('Taxe de séjour / Tourist tax',M,y,{b:1,s:12});y+=7;
 [['Voyageurs / Guests',G.length],['Adultes 18+ / Adults',ad.length],['Mineurs (exonérés) / Minors (exempt)',mi],['Nuitées adultes / Adult-nights',an]].forEach(([l,v],i)=>{const x=M+i*44.5;doc.setFillColor(237,243,249);doc.roundedRect(x,y,42,17,2,2,'F');T(l,x+3,y+5.5,{s:6.5,c:grey,w:37});T(v,x+3,y+14,{b:1,s:13})});
 y+=27;T('Voyageurs / Guests',M,y,{b:1,s:12});y+=5;
 const cols=[['#',8],['Nom / Surname',34],['Prénoms / First names',36],['Naissance / Birth',24],['Nationalité',30],['Document',28],['Séjour / Stay',18]];
 doc.setFillColor(...navy);doc.rect(M,y,W-2*M,7,'F');let x=M+2;cols.forEach(([h,w])=>{T(h,x,y+4.8,{b:1,s:6.5,c:[255,255,255],w:w-2});x+=w});y+=7;
 G.forEach((d,i)=>{if(i%2){doc.setFillColor(245,248,251);doc.rect(M,y,W-2*M,7,'F')}x=M+2;[i+1,d.last,d.first,d.dob,d.nat,d.dnum?(d.dtype==='ID-картка'?'ID ':'P ')+d.dnum:'—',nightsOf(d)+' n.'].forEach((v,j)=>{T(v,x,y+4.8,{s:7.5,w:cols[j][1]-2});x+=cols[j][1]});y+=7});
 y+=4;T('Chaque voyageur étranger remplit une fiche individuelle (CESEDA, art. R814-1). Les fiches suivent, à signer à l’arrivée.',M,y,{s:7,c:grey,w:W-2*M});
 const card=(d,top)=>{doc.setDrawColor(211,223,235);doc.setLineWidth(.4);doc.roundedRect(M,top,W-2*M,118,3,3,'S');doc.setFillColor(237,243,249);doc.roundedRect(M,top,W-2*M,13,3,3,'F');doc.rect(M,top+8,W-2*M,5,'F');
  T('FICHE INDIVIDUELLE DE POLICE',M+5,top+6,{b:1,s:7,c:grey});T(d.last+' '+d.first,M+5,top+11,{b:1,s:12});
  const F=[['Nom / Surname',d.last],['Prénoms / First names',d.first],['Date de naissance / Date of birth',d.dob],['Lieu de naissance / Place of birth',d.pob],['Nationalité / Nationality',d.nat],['Pièce d’identité / ID document',d.dnum?d.dtype.replace('Паспорт','Passeport / Passport').replace('ID-картка','Carte d’identité / ID card')+' № '+d.dnum:'—'],['Domicile habituel / Home address',[d.addr,[d.zip,d.city].filter(Boolean).join(' '),d.country].filter(Boolean).join(', ')],['Téléphone mobile / Mobile phone',d.phone],['E-mail',d.email],['Arrivée / Arrival',d.arr],['Départ prévu / Departure',d.dep]];
  let yy=top+20;F.forEach(([l,v])=>{T(l,M+5,yy,{s:6.5,c:grey});T(v||'—',M+62,yy,{s:9,w:W-2*M-67});yy+=8});
  doc.setDrawColor(150,160,175);doc.line(M+62,top+112,M+130,top+112);T('Signature',M+5,top+112,{s:6.5,c:grey})};
 G.forEach((d,i)=>{if(i%2===0){doc.addPage()}card(d,i%2===0?16:146)});
 const n=doc.getNumberOfPages();for(let p=1;p<=n;p++){doc.setPage(p);T(`Chalet le Suay · ${p}/${n}`,W-M,290,{s:7,c:grey,a:'right'})}
 return doc.output('blob')}

let ob={},OBOPEN=false;
const OBP={who:1,ride:2,food:3,room:4,done:5};
const rch=(n,opts,v,idx)=>`<div class="ch">${opts.map((o,i)=>{const val=idx?i:o;return `<label><input type="radio" name="o-${n}" value="${esc(val)}" ${v!==undefined&&v!==''&&String(v)===String(val)?'checked':''}><span>${esc(o)}</span></label>`}).join('')}</div>`;
const oget=n=>document.querySelector(`#ob input[name="o-${n}"]:checked`)?.value;
function obTop(){const i=OBP[ob.step]||0,tot=on('rooms')?4:3;if(!i)return '';return `<div class="obtop">${i<5&&(DEMO||i>1)?`<button class="obback" data-a="obBack" aria-label="Назад">${BACKI}</button>`:'<span></span>'}<div class="steps">${Array.from({length:tot},(_,k)=>`<i class="${k+1<=i?'on':''}"></i>`).join('')}</div><span class="obn">${i<5?i+' з '+tot:''}</span></div>`}
let LINKED=false; // відкрито посилання з листа, але ще не знаємо імейла
const authErr=e=>({'auth/quota-exceeded':'Листи на сьогодні скінчилися. Увійди через Google або спробуй завтра','auth/too-many-requests':'Забагато спроб. Зачекай трохи або увійди через Google','auth/network-request-failed':'Немає інтернету. Спробуй ще раз',
 'auth/bad-link':'Це не посилання для входу. Скопіюй його з листа','auth/argument-error':'Перевір імейл','auth/invalid-email':'Лист надіслали на інший імейл. Введи саме його',
 'auth/invalid-action-code':'Це посилання вже використане або застаріле. Надішли новий лист','auth/expired-action-code':'Це посилання застаріле. Надішли новий лист','auth/user-disabled':'Цей вхід вимкнено. Напиши Вадосу'}[e?.code]||'Не вдалось увійти: '+(e?.code||e?.message));
const GBTN='<button class="btn g" data-a="obGo" data-v="google"><b style="color:#4285f4">G</b> Увійти через Google</button>';
const obErr=t=>`<p class="oberr" id="oberr">${t||''}</p>`;
function onboard(){let o=$('ob');if(!o){o=document.createElement('div');o.className='ob';o.id='ob';$('app').append(o)}OBOPEN=true;
 const st=ob.step,nx=(l,v)=>`<div class="obfoot"><p class="oberr" id="oberr"></p><button class="btn wide" data-a="obNext" data-v="${v}">${l}</button></div>`;let h='';
 if(st==='hi'){const[d]=cdParts();h=`<div class="hero"><img src="assets/img/logo-full.png" alt="Покатоси від Вадоса" width="87" height="96"><div><h1>Шамоні 2027</h1><p>20–27 лютого · через ${d} ${pl(d,'день','дні','днів')}</p></div></div>
  <p class="inv"><span>🪿</span>Вадос кличе тебе на покатухи!</p>
  <ul class="obl"><li><b>🏔️</b>Вся інфа про траси й хату</li><li><b>🚿</b>Забукай собі слот на душ</li><li><b>🗳</b>Проголосуй за вечерю</li></ul>
  <div class="btns" style="flex-direction:column;margin-top:20px">${GBTN}<button class="btn ghost" data-a="obGo" data-v="mail">Увійти через імейл</button></div>
  ${DEMO?'<p class="note" style="text-align:center;margin-top:16px">Демо-режим: нічого нікуди не надсилається</p>':''}`}
 if(st==='noinv')h=`<div class="hero"><img src="assets/img/logo-full.png" alt="Покатоси від Вадоса" width="87" height="96"><div><h1>Шамоні 2027</h1><p>20–27 лютого</p></div></div><h2>Потрібне запрошення</h2><p class="note">Твій вхід: ${esc(AUTH?.email||'')}. Апка тільки для учасників поїздки: попроси у Вадоса посилання-запрошення і встав його сюди.</p><label class="f"><span>Посилання-запрошення</span><input class="in" id="o-inv" autocomplete="off" placeholder="https://…"></label><p class="oberr" id="oberr"></p><div class="btns" style="flex-direction:column"><button class="btn" data-a="obNext" data-v="inv">Далі</button><button class="btn ghost" data-a="logout">Увійти іншим акаунтом</button></div>`;
 if(st==='sent')h=`<div class="obtop"><button class="obback" data-a="obGo" data-v="mail" aria-label="Назад">${BACKI}</button></div><h2>Перевір пошту 📬</h2><p class="note">Лист для ${esc(ob.email)}. Може потрапити в «Спам».</p>
  ${ICON?'<ol class="obhow"><li>Тапни посилання в листі</li><li>Там тапни «Скопіювати вхід»</li><li>Повернись сюди й тапни «Вставити»</li></ol>':'<p class="note">Тапни посилання в листі. Якщо лист на іншому пристрої, скопіюй посилання і встав тут.</p>'}
  <label class="f"><span>Посилання для входу</span><input class="in" id="o-link" autocomplete="off" placeholder="https://…"></label>${nx('Вставити й увійти','link')}`;
 if(st==='confirm')h=`<h2>Підтверди імейл</h2><p class="note">Введи той, на який прийшов лист</p>
  <label class="f"><span>Імейл</span><input class="in" type="email" id="o-mail" autocomplete="email" placeholder="name@gmail.com" value="${esc(ob.email||'')}"></label>${nx('Увійти','confirm')}<button class="btn ghost wide" style="margin-top:10px" data-a="obGo" data-v="hi">Увійти інакше</button>`;
 if(st==='copy')h=`<div class="hero"><img src="assets/img/logo-full.png" alt="Покатоси від Вадоса" width="87" height="96"><div><h1>Шамоні 2027</h1><p>20–27 лютого</p></div></div><h2>${ob.copied?'Скопійовано ✓':'Лишився один крок'}</h2><p class="note">${ob.copied?'Відкрий іконку «Шамоні 2027» на головному екрані й тапни «Вставити й увійти».':'Скопіюй вхід і встав його в іконці на головному екрані.'}</p>
  <div class="btns" style="flex-direction:column;margin-top:20px"><button class="btn" data-a="obCopy">Скопіювати вхід</button><button class="btn ghost" data-a="obHere">Увійти тут, у браузері</button></div>`;
 if(st==='mail')h=`<div class="obtop"><button class="obback" data-a="obGo" data-v="hi" aria-label="Назад">${BACKI}</button></div><h2>Твій імейл</h2><p class="note">Надішлемо посилання для входу, без паролів</p>
  <label class="f"><span>Імейл</span><input class="in" type="email" id="o-mail" autocomplete="email" placeholder="name@gmail.com" value="${esc(ob.email||'')}"></label>${nx('Надіслати посилання','mail')}<div id="o-alt" class="btns" style="flex-direction:column;margin-top:10px" hidden>${GBTN}</div>`;
 if(st==='code')h=`<div class="obtop"><button class="obback" data-a="obGo" data-v="mail" aria-label="Назад">${BACKI}</button></div><h2>Введи код</h2><p class="note">Ми надіслали 4 цифри на ${esc(ob.email)}. У тесті підійде будь-який код.</p>
  <input class="in code" id="o-code" inputmode="numeric" maxlength="4" autocomplete="one-time-code" placeholder="••••">${nx('Увійти','code')}`;
 if(st==='who'){const cur=ob.ava||freeAv();h=`${obTop()}<h2>Як тебе звати в групі?</h2>
  <label class="f"><span>Ім’я або нік</span><input class="in" id="o-name" maxlength="20" placeholder="Наприклад, Оля" value="${esc(ob.name||'')}"></label>
  <div class="f"><span>Обери свою тваринку</span>${avPick(cur,'oava',me())}</div>${nx('Далі','who')}`}
 if(st==='ride'){const s=ob.s||{};h=`${obTop()}<h2>Як катаєш?</h2><p class="note">Щоб підібрати курорти, прокат та інструктора</p>
  <div class="f"><span>Рівень</span>${rch('lvl',LV,s.lvl,1)}</div>
  <div class="f"><span>Лижі чи борд</span>${rch('gear',['Лижі','Борд'],s.gear)}</div>
  <div class="f"><span>Прокат спорядження (+150 €)</span>${rch('rent',['Потрібен','Своє'],s.rent)}</div>
  <div class="f"><span>Потрібен інструктор?</span>${rch('instr',['Так','Ні','Подумаю'],s.instr)}</div>${nx('Далі','ride')}`}
 if(st==='food'){const s=ob.s||{};h=`${obTop()}<h2>Їжа й вечори</h2><p class="note">Інші не бачать твоїх відповідей — лише Вадос, для закупок</p>
  <div class="f"><span>Харчування</span>${rch('food',['Їм усе','Вегетаріанське','Веган','Інше'],s.food)}</div>
  <label class="f"><span>Алергії, непереносимості</span><input class="in" id="o-allergy" value="${esc(s.allergy||'')}" placeholder="Якщо нема — пропусти"></label>
  ${multi('brk','Що любиш на сніданок?',BRK,s.brk)}${multi('din','Які вечері хочеш удома?',DIN,s.din)}<p class="note" style="margin-top:6px">З найпопулярніших вечер потім і голосуватимемо</p>
  <div class="f"><span>Підеш у сауну?</span><small class="note" style="margin:0">Не голі, в купальниках 😅</small>${rch('sauna',['Так','Ні','Подумаю'],s.sauna)}</div>${nx(on('rooms')?'Далі':'Завершити','food')}`}
 if(st==='room')h=`${obTop()}<h2>Де житимеш?</h2><p class="note">Обери кімнату з вільним місцем. Потім можна змінити на вкладці «Хата».</p>
  <div class="obrooms">${S.rooms.map((r,i)=>{const fr=r.cap-r.ppl.length;return `<button class="obroom" data-a="obRoom" data-v="${i}" aria-pressed="${ob.room===i}" ${fr>0?'':'disabled'}><span class="rn"><b>${esc(r.n)}</b>${r.sh?'<em class="shw">з душовою</em>':''}</span><small>${esc(r.beds)}</small><span class="rp">${r.ppl.map(id=>`<i title="${esc(U(id).name)}">${U(id).ava}</i>`).join('')}${Array.from({length:Math.max(0,fr)},()=>'<i class="fs"></i>').join('')}</span><small>${fr>0?fr+' '+pl(fr,'вільне місце','вільні місця','вільних місць'):'Повна'}</small></button>`}).join('')}</div>
  <button class="btn ghost wide" style="margin-top:10px;border-style:dashed" data-a="obRoom" data-v="-1" aria-pressed="${ob.room===-1}">Вирішу пізніше</button>${nx('Завершити','room')}`;
 if(st==='done'){const u=U(ob.uid),r=S.rooms.find(x=>x.ppl.includes(ob.uid));h=`${obTop()}<div class="obdone"><div class="obava" id="obava">${u.ava}</div><h2>Ти в команді, ${esc(u.name)}!</h2>
  <p class="note">${esc(LV[u.s.lvl])} · ${esc(u.s.gear)}${r?' · '+esc(r.n):''}</p></div>
  <section class="obcard"><h3>Додай апку на головний екран</h3><div class="seg" style="margin:10px 0 0">${['iPhone','Android'].map(k=>`<button data-a="obOs" data-v="${k}" aria-pressed="${(ob.os||'iPhone')===k}">${k}</button>`).join('')}</div>
  <ol class="obhow">${(ob.os||'iPhone')==='iPhone'?'<li>Відкрий апку в Safari</li><li>Тапни «Поділитися» внизу</li><li>Обери «На початковий екран»</li>':'<li>Відкрий посилання в Chrome</li><li>Тапни ⋮ угорі праворуч</li><li>Обери «Додати на головний екран»</li>'}</ol></section>
  <p class="obfb"><b>💬</b><span>Не забудь дати Вадосу відгук, як пройшов процес — це важливо!</span></p>
  <div class="obfoot"><button class="btn wide" data-a="obEnter">Відкрити апку</button></div>`}
 o.innerHTML=h;o.scrollTop=0;navSync();later(()=>{const f=o.querySelector('input.in:not([type=checkbox])');if(f&&['mail','code','confirm'].includes(st))f.focus()})}
function obRead(){const st=ob.step,s=ob.s=ob.s||{},q=x=>document.querySelector('#ob '+x);
 if(st==='mail'||st==='confirm')ob.email=q('#o-mail').value.trim();
 if(st==='who'){ob.name=q('#o-name').value.trim();ob.ava=oget('ava')||q('input[name=oava]:checked')?.value}
 if(st==='ride'){const l=oget('lvl');s.lvl=l===undefined?'':+l;s.gear=oget('gear')||'';s.rent=oget('rent')||'';s.instr=oget('instr')||''}
 if(st==='food'){s.food=oget('food')||'';s.allergy=q('#o-allergy').value.trim();s.sauna=oget('sauna')||'';s.brk=[...document.querySelectorAll('#ob input[name="s-brk"]:checked')].map(x=>x.value);s.din=[...document.querySelectorAll('#ob input[name="s-din"]:checked')].map(x=>x.value)}}
function obFail(t){const e=$('oberr');if(e){e.textContent=t;pop(e)}}
function obNew(){const id=DEMO?'u'+(Date.now()%1e7):AUTH.uid;let u=S.users.find(x=>x.id===id);
 if(!u){u={id,name:ob.name,ava:ob.ava,email:DEMO?ob.email:AUTH?.email,adm:isA()||undefined,inv:DEMO?null:(localStorage.getItem('chamonix-inv')||null),s:sv('','','','','','','',[],[])};S.users.push(u)}
 else{u.name=ob.name;u.ava=ob.ava}
 if(DEMO){S.uid=id;if(S.role!=='user')S.role='user'}ob.uid=id;save()}
function obSurvey(){const u=U(ob.uid||me());Object.assign(u.s,{lvl:ob.s.lvl,gear:ob.s.gear,rent:ob.s.rent,instr:ob.s.instr,sauna:ob.s.sauna,food:ob.s.food,allergy:ob.s.allergy,brk:ob.s.brk||[],din:ob.s.din||[]});
 if(ob.room>=0){S.rooms.forEach(r=>r.ppl=r.ppl.filter(p=>p!==u.id));S.rooms[ob.room].ppl.push(u.id)}save()}

const A={
 addOpt:(n,t)=>{const f=t?.closest?.('.f')||document,i=f.querySelector('#add-'+n),v=i.value.trim();if(!v)return;const box=f.querySelector('#ch-'+n),ex=[...box.querySelectorAll('input')].find(x=>x.value.toLowerCase()===v.toLowerCase());if(ex)ex.checked=true;else box.insertAdjacentHTML('beforeend',mchip(n,v,true));i.value='';i.focus();liveSave(box);pop(box.lastElementChild?.querySelector('span'))},
 gsub:v=>{S.gsub=v;render();top0()},
 goTaste:()=>{A.goFood();requestAnimationFrame(()=>{const v=$('view'),t=$('taste');if(t)v.scrollTo({top:v.scrollTop+t.getBoundingClientRect().top-v.getBoundingClientRect().top-16,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})})},
 goFood:()=>{S.tab='group';S.gsub='food';S.page=null;render();top0()},
 vote:v=>{const d=D(S.today+1);if(!d?.poll)return;d.poll.votes[me()]=v;render()},
 pollStart:()=>pollSheet(S.today+1,0),
 pollEdit:()=>pollSheet(S.today+1,0),
 edPoll:()=>{edSync();pollSheet(ED.d,1)},
 plAdd:()=>{const i=$('pl-add'),v=i.value.trim();if(!v)return;const box=$('pl'),ex=[...box.querySelectorAll('input')].find(x=>x.value.toLowerCase()===v.toLowerCase());if(ex)ex.checked=true;else box.insertAdjacentHTML('afterbegin',plRow(v,true,0,false));i.value='';pop(box.firstElementChild)},
 plSave:v=>{const[dn,ed]=v.split('|'),opts=[...$('pl').querySelectorAll('input:checked')].map(x=>x.value),m=$('pl-msg');
  if(opts.length<2){m.textContent='Обери хоча б 2 страви';pop(m);return}if(opts.length>5){m.textContent='Максимум 5 страв';pop(m);return}
  const day=ed==='1'?ED:D(+dn),was=!!day.poll,votes=Object.fromEntries(Object.entries(day.poll?.votes||{}).filter(([,o])=>opts.includes(o)));day.poll={opts,votes};day.din='';closeSheet();render();toast(ed==='1'?'Варіанти збережуться разом із днем':was?'Варіанти оновлено':'Голосування запущено')},
 pollCity:()=>{const d=D(S.today+1),prev=JSON.stringify(d);d.poll=null;d.din='';render();toast('Завтра вечеря в місті',()=>Object.assign(d,JSON.parse(prev)))},
 pollClose:()=>{const d=D(S.today+1),pv=d.poll.votes,c=o=>Object.values(pv).filter(x=>x===o).length,w=[...d.poll.opts].sort((a,b)=>c(b)-c(a))[0],prev=JSON.stringify(d);d.din=w;d.poll=null;render();toast('Завтра: '+dish(w),()=>{Object.assign(d,JSON.parse(prev))})},
 alertRead:()=>{const al=S.alert;if(!al||(al.read||[]).includes(me()))return;al.read=[...(al.read||[]),me()];render();toast('Алерт прочитано')},
 slotLen:v=>{pendSh={len:+v,win:JSON.parse(JSON.stringify(S.shWin||{m:[420,540],e:[1080,1200]}))};shApply()},
 winApply:()=>{const g=k=>mins(normT(q(`[data-w=${k}]`)?.value||''));const w={m:[g('m0'),g('m1')],e:[g('e0'),g('e1')]},len=SLEN(),el=$('sl-warn');
  const bad=[w.m,w.e].some(([a,b])=>a>=9999||b>=9999||b-a<len)?'Перевір час: початок раніше кінця, хоча б один слот':w.m[1]>w.e[0]?'Ранок має закінчитись до вечора':'';
  if(bad){el.innerHTML=`<p>${bad}</p>`;pop(el);return}pendSh={len,win:w};shApply()},
 ciMe:()=>ciForm(me()),
 ciList:()=>ciListSheet(),
 ciSave:uid=>{const o=ciRead(uid),err=ciCheck(o),e=$('cierr');if(err){e.textContent=err;pop(e);return}o.at=Date.now();U(uid).doc=o;save();closeSheet();render();toast('Дані для чекіну збережено ✓');later(()=>burst(q('[data-a=ciMe]'),{...SNOW,n:10,spread:60}))},
 ciPdf:async(v,t)=>{const m=$('cimsg');t.disabled=true;const old=t.textContent;t.textContent='Готую PDF…';try{const blob=await buildPdf();window.__lastPdf=blob;const fn='Chalet le Suay - guests 20-27.02.2027.pdf',dl=await window.claude?.use?.('downloads');
  if(dl){await dl.save({filename:fn,data:blob});toast('PDF збережено');return}
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=fn;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);toast('PDF завантажено')}catch(e){m.textContent=e?.code==='declined'?'Завантаження скасовано':e?.message==='lib'||e?.message==='font'?'Не вдалось завантажити бібліотеку PDF, спробуй ще раз':'Не вдалось зберегти PDF: '+(e?.code||e?.message||'помилка')}finally{t.disabled=false;t.textContent=old}},
 slotGo:()=>shApply(true),
 slotNo:()=>{const w=$('sl-warn');if(w)w.innerHTML=''},
 reset:()=>{if(!DEMO)return;ED=null;closeSheet();BE.reset();toast('Демо-дані скинуто')},
 adminLinks:()=>adminSheet('links'),
 featOn:v=>A.featSet(v,true),
 featSet:(f,val,force)=>{if(!val&&!force&&on(f)&&featUse(f)){featWarn=f;paintFeats();return}featWarn=null;const prev={feat:{...S.feat},fresh:JSON.parse(JSON.stringify(S.fresh||{}))};S.feat={...S.feat,[f]:val};S.fresh=S.fresh||{};if(val)S.fresh[f]={at:Date.now(),seen:[me()]};else delete S.fresh[f];paintFeats();render();toast(val?FD(f)[2]+' — відкрито. Учасники побачать «Нове»':FD(f)[2]+' — приховано',()=>{S.feat=prev.feat;S.fresh=prev.fresh;paintFeats()})},
 featOff:f=>A.featSet(f,false,true),
 featWarnNo:()=>{featWarn=null;paintFeats()},
 openFeat:f=>{if(f==='checkin'){ciForm(me());return}const tab=FD(f)[4];if(f==='poll'){S.gsub='food'}if(f==='shower')S.hsub='shower';if(f==='rooms')S.hsub='house';S.tab=tab;S.page=null;render();top0()},
 tab:v=>{S.tab=v;S.page=null;ED=null;render();top0()},
 view:()=>{if(DEMO)S.role=isA()?'user':'admin';else if(AUTH?.admin)VIEW=!VIEW;else return;ED=null;if(S.page?.t==='day')S.page=null;closeSheet();render()},
 sel:v=>{S.sel=+v;render()},
 shDay:v=>{S.shDay=+v;render()},
 ses:v=>{S.shSes=v;render()},
 goShower:()=>{S.shDay=S.sel;S.tab='house';S.hsub='shower';render();top0()},
 hsub0:()=>{S.tab='house';S.hsub='house';render();top0()},
 hsub:v=>{S.hsub=v;render();top0()},
 theme:v=>{S.theme=v;applyTheme();render()},
 prefT:v=>{S.prefs=S.prefs||{};S.prefs[v]=!S.prefs[v];render()},
 mailEdit:()=>{const u=U(me());sheet(`<div class="ah"><h2>Змінити імейл</h2><button class="x shx" data-a="close" aria-label="Закрити">✕</button></div><p class="note">Надішлемо лист на новий імейл, щоб підтвердити</p><label class="f"><span>Новий імейл</span><input class="in" id="m-new" type="email" autocomplete="email" value="${esc(u.email||'')}"></label><p class="oberr" id="m-err"></p><div class="btns"><button class="btn" data-a="mailSave">Надіслати код</button></div>`,'Змінити імейл');later(()=>$('m-new')?.focus())},
 mailSave:async()=>{const v=$('m-new').value.trim();if(!/^\S+@\S+\.\S+$/.test(v)){$('m-err').textContent='Схоже, в імейлі помилка';pop($('m-err'));return}
  if(DEMO){U(me()).email=v;closeSheet();render();toast('Імейл змінено');return}
  try{await BE.changeEmail(v);closeSheet();toast('Надіслали лист на '+v+'. Підтверди — і імейл зміниться')}catch(e){$('m-err').textContent=e?.code==='auth/requires-recent-login'?'Вийди й увійди знову, потім спробуй ще раз':'Не вдалось: '+(e?.code||e?.message)}},
 logout:async()=>{if(DEMO){toast('У демо-режимі вийти не можна 🙂');return}await BE.signOut();location.reload()},
 openRes:(v,t)=>{LISTY=$('view').scrollTop;S.page={t:'res',id:v,from:t.dataset.f||'list'};render();top0()},
 back:()=>{const f=S.page?.from;S.page=null;S.tab=f==='day'?'today':'res';render();$('view').scrollTop=LISTY},
 toDay:v=>{S.sel=+v;S.page=null;S.tab='today';render();top0()},
 book:k=>{const[d,s]=k.split('-');const old=Object.keys(S.book).find(x=>x.startsWith(d+'-'+s+'-')&&S.book[x]===me());if(old)delete S.book[old];S.book[k]=me();const[, ,b,i]=k.split('-');render();toast((old?'Перенесено на ':'Заброньовано: ')+tm(SL[s].s+SLEN()*i)+' · '+S.baths[b],()=>{delete S.book[k];if(old)S.book[old]=me()})},
 unbook:k=>{delete S.book[k];render();toast('Слот скасовано',()=>{S.book[k]=me()})},
 assign:v=>{const[k,id]=v.split('|'),[d,s]=k.split('-'),prev={...S.book};if(id){const o=Object.keys(S.book).find(q=>q!==k&&q.startsWith(d+'-'+s+'-')&&S.book[q]===id);if(o)delete S.book[o];S.book[k]=id}else delete S.book[k];closeSheet();render();toast(id?U(id).name+' в душі о '+tm(SL[s].s+SLEN()*k.split('-')[3]):'Слот звільнено',()=>{S.book=prev})},
 roomAdd:v=>roomSheet(+v),
 roomPut:v=>{const[ri,id]=v.split('|'),prev=JSON.stringify(S.rooms),r=S.rooms[+ri];S.rooms.forEach(x=>x.ppl=x.ppl.filter(p=>p!==id));r.ppl.push(id);if(r.ppl.length>r.cap)r.cap=r.ppl.length;closeSheet();render();toast(U(id).name+' → '+r.n,()=>{S.rooms=JSON.parse(prev)})},
 unroom:v=>{const[ri,id]=v.split('.'),r=S.rooms[+ri],j=r.ppl.indexOf(id);r.ppl.splice(j,1);render();toast(U(id).name+' без спальні',()=>{r.ppl.splice(j,0,id)})},
 cap:v=>{const[ri,dl]=v.split('.'),r=S.rooms[+ri];r.cap=Math.max(1,r.ppl.length,r.cap+ +dl);render()},
 roomSh:v=>{S.rooms.forEach((x,i)=>x.sh=i===+v?!x.sh:false);render()},
 free:k=>{const u=S.book[k];delete S.book[k];render();toast('Звільнено слот: '+U(u).name,()=>{S.book[k]=u})},
 undo:()=>{undo&&undo();undo=null;document.querySelector('.toast')?.remove();render()},
 admin:adminSheet,close:closeSheet,
 alertSet:()=>{const t=$('a-text').value.trim();if(!t)return;if(alertEdit&&S.alert){const prev=S.alert.text;S.alert.text=t;alertEdit=false;paintAlert();render();toast('Алерт оновлено',()=>{S.alert.text=prev;paintAlert()})}else{S.alert={id:Date.now(),text:t,at:now(),read:[me()]};alertEdit=false;paintAlert();render();pop(q('.alert'),'drop');toast('Алерт надіслано всім')}},
 alertEdit:()=>{alertEdit=true;paintAlert();later(()=>{const t=$('a-text');t?.focus();t?.setSelectionRange(t.value.length,t.value.length)})},
 alertCancel:()=>{alertEdit=false;paintAlert()},
 alertOff:()=>{const prev=S.alert;S.alert=null;alertEdit=false;paintAlert();render();toast('Алерт знято',()=>{S.alert=prev;paintAlert()})},



 invite:()=>{INVO=S.tab;if(DEMO){$('inv').innerHTML=`<div class="card" style="margin:12px 0 0"><p style="margin:0 0 8px;overflow-wrap:anywhere;font-weight:700">${esc(invUrl('DEMO'))}</p><p class="note">У демо-режимі посилання несправжнє.</p></div>`;return}
  if(!S.inviteCode){const c=Array.from(crypto.getRandomValues(new Uint8Array(9)),b=>'abcdefghjkmnpqrstuvwxyz23456789'[b%31]).join('');BE.put('invites',c,{at:Date.now()}).then(()=>{S.inviteCode=c;save();A.invite()}).catch(fail);return}
  $('inv').innerHTML=`<div class="card" style="margin:12px 0 0"><p style="margin:0 0 8px;overflow-wrap:anywhere;font-weight:700">${esc(invUrl(S.inviteCode))}</p><div class="btns"><button class="btn" data-a="copy">Копіювати</button><button class="btn ghost" data-a="invNew">Новий код</button></div><p class="note">Кинь у чат поїздки. Хто відкриє, увійде через Google чи імейл і пройде анкету. «Новий код» вимикає старе посилання.</p></div>`},
 invNew:()=>{const old=S.inviteCode;S.inviteCode=null;save();if(old)BE.del('invites',old).catch(fail);A.invite()},
 promo:()=>{navigator.clipboard?.writeText(PROMO.code).then(()=>toast('Код скопійовано'),()=>toast('Код: '+PROMO.code))},
 copy:()=>{navigator.clipboard?.writeText(invUrl(S.inviteCode||'DEMO')).then(()=>toast('Скопійовано'),()=>toast('Не вдалось скопіювати'))},
 editDay:()=>{ED=JSON.parse(JSON.stringify(D(S.sel)));S.page={t:'day'};render();top0();edSync();ED0=JSON.stringify(ED)},
 edCancel:()=>{ED=null;S.page=null;render()},
 edAdd:v=>{edSync();ED[v].push({t:'',l:''});render();const ins=document.querySelectorAll(`#view [data-r^="${v}."][data-r$=".l"]`);ins[ins.length-1]?.focus()},
 edPre:v=>{edSync();const[t,l,k]=PRE[+v];ED.items.push(k?{t,l,k}:{t,l});render()},
 edDel:v=>{edSync();const[g,i]=v.split('.');ED[g].splice(+i,1);render()},
 edSave:()=>{edSync();const clean=a=>sortT(a.filter(x=>x.l.trim()).map(x=>({...x,l:x.l.trim()})));ED.items=clean(ED.items);ED.eve=clean(ED.eve);ED.title=ED.title.trim();if(ED.din==='__poll'){if(!ED.poll){const planned=S.days.filter(x=>x.d!==ED.d).map(x=>x.din).filter(Boolean),c=o=>S.users.filter(u=>(u.s.din||[]).includes(o)).length;ED.poll={opts:pool('din',DIN).filter(o=>!planned.includes(o)).sort((a,b)=>c(b)-c(a)).slice(0,3),votes:{}}}ED.din=''}else ED.poll=null;if(ED.din==='__none')ED.din=null;if(ED.dinX&&ED.dinX.trim()){ED.din=ED.dinX.trim();ED.poll=null}delete ED.dinX;ED.dinT=normT(ED.dinT);ED.note=ED.note.trim();S.days[S.days.findIndex(x=>x.d===ED.d)]=ED;ED=null;S.page=null;S.tab='today';render();top0();toast('День збережено')},
 map:(v,t)=>viewer(v||'assets/img/valley.jpg',t?.dataset.t||'Мапа трас',200),
 zoom:v=>{const i=$('mimg');i.style.width=Math.min(500,Math.max(innerWidth>=720?30:100,parseInt(i.style.width)+v*(innerWidth>=720?25:50)))+'%'},
 unmap:()=>$('viewer')?.remove(),
 lvl:v=>{const r=S.res[+v];r.lvl=(r.lvl+1)%5;render()},
 tagT:v=>{const p=v.split('.');const u=RI(p[0]+'.'+p[1]),t=p[2];u.tags=u.tags||[];u.tags=u.tags.includes(t)?u.tags.filter(x=>x!==t):[...u.tags,t];render()},
 photo:v=>viewer(GAL[+v][0],GAL[+v][1],100),
 gal:v=>{const g=$('gal');g.scrollBy({left:+v*g.clientWidth*.84,behavior:'smooth'})},
 runCol:v=>{const u=RI(v),o=[['g'],['b'],['r'],['k'],['r','b']],i=o.findIndex(c=>c.join()===u.c.join());u.c=o[(i+1)%o.length];render()},
 runLift:v=>{const u=RI(v);u.lift=u.lift?0:1;render()},
 runDel:v=>{const[a,b]=v.split('.').map(Number);const old=S.res[a].runs.splice(b,1)[0];render();toast('Трасу видалено',()=>S.res[a].runs.splice(b,0,old))},
 addRun:v=>{S.res[+v].runs.push({c:['b'],n:'Нова траса',t:'Опис траси',tags:[]});render()},
 addFood:v=>{S.res[+v].food.push({n:'Нове місце',t:'Чим класне'});render()},
 resLink:v=>{S.res[+v].map=$('r-map').value.trim();render();toast('Посилання збережено')},
 editMe:()=>{const u=U(me());sheet(`<h2>Мій профіль</h2><label class="f"><span>Юзернейм</span><input class="in" id="p-name" value="${esc(u.name)}" maxlength="20"></label><div class="f"><span>Аватарка</span>${avPick(u.ava,'ava',u.id)}</div>${survey(u.s)}<div class="btns" style="margin-top:18px"><button class="btn" data-a="meSave">Зберегти</button><button class="btn ghost" data-a="close">Скасувати</button></div>`)},
 meSave:()=>{const u=U(me()),sc=$('scrim');u.name=$('p-name').value.trim()||u.name;u.ava=sc.querySelector('input[name=ava]:checked')?.value||u.ava;{const ns=readSurvey(sc);ns.brk=u.s.brk;ns.din=u.s.din;u.s=ns}closeSheet();render();toast('Профіль збережено')},
 onboard:()=>{ob={step:'hi',s:{}};OBOPEN=true;onboard()},
 obGo:async v=>{if(v==='google'){if(DEMO){ob.email='tester@gmail.com';ob.via='google';ob.step='who';onboard();return}try{await BE.signInGoogle()}catch(e){toast(/popup-blocked|not-supported/.test(e?.code)?'Вікно Google не відкрилось. Спробуй через імейл':authErr(e))}return}if(v==='hi')LINKED=false;if(v==='mail')ob.via='mail';if(ICON)localStorage.removeItem(MAILK);ob.step=v;onboard()},
 obCopy:()=>navigator.clipboard.writeText(location.href).then(()=>{ob.copied=true;onboard()},()=>toast('Не вдалось скопіювати')),
 obHere:()=>{const u=new URL(location.href);u.searchParams.delete('app');location.replace(u.href)},
 obBack:()=>{obRead();const o=['who','ride','food','room'],i=o.indexOf(ob.step);if(i<=0&&!DEMO)return;ob.step=i>0?o[i-1]:'hi';onboard()},
 obRoom:v=>{ob.room=+v;const b=[...document.querySelectorAll('#ob [data-a=obRoom]')];b.forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===v));pop(b.find(x=>x.dataset.v===v));obFail('')},
 obOs:v=>{ob.os=v;const y=$('ob').scrollTop;onboard();$('ob').scrollTop=y},
 obFb:()=>{const t=$('o-fb').value.trim();if(!t){$('o-fb').focus();return}navigator.clipboard?.writeText('Відгук про апку від '+ob.name+': '+t).then(()=>toast('Скопійовано — кидай Вадосу в Telegram'),()=>toast('Не вдалось скопіювати, виділи текст вручну'))},
 obEnter:()=>{$('ob')?.remove();OBOPEN=false;S.tab='today';S.page=null;render();top0();toast('Ласкаво просимо, '+U(ob.uid).name+'!')},
 obNext:async(v,t)=>{obRead();
  if(v==='mail'){if(!/^\S+@\S+\.\S+$/.test(ob.email||''))return obFail('Схоже, в імейлі помилка');if(DEMO){ob.step='who';onboard();return}
   t.disabled=true;try{await BE.sendLink(ob.email);ob.step='sent'}catch(e){t.disabled=false;if(/quota|too-many/.test(e?.code)){$('o-alt').hidden=false;t.classList.add('ghost')}return obFail(authErr(e))}}
  else if(v==='confirm'){if(!/^\S+@\S+\.\S+$/.test(ob.email||''))return obFail('Схоже, в імейлі помилка');t.disabled=true;try{await BE.signInPasted(ob.email);LINKED=false}catch(e){t.disabled=false;obFail(authErr(e))}return}
  else if(v==='link'){const i=$('o-link');if(!i.value.trim())try{i.value=await navigator.clipboard.readText()}catch(e){i.focus();return obFail('Встав посилання в поле і тапни ще раз')}
   t.disabled=true;try{await BE.signInPasted(ob.email,i.value)}catch(e){t.disabled=false;i.value='';obFail(authErr(e))}return}
  else if(v==='inv'){const x=$('o-inv').value.trim(),c=x.match(/[?&]i=([a-z0-9]+)/i)?.[1]||(/^[a-z0-9]{9}$/.test(x)?x:'');if(!c)return obFail('Це не схоже на посилання-запрошення');localStorage.setItem('chamonix-inv',c);gate();return}
  else if(v==='who'){if(!ob.name)return obFail('Напиши, як тебе звати');if(!ob.ava)return obFail('Обери тваринку');if(!DEMO&&!isA()&&!localStorage.getItem('chamonix-inv'))return obFail('Потрібне посилання-запрошення від Вадоса');obNew();ob.step='ride'}
  else if(v==='ride'){if(ob.s.lvl===undefined||ob.s.lvl==='')return obFail('Обери свій рівень');if(!ob.s.gear)return obFail('Лижі чи борд?');obSurvey();ob.step='food'}
  else if(v==='food'){obSurvey();if(!on('rooms')){ob.step='done';onboard();later(()=>{const a=$('obava');pop(a,'hop');burst(a,{...SNOW,n:18,spread:90})});return}ob.step='room'}
  else if(v==='room'){if(ob.room===undefined)return obFail('Обери кімнату або «Вирішу пізніше»');obSurvey();ob.step='done';onboard();later(()=>{const a=$('obava');pop(a,'hop');burst(a,{...SNOW,n:18,spread:90})});return}
  onboard()},
};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const later=fn=>requestAnimationFrame(()=>requestAnimationFrame(fn));
const q=sel=>document.querySelector(sel);
function pop(el,c='pop'){if(!el)return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c);el.addEventListener('animationend',()=>el.classList.remove(c),{once:true})}
function burst(el,o={}){if(RM||!el)return;const{n=10,chars=['●'],colors=['var(--st)'],size=10,spread=50,up=false}=o,a=$('app').getBoundingClientRect(),r=el.getBoundingClientRect();
 for(let i=0;i<n;i++){const p=document.createElement('span');p.className='ptc';p.textContent=chars[i%chars.length];p.style.cssText=`left:${r.left-a.left+r.width/2}px;top:${r.top-a.top+r.height/2}px;color:${colors[i%colors.length]};font-size:${size*(.7+Math.random()*.6)}px`;$('app').append(p);
  const ang=up?-Math.PI/2+(Math.random()-.5)*2.2:Math.random()*Math.PI*2,d=spread*(.55+Math.random()*.6),dx=Math.cos(ang)*d,dy=Math.sin(ang)*d;
  p.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:1},{transform:`translate(calc(-50% + ${dx*.7}px),calc(-50% + ${dy*.7}px)) scale(1.1)`,opacity:1,offset:.55},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy+(up?24:10)}px)) scale(.8) rotate(${(Math.random()-.5)*120}deg)`,opacity:0}],{duration:700+Math.random()*350,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>p.remove()}}
const DROPS={n:10,chars:['●'],colors:['#5aa7e8','#9fd0ff','#3f73a3'],size:9,spread:48,up:true};
const SNOW={n:14,chars:['❄','❅','❆'],colors:['#5aa7e8','#3f73a3','#8cc4f5'],size:16,spread:76};
function stagger(){if(RM)return;document.querySelectorAll('#view .tl li,#view .eve>div').forEach((e,i)=>{e.style.animationDelay=i*45+'ms';e.classList.add('stag')})}
const wrap=(k,fn)=>{const o=A[k];A[k]=(v,t)=>{o(v,t);later(()=>fn(v,t))}};
wrap('book',k=>{const el=q(`.slot[data-k="${k}"]`);pop(el);burst(el,DROPS)});
wrap('assign',v=>{const el=q(`.slot[data-k="${v.split('|')[0]}"]`);pop(el);if(v.split('|')[1])burst(el,DROPS)});
wrap('meSave',()=>{const el=q('.pc.me .ava');pop(el,'hop');burst(el,SNOW)});
wrap('roomPut',v=>{const id=v.split('|')[1],el=[...document.querySelectorAll('.oc')].find(b=>(b.dataset.v||'').endsWith('.'+id));pop(el);burst(el,{...SNOW,n:8,spread:44,size:11})});
wrap('alertSet',()=>pop(q('.alert'),'drop'));
['sel','toDay','shDay'].forEach(k=>wrap(k,()=>{stagger();pop(q('.strip [aria-pressed=true]'))}));
wrap('vote',v=>{const el=[...document.querySelectorAll('.opt')].find(b=>b.dataset.v===v);pop(el);burst(el,{n:10,chars:[emo(v)],colors:['#fff'],size:16,spread:60,up:true})});
wrap('pollClose',()=>{const el=q('.poll .big');pop(el,'hop');burst(el,{n:14,chars:['✦','●','❄'],colors:['#fff','#9fd0ff','#ff6a3d'],size:13,spread:80})});
wrap('gsub',()=>pop(q('.seg [aria-pressed=true]')));
wrap('ses',()=>pop(q('.seg [aria-pressed=true]')));
wrap('edSave',()=>{stagger();burst(q('.dayhead h2'),{n:12,chars:['✦','●'],colors:['#5aa7e8','#ff6a3d','#2e9e4f'],size:11,spread:70})});
wrap('tab',v=>pop(q(`.tabs [data-v="${v}"] svg`),'bump'));
wrap('view',()=>pop($('vw')));
document.addEventListener('change',e=>{const t=e.target;if(t.dataset?.pref){S.prefs=S.prefs||{};S.prefs[t.dataset.pref]=t.checked;save();toast(t.checked?'Увімкнено':'Вимкнено');return}if(t.dataset?.feat){const f=t.dataset.feat;if(!t.checked&&featUse(f)){t.checked=true;featWarn=f;paintFeats();return}A.featSet(f,t.checked);return}
 if(t.dataset?.link){const k=t.dataset.link,L=LINKS.find(x=>x[0]===k),v=t.value.trim(),m=$('lm-'+k);if(!v){S[k]='';save();m.textContent='Поки не додано — учасники кнопку не бачать';m.className='lmsg';render();return}if(!L[2].test(v)){m.textContent=L[4];m.className='lmsg bad';pop(m);return}S[k]=v;save();m.textContent='✓ Збережено';m.className='lmsg ok';pop(m);render();return}if(t.matches('.ch input,.avs input')&&t.checked)pop(t.nextElementSibling);if(t.matches('[data-live] .ch input'))liveSave(t)});
let prs=null;
document.addEventListener('pointerdown',e=>{const t=e.target.closest('.slot[data-k]');if(t&&isA()){prs=t;t.classList.add('pressing')}});
['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,()=>{prs?.classList.remove('pressing');prs=null}));
document.addEventListener('pointermove',e=>{if(prs&&!lpT){prs.classList.remove('pressing');prs=null}});
let lpT=null,lpOn=false,lpX=0,lpY=0;
document.addEventListener('pointerdown',e=>{lpOn=false;const t=e.target.closest('.slot[data-k]');if(!t||!isA())return;lpX=e.clientX;lpY=e.clientY;clearTimeout(lpT);lpT=setTimeout(()=>{lpOn=true;try{navigator.vibrate?.(15)}catch(_){}assignSheet(t.dataset.k)},500)});
document.addEventListener('pointermove',e=>{if(lpT&&Math.hypot(e.clientX-lpX,e.clientY-lpY)>10){clearTimeout(lpT);lpT=null}});
['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,()=>{clearTimeout(lpT);lpT=null}));
document.addEventListener('pointerdown',e=>{const h=e.target.closest('.grip');if(!h||e.button||DG)return;e.preventDefault();document.activeElement?.blur?.();
 const row=h.closest('.erow'),l=row.parentElement,rows=[...l.children],i=+h.dataset.grip;if(rows.length<2)return;h.setPointerCapture?.(e.pointerId);
 DG={g:l.dataset.g,i,j:i,rows,tops:rows.map(r=>r.offsetTop),y:e.clientY,y0:e.clientY,s0:$('view').scrollTop,id:e.pointerId};row.classList.add('drag');l.classList.add('dragging');try{if(S.prefs?.vib!==false)navigator.vibrate?.(15)}catch(_){}requestAnimationFrame(dgTick)});
document.addEventListener('pointermove',e=>{if(DG&&e.pointerId===DG.id){DG.y=e.clientY;dgMove()}});
document.addEventListener('pointerup',e=>{if(DG&&e.pointerId===DG.id)dgEnd(true)});
document.addEventListener('pointercancel',e=>{if(DG&&e.pointerId===DG.id)dgEnd(false)});
document.addEventListener('keydown',e=>{const h=e.target.closest?.('.grip');if(!h||(e.key!=='ArrowUp'&&e.key!=='ArrowDown'))return;e.preventDefault();const g=h.closest('.elist').dataset.g,i=+h.dataset.grip,j=i+(e.key==='ArrowUp'?-1:1);if(j<0||j>=ED[g].length)return;edMove(g,i,j);document.querySelector(`#view [data-g="${g}"] [data-grip="${j}"]`)?.focus()});
document.addEventListener('contextmenu',e=>{if(e.target.closest('.grip'))e.preventDefault()});
document.addEventListener('contextmenu',e=>{if(isA()&&e.target.closest('.slot[data-k]'))e.preventDefault()});
document.addEventListener('click',e=>{if(lpOn){lpOn=false;e.preventDefault();return}if(e.target.closest('[contenteditable=true]'))return;const t=e.target.closest('[data-a]');if(t){A[t.dataset.a]?.(t.dataset.v,t);return}if(e.target.id==='scrim')closeSheet()});
document.addEventListener('focusin',e=>{const el=e.target;if(el.dataset?.ph){el.textContent='';el.classList.remove('ph');delete el.dataset.ph}});
document.addEventListener('focusout',e=>{const el=e.target,k=el.dataset?.k;if(k&&isA()&&el.isContentEditable&&!el.dataset.ph){let v=el.innerText.trim();if(k.startsWith('baths.')){v=v.slice(0,16)||('Ванна '+(+k.split('.')[1]+1));el.textContent=v}setPath(k,v)}});
document.addEventListener('input',e=>{if(e.target.id==='a-text'){const n=e.target.value.length;$('a-cnt').textContent=n+'/140';$('a-send').disabled=!e.target.value.trim()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset?.pladd){e.preventDefault();A.plAdd();return}if(e.key==='Enter'&&e.target.dataset?.add){e.preventDefault();A.addOpt(e.target.dataset.add,e.target);return}if(e.key==='Escape'){closeSheet();$('viewer')?.remove()}if(e.key==='Enter'&&e.target.dataset?.a==='lvl')A.lvl(e.target.dataset.v)});
// ===================== Дані: модель <-> стан =====================
const stable=x=>JSON.stringify(x,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((o,kk)=>(o[kk]=v[kk],o),{}):v);
const TRIPK=['feat','baths','shWin','slotLen','tg','spotify','deezer','house','wash','info','inviteCode'];
const COLS=['members','avatars','private','trip','days','resorts','bookings','votes','seen'];
function extract(){
 const t={};TRIPK.forEach(k=>t[k]=S[k]??null);
 t.wash=(S.wash||[]).map(r=>({row:r}));
 t.alert=S.alert?{id:S.alert.id,text:S.alert.text,at:S.alert.at}:null;
 t.fresh=Object.fromEntries(Object.entries(S.fresh||{}).map(([f,v])=>[f,{at:v.at||0}]));
 const days={},votes={};
 S.days.forEach(d=>{const{poll,...r}=d;days[d.d]={...r,poll:poll?{opts:poll.opts||[]}:null};if(poll)Object.entries(poll.votes||{}).forEach(([u,dish])=>{votes[d.d+'_'+u]={d:d.d,uid:u,dish}})});
 const resorts={};S.res.forEach((r,i)=>{resorts[r.id]={...r,ord:i}});
 const members={},priv={},avatars={};
 S.users.forEach(u=>{const s=u.s||{};
  members[u.id]={name:u.name||'',ava:u.ava||'',adm:!!u.adm,inv:u.inv||null,s:{lvl:s.lvl??'',gear:s.gear||'',rent:s.rent||'',instr:s.instr||'',sauna:s.sauna||'',food:s.food||'',allergy:s.allergy||''}};
  priv[u.id]={brk:s.brk||[],din:s.din||[],doc:u.doc||null,email:u.email||null};
  if(u.ava)avatars[u.ava]={uid:u.id}});
 const bookings={};Object.entries(S.book||{}).forEach(([k,u])=>{bookings[k]={uid:u}});
 const seen={};
 (DEMO?S.users.map(u=>u.id):[me()]).filter(Boolean).forEach(id=>{const pv=SEEN[id]||{};
  seen[id]={alert:S.alert&&(S.alert.read||[]).includes(id)?S.alert.id:(pv.alert??null),feats:Object.fromEntries(FEAT.map(([f])=>[f,!!S.fresh?.[f]?.seen?.includes(id)]))}});
 return{trip:{main:t,rooms:{list:S.rooms}},days,votes,resorts,members,private:priv,avatars,bookings,seen}}

function hydrate(M){MODEL=M;const D0=defaults(),tm=M.trip?.main;SEEN=M.seen||{};
 TRIPK.forEach(k=>{S[k]=tm&&tm[k]!=null?tm[k]:D0[k]});
 if(Array.isArray(S.wash))S.wash=S.wash.map(r=>Array.isArray(r)?r:r.row);
 S.alert=tm?.alert?{...tm.alert,read:Object.keys(SEEN).filter(id=>SEEN[id]?.alert===tm.alert.id)}:null;
 S.fresh={};Object.entries(tm?.fresh||{}).forEach(([f,v])=>{S.fresh[f]={at:v.at,seen:Object.keys(SEEN).filter(id=>SEEN[id]?.feats?.[f])}});
 S.rooms=M.trip?.rooms?.list||D0.rooms;
 S.days=D0.days.map(d0=>{const x=M.days?.[d0.d],d=x?{...x}:JSON.parse(JSON.stringify(d0));d.d=d0.d;if(d.poll)d.poll={opts:d.poll.opts||[],votes:{}};else delete d.poll;return d});
 Object.values(M.votes||{}).forEach(v=>{const d=S.days.find(x=>x.d===+v.d);if(d?.poll)d.poll.votes[v.uid]=v.dish});
 const rs=Object.entries(M.resorts||{});
 S.res=rs.length?rs.map(([id,r])=>({...r,id})).sort((a,b)=>(a.ord??0)-(b.ord??0)).map(({ord,...r})=>r):D0.res;
 // База могла заповнитись ще зі старими посиланнями на мапи.
 S.res.forEach(r=>{if(r.map?.includes(MAPOLD))r.map=D0.res.find(x=>x.id===r.id)?.map||r.map});
 S.users=Object.entries(M.members||{}).map(([id,m])=>{const p=M.private?.[id]||{};return{id,name:m.name,ava:m.ava,adm:m.adm||undefined,inv:m.inv||null,email:p.email||undefined,doc:p.doc||undefined,s:{...(m.s||{}),brk:brkNew(p.brk),din:p.din||[]}}});
 S.book=Object.fromEntries(Object.entries(M.bookings||{}).map(([k,v])=>[k,v.uid]));
 S.avatars=M.avatars||{};
 P=extract()}

function persist(){if(!P||!BE||!READY)return;const X=extract(),ops=[];
 COLS.forEach(col=>{const a=col==='trip'?X.trip:X[col]||{},b=(col==='trip'?P.trip:P[col])||{};
  new Set([...Object.keys(a),...Object.keys(b)]).forEach(id=>{const ja=a[id]==null?null:stable(a[id]),jb=b[id]==null?null:stable(b[id]);if(ja!==jb)ops.push(a[id]==null?['del',col,id]:['put',col,id,a[id]])})});
 P=X;
 ops.sort((x,y)=>COLS.indexOf(x[1])-COLS.indexOf(y[1])||(x[0]==='del'?-1:1));
 ops.forEach(([op,col,id,data])=>{(op==='del'?BE.del(col,id):BE.put(col,id,JSON.parse(JSON.stringify(data)))).catch(e=>fail(e,col))})}

function fail(e,col){console.warn(e);const c=String(e?.code||'');
 toast(col==='bookings'&&c.includes('permission')?'Цей слот щойно зайняли — глянь ще раз':c.includes('permission')?'Не вдалось зберегти: немає доступу':'Не вдалось зберегти, перевір інтернет');
 if(MODEL){hydrate(MODEL);renderSoft();if(!DEMO&&col==='members'&&c.includes('permission')&&!S.users.some(u=>u.id===me())){localStorage.removeItem('chamonix-inv');OBOPEN=true;ob={step:'noinv',s:{}};onboard()}}}

// ===================== Старт =====================
function gate(){if(DEMO)return;
 if(!AUTH){if(!OBOPEN||!['hi','mail','sent','confirm'].includes(ob.step)){const m=ICON&&localStorage.getItem(MAILK);ob=LINKED?{step:'confirm',s:{}}:m?{step:'sent',email:m,s:{}}:{step:'hi',s:{}}}onboard();return}
 if(!MODEL?._ready)return;
 const mem=S.users.some(u=>u.id===me());
 if(!mem&&!ob.uid){
  if(!isA()&&!localStorage.getItem('chamonix-inv')){ob={step:'noinv',s:{}};onboard();return}
  if(!OBOPEN||['hi','mail','sent','confirm','noinv'].includes(ob.step)){ob={step:'who',s:{}};onboard()}
  return}
 if(mem&&OBOPEN&&['hi','mail','sent','confirm','noinv'].includes(ob.step)){$('ob')?.remove();OBOPEN=false}
 if(mem&&!OBOPEN&&!U(me()).s?.gear&&!sessionStorage.getItem('ob-resumed')){sessionStorage.setItem('ob-resumed','1');const u=U(me());ob={step:'ride',s:{...u.s},uid:me(),name:u.name,ava:u.ava};onboard()}}

document.addEventListener('focusout',()=>{if(RPEND)setTimeout(()=>{if(!busyView()&&S.page?.t!=='day'){RPEND=false;render()}},0)});
{const inv=new URLSearchParams(location.search).get('i');if(inv)localStorage.setItem('chamonix-inv',inv)}
applyTheme();
let SEEDED=false;
// Старт інколи зависає на мережі (Google чекає відповіді до хвилини). Раз перезапускаємось самі, далі даємо кнопку.
const stuck=t=>{$('view').innerHTML=`<div class="lock"><span class="li">🐌</span><h3>${t}</h3><p>Перевір інтернет.</p><button class="btn wide" id="again" style="margin-top:16px">Спробувати ще раз</button></div>`;$('again').onclick=()=>location.reload()};
if(!DEMO)setTimeout(()=>{if(READY||$('ob')||LINKED||!q('#view>.boot'))return;
 if(navigator.onLine&&!sessionStorage.getItem('chamonix-again')&&!new URLSearchParams(location.search).get('oobCode')){sessionStorage.setItem('chamonix-again','1');location.reload();return}
 stuck('Довго вантажиться')},12000);
function seedModel(){const keep=S;S=seed();S.users.forEach(u=>{if(DOCS[u.id]&&!u.doc)u.doc=DOCS[u.id]});const X=extract();S=keep;X._ready=true;return X}
(async()=>{
 // Лист просили з іконки, а відкрився він у Safari: код одноразовий, тож не витрачаємо його тут, а віддаємо іконці.
 {const p=new URLSearchParams(location.search);if(!DEMO&&IOS&&!ICON&&p.get('app')&&p.get('oobCode')){ob={step:'copy',s:{}};onboard();return}}
 const mod=DEMO?await import('./backend-demo.js'):await import('./backend-firebase.js');
 try{
  BE=await mod.createBackend({config:FIREBASE,seedModel,
   onLink:()=>{LINKED=true},
   onAuth:u=>{AUTH=u;if(!u){READY=true;S.users=[];gate();return}},
   onData:M=>{if(!DEMO&&!M._ready)return;hydrate(M);READY=true;
    if(!DEMO&&isA()&&M._empty&&!M.trip?.main&&!SEEDED){SEEDED=true;P={trip:{},days:{},votes:{},resorts:{},members:P.members,private:P.private,avatars:P.avatars,bookings:{},seen:P.seen};persist()}
    gate();renderSoft();
    if(DEMO&&location.hash==='#join'&&!OBOPEN&&!ob.done){ob.done=1;S.role='user';S.tab='today';S.page=null;render();A.onboard()}},
   onError:e=>toast(String(e?.code||'').startsWith('auth/')?authErr(e):'Помилка: '+(e?.code||e?.message||e))});
 }catch(e){console.error(e);stuck('Не вдалось запуститись')}
})();
// Нова версія ставиться сама: перевірка при кожному поверненні в апку, перезапуск лише коли людина нічого не заповнює.
if('serviceWorker' in navigator&&location.protocol==='https:'){
 const SW=navigator.serviceWorker;let had=!!SW.controller,fresh=false;
 const busy=()=>$('scrim')||$('ob')||document.activeElement?.matches('input,textarea,select,[contenteditable=true]');
 const swap=()=>{if(fresh&&!busy()){fresh=false;location.reload()}};
 SW.addEventListener('controllerchange',()=>{if(had){fresh=true;swap()}had=true});
 SW.register('sw.js',{updateViaCache:'none'}).then(r=>document.addEventListener('visibilitychange',()=>{swap();if(!document.hidden)r.update().catch(()=>{})})).catch(()=>{});
}
