/**
 * Катаемся Чатом — регистрации на гонки (racechat.pt)
 * Гонки описаны в events.js на сайте: этот скрипт читает их оттуда. Новая гонка → правим только events.js.
 * Код на чистом ES5 (var, без стрелок и шаблонных строк) — работает и на Rhino, и на V8.
 *
 * ОБНОВЛЕНИЕ
 *  1. Сначала выложить на сайт events.js, index.html и rotax/index.html, потом менять этот скрипт.
 *  2. Вставить файл целиком. Токенов в нём нет: GH_TOKEN (фото → GitHub) и BOT_TOKEN (Telegram) лежат
 *     в отдельном файле Secrets.gs в самом Apps Script (var SECRETS = {...}) или в «Свойствах скрипта».
 *  3. Выбрать checkEvents → «Выполнить»: проверит events.js и токены.
 *  4. Выбрать setup → «Выполнить»: добавит в таблицы столбцы «Статус», «Код отмены», «Проверен».
 *  5. «Развернуть» → «Управление развёртываниями» → ✏️ → «Новая версия» → «Развернуть».
 *     Просто сохранить — недостаточно. URL не меняется.
 *
 * API
 *  GET  ?action=events&lang=ru|pt|en        → { ok, events: [...] }  ближайшие гонки: дата, цена, сколько едут, места
 *  GET  ?event=ID                           → { regs: [...] }
 *  GET  ?action=register&event=ID&name=...  → { ok: true, code, regs, payment } | { ok: false, reason }
 *  GET  ?action=cancel&event=ID&code=...    → { ok: true, refund, regs } | { ok: false, reason }
 *  GET  ?action=my&auth=... | &code=...     → { ok: true, entries: [...] }   мои записи и оплата
 *  POST { action: 'photo', event, code, photoBase64 }
 *  К любому GET можно добавить callback=cb (JSONP). Те же действия доступны через POST с JSON.
 *  reason: full | duplicate | mate_dup | invalid | closed | busy | not_found | unauthorized | error
 *
 * КТО ПИШЕТ
 *  auth       строка initData из Telegram Mini App, подпись проверяется токеном бота
 *  api_key    ключ для своего бота (только POST, свойство скрипта API_KEY). С ним верим telegram_id и username
 *  без них    запись принимаем, но помечаем как непроверенную; присланный telegram_id игнорируем
 */

var EVENTS_URL = 'https://racechat.pt/events.js';
var SITE_URL = 'https://racechat.pt/';
var TZ = 'Europe/Lisbon';
var AUTH_MAX_AGE_H = 24;     // сколько живёт подпись Telegram

var CORE_CHAT = -1003970912551;   // оргчат: «✅ Новая регистрация»
var PAY = { revolut: 'https://revolut.me/renat1xmv', iban: 'LT843250088480951926', ibanName: 'Renat Ashrafedinov' };

var GITHUB = { repo: 'evgburan/Karting_Pt', branch: 'main', dir: 'photos' };
var PHOTO_WINDOW_MIN = 30;   // фото принимаем только к свежей регистрации

// Заголовки столбцов в таблицах (порядок столбцов можно менять — ищем по названию)
var COL = {
  ts: 'Дата', mode: 'Формат', name: 'Имя', handle: 'Telegram',
  mate: 'Напарник', mateHandle: 'Telegram напарника', team: 'Команда',
  tgid: 'Telegram ID', beginner: 'Новичок', hide: 'Скрыть ник',
  due: 'К оплате €', photo: 'Фото', paid: 'Оплачено', note: 'Комментарий',
  session: 'Окно', kart: 'Карт', exp: 'Опыт', height: 'Рост, см', weight: 'Вес, кг',
  status: 'Статус', code: 'Код отмены', verified: 'Проверен'
};
var NEW_COLS = ['status', 'code', 'verified'];   // добавляются в таблицу сами
var CANCELLED = 'Отменена';
var BOOL_COLS = ['beginner', 'hide', 'paid', 'verified'];
var MODE_LABEL = { team: 'Команда', draft: 'Жеребьёвка', ironman: 'Iron Man' };

// ───────────────────────── HTTP ─────────────────────────

function doGet(e) {
  var p = (e && e.parameter) || {};
  return respond(handle(p, false), safeCallback(p.callback));
}

function doPost(e) {
  if (e && e.parameter && e.parameter.tg) return botHook(e);     // сообщения боту — файл Bot.gs
  var data;
  try { data = JSON.parse(e.postData.contents); } catch (err) { data = null; }
  if (!data || typeof data !== 'object') return respond({ ok: false, reason: 'invalid' });
  var trusted = false;
  if (data.api_key) {
    var key = secret('API_KEY');
    if (key.length < 20 || String(data.api_key) !== key) return respond({ ok: false, reason: 'unauthorized' });
    trusted = true;
  }
  return respond(handle(data, trusted));
}

function handle(p, trusted) {
  try {
    if (p.action === 'register') return register(p, identify(p, trusted));
    if (p.action === 'cancel') return cancel(p, identify(p, trusted));
    if (p.action === 'my') return myEntries(p, identify(p, trusted));
    if (p.action === 'photo') return savePhoto(p, identify(p, trusted));
    if (p.action === 's26') return s26Hit(p);                       // счётчик итогов сезона — файл Bot.gs
    if (p.action === 'events') return { ok: true, events: publicEvents(p.lang) };
    if (p.action) return { ok: false, reason: 'invalid' };
    return { regs: listRegs(p.event) };
  } catch (err) {
    console.error(err);
    return { ok: false, reason: 'error' };
  }
}

function respond(obj, cb) {
  var json = JSON.stringify(obj);
  if (cb) {
    return ContentService.createTextOutput(cb + '(' + json + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function safeCallback(cb) {
  return /^[A-Za-z_$][A-Za-z0-9_$]{0,80}$/.test(cb || '') ? cb : '';
}

// ───────────────────────── Гонки (events.js) ─────────────────────────

var _events = null;
function events() {
  if (_events) return _events;
  var cache = CacheService.getScriptCache();
  var raw = cache.get('events');
  if (!raw) {
    try {
      raw = JSON.stringify(fetchEvents());
      cache.put('events', raw, 300);
      cache.put('events_backup', raw, 21600);
    } catch (err) {
      console.error(err);
      raw = cache.get('events_backup');       // сайт недоступен или в файле опечатка — живём на прошлой копии
      if (!raw) throw err;
    }
  }
  _events = JSON.parse(raw);
  return _events;
}

function fetchEvents() {
  var resp = UrlFetchApp.fetch(EVENTS_URL, { muteHttpExceptions: true });
  if (resp.getResponseCode() !== 200) throw new Error('events.js: HTTP ' + resp.getResponseCode());
  return parseEvents(resp.getContentText('UTF-8'));
}

function parseEvents(text) {
  var from = text.indexOf('[', text.indexOf('window.RC_EVENTS'));
  var list = JSON.parse(text.slice(from, text.lastIndexOf(']') + 1));
  var seen = {};
  list.forEach(function (ev) {
    if (!ev.id || seen[ev.id]) throw new Error('events.js: пустой или повторный id ' + ev.id);
    seen[ev.id] = true;
    if (isNaN(new Date(ev.start).getTime())) throw new Error('events.js: неверная дата start у ' + ev.id);
    if (ev.status === 'open' && !ev.sheetId) throw new Error('events.js: нет sheetId у ' + ev.id);
  });
  return list;
}

function eventById(id) {
  var list = events();
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
  return null;
}

function isUpcoming(ev) { return !ev.done && new Date(ev.start).getTime() > new Date().getTime(); }
function isOpen(ev) {
  return ev.status === 'open' && isUpcoming(ev) && !(ev.regClose && new Date(ev.regClose).getTime() <= new Date().getTime());
}

function whenText(ev) {
  var months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var d = new Date(ev.start);
  return Number(Utilities.formatDate(d, TZ, 'd')) + ' ' + months[Number(Utilities.formatDate(d, TZ, 'M')) - 1] +
    ' в ' + Utilities.formatDate(d, TZ, 'HH:mm') + ', ' + ev.venue;
}

// [{q,5},{r,10},{q,5},{r,10}] → «2 × (5 мин квалификации + 10 мин гонки), карты 390cc.»
function formatText(ev) {
  if (ev.dmFormat) return ev.dmFormat;
  var parts = (ev.format || []).map(function (f) { return f.min + ' мин ' + (f.k === 'q' ? 'квалификации' : 'гонки'); });
  var half = parts.length / 2;
  var s = parts.join(' + ');
  if (parts.length > 2 && parts.slice(0, half).join() === parts.slice(half).join()) s = '2 × (' + parts.slice(0, half).join(' + ') + ')';
  if (ev.karts) s += (s ? ', ' : '') + ev.karts;
  return s ? s + '.' : '';
}

function priceOf(ev, mode) {
  if (ev.modes) return ev.modes[mode] ? ev.modes[mode].price * (ev.modes[mode].people || 1) : 0;
  return ev.price || 0;
}

function capacity(ev, rows) {
  if (ev.kind === 'endurance') return { unit: 'teams', going: pilotsUsed(rows), used: teamsUsed(rows), max: ev.maxTeams || 0 };
  if (ev.kind === 'rental') return { unit: 'drivers', going: rows.length, used: rows.length, max: (ev.windowCap || 0) * ev.sessions.length };
  return { unit: 'drivers', going: rows.length, used: rows.length, max: ev.max || 0 };
}

// Описание ближайших гонок для ботов и ассистентов
function publicEvents(lang) {
  return events().filter(function (ev) { return isUpcoming(ev) && !ev.hidden; }).map(function (ev) {
    var tx = (ev.text && (ev.text[lang] || ev.text.ru)) || {};
    var o = {
      id: ev.id, name: tx.name || ev.title, kind: ev.kind, start: ev.start, venue: ev.venue, map: ev.mapUrl || '',
      description: (tx.desc || []).join('\n').replace(/<[^>]+>/g, ''),
      rules: (tx.rules || []).map(function (r) { return r.join(': '); }),
      format: ev.format || [], beginners: !!ev.beginners, registration: isOpen(ev) ? 'open' : (ev.status === 'open' ? 'closed' : 'soon'),
      currency: 'EUR', price: ev.price || null, url: SITE_URL, required: ['name']
    };
    var rows = ev.sheetId ? readRows(sheetOf(ev)) : [];
    var c = capacity(ev, rows);
    o.going = c.going;
    o.left = c.max ? Math.max(0, c.max - c.used) : null;
    o.left_unit = c.unit;
    if (ev.modes) {
      o.required.push('mode');
      o.modes = Object.keys(ev.modes).map(function (k) {
        var m = (tx.modes && tx.modes[k]) || {};
        return { id: k, name: m.t || MODE_LABEL[k] || k, description: m.d || '', price_per_driver: ev.modes[k].price, drivers: ev.modes[k].people || 1,
          required: k === 'team' ? ['mate'] : [] };
      });
      // нечётный пилот жеребьёвки ждёт пару: место для ещё одного есть, даже если команды кончились
      o.draft_waiting = countMode(rows, 'draft') % 2 === 1;
    }
    if (ev.kind === 'rental') {
      o.required.push('session', 'height', 'weight');
      o.sessions = ev.sessions.map(function (s) {
        return { id: s, left: ev.windowCap ? Math.max(0, ev.windowCap - inSession(rows, s)) : null };
      });
      o.karts = Object.keys(ev.classes || {});
    }
    if (o.registration === 'open' && o.left === 0 && !o.draft_waiting) o.registration = 'full';
    return o;
  });
}

function inSession(rows, session) {
  return rows.filter(function (r) { return r.session === session; }).length;
}

// ───────────────────────── Кто пишет ─────────────────────────

function identify(p, trusted) {
  var none = { verified: false, tgid: '', username: '' };
  if (trusted) {
    var id = String(p.telegram_id || '');
    return /^\d{1,20}$/.test(id) ? { verified: true, tgid: id, username: normHandle(p.username) } : none;
  }
  return checkInitData(p.auth) || none;
}

// Подпись Telegram Mini App: core.telegram.org/bots/webapps → Validating data received via the Mini App
function checkInitData(initData) {
  var token = secret('BOT_TOKEN');
  if (!initData || !token) return null;
  try {
    var f = {};
    String(initData).split('&').forEach(function (kv) {
      var i = kv.indexOf('=');
      f[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' '));
    });
    var check = Object.keys(f).filter(function (k) { return k !== 'hash'; }).sort()
      .map(function (k) { return k + '=' + f[k]; }).join('\n');
    var key = Utilities.computeHmacSha256Signature(token, 'WebAppData');
    var sig = Utilities.computeHmacSha256Signature(Utilities.newBlob(check).getBytes(), key);
    var hex = sig.map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
    if (hex !== f.hash) return null;
    var age = new Date().getTime() / 1000 - Number(f.auth_date);
    if (!(age < AUTH_MAX_AGE_H * 3600)) return null;
    var user = JSON.parse(f.user);
    return { verified: true, tgid: String(user.id), username: normHandle(user.username) };
  } catch (err) {
    return null;
  }
}

// Отпечаток ника: по нему сайт узнаёт уже известный ник, сам ник наружу не уходит.
// Такая же функция есть в index.html — менять только вместе.
function handleHash(h) {
  h = normHandle(h);
  if (!h) return '';
  var x = 2166136261;
  for (var i = 0; i < h.length; i++) {
    x ^= h.charCodeAt(i);
    x = (x + (x << 1) + (x << 4) + (x << 7) + (x << 8) + (x << 24)) >>> 0;
  }
  return x.toString(36);
}

// ───────────────────────── Список ─────────────────────────

function listRegs(eventId) {
  var ev = eventById(eventId);
  if (!ev || !ev.sheetId) return [];
  return publicRegs(ev, readRows(sheetOf(ev)));
}

function publicRegs(ev, rows) {
  return rows.map(function (r) { return publicReg(ev, r); });
}

// Что уходит наружу: без Telegram ID, кода отмены и служебных полей. Скрытый ник — только отпечатком
function publicReg(ev, r) {
  var o = { name: r.name, handle: r.hide ? '' : r.handle, hideHandle: !!r.hide, beginner: !!r.beginner, photoUrl: r.photo || '' };
  if (r.hide && r.handle) {
    o.hid = handleHash(r.handle);
    // у старых фото ник стоит в имени файла
    if (decodeURIComponent(o.photoUrl).toLowerCase().indexOf('/' + normHandle(r.handle) + '.jpg') >= 0) o.photoUrl = '';
  }
  if (ev.kind === 'endurance') {
    o.mode = r.mode;
    o.team = r.team;
    o.mate = r.mate;
    o.mateHid = handleHash(r.mateHandle);     // напарник сам согласия на публикацию ника не давал
  }
  if (ev.kind === 'rental') {
    o.session = r.session;
    o.kart = r.kart;
  }
  return o;
}

// ───────────────────────── Регистрация ─────────────────────────

function register(p, who) {
  var ev = eventById(p.event);
  if (!ev || !isOpen(ev)) return { ok: false, reason: 'closed' };

  var name = clean(p.name, 60);
  var handle = cleanHandle(p.handle);
  if (!name) return { ok: false, reason: 'invalid' };

  var mode = '', mate = '', mateHandle = '', team = '';
  if (ev.kind === 'endurance') {
    mode = String(p.mode || '');
    if (!MODE_LABEL[mode] || !ev.modes[mode]) return { ok: false, reason: 'invalid' };
    if (mode === 'team') {
      mate = clean(p.mate, 60);
      mateHandle = cleanHandle(p.mate_handle);
      team = clean(p.team, 40);
      if (!mate) return { ok: false, reason: 'invalid' };
    }
  }

  var session = '', kart = '', exp = '', height = '', weight = '';
  if (ev.kind === 'rental') {
    session = String(p.session || '');
    kart = String(p.kart || '');
    exp = clean(p.exp, 40);
    height = Number(p.height);
    weight = Number(p.weight);
    if (ev.sessions.indexOf(session) < 0 || (kart && !ev.classes[kart])) return { ok: false, reason: 'invalid' };
    if (!(height >= 120 && height <= 230) || !(weight >= 30 && weight <= 200)) return { ok: false, reason: 'invalid' };
  }

  var me = { name: name, handle: handle, tgid: who.tgid };
  var partner = mode === 'team' ? { name: mate, handle: mateHandle, tgid: '' } : null;
  if (partner && samePerson(me, partner)) return { ok: false, reason: 'invalid' };

  var row, fresh;
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return { ok: false, reason: 'busy' };
  try {
    var sh = sheetOf(ev);
    ensureColumns(sh);
    var rows = readRows(sh);

    // Дубли: и сам пилот, и его напарник не должны уже стоять в таблице (ни пилотом, ни напарником)
    for (var i = 0; i < rows.length; i++) {
      if (ev.kind === 'rental' && rows[i].session !== session) continue;   // в прокате можно взять несколько сессий
      var people = peopleOf(rows[i]);
      for (var j = 0; j < people.length; j++) {
        if (samePerson(me, people[j])) return { ok: false, reason: 'duplicate' };
        if (partner && samePerson(partner, people[j])) return { ok: false, reason: 'mate_dup' };
      }
    }

    // Места
    if (ev.kind === 'rental' && ev.windowCap && inSession(rows, session) >= ev.windowCap) return { ok: false, reason: 'full' };
    if (ev.kind === 'sprint' && ev.max && rows.length >= ev.max) return { ok: false, reason: 'full' };
    if (ev.kind === 'endurance' && ev.maxTeams) {
      // нечётный пилот жеребьёвки встаёт в пару к уже записанному — новая команда не нужна
      var need = mode === 'draft' ? (countMode(rows, 'draft') % 2 === 0 ? 1 : 0) : 1;
      if (teamsUsed(rows) + need > ev.maxTeams) return { ok: false, reason: 'full' };
    }

    row = {
      ts: new Date(), name: name, handle: handle, tgid: who.tgid,
      beginner: toBool(p.beginner), hide: toBool(p.hide), paid: false, verified: who.verified,
      code: 'r' + Utilities.getUuid().split('-').join('').slice(0, 19)   // буква впереди, чтобы таблица не приняла код за число
    };
    var due = priceOf(ev, mode);
    if (due) row.due = due;
    if (ev.kind === 'endurance') {
      row.mode = MODE_LABEL[mode];
      row.mate = mate;
      row.mateHandle = mateHandle;
      row.team = team;
    }
    if (ev.kind === 'rental') {
      row.session = session;
      row.kart = kart ? ev.classes[kart].label : 'На месте';
      row.exp = exp;
      row.height = height;
      row.weight = weight;
    }
    writeRow(sh, row);
    SpreadsheetApp.flush();
    fresh = readRows(sh);
  } finally {
    lock.releaseLock();
  }
  row._session = session;
  row._kartCode = kart;
  notifyTelegram(ev, row, mode, who, fresh);
  return { ok: true, code: row.code, payment: payment(due), regs: publicRegs(ev, fresh) };
}

function payment(due) {
  return due ? { amount: due, currency: 'EUR', revolut: PAY.revolut, iban: PAY.iban, name: PAY.ibanName } : null;
}

// ───────────────────────── Отмена и «мои записи» ─────────────────────────

// Своя запись: совпал проверенный Telegram ID или код отмены
function isMine(r, code, who) {
  return (code.length === 20 && r.code === code) || (who.verified && r.tgid === who.tgid);
}

function cancel(p, who) {
  var ev = eventById(p.event);
  if (!ev || !ev.sheetId || !isUpcoming(ev)) return { ok: false, reason: 'closed' };
  var code = String(p.code || '');
  var session = String(p.session || '');
  var target = null, fresh;

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return { ok: false, reason: 'busy' };
  try {
    var sh = sheetOf(ev);
    ensureColumns(sh);
    var mine = readRows(sh).filter(function (r) { return isMine(r, code, who) && (!session || r.session === session); });
    if (!mine.length) return { ok: false, reason: 'not_found' };
    if (mine.length > 1) return { ok: false, reason: 'invalid' };   // несколько окон проката — нужно указать session
    target = mine[0];
    setCell(sh, target._row, 'status', CANCELLED);
    SpreadsheetApp.flush();
    fresh = readRows(sh);
  } finally {
    lock.releaseLock();
  }

  try {
    if (secret('BOT_TOKEN')) {
      if (target.tgid) sendTelegram(target.tgid, 'Запись отменена: ' + ev.title + '.' + (target.paid ? ' Оплата отмечена, организатор напишет про возврат.' : ''));
      sendTelegram(CORE_CHAT, '❌ Отмена · ' + ev.title + '\n' + target.name + (target.mate ? ' + ' + target.mate : '') +
        (target.paid ? '\n💶 Оплачено — нужен возврат' : '') + '\n' + totalText(ev, fresh));
    }
  } catch (err) {
    console.error(err);
  }
  return { ok: true, refund: !!target.paid, regs: publicRegs(ev, fresh) };
}

function myEntries(p, who) {
  var code = String(p.code || '');
  if (!who.verified && code.length !== 20) return { ok: false, reason: 'unauthorized' };
  var out = [];
  events().filter(function (ev) { return isUpcoming(ev) && ev.sheetId; }).forEach(function (ev) {
    readRows(sheetOf(ev)).forEach(function (r) {
      if (!isMine(r, code, who)) return;
      out.push({ event: ev.id, title: ev.title, start: ev.start, venue: ev.venue, name: r.name, mode: r.mode, mate: r.mate,
        session: r.session, paid: r.paid, payment: r.paid ? null : payment(priceOf(ev, r.mode)) });
    });
  });
  return { ok: true, entries: out };
}

function peopleOf(r) {
  var out = [{ name: r.name, handle: r.handle, tgid: r.tgid }];
  if (r.mate) out.push({ name: r.mate, handle: r.mateHandle, tgid: '' });
  return out;
}

// Один и тот же человек: совпал Telegram ID, @ник или имя
function samePerson(a, b) {
  if (a.tgid && b.tgid && String(a.tgid) === String(b.tgid)) return true;
  if (a.handle && b.handle && normHandle(a.handle) === normHandle(b.handle)) return true;
  return !!a.name && normName(a.name) === normName(b.name);
}

function countMode(rows, mode) {
  var n = 0;
  for (var i = 0; i < rows.length; i++) if (rows[i].mode === mode) n++;
  return n;
}

function teamsUsed(rows) {
  return countMode(rows, 'team') + countMode(rows, 'ironman') + Math.ceil(countMode(rows, 'draft') / 2);
}

function pilotsUsed(rows) {
  return countMode(rows, 'team') * 2 + countMode(rows, 'draft') + countMode(rows, 'ironman');
}

// ───────────────────────── Telegram ─────────────────────────

// Участнику — подтверждение с оплатой (если открыл форму из Telegram и писал боту), в оргчат — кто записался
function notifyTelegram(ev, row, mode, who, rows) {
  if (!secret('BOT_TOKEN')) return;
  try {
    var tgid = who.tgid;
    var amount = row.due;
    var dmWhen = 'Ждём тебя ' + whenText(ev) + '.';
    var proof = !who.verified ? '\n⚠️ Без проверки Telegram'
      : (row.handle && normHandle(row.handle) !== who.username ? '\n⚠️ Записал ' + (who.username ? '@' + who.username : 'Telegram ID ' + tgid) : '');
    if (ev.kind === 'rental') {
      var kl = row._kartCode ? ev.classes[row._kartCode].label : 'класс выберешь на месте';
      if (tgid) {
        var rl = ['🏁 ' + row.name + ', ты записан!', '', dmWhen, 'Окно ' + row._session + ' · ' + kl + '.', 'Рост ' + row.height + ' см, вес ' + row.weight + ' кг — подгоним карт под тебя.'];
        if (ev.price) rl.push('', '💶 Оплата €' + ev.price + ':', 'Revolut: ' + PAY.revolut, 'IBAN: ' + PAY.iban + ' (' + PAY.ibanName + ')', 'В назначении укажи своё имя.');
        else rl.push('', '💶 Цену и оплату пришлём отдельно.');
        rl.push('', formatText(ev) + ' До встречи на трассе! 🛞');
        sendTelegram(tgid, rl.join('\n'));
      }
      var inS = 0;
      for (var n = 0; n < rows.length; n++) if (rows[n].session === row._session) inS++;
      sendTelegram(CORE_CHAT, '✅ Новая регистрация · ' + ev.title + '\n' + row.name + (row.handle ? ' (' + row.handle + ')' : '') +
        '\nОкно ' + row._session + ' · ' + kl + ' · ' + row.height + ' см / ' + row.weight + ' кг' +
        '\nВ окне: ' + inS + (ev.windowCap ? ' / ' + ev.windowCap : '') + (row.exp ? '\nОпыт: ' + row.exp : '') + proof);
      return;
    }
    if (tgid) {
      var lines = ['🏁 ' + row.name + ', ты в гонке!', '', dmWhen];
      if (ev.kind === 'endurance') lines.push('Формат участия: ' + row.mode + (mode === 'team' ? ' с ' + row.mate + (row.team ? ' («' + row.team + '»)' : '') : ''));
      if (amount && mode === 'team') {
        lines.push('', '💶 Оплата: €' + ev.modes.team.price + ' с участника — каждый платит за себя, или €' + amount + ' сразу за двоих:',
          'Revolut: ' + PAY.revolut, 'IBAN: ' + PAY.iban + ' (' + PAY.ibanName + ')',
          'В назначении укажи своё имя, а если платишь за двоих — оба имени.');
      } else if (amount) {
        lines.push('', '💶 Оплата €' + amount + ':', 'Revolut: ' + PAY.revolut, 'IBAN: ' + PAY.iban + ' (' + PAY.ibanName + ')', 'В назначении укажи своё имя.');
      }
      lines.push('', formatText(ev) + ' До встречи на трассе! 🛞');
      sendTelegram(tgid, lines.join('\n'));
    }
    var line = row.name + (row.handle ? ' (' + row.handle + ')' : '');
    if (ev.kind === 'endurance') line += ' · ' + row.mode + (mode === 'team' ? ' + ' + row.mate + (row.team ? ' «' + row.team + '»' : '') : '');
    sendTelegram(CORE_CHAT, '✅ Новая регистрация · ' + ev.title + '\n' + line + '\n' + totalText(ev, rows) + proof);
  } catch (err) {
    console.error(err);
  }
}

function totalText(ev, rows) {
  if (ev.kind === 'endurance') return 'Едут: ' + pilotsUsed(rows) + ' · команд: ' + teamsUsed(rows) + (ev.maxTeams ? ' / ' + ev.maxTeams : '');
  return 'Едут: ' + rows.length + (ev.kind === 'sprint' && ev.max ? ' / ' + ev.max : '');
}

function sendTelegram(chatId, text) {
  UrlFetchApp.fetch('https://api.telegram.org/bot' + secret('BOT_TOKEN') + '/sendMessage', {
    method: 'post', contentType: 'application/json',
    payload: JSON.stringify({ chat_id: chatId, text: text }),
    muteHttpExceptions: true
  });
}

// Токен: из SECRETS (файл Secrets.gs, живёт только в Apps Script), иначе из «Свойств скрипта»
function secret(name) {
  return (typeof SECRETS !== 'undefined' && SECRETS[name]) || PropertiesService.getScriptProperties().getProperty(name) || '';
}

// Проверка из редактора: выбрать testTelegram → «Выполнить» → в оргчат придёт тестовое сообщение
function testTelegram() {
  sendTelegram(CORE_CHAT, 'Тест уведомлений · регистрации racechat.pt');
}

// ───────────────────────── Фото → GitHub ─────────────────────────

function savePhoto(d, who) {
  var ev = eventById(d.event);
  if (!ev || !ev.sheetId) return { ok: false, reason: 'closed' };
  var m = String(d.photoBase64 || '').match(new RegExp('^data:image/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$'));
  if (!m || m[2].length > 3000000) return { ok: false, reason: 'invalid' };

  // Только к своей свежей регистрации, у которой ещё нет фото
  var sh = sheetOf(ev);
  var now = new Date().getTime();
  var mine = readRows(sh).filter(function (r) {
    return isMine(r, String(d.code || ''), who) && !r.photo && r.ts instanceof Date && now - r.ts.getTime() < PHOTO_WINDOW_MIN * 60000;
  });
  var target = mine[mine.length - 1];
  if (!target) return { ok: false, reason: 'not_found' };

  var token = secret('GH_TOKEN');
  if (!token) return { ok: false, reason: 'no_token' };

  var key = photoKey(target.hide ? '' : target.handle, target.name);
  var path = GITHUB.dir + '/' + encodeURIComponent(key + '.jpg');
  var url = 'https://api.github.com/repos/' + GITHUB.repo + '/contents/' + path;
  var headers = {
    Authorization: 'token ' + token,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'racechat-registration'      // без User-Agent GitHub отвечает 403
  };
  var cur = UrlFetchApp.fetch(url + '?ref=' + GITHUB.branch, { method: 'get', headers: headers, muteHttpExceptions: true });
  var body = { message: 'Photo: ' + key + ' (' + ev.title + ')', content: m[2], branch: GITHUB.branch };
  // Чужое фото не затираем: заменить старое можно, только если ник подтверждён Telegram
  var owner = who.verified && target.handle && normHandle(target.handle) === who.username;
  if (cur.getResponseCode() === 200 && !owner) return { ok: false, reason: 'photo_exists' };
  if (cur.getResponseCode() === 200) body.sha = JSON.parse(cur.getContentText()).sha;
  var put = UrlFetchApp.fetch(url, {
    method: 'put', contentType: 'application/json', headers: headers,
    payload: JSON.stringify(body), muteHttpExceptions: true
  });
  var code = put.getResponseCode();
  if (code !== 200 && code !== 201) {
    console.error('GitHub ' + code + ': ' + put.getContentText());
    return { ok: false, reason: 'github_' + code };
  }
  var raw = 'https://raw.githubusercontent.com/' + GITHUB.repo + '/' + GITHUB.branch + '/' + path;
  setCell(sh, target._row, 'photo', raw);
  return { ok: true, photoUrl: raw };
}

// Ключ файла — как в getPhoto() на сайте: ник без @ в нижнем регистре, иначе имя-через-дефис
function photoKey(handle, name) {
  var h = normHandle(handle);
  if (h) return h;
  return String(name || '').toLowerCase().split(' ').filter(function (s) { return s; }).join('-');
}

// ───────────────────────── Таблица ─────────────────────────

function sheetOf(ev) {
  return SpreadsheetApp.openById(ev.sheetId).getSheets()[0];
}

// { key: номер столбца (1-based) } по заголовкам первой строки
function headerMap(sh) {
  var hdr = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0];
  var map = {};
  for (var key in COL) {
    for (var c = 0; c < hdr.length; c++) {
      if (String(hdr[c]).trim() === COL[key]) { map[key] = c + 1; break; }
    }
  }
  return map;
}

// Дописать недостающие служебные столбцы справа
function ensureColumns(sh) {
  var map = headerMap(sh);
  NEW_COLS.forEach(function (k) {
    if (map[k]) return;
    var c = sh.getLastColumn() + 1;
    if (c > sh.getMaxColumns()) sh.insertColumnAfter(sh.getMaxColumns());
    sh.getRange(1, c).setValue(COL[k]);
  });
}

// Действующие записи (отменённые остаются в таблице, но нигде не считаются)
function readRows(sh) {
  var map = headerMap(sh);
  if (!map.name) throw new Error('Нет столбца «' + COL.name + '» в ' + sh.getName());
  var last = sh.getLastRow();
  if (last < 2) return [];
  var values = sh.getRange(2, 1, last - 1, sh.getLastColumn()).getValues();
  var rows = [];
  for (var i = 0; i < values.length; i++) {
    var v = values[i];
    var get = function (k) { return map[k] ? v[map[k] - 1] : ''; };
    var name = String(get('name') || '').trim();
    if (!name || String(get('status')).trim() === CANCELLED) continue;
    rows.push({
      _row: i + 2,
      ts: get('ts'),
      name: name,
      handle: String(get('handle') || '').trim(),
      tgid: String(get('tgid') || '').trim(),
      beginner: toBool(get('beginner')),
      hide: toBool(get('hide')),
      photo: String(get('photo') || '').trim(),
      mode: modeCode(get('mode')),
      mate: String(get('mate') || '').trim(),
      mateHandle: String(get('mateHandle') || '').trim(),
      team: String(get('team') || '').trim(),
      session: String(get('session') || '').trim(),
      kart: kartCode(get('kart')),
      paid: toBool(get('paid')),
      code: String(get('code') || '').trim()
    });
  }
  return rows;
}

// Новая строка — сразу под последней заполненной (чекбоксы не сдвигают «конец» таблицы)
function writeRow(sh, row) {
  var map = headerMap(sh);
  var width = sh.getLastColumn();
  var line = [];
  for (var c = 0; c < width; c++) line.push('');
  for (var key in row) {
    if (map[key]) line[map[key] - 1] = safeCellValue(row[key]);
  }
  var target = lastFilledRow(sh, map.name) + 1;
  sh.getRange(target, 1, 1, width).setValues([line]);
  var rule = SpreadsheetApp.newDataValidation().requireCheckbox().build();
  BOOL_COLS.forEach(function (k) { if (map[k]) sh.getRange(target, map[k]).setDataValidation(rule); });
  return target;
}

function setCell(sh, rowNum, key, value) {
  var map = headerMap(sh);
  if (map[key]) sh.getRange(rowNum, map[key]).setValue(safeCellValue(value));
}

function lastFilledRow(sh, nameCol) {
  var last = sh.getLastRow();
  if (last < 2) return 1;
  var col = sh.getRange(2, nameCol, last - 1, 1).getValues();
  for (var i = col.length - 1; i >= 0; i--) if (String(col[i][0]).trim()) return i + 2;
  return 1;
}

// ───────────────────────── Оформление (запустить один раз) ─────────────────────────

// Проверка из редактора после правки events.js
function checkEvents() {
  fetchEvents().forEach(function (ev) {
    console.log(ev.id + ' · ' + whenText(ev) + ' · ' + (isOpen(ev) ? 'запись открыта' : 'запись закрыта') + ' · ' + formatText(ev));
  });
  console.log('BOT_TOKEN: ' + (secret('BOT_TOKEN') ? 'есть' : 'НЕТ') + ' · GH_TOKEN: ' + (secret('GH_TOKEN') ? 'есть' : 'НЕТ') +
    ' · API_KEY (для бота): ' + (secret('API_KEY') ? 'есть' : 'пока нет'));
}

function setup() {
  _events = fetchEvents();
  _events.forEach(function (ev) {
    if (!ev.sheetId) return;
    var sh = sheetOf(ev);
    sh.setName(ev.title);
    ensureColumns(sh);
    var width = sh.getLastColumn();
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, width).setFontWeight('bold').setBackground('#1a1a1a').setFontColor('#ffffff');
    var map = headerMap(sh);
    var widths = { session: 110, kart: 120, exp: 160, height: 80, weight: 80, ts: 140, mode: 110, name: 180, handle: 140, mate: 170, mateHandle: 150, team: 150, tgid: 110, beginner: 80, hide: 90, due: 90, photo: 120, paid: 90, note: 220, status: 100, code: 180, verified: 90 };
    for (var k in widths) if (map[k]) sh.setColumnWidth(map[k], widths[k]);
    if (map.ts) sh.getRange(2, map.ts, sh.getMaxRows() - 1, 1).setNumberFormat('dd.MM HH:mm');
    var last = lastFilledRow(sh, map.name);
    if (last >= 2) {
      var rule = SpreadsheetApp.newDataValidation().requireCheckbox().build();
      BOOL_COLS.forEach(function (key) { if (map[key]) sh.getRange(2, map[key], last - 1, 1).setDataValidation(rule); });
    }
  });
}

// ───────────────────────── Мелочи ─────────────────────────

function clean(s, max) {
  return String(s == null ? '' : s).split('<').join('').split('>').join('')
    .split(' ').filter(function (x) { return x; }).join(' ').trim().slice(0, max);
}

function cleanHandle(s) {
  var h = clean(s, 40).split(' ').join('');
  if (!h) return '';
  h = h.replace(/^@+/, '');
  return h ? '@' + h : '';
}

function normHandle(h) { return String(h || '').replace(/^@+/, '').toLowerCase().trim(); }
function normName(n) { return String(n || '').toLowerCase().split(' ').filter(function (x) { return x; }).join(' '); }

function toBool(v) { return v === true || v === 'TRUE' || v === 'true' || v === 1 || v === '1'; }

// «Карт» в таблице хранится подписью (Rotax Max) — обратно в код (max)
function kartCode(label) {
  var s = String(label || '').trim().toLowerCase();
  var list = events();
  for (var i = 0; i < list.length; i++) {
    var cl = list[i].classes;
    if (!cl) continue;
    for (var k in cl) if (cl[k].label.toLowerCase() === s || k === s) return k;
  }
  return s === 'на месте' ? '' : s;
}

function modeCode(label) {
  var s = String(label || '').trim().toLowerCase();
  for (var k in MODE_LABEL) if (MODE_LABEL[k].toLowerCase() === s || k === s) return k;
  return '';
}

// Защита от формул в ячейках: строка, начинающаяся с = + -, пишется как текст
function safeCellValue(v) {
  if (typeof v === 'string' && /^[=+-]/.test(v)) return "'" + v;
  return v;
}
