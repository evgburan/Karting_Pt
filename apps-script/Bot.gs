/**
 * @karting_pt_bot — подписка на гонки, запись, отмена и «Календарь покатушек».
 * Лежит рядом с Code.gs в том же проекте и пользуется его функциями: register, cancel, myEntries, publicEvents.
 * Код на чистом ES5, как и Code.gs.
 *
 * ВКЛЮЧЕНИЕ
 *  1. Добавить этот файл в проект, обновить Code.gs, развернуть новую версию.
 *  2. Выбрать setupBot → «Выполнить». Создаст таблицу подписчиков, и подключит бота к скрипту.
 *  Выключить: botOff → «Выполнить».
 *
 * ИТОГИ СЕЗОНА 2026
 *  Кнопка на racechat.pt/2026 ведёт сюда: бот узнаёт человека по нику (или спрашивает имя), присылает его
 *  картинку и включает уведомления. Данные и картинки лежат на сайте: /2026/data.js и /2026/cards/.
 *
 *  /stats в оргчате — сколько людей открыли итоги, долистали, поделились и дошли до бота.
 *
 * АНОНС (только из оргчата)
 *  /anons Текст анонса   → бот покажет, как это выглядит, и спросит, отправлять ли. Без кнопки ничего не уходит.
 *  За неделю до гонки бот сам присылает в оргчат готовое напоминание с той же кнопкой.
 */

var WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbyePWRgZqXMs90Tby6WzCnCHFyomEZ0ryLJxdDPG-bz2ziDgEmAqLeXgL1T0BPNs_KN/exec';
var BOT_NAME = 'karting_pt_bot';
var TRACKS = { campera: 'Кампера', kip: 'Палмела', almeirim: 'Алмейрин', batalha: 'Баталия', kiro: 'KIRO' };
// Язык берём из Telegram: русский и украинский → ru, португальский → pt, остальные → en
var L = {
  ru: { races: '🏁 Гонки', mine: '🎫 Мои записи', ride: '📅 Календарь покатушек', subs: '🔔 Уведомления',
    s26: 'Готово. Лови свои итоги, а в 2027 я напишу, когда откроется запись на новую гонку, и ещё раз за неделю до старта. Отписаться можно в «Уведомлениях».',
    s26cap: 'Твои планы на 2027. А внутри весь твой сезон.', s26open: 'Открыть мои итоги', s26ask: 'Как ты записан в результатах? Напиши имя или фамилию, и я найду твои итоги.', s26pick: 'Кто из них ты?', s26none: 'Не нашёл. Попробуй только фамилию, латиницей.', s26err: 'Итоги сейчас не открываются. Попробуй чуть позже.' },
  pt: { races: '🏁 Corridas', mine: '🎫 As minhas inscrições', ride: '📅 Calendário de voltas', subs: '🔔 Avisos',
    s26: 'Feito. Aqui vai o teu resumo. Em 2027 aviso-te quando abrirem as inscrições para uma corrida e outra vez uma semana antes. Podes cancelar em «Avisos».',
    s26cap: 'Os teus planos para 2027. Lá dentro está toda a tua época.', s26open: 'Abrir o meu resumo', s26ask: 'Com que nome apareces nos resultados? Escreve o nome ou o apelido e eu procuro o teu resumo.', s26pick: 'Qual destes és tu?', s26none: 'Não encontrei. Tenta só o apelido.', s26err: 'O resumo não está a abrir. Tenta daqui a pouco.' },
  en: { races: '🏁 Races', mine: '🎫 My entries', ride: '📅 Ride calendar', subs: '🔔 Notifications',
    s26: "Done. Here's your recap. In 2027 I'll message you when sign-up opens for a new race, and once more a week before it. You can turn this off under Notifications.",
    s26cap: 'Your plans for 2027. Your full season is inside.', s26open: 'Open my recap', s26ask: 'What name are you under in the results? Type your first or last name and I will find your recap.', s26pick: 'Which one is you?', s26none: 'No match. Try just your last name.', s26err: "The recap isn't opening right now. Try again a bit later." }
};
function langOf(from) { var l = String((from && from.language_code) || 'ru').slice(0, 2); return l === 'ru' || l === 'uk' || l === 'be' ? 'ru' : l === 'pt' ? 'pt' : 'en'; }

var SUB_COLS = ['Telegram ID', 'Имя', 'Ник', 'Подписан', 'Откуда', 'Дата', 'Покатушки'];   // «Подписан» — гонки, «Покатушки» — новые поездки в календаре
var RIDE_COLS = ['Дата', 'Трасса', 'Telegram ID', 'Имя', 'Ник', 'Записан', 'Когда'];

// ───────────────────────── Вход ─────────────────────────

// ContentService отвечает переадресацией, Telegram считает это ошибкой и шлёт то же самое снова. HtmlService отвечает сразу.
function botHook(e) {
  try {
    var key = secret('BOT_HOOK');
    if (key && String(e.parameter.tg) === key) {
      var u = JSON.parse(e.postData.contents);
      var cache = CacheService.getScriptCache(), seen = 'upd' + u.update_id;
      if (!cache.get(seen)) { cache.put(seen, '1', 3600); botUpdate(u); botDaily(); }
    }
  } catch (err) {
    console.error(err);
  }
  return HtmlService.createHtmlOutput('ok');
}

function botUpdate(u) {
  if (u.callback_query) return botButton(u.callback_query);
  var m = u.message;
  if (!m || !m.from || m.from.is_bot) return;
  var text = String(m.text || '').trim();
  if (m.chat.type !== 'private') {
    var a = text.match(new RegExp('^/anons(?:@[A-Za-z0-9_]+)?(?:[ \\n]+([\\s\\S]*))?$'));
    if (String(m.chat.id) !== String(CORE_CHAT)) return;
    if (a) draftAnnounce(a[1] || '', '');
    else if (new RegExp('^/stats(@|$)').test(text)) say(CORE_CHAT, statsText());
    return;
  }
  var t = text.toLowerCase();
  if (t.indexOf('/start') === 0) return botStart(m.from, text.slice(6).trim());
  if (m.voice) return say(m.chat.id, 'Голосовые пока не понимаю. Выбери кнопкой, это два нажатия.', menu(m.from));
  // кнопки меню на любом языке
  var key = ''; ['ru', 'pt', 'en'].forEach(function (l) { ['races', 'mine', 'ride', 'subs'].forEach(function (k) { if (L[l][k] === text) key = k; }); });
  if (key) { CacheService.getScriptCache().remove('s26_' + m.from.id); }
  if (key === 'races') return showRaces(m.chat.id);
  if (key === 'mine') return showMine(m.from);
  if (key === 'ride') return showRides(m.from.id);
  if (key === 'subs') return showSubs(m.from);
  // старая кнопка меню остаётся у людей на экране, пока бот не пришлёт новую
  if (t.indexOf('хочу покататься') >= 0 || t.indexOf('quero andar de kart') >= 0 || t.indexOf('go karting together') >= 0) { say(m.from.id, 'Теперь это «Календарь покатушек».', menu(m.from)); return showRides(m.from.id); }
  var typed = typedDay(t);
  if (typed) return askTrack(m.from.id, typed);
  if (text && CacheService.getScriptCache().get('s26_' + m.from.id)) return findSeason(m.from, text);
  if (t.indexOf('итог') >= 0 || t.indexOf('resumo') >= 0 || t.indexOf('recap') >= 0) return sendSeason(m.from);
  if (t.indexOf('мои') >= 0 || t.indexOf('отмен') >= 0) return showMine(m.from);
  if (t.indexOf('покат') >= 0 || t.indexOf('прокат') >= 0 || t.indexOf('календар') >= 0) return showRides(m.from.id);
  if (t.indexOf('уведом') >= 0 || t.indexOf('подпис') >= 0) return showSubs(m.from);
  if (t.indexOf('гонк') >= 0 || t.indexOf('когда') >= 0 || t.indexOf('цен') >= 0 || t.indexOf('запис') >= 0) return showRaces(m.chat.id);
  say(m.chat.id, 'Вот что я умею:', menu(m.from));
}

function botButton(q) {
  var chat = q.message && q.message.chat.id, d = String(q.data || '').split('|'), who = q.from;
  api('answerCallbackQuery', { callback_query_id: q.id });
  if (d[0] === 'send') { if (String(chat) === String(CORE_CHAT)) sendAnnounce(d[1], q.message.message_id); return; }
  if (!q.message || q.message.chat.type !== 'private') return;
  if (d[0] === 'races') return showRaces(chat);
  if (d[0] === 's26') return seasonCard(who, d[1]);
  if (d[0] === 'sub') { setSub(who, d[1] === '1', 'бот'); return showSubs(who); }
  if (d[0] === 'rn') { setSub(who, d[1] === '1', 'бот', true); return showSubs(who); }
  if (d[0] === 'ask') return askEntry(who, d[1]);
  if (d[0] === 'reg') return doEntry(who, d[1], d[2] === '1');
  if (d[0] === 'drop') return say(chat, 'Точно отменить запись?', { inline_keyboard: [[btn('Да, отменить', 'drop!|' + d[1] + '|' + (d[2] || ''))]] });
  if (d[0] === 'drop!') return doCancel(who, d[1], d[2]);
  if (d[0] === 'rides') return showRides(chat);
  if (d[0] === 'rt') return askDay(chat);
  if (d[0] === 'rd') return askTrack(chat, d[1]);
  if (d[0] === 'rk') return askTime(chat, d[1], d[2]);
  if (d[0] === 'rj') return joinRide(who, d[1], d[2], d[3]);
  if (d[0] === 'rl') return leaveRide(who, d[1], d[2]);
}

// ───────────────────────── Подписка ─────────────────────────

// На кнопке в итогах сезона написано и про итоги, и про уведомления: нажал — согласился. Обычный /start только предлагает.
function botStart(from, payload) {
  if (payload.indexOf('s26') === 0) {
    setSub(from, true, 'итоги 2026');
    s26Add('bot', 'tg' + from.id, langOf(from), 'telegram');
    say(from.id, L[langOf(from)].s26, menu(from));
    sendSeason(from);
  } else if (new RegExp('^r[0-9]{8}_[a-z]+$').test(payload)) {   // ссылка на поездку, которой поделились в чате
    var day = payload.slice(1, 5) + '-' + payload.slice(5, 7) + '-' + payload.slice(7, 9), track = payload.slice(10), r = rideOf(day, track);
    say(from.id, 'Привет! Это бот «Катаемся Чатом».', menu(from));
    if (!r) return showRides(from.id);
    say(from.id, rideText(r), { inline_keyboard: [rideHas(r, from.id) ? [btn('Не поеду', 'rl|' + day + '|' + track)] : [btn('🙋 Я с вами', 'rj|' + day + '|' + track)], [btn('Весь календарь', 'rides')]] });
  } else if (payload === 'notify') {
    setSub(from, true, 'сайт');
    say(from.id, 'Готово, ты в списке. Напишу, когда откроется запись на новую гонку, и ещё раз за неделю до старта. Больше ничего слать не буду.', menu(from));
  } else {
    say(from.id, 'Привет! Это бот «Катаемся Чатом».', menu(from));
    if (!isSub(from.id)) showSubs(from);
  }
}

// ───────────────────────── Итоги сезона 2026 ─────────────────────────

function season26() {
  var cache = CacheService.getScriptCache(), raw = cache.get('s26data');
  if (!raw) {
    var resp = UrlFetchApp.fetch(SITE_URL + '2026/data.js', { muteHttpExceptions: true });
    if (resp.getResponseCode() !== 200) throw new Error('2026/data.js: HTTP ' + resp.getResponseCode());
    var text = resp.getContentText('UTF-8'), from = text.indexOf('{', text.indexOf('window.S26'));
    raw = JSON.stringify(JSON.parse(text.slice(from, text.lastIndexOf('}') + 1)).pilots.map(function (p) { return { id: p.id, n: p.n, h: p.h }; }));
    cache.put('s26data', raw, 21600);
  }
  return JSON.parse(raw);
}

function sendSeason(from) {
  var t = L[langOf(from)], list;
  try { list = season26(); } catch (err) { console.error(err); return say(from.id, t.s26err); }
  var h = handleHash(from.username), me = list.filter(function (p) { return h && p.h === h; })[0];
  if (me) return seasonCard(from, me.id);
  CacheService.getScriptCache().put('s26_' + from.id, '1', 3600);     // следующее сообщение читаем как имя
  say(from.id, t.s26ask);
}

function findSeason(from, text) {
  var t = L[langOf(from)], q = latin(text), list;
  try { list = season26(); } catch (err) { console.error(err); return say(from.id, t.s26err); }
  var hit = q.length < 2 ? [] : list.filter(function (p) { var n = latin(p.n); return q.split(' ').every(function (w) { return n.indexOf(w.length > 4 ? w.replace(new RegExp('[aeou]+$'), '') : w) >= 0; }); });
  if (!hit.length) return say(from.id, t.s26none, { inline_keyboard: [[{ text: 'racechat.pt/2026', url: SITE_URL + '2026/' }]] });
  say(from.id, t.s26pick, { inline_keyboard: hit.slice(0, 8).map(function (p) { return [btn(p.n, 's26|' + p.id)]; }) });
}

// Одинаковая основа для разных написаний: «Ельховенко» и Yelkhovenka, «Илюшин» и Iliushin. Спорные i, y, j, h выбрасываем
function latin(s) {
  var from = 'абвгдеёжзийклмнопрстуфхцчшщъыьэюя', to = ['a', 'b', 'v', 'g', 'd', 'e', 'e', 'zh', 'z', 'i', 'i', 'k', 'l', 'm', 'n', 'o', 'p', 'r', 's', 't', 'u', 'f', 'kh', 'ts', 'ch', 'sh', 'shch', '', 'i', '', 'e', 'iu', 'ia'];
  var out = '';
  String(s).toLowerCase().split('').forEach(function (c) { var i = from.indexOf(c); out += i >= 0 ? to[i] : c; });
  return out.split('á').join('a').split('ã').join('a').split('é').join('e').split('í').join('i').split('ó').join('o').split('ç').join('c')
    .replace(new RegExp('[^a-z0-9 ]', 'g'), '').replace(new RegExp('[iyjh]', 'g'), '').split(' ').filter(function (x) { return x; }).join(' ');
}

function seasonCard(from, id) {
  var lang = langOf(from), t = L[lang];
  if (!season26().some(function (p) { return p.id === id; })) return;
  CacheService.getScriptCache().remove('s26_' + from.id);
  s26Add('card', 'tg' + from.id, lang, 'telegram');
  var kb = { inline_keyboard: [[{ text: t.s26open, web_app: { url: SITE_URL + '2026/?lang=' + lang + '&p=' + id } }]] };
  if (!api('sendPhoto', { chat_id: from.id, photo: SITE_URL + '2026/cards/' + id + '-' + lang + '.jpg?v=2', caption: t.s26cap, reply_markup: kb })) say(from.id, t.s26cap, kb);
}

// Счётчики. С сайта приходит событие и случайный номер браузера, без имён. Номер Telegram храним отпечатком
var STAT_COLS = ['Когда', 'Событие', 'Посетитель', 'Язык', 'Откуда'];
var STAT_EVENTS = ['open', 'scroll', 'end', 'tg', 'find', 'me_open', 'me_scroll', 'me_end', 'share', 'mix', 'link'];

function s26Hit(p) {
  botDaily();
  if (STAT_EVENTS.indexOf(p.ev) < 0 || !new RegExp('^[a-z0-9]{4,20}$').test(String(p.v || ''))) return { ok: false, reason: 'invalid' };
  var cache = CacheService.getScriptCache(), k = 's26n' + Math.floor(new Date().getTime() / 60000), n = Number(cache.get(k) || 0);
  if (n > 400) return { ok: false, reason: 'busy' };       // защита таблицы от накрутки
  cache.put(k, String(n + 1), 120);
  s26Add(p.ev, String(p.v), L[p.lang] ? p.lang : '', ['home', 'telegram', 'link'].indexOf(p.src) >= 0 ? p.src : '');
  return { ok: true };
}
function s26Add(ev, visitor, lang, src) {
  try { botSheet('Статистика', STAT_COLS).appendRow([new Date(), ev, visitor.indexOf('tg') === 0 ? handleHash(visitor) : visitor, lang, src]); } catch (err) { console.error(err); }
}
function statsText() {
  var who = {}, src = {}, rows = rowsOf(botSheet('Статистика', STAT_COLS), STAT_COLS.length);
  rows.forEach(function (r) { (who[r[1]] = who[r[1]] || {})[r[2]] = true; if (r[1] === 'open' || r[1] === 'me_open') (src[r[4]] = src[r[4]] || {})[r[2]] = true; });
  var u = function (o) { return Object.keys(o || {}).length; }, all = {};
  ['open', 'me_open'].forEach(function (e) { Object.keys(who[e] || {}).forEach(function (v) { all[v] = true; }); });
  return ['Итоги сезона 2026, разных людей (по браузерам):', '', 'Зашли: ' + u(all) + ' (с главной ' + u(src.home) + ', из Telegram ' + u(src.telegram) + ', по ссылке ' + u(src.link) + ')',
    'Общий сезон открыли: ' + u(who.open), '…листали дальше: ' + u(who.scroll), '…дошли до конца: ' + u(who.end), 'Нажали «Прислать мои итоги»: ' + u(who.tg), '',
    'Запустили бота из итогов: ' + u(who.bot), 'Получили картинку в боте: ' + u(who.card), '',
    'Открыли личную страницу: ' + u(who.me_open), '…дошли до конца: ' + u(who.me_end), 'Нажали «Поделиться»: ' + u(who.share), 'Скопировали ссылку: ' + u(who.link)].join('\n');
}

function showSubs(from) {
  var race = isSub(from.id), ride = wantsRides(from.id);
  say(from.id, '🔔 О чём тебе писать?\n\n🏁 Гонки: ' + (race ? 'включено' : 'выключено') + '. Когда откроется запись и ещё раз за неделю.\n📅 Покатушки: ' + (ride ? 'включено' : 'выключено') + '. Когда кто-то собирается в прокат и зовёт с собой.',
    { inline_keyboard: [[btn((race ? '🔕 Выключить' : '🔔 Включить') + ' гонки', 'sub|' + (race ? 0 : 1))], [btn((ride ? '🔕 Выключить' : '🔔 Включить') + ' покатушки', 'rn|' + (ride ? 0 : 1))]] });
}

function botSheet(name, cols) {
  var ss = SpreadsheetApp.openById(secret('BOT_SHEET'));
  var sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.setFrozenRows(1); }
  if (sh.getLastColumn() < cols.length) sh.getRange(1, 1, 1, cols.length).setValues([cols]);      // новая таблица или добавилась колонка
  return sh;
}
function rowsOf(sh, n) { var last = sh.getLastRow(); return last < 2 ? [] : sh.getRange(2, 1, last - 1, n).getValues(); }
function userName(from) { return clean([from.first_name, from.last_name].filter(Boolean).join(' '), 60) || 'Пилот'; }

function subs() { return rowsOf(botSheet('Подписчики', SUB_COLS), SUB_COLS.length); }
function isSub(id) { return subs().some(function (r) { return String(r[0]) === String(id) && r[3] === 'да'; }); }
// ride: подписка на новые поездки. Она отдельная: кто подписан только на гонки, про покатушки сообщений не получает
function wantsRides(id) { return subs().some(function (r) { return String(r[0]) === String(id) && r[6] === 'да'; }); }
function setSub(from, on, src, ride) {
  locked(function () {
    var sh = botSheet('Подписчики', SUB_COLS), all = rowsOf(sh, SUB_COLS.length), at = -1, yes = on ? 'да' : 'нет';
    for (var i = 0; i < all.length; i++) if (String(all[i][0]) === String(from.id)) at = i;
    if (at < 0 && !on) return;
    var old = at < 0 ? ['', '', '', 'нет', src, new Date(), ''] : all[at];
    var row = [String(from.id), safeCellValue(userName(from)), from.username ? '@' + from.username : '', ride ? old[3] : yes, old[4], old[5], ride ? yes : old[6]];
    sh.getRange(at < 0 ? all.length + 2 : at + 2, 1, 1, row.length).setValues([row]);
  });
}

// ───────────────────────── Гонки и запись ─────────────────────────

function showRaces(chat) {
  var list = publicEvents('ru');
  if (!list.length) return say(chat, 'Новых гонок пока нет. Включи уведомления, и я напишу, когда откроется запись. А пока можно собраться просто покататься.', { inline_keyboard: [[btn('📅 Календарь покатушек', 'rides')], [btn('Включить уведомления', 'sub|1')]] });
  list.forEach(function (ev) {
    var kb = [];
    if (ev.registration === 'open') kb.push([btn('Записаться', 'ask|' + ev.id)]);
    kb.push([{ text: 'Подробнее на сайте', url: SITE_URL }]);
    say(chat, raceText(ev), { inline_keyboard: kb });
  });
}

// Сначала сколько едут, потом сколько осталось
function raceText(ev) {
  var l = ['🏁 ' + ev.name, whenText(ev)];
  if (ev.modes) ev.modes.forEach(function (m) { l.push(m.name + ': €' + m.price_per_driver + ' с пилота'); });
  else if (ev.price) l.push('Цена: €' + ev.price);
  if (ev.going) l.push('', 'Уже едут: ' + ev.going);
  if (ev.left && ev.registration === 'open') l.push('Осталось мест: ' + ev.left + (ev.left_unit === 'teams' ? ' (команды)' : ''));
  if (ev.registration === 'soon') l.push('', 'Запись скоро откроется.');
  if (ev.registration === 'full') l.push('', 'Мест больше нет.');
  return l.join('\n');
}

function askEntry(from, id) {
  var ev = eventById(id);
  if (!ev || !isOpen(ev)) return say(from.id, 'Запись на эту гонку закрыта.');
  // эндуранс и прокат спрашивают больше (напарник, рост, вес) — это удобнее в форме
  if (ev.kind !== 'sprint') return say(from.id, 'Здесь нужно выбрать формат. Форма откроется прямо в Telegram, имя уже будет вписано.', { inline_keyboard: [[{ text: 'Открыть форму', web_app: { url: SITE_URL } }]] });
  var kb = [[btn('Да, записывай', 'reg|' + id + '|0')]];
  if (ev.beginners) kb.push([btn('Да, в зачёт новичков', 'reg|' + id + '|1')]);
  kb.push([{ text: 'Изменить имя или скрыть ник', web_app: { url: SITE_URL } }]);
  say(from.id, ev.title + ', ' + whenText(ev) + (ev.price ? ', €' + ev.price : '') + '.\n\nЗаписать тебя как «' + userName(from) + '»' + (from.username ? ' (@' + from.username + ')' : '') + '? Имя' + (from.username ? ' и ник' : '') + ' будут в списке на сайте.', { inline_keyboard: kb });
}

function tgWho(from) { return { verified: true, tgid: String(from.id), username: normHandle(from.username) }; }

function doEntry(from, id, beginner) {
  var r = register({ event: id, name: userName(from), handle: from.username ? '@' + from.username : '', beginner: beginner }, tgWho(from));
  if (r.ok) return;                                     // подтверждение с оплатой отправляет сам register
  say(from.id, { duplicate: 'Ты уже в списке этой гонки.', full: 'Места только что закончились.', closed: 'Запись на эту гонку закрыта.', busy: 'Много записей одновременно, нажми ещё раз.' }[r.reason] || 'Не получилось записать. Попробуй на сайте: ' + SITE_URL);
}

function showMine(from) {
  var list = myEntries({}, tgWho(from)).entries || [];
  if (!list.length) return say(from.id, 'Записей на ближайшие гонки нет.', { inline_keyboard: [[btn('Показать гонки', 'races')]] });
  list.forEach(function (e) {
    say(from.id, e.title + '\n' + whenText(e) + (e.session ? '\nОкно ' + e.session : '') + (e.mate ? '\nНапарник: ' + e.mate : '') + '\n' +
      (e.paid ? 'Оплачено.' : e.payment ? 'К оплате €' + e.payment.amount + ': ' + e.payment.revolut : ''),
      { inline_keyboard: [[btn('Отменить запись', 'drop|' + e.event + '|' + (e.session || ''))]] });
  });
}

function doCancel(from, id, session) {
  var r = cancel({ event: id, session: session || '' }, tgWho(from));
  if (!r.ok) say(from.id, r.reason === 'not_found' ? 'Этой записи уже нет.' : 'Не получилось отменить. Напиши организатору.');
}

// ───────────────────────── Календарь покатушек ─────────────────────────
// Не гонка, просто прокат компанией. Поездка = трасса + день. Кто-то добавляет её в календарь, подписанные на поездки
// получают сообщение и жмут «Я с вами». Те, кто уже едет, узнают о каждом новом попутчике.

var TIMES = { m: 'утром', d: 'днём', e: 'вечером' };

function dayText(key, short) {
  var days = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], m = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var p = key.split('-'), d = new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12)), mon = m[d.getUTCMonth()];
  return days[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + (short ? mon.slice(0, 3) : mon);
}
function dayKey(offset) { return Utilities.formatDate(new Date(new Date().getTime() + offset * 86400000), TZ, 'yyyy-MM-dd'); }
function cellDay(v) { return v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : String(v).replace("'", ''); }
function validRide(day, track) { return !!TRACKS[track] && new RegExp('^[0-9]{4}-[0-9]{2}-[0-9]{2}$').test(day) && day >= dayKey(0) && day <= dayKey(60); }

// «27.12» или «27 декабря» обычным сообщением
function typedDay(t) {
  var m = t.match(new RegExp('^([0-9]{1,2})[./ ]([0-9]{1,2}|[а-я]{3,8})(?:[./ ][0-9]{2,4})?$'));
  if (!m) return '';
  var mon = Number(m[2]) || ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'].indexOf(m[2].slice(0, 3)) + 1, end = '-' + ('0' + mon).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  for (var i = 0; i <= 60; i++) if (dayKey(i).slice(4) === end) return dayKey(i);
  return '';
}

function rides() {
  var today = dayKey(0), map = {};
  rowsOf(botSheet('Покатушки', RIDE_COLS), RIDE_COLS.length).forEach(function (r, i) {
    var day = cellDay(r[0]);
    if (!r[2] || !TRACKS[r[1]] || !(day >= today && day < 'a')) return;
    var k = day + '|' + r[1], x = map[k] = map[k] || { day: day, track: r[1], time: '', people: [] };
    x.time = x.time || (TIMES[r[6]] ? r[6] : '');
    x.people.push({ id: String(r[2]), name: r[3], nick: r[4], row: i + 2 });
  });
  return Object.keys(map).sort().map(function (k) { return map[k]; });
}
function rideOf(day, track) { return rides().filter(function (r) { return r.day === day && r.track === track; })[0]; }
function rideHas(r, id) { return !!r && r.people.some(function (p) { return p.id === String(id); }); }
function rideWhen(r) { return dayText(r.day) + (r.time ? ', ' + TIMES[r.time] : ''); }
function ridePeople(r) { return r.people.map(function (p) { return p.name + (p.nick ? ' ' + p.nick : ''); }).join(', '); }
function rideText(r) { return '📍 ' + TRACKS[r.track] + '\n🗓 ' + rideWhen(r) + '\nЕдут (' + r.people.length + '): ' + ridePeople(r); }

// Один экран: что это такое, кто куда едет, и под ним все кнопки
function showRides(chat) {
  var list = rides().slice(0, 12), on = wantsRides(chat), kb = [];
  var l = ['📅 Календарь покатушек', '', 'Это не гонка, а обычный прокат, только компанией. Хочешь поехать? Добавь день и трассу. Поездка появится здесь, и другие смогут присоединиться.', ''];
  if (list.length) l.push('Кто уже собирается:'); else l.push('Пока пусто. Добавь первую поездку.');
  list.forEach(function (r) {
    l.push('', TRACKS[r.track] + ', ' + rideWhen(r), ridePeople(r));
    var me = rideHas(r, chat);
    kb.push([btn((me ? '✖️ Не поеду: ' : '🙋 Я с вами: ') + dayText(r.day, true) + ', ' + TRACKS[r.track], (me ? 'rl|' : 'rj|') + r.day + '|' + r.track)]);
  });
  kb.push([btn('➕ Добавить поездку', 'rt')]);
  kb.push([on ? btn('🔕 Не писать о новых поездках', 'rn|0') : btn('🔔 Писать мне о новых поездках', 'rn|1')]);
  say(chat, l.join('\n').slice(0, 4000), { inline_keyboard: kb });
}

function askDay(chat) {
  var kb = [], line = [];
  for (var i = 0; i < 21; i++) { var k = dayKey(i); line.push(btn(dayText(k, true), 'rd|' + k)); if (line.length === 3) { kb.push(line); line = []; } }
  say(chat, 'Шаг 1 из 3. Когда едем?\n\nНужен день подальше? Напиши дату сообщением, например 27.12.', { inline_keyboard: kb });
}

// Если на эту трассу в этот день уже едут, новую поездку не заводим, а предлагаем присоединиться
function askTrack(chat, day) {
  var list = rides().filter(function (r) { return r.day === day; });
  say(chat, 'Шаг 2 из 3. ' + dayText(day) + ', какая трасса?', { inline_keyboard: Object.keys(TRACKS).map(function (t) {
    var r = list.filter(function (x) { return x.track === t; })[0];
    return [r ? btn(TRACKS[t] + ' · уже едут: ' + r.people.length, 'rj|' + day + '|' + t) : btn(TRACKS[t], 'rk|' + day + '|' + t)];
  }) });
}

function askTime(chat, day, track) {
  if (!validRide(day, track)) return say(chat, 'Этот день не подходит. Выбери другой.', { inline_keyboard: [[btn('Выбрать день', 'rt')]] });
  var k = 'rj|' + day + '|' + track + '|';
  say(chat, 'Шаг 3 из 3. ' + TRACKS[track] + ', ' + dayText(day) + '. Во сколько примерно?\n\nПосле этого поездка появится в календаре. Твоё имя и ник увидят другие, чтобы договориться.', { inline_keyboard: [[btn('Утром', k + 'm'), btn('Днём', k + 'd'), btn('Вечером', k + 'e')], [btn('Пока не знаю', k + 'x')]] });
}

function joinRide(from, day, track, time) {
  if (!validRide(day, track)) return say(from.id, 'Этот день не подходит. Выбери другой.', { inline_keyboard: [[btn('Выбрать день', 'rt')]] });
  var added = false, first = false, cache = CacheService.getScriptCache(), quota = 'rides' + from.id, made = Number(cache.get(quota) || 0);
  locked(function () {
    var was = rideOf(day, track);
    if (rideHas(was, from.id)) return;
    first = !was;
    if (first && made >= 3) return;                       // новая поездка уходит всем подписанным: не больше трёх за несколько часов
    var sh = botSheet('Покатушки', RIDE_COLS);
    // апостроф — чтобы таблица не превратила день в дату другого пояса
    sh.getRange(sh.getLastRow() + 1, 1, 1, RIDE_COLS.length).setValues([["'" + day, track, String(from.id), safeCellValue(userName(from)), from.username ? '@' + from.username : '', new Date(), was ? was.time : TIMES[time] ? time : '']]);
    SpreadsheetApp.flush();
    added = true;
  });
  if (first && !added) return say(from.id, 'Ты уже добавил три поездки подряд. Следующую можно чуть позже.');
  var r = rideOf(day, track);
  if (!r) return;
  var link = 'https://t.me/' + BOT_NAME + '?start=r' + day.split('-').join('') + '_' + track;
  var share = 'https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent('Едем кататься: ' + TRACKS[track] + ', ' + rideWhen(r) + '. Кто с нами?');
  say(from.id, (!added ? 'Ты уже едешь.' : first ? 'Готово, поездка в календаре. Позови остальных: кнопка ниже отправит ссылку в любой чат.' : 'Ты едешь.') + '\n\n' + rideText(r) + '\n\nКарты бронируйте на трассе сами.',
    { inline_keyboard: [[{ text: '📣 Позвать в чат', url: share }], [btn('Не поеду', 'rl|' + day + '|' + track), btn('Весь календарь', 'rides')]] });
  if (!added) return;
  var me = userName(from) + (from.username ? ' @' + from.username : '');
  if (!first) { r.people.forEach(function (p) { if (p.id !== String(from.id)) say(p.id, 'К поездке присоединяется ' + me + '.\n\n' + rideText(r)); }); return; }
  cache.put(quota, String(made + 1), 21600);
  subs().forEach(function (s) {
    if (s[6] !== 'да' || String(s[0]) === String(from.id)) return;
    say(s[0], 'Новая поездка в календаре.\n\n' + rideText(r), { inline_keyboard: [[btn('🙋 Я с вами', 'rj|' + day + '|' + track)], [btn('🔕 Не писать о поездках', 'rn|0')]] });
    Utilities.sleep(50);
  });
}

function leaveRide(from, day, track) {
  if (!TRACKS[track]) return;
  var was = null;
  locked(function () {
    var r = rideOf(day, track);
    (r ? r.people : []).forEach(function (p) { if (p.id === String(from.id)) { was = r; botSheet('Покатушки', RIDE_COLS).getRange(p.row, 3).setValue(''); } });
  });
  if (!was) return say(from.id, 'Тебя в этой поездке уже нет.', { inline_keyboard: [[btn('Весь календарь', 'rides')]] });
  say(from.id, 'Ты больше не едешь: ' + TRACKS[track] + ', ' + dayText(day) + '.', { inline_keyboard: [[btn('Весь календарь', 'rides')]] });
  was.people.forEach(function (p) { if (p.id !== String(from.id)) say(p.id, userName(from) + ' не поедет: ' + TRACKS[track] + ', ' + dayText(day) + '. Остаётся: ' + (was.people.length - 1) + '.'); });
}

// ───────────────────────── Анонсы: только после кнопки в оргчате ─────────────────────────

function draftAnnounce(text, eventId) {
  text = String(text).trim();
  if (!text) return say(CORE_CHAT, 'Напиши текст сразу после команды: /anons Открыта запись на…');
  var id = Utilities.getUuid().slice(0, 8);
  PropertiesService.getScriptProperties().setProperty('ann_' + id, JSON.stringify({ text: text.slice(0, 3500), ev: eventId }));
  var n = subs().filter(function (r) { return r[3] === 'да'; }).length;
  say(CORE_CHAT, 'Так увидят подписчики:\n\n' + text.slice(0, 3500), { inline_keyboard: [[btn('Отправить (' + n + ')', 'send|' + id)]] });
}

function sendAnnounce(id, msgId) {
  var props = PropertiesService.getScriptProperties(), raw = '';
  locked(function () { raw = props.getProperty('ann_' + id); if (raw) props.deleteProperty('ann_' + id); });   // второе нажатие ничего не отправит
  if (!raw) return say(CORE_CHAT, 'Этот анонс уже отправлен.');
  api('editMessageReplyMarkup', { chat_id: CORE_CHAT, message_id: msgId });
  var a = JSON.parse(raw), going = {}, ok = 0, fail = 0;
  var ev = a.ev && eventById(a.ev);
  if (ev && ev.sheetId) readRows(sheetOf(ev)).forEach(function (r) { if (r.tgid) going[r.tgid] = true; });
  subs().forEach(function (r) {
    if (r[3] !== 'да' || going[String(r[0])]) return;
    if (say(r[0], a.text, { inline_keyboard: [[btn('Посмотреть и записаться', 'races')]] })) ok++; else fail++;
    Utilities.sleep(50);
  });
  say(CORE_CHAT, 'Анонс отправлен: ' + ok + (fail ? '. Не дошло: ' + fail + ' (закрыли бота)' : '') + '.');
}

// Раз в день, с первым обращением к боту или сайту (без таймера Google: он требует отдельного разрешения)
function botDaily() {
  try {
    var cache = CacheService.getScriptCache(), k = 'daily' + dayKey(0);
    if (!secret('BOT_HOOK') || cache.get(k)) return;
    cache.put(k, '1', 21600);
    weekReminder();
  } catch (err) { console.error(err); }
}

// Если до гонки неделя, готовит напоминание и кладёт его в оргчат на подтверждение
function weekReminder() {
  var props = PropertiesService.getScriptProperties();
  publicEvents('ru').forEach(function (ev) {
    var days = (new Date(ev.start).getTime() - new Date().getTime()) / 86400000;
    if (ev.registration !== 'open' || days > 8 || days < 5 || props.getProperty('week_' + ev.id)) return;
    props.setProperty('week_' + ev.id, '1');
    var names = listRegs(ev.id).map(function (r) { return r.name; }).sort(function () { return Math.random() - 0.5; }).slice(0, 5);
    draftAnnounce(raceText(ev).replace('Уже едут: ' + ev.going, 'Уже едут: ' + ev.going + (names.length ? ' (' + names.join(', ') + (ev.going > names.length ? ' и другие' : '') + ')' : '')), ev.id);
  });
}

// ───────────────────────── Общее ─────────────────────────

function btn(text, data) { return { text: text, callback_data: data }; }
function menu(from) { var m = L[langOf(from)]; return { keyboard: [[{ text: m.races }, { text: m.mine }], [{ text: m.ride }, { text: m.subs }]], resize_keyboard: true, is_persistent: true }; }
function say(chat, text, kb) {
  var b = { chat_id: chat, text: text, link_preview_options: { is_disabled: true } };
  if (kb) b.reply_markup = kb;
  return api('sendMessage', b);
}
function api(method, body) {
  var r = UrlFetchApp.fetch('https://api.telegram.org/bot' + secret('BOT_TOKEN') + '/' + method, { method: 'post', contentType: 'application/json', payload: JSON.stringify(body), muteHttpExceptions: true });
  try { var j = JSON.parse(r.getContentText()); if (!j.ok) console.error(method + ': ' + j.description); return !!j.ok; } catch (err) { return false; }
}
function locked(f) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) throw new Error('busy');
  try { f(); } finally { lock.releaseLock(); }
}

function setupBot() {
  var props = PropertiesService.getScriptProperties();
  if (!secret('BOT_SHEET')) props.setProperty('BOT_SHEET', SpreadsheetApp.create('racechat.pt — бот').getId());
  botSheet('Подписчики', SUB_COLS); botSheet('Покатушки', RIDE_COLS); botSheet('Статистика', STAT_COLS);
  if (!secret('BOT_HOOK')) props.setProperty('BOT_HOOK', Utilities.getUuid().split('-').join(''));
  api('setMyCommands', { commands: [{ command: 'start', description: 'Меню' }], scope: { type: 'all_private_chats' } });
  var ok = api('setWebhook', { url: WEBAPP_URL + '?tg=' + secret('BOT_HOOK'), allowed_updates: ['message', 'callback_query'], drop_pending_updates: false });
  console.log(ok ? 'Бот подключён' : 'Telegram не принял адрес, смотри ошибку выше');
}
function botOff() { console.log(api('deleteWebhook', {}) ? 'Бот отключён' : 'Не получилось'); }

// Сверка с GitHub после вставки кода: число функций и отпечаток
function aCheck() {
  var f = [langOf, botHook, botUpdate, botButton, botStart, season26, sendSeason, findSeason, latin, seasonCard, s26Hit, s26Add, statsText, showSubs, botSheet, rowsOf, userName, subs, isSub, wantsRides, setSub, showRaces, raceText, askEntry, tgWho, doEntry, showMine, doCancel, dayText, dayKey, cellDay, validRide, typedDay, rides, rideOf, rideHas, rideWhen, ridePeople, rideText, showRides, askDay, askTrack, askTime, joinRide, leaveRide, draftAnnounce, sendAnnounce, botDaily, weekReminder, btn, menu, say, api, locked, setupBot, botOff];
  var s = f.map(String).join('') + JSON.stringify([WEBAPP_URL, BOT_NAME, TRACKS, L, SUB_COLS, RIDE_COLS, STAT_COLS, STAT_EVENTS, TIMES]);
  console.log(f.length + ' ' + handleHash(s.replace(new RegExp('[\\s;]', 'g'), '')));
}
