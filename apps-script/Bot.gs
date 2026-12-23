/**
 * @karting_pt_bot — подписка на гонки, запись, отмена и «Хочу покататься».
 * Лежит рядом с Code.gs в том же проекте и пользуется его функциями: register, cancel, myEntries, publicEvents.
 * Код на чистом ES5, как и Code.gs.
 *
 * ВКЛЮЧЕНИЕ
 *  1. Добавить этот файл в проект, обновить Code.gs, развернуть новую версию.
 *  2. Выбрать setupBot → «Выполнить». Создаст таблицу подписчиков, подключит бота к скрипту и включит напоминание.
 *  Выключить: botOff → «Выполнить».
 *
 * АНОНС (только из оргчата)
 *  /anons Текст анонса   → бот покажет, как это выглядит, и спросит, отправлять ли. Без кнопки ничего не уходит.
 *  За неделю до гонки бот сам присылает в оргчат готовое напоминание с той же кнопкой.
 */

var WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbyePWRgZqXMs90Tby6WzCnCHFyomEZ0ryLJxdDPG-bz2ziDgEmAqLeXgL1T0BPNs_KN/exec';
var TRACKS = { campera: 'Кампера', kip: 'Палмела', almeirim: 'Алмейрин', batalha: 'Баталия', kiro: 'KIRO' };
var MENU = { races: '🏁 Гонки', mine: '🎫 Мои записи', ride: '🛞 Хочу покататься', subs: '🔔 Уведомления' };
var SUB_COLS = ['Telegram ID', 'Имя', 'Ник', 'Подписан', 'Откуда', 'Дата'];
var RIDE_COLS = ['Дата', 'Трасса', 'Telegram ID', 'Имя', 'Ник', 'Записан'];

// ───────────────────────── Вход ─────────────────────────

// ContentService отвечает переадресацией, Telegram считает это ошибкой и шлёт то же самое снова. HtmlService отвечает сразу.
function botHook(e) {
  try {
    var key = secret('BOT_HOOK');
    if (key && String(e.parameter.tg) === key) {
      var u = JSON.parse(e.postData.contents);
      var cache = CacheService.getScriptCache(), seen = 'upd' + u.update_id;
      if (!cache.get(seen)) { cache.put(seen, '1', 3600); botUpdate(u); }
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
    if (a && String(m.chat.id) === String(CORE_CHAT)) draftAnnounce(a[1] || '', '');
    return;
  }
  var t = text.toLowerCase();
  if (t.indexOf('/start') === 0) return botStart(m.from, text.slice(6).trim());
  if (m.voice) return say(m.chat.id, 'Голосовые пока не понимаю. Выбери кнопкой, это два нажатия.', menu());
  if (t.indexOf('мои') >= 0 || t.indexOf('отмен') >= 0) return showMine(m.from);
  if (t.indexOf('покат') >= 0 || t.indexOf('прокат') >= 0) return showRides(m.from.id);
  if (t.indexOf('уведом') >= 0 || t.indexOf('подпис') >= 0) return showSubs(m.from);
  if (t.indexOf('гонк') >= 0 || t.indexOf('когда') >= 0 || t.indexOf('цен') >= 0 || t.indexOf('запис') >= 0) return showRaces(m.chat.id);
  say(m.chat.id, 'Вот что я умею:', menu());
}

function botButton(q) {
  var chat = q.message && q.message.chat.id, d = String(q.data || '').split('|'), who = q.from;
  api('answerCallbackQuery', { callback_query_id: q.id });
  if (d[0] === 'send') { if (String(chat) === String(CORE_CHAT)) sendAnnounce(d[1], q.message.message_id); return; }
  if (!q.message || q.message.chat.type !== 'private') return;
  if (d[0] === 'races') return showRaces(chat);
  if (d[0] === 'sub') { setSub(who, d[1] === '1', 'бот'); return showSubs(who); }
  if (d[0] === 'ask') return askEntry(who, d[1]);
  if (d[0] === 'reg') return doEntry(who, d[1], d[2] === '1');
  if (d[0] === 'drop') return say(chat, 'Точно отменить запись?', { inline_keyboard: [[btn('Да, отменить', 'drop!|' + d[1] + '|' + (d[2] || ''))]] });
  if (d[0] === 'drop!') return doCancel(who, d[1], d[2]);
  if (d[0] === 'rt') return askDay(chat);
  if (d[0] === 'rd') return askTrack(chat, d[1]);
  if (d[0] === 'rj') return joinRide(who, d[1], d[2]);
  if (d[0] === 'rl') return leaveRide(who, d[1], d[2]);
}

// ───────────────────────── Подписка ─────────────────────────

// Из итогов сезона приходят по кнопке «Узнавать о гонках», это и есть согласие. Обычный /start только предлагает.
function botStart(from, payload) {
  if (payload === 'notify' || payload.indexOf('s26') === 0) {
    setSub(from, true, payload.indexOf('s26') === 0 ? 'итоги 2026' : 'сайт');
    say(from.id, 'Готово, ты в списке. Напишу, когда откроется запись на новую гонку, и ещё раз за неделю до старта. Больше ничего слать не буду.', menu());
  } else {
    say(from.id, 'Привет! Это бот «Катаемся Чатом».', menu());
    if (!isSub(from.id)) showSubs(from);
  }
}

function showSubs(from) {
  if (isSub(from.id)) return say(from.id, 'Уведомления включены: новая гонка и напоминание за неделю.', { inline_keyboard: [[btn('Отписаться', 'sub|0')]] });
  say(from.id, 'Написать тебе, когда откроется запись на новую гонку?', { inline_keyboard: [[btn('Да, пиши', 'sub|1')]] });
}

function botSheet(name, cols) {
  var ss = SpreadsheetApp.openById(secret('BOT_SHEET'));
  var sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.getRange(1, 1, 1, cols.length).setValues([cols]); sh.setFrozenRows(1); }
  return sh;
}
function rowsOf(sh, n) { var last = sh.getLastRow(); return last < 2 ? [] : sh.getRange(2, 1, last - 1, n).getValues(); }
function userName(from) { return clean([from.first_name, from.last_name].filter(Boolean).join(' '), 60) || 'Пилот'; }

function subs() { return rowsOf(botSheet('Подписчики', SUB_COLS), SUB_COLS.length); }
function isSub(id) { return subs().some(function (r) { return String(r[0]) === String(id) && r[3] === 'да'; }); }
function setSub(from, on, src) {
  locked(function () {
    var sh = botSheet('Подписчики', SUB_COLS), all = rowsOf(sh, SUB_COLS.length), at = -1;
    for (var i = 0; i < all.length; i++) if (String(all[i][0]) === String(from.id)) at = i;
    if (at < 0 && !on) return;
    var row = [String(from.id), safeCellValue(userName(from)), from.username ? '@' + from.username : '', on ? 'да' : 'нет', at < 0 ? src : all[at][4], at < 0 ? new Date() : all[at][5]];
    sh.getRange(at < 0 ? all.length + 2 : at + 2, 1, 1, row.length).setValues([row]);
  });
}

// ───────────────────────── Гонки и запись ─────────────────────────

function showRaces(chat) {
  var list = publicEvents('ru');
  if (!list.length) return say(chat, 'Новых гонок пока нет. Включи уведомления, и я напишу, когда откроется запись. А пока можно собраться просто покататься.', { inline_keyboard: [[btn('Хочу покататься', 'rt')], [btn('Включить уведомления', 'sub|1')]] });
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

// ───────────────────────── Хочу покататься ─────────────────────────
// Одна поездка = трасса + день. Кто первый выбрал, тот и начал сбор; остальные присоединяются.

function dayText(key) {
  var days = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], m = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var p = key.split('-'), d = new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12));
  return days[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + m[d.getUTCMonth()];
}
function dayKey(offset) { return Utilities.formatDate(new Date(new Date().getTime() + offset * 86400000), TZ, 'yyyy-MM-dd'); }
function cellDay(v) { return v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : String(v).replace("'", ''); }
function validRide(day, track) { return !!TRACKS[track] && new RegExp('^[0-9]{4}-[0-9]{2}-[0-9]{2}$').test(day) && day >= dayKey(0) && day <= dayKey(60); }

function rides() {
  var today = dayKey(0), map = {};
  rowsOf(botSheet('Покатушки', RIDE_COLS), RIDE_COLS.length).forEach(function (r, i) {
    var day = cellDay(r[0]);
    if (!r[2] || day < today || !TRACKS[r[1]]) return;
    var k = day + '|' + r[1];
    (map[k] = map[k] || { day: day, track: r[1], people: [] }).people.push({ id: String(r[2]), name: r[3], nick: r[4], row: i + 2 });
  });
  return Object.keys(map).sort().map(function (k) { return map[k]; });
}

function rideText(r) {
  return TRACKS[r.track] + ', ' + dayText(r.day) + '\nЕдут (' + r.people.length + '): ' + r.people.map(function (p) { return p.name + (p.nick ? ' ' + p.nick : ''); }).join(', ');
}

function showRides(chat) {
  var list = rides();
  if (!list.length) return say(chat, 'Пока никто не собирается. Начни: выбери день и трассу, остальные увидят и присоединятся.', { inline_keyboard: [[btn('Выбрать день', 'rt')]] });
  list.slice(0, 8).forEach(function (r) {
    var inIt = r.people.some(function (p) { return p.id === String(chat); });
    say(chat, rideText(r), { inline_keyboard: [[inIt ? btn('Не поеду', 'rl|' + r.day + '|' + r.track) : btn('Я с вами', 'rj|' + r.day + '|' + r.track)]] });
  });
  say(chat, 'Нет подходящего? Предложи своё.', { inline_keyboard: [[btn('Выбрать день', 'rt')]] });
}

function askDay(chat) {
  var kb = [], line = [];
  for (var i = 0; i < 14; i++) { line.push(btn(dayText(dayKey(i)).replace(new RegExp('^(.. [0-9]+ ...).*$'), '$1'), 'rd|' + dayKey(i))); if (line.length === 3) { kb.push(line); line = []; } }
  if (line.length) kb.push(line);
  say(chat, 'Когда хочешь поехать?', { inline_keyboard: kb });
}

function askTrack(chat, day) {
  say(chat, dayText(day) + '. Куда? Твои имя и ник увидят те, кто тоже соберётся.', { inline_keyboard: Object.keys(TRACKS).map(function (t) { return [btn(TRACKS[t], 'rj|' + day + '|' + t)]; }) });
}

function joinRide(from, day, track) {
  if (!validRide(day, track)) return say(from.id, 'Этот день уже прошёл. Выбери другой.');
  var added = false;
  locked(function () {
    var had = rides().filter(function (r) { return r.day === day && r.track === track; })[0];
    if (had && had.people.some(function (p) { return p.id === String(from.id); })) return;
    var sh = botSheet('Покатушки', RIDE_COLS);
    // апостроф — чтобы таблица не превратила день в дату другого пояса
    sh.getRange(sh.getLastRow() + 1, 1, 1, RIDE_COLS.length).setValues([["'" + day, track, String(from.id), safeCellValue(userName(from)), from.username ? '@' + from.username : '', new Date()]]);
    SpreadsheetApp.flush();
    added = true;
  });
  var r = rides().filter(function (x) { return x.day === day && x.track === track; })[0];
  if (!r) return;
  say(from.id, (added ? 'Ты в деле.\n\n' : 'Ты уже в списке.\n\n') + rideText(r) + '\n\nБот только собирает людей. Карты бронируйте на трассе сами.', { inline_keyboard: [[btn('Не поеду', 'rl|' + day + '|' + track)]] });
  if (added) r.people.forEach(function (p) { if (p.id !== String(from.id)) say(p.id, 'К вам присоединились: ' + userName(from) + (from.username ? ' @' + from.username : '') + '\n\n' + rideText(r)); });
}

function leaveRide(from, day, track) {
  locked(function () {
    var r = rides().filter(function (x) { return x.day === day && x.track === track; })[0];
    (r ? r.people : []).forEach(function (p) { if (p.id === String(from.id)) botSheet('Покатушки', RIDE_COLS).getRange(p.row, 3).setValue(''); });
  });
  say(from.id, 'Убрал тебя из списка: ' + TRACKS[track] + ', ' + dayText(day) + '.');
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

// Раз в день: если до гонки неделя, готовит напоминание и кладёт его в оргчат на подтверждение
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
function menu() { return { keyboard: [[{ text: MENU.races }, { text: MENU.mine }], [{ text: MENU.ride }, { text: MENU.subs }]], resize_keyboard: true, is_persistent: true }; }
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
  botSheet('Подписчики', SUB_COLS); botSheet('Покатушки', RIDE_COLS);
  if (!secret('BOT_HOOK')) props.setProperty('BOT_HOOK', Utilities.getUuid().split('-').join(''));
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'weekReminder') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('weekReminder').timeBased().everyDays(1).atHour(11).inTimezone(TZ).create();
  api('setMyCommands', { commands: [{ command: 'start', description: 'Меню' }], scope: { type: 'all_private_chats' } });
  var ok = api('setWebhook', { url: WEBAPP_URL + '?tg=' + secret('BOT_HOOK'), allowed_updates: ['message', 'callback_query'], drop_pending_updates: true });
  console.log(ok ? 'Бот подключён' : 'Telegram не принял адрес, смотри ошибку выше');
}
function botOff() { console.log(api('deleteWebhook', {}) ? 'Бот отключён' : 'Не получилось'); }
