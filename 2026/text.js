/* Итоги сезона 2026: все тексты на трёх языках. Общий файл для страницы и для картинок бота в /2026/cards/. */
const pl = (n, a, b, c) => n % 10 == 1 && n % 100 != 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c;
const T = {
  ru: {
    title: 'Сезон 2026', all: 'Весь сезон', close: 'Закрыть', sec: 'с', dec: ',', race: n => `гонка ${n}`,
    ev: { 'kiro': ['KIRO', '28 марта', 'KIRO, март'], 'campera-apr': ['Кампера', '12 апреля', 'Кампера, апрель'], 'kip-may': ['Палмела', '23 мая', 'Палмела, май'], 'almeirim-jun': ['Алмейрин', '6 июня', 'Алмейрин, июнь'], 'batalha-sep': ['Баталия', '19 сентября', 'Баталия, сентябрь'], 'campera-oct': ['Кампера', '18 октября', 'Кампера, октябрь'], 'endurance-nov': ['Эндуранс в Палмеле', '1 ноября', 'Эндуранс в Палмеле, ноябрь'] },
    coverH: 'Вот это мы накатали!', coverP: 'В марте просто приехали покататься в KIRO. А в ноябре уже рубились в эндурансе 50 минут, руль на двоих. Потели, крутились, обгоняли и снова лезли в карт : )',
    nums: ['событий', 'трасс', 'пилотов'],
    dayH: 'пилотов за один день', dayP: 'Кампера, 12 апреля. Столько за сезон больше не собиралось. Для 24 из них это была первая гонка сезона.',
    gapH: 'Самый плотный финиш', gapP: 'Dimas Calcai и Alex Bashlykov. Баталия, спринт A5, борьба за шестое место. На скорости 60 км/ч это 27 сантиметров, кроссовок длиннее.',
    nomH: 'Отдельно отметим', nomH2: 'И ещё',
    nom: [['Ни одной не пропустили', 'Dimas Calcai, Vladislav Shkutte', '7 событий из 7'], ['Прокачка года', 'Miguel Bento', '18-е место в мае, две победы осенью'], ['Приехал, победил, уехал', 'Andrei Musinov', '3 победы в 5 гонках'], ['Чистая езда', 'Igor Arkhangelskii', 'Лучший баланс голосов за чистую борьбу'], ['Не по одному', 'Бураны, Ашрафединовы, Жилкины, Frezza', 'Четыре фамилии, в каждой по два пилота']],
    champH: 'Борьба за очки', champP: 'Между вторым и седьмым местом всего 23 очка, а шестое и седьмое разделили два.', pts: n => pl(n, 'очко', 'очка', 'очков'),
    endH: 'А теперь твой сезон', endP: 'Бот пришлёт личные итоги и планы на 2027. А когда откроется запись на гонку, напишет.', send: 'Прислать мои итоги в Telegram', noTg: 'Без Telegram: найти себя по имени',
    findH: 'Найди себя', findPh: 'Имя или фамилия', none: 'Не нашли. Попробуй фамилию латиницей.',
    place: n => `${n}-е место в зачёте`,
    win: n => [`${pl(n, 'победа', 'победы', 'побед')} за сезон`, 'Победа'], pod: { 2: 'Второе место', 3: 'Третье место' }, podP: 'Лучший финиш сезона.',
    gap: o => `Плотный финиш с ${o}`, gapAt: ([k, v]) => k === 'camp' ? `Кампера, октябрь, гонка ${v}` : k === 'final' ? `Баталия, финал ${v}` : `Баталия, спринт ${v}`, forWin: 'борьба за победу', closest: 'Самый плотный финиш сезона.',
    heat: n => n > 1 ? ['победы в спринтах', 'Победа'] : ['', 'Победа в спринте'], heatP: 'Баталия, 19 сентября. Девять коротких заездов на группу.',
    pair: o => `50 минут на двоих с ${o}`, pairP: d => d ? 'Эндуранс в Палмеле. Пару выбрал жребий.' : 'Эндуранс в Палмеле, одна команда.', solo: '50 минут без замены', soloP: 'Эндуранс в Палмеле, зачёт Iron Man.',
    day: (e, kiro) => `${e.n} ${pl(e.n, 'пилот', 'пилота', 'пилотов')} за день. ` + (kiro ? 'С этой гонки начался сезон.' : `Для ${e.first} из них это была первая гонка сезона.`),
    path: n => `${n} ${pl(n, 'гоночный день', 'гоночных дня', 'гоночных дней')}`,
    upH: 'Прорыв года', upP: 'Vladislav Shkutte. Палмела, май: 18-й в квалификации, 9-й на финише. Видимо, просто хотел размяться.',
    winJ: n => n > 1 ? 'Полка для кубков просит пощады.' : 'Медаль можно показывать гостям.', podJ: { 2: 'Верхняя ступенька занята до 2027.', 3: 'Обзор с подиума всё равно лучше.' },
    top: { 4: 'Четвёртое место', 5: 'Пятое место' }, topJ: { 4: 'Подиум был на расстоянии вытянутой руки.', 5: 'Подиум уже видно невооружённым глазом.' },
    dist: m => m < 1 ? `На скорости 60 км/ч это ${Math.round(m * 100)} см.` : `На скорости 60 км/ч это ${m.toFixed(1).replace('.', ',')} м.`, distJ: m => m < .3 ? 'Кроссовок длиннее.' : m < 1.9 ? 'Меньше длины карта.' : m < 4 ? 'Пара картов в длину.' : 'И всё равно нервно.',
    rise: n => `${pl(n, 'позиция', 'позиции', 'позиций')} за одну гонку`, riseP: (q, p) => p <= 10 ? `${q}-е место в квалификации, ${p}-е на финише.` : 'Столько отыграно от квалификации до финиша.', riseJ: 'Стартовать впереди слишком скучно.',
    pole: n => n > 1 ? `Быстрее всех в квалификации, ${n} раза` : 'Быстрее всех в квалификации', poleJ: 'Целых несколько минут позади были вообще все.',
    fl: 'Лучший круг гонки', flJ: 'В этой гонке быстрее не ехал никто.', heatJ: 'Коротко, но считается.',
    pairJ: 'Кто из двоих медленнее, решили не выяснять.', team: n => `Команда «${n}».`, lapsN: n => `${n} ${pl(n, 'круг', 'круга', 'кругов')}.`, soloJ: 'Потеть пришлось за двоих.', soloUp: s => `Вторая половина на ${s} с быстрее первой. Усталость, видимо, помогает.`,
    mate: o => `Попутчик сезона: ${o}`, mateP: (n, m) => `Вместе на ${n} ${pl(n, 'гоночном дне', 'гоночных днях', 'гоночных днях')} из ${m}.`, mateJ: 'Пора ездить на одной машине и делить бензин.',
    fight: o => `Борьба дня: ${o}`, fightJ: 'Соседние строчки в результатах. В 2027 есть что выяснить.',
    dayJ: { 'kiro': 'Кто был, тот помнит. Кто не был, тот уже не догонит.', 'campera-apr': 'Очередь за кофе, говорят, была длиннее трассы.', 'kip-may': 'Искать свой карт приходилось по номеру, а себя в протоколе с лупой.', 'almeirim-jun': 'Июнь, солнце и комбинезон. Сауна в подарок.', 'batalha-sep': 'Столько стартов за день, что под конец путались в финалах.', 'campera-oct': 'Зато пробок на трассе не было.', 'endurance-nov': 'Пятьдесят минут подряд. Кто-то до сих пор разгибает пальцы.' },
    met: n => `${pl(n, 'пилот', 'пилота', 'пилотов')} на тех же гонках`, metJ: 'Половину узнаёшь только по шлему.', laps: 'кругов за один день', lapsP: (n, s) => `Баталия, ${n} ${pl(n, 'старт', 'старта', 'стартов')}. Руки вспомнили об этом утром.`, 
    starts: (n, b) => `${n} ${pl(n, 'старт', 'старта', 'стартов')}${b ? ' вместе со спринтами' : ''}.`, pathJ: n => n >= 6 ? 'Дома уже не спрашивают, куда ты.' : n >= 4 ? 'Это уже не хобби, это расписание.' : 'Дальше только чаще.',
    plansH: 'Планы на 2027', plansT: ['Планы', 'на 2027'], done: 'Пережить сезон 2026',
    mine: {
      title: () => 'Защитить титул. Без паники', gap: f => `Найти эти ${f.s.toFixed(3).replace('.', ',')} с до ${f.o}`, ahead: f => `Оторваться от ${f.o} больше чем на длину карта`,
      win: n => n > 1 ? `Найти место для кубка номер ${n + 1}` : 'Выиграть ещё раз, чтобы не думали, что случайно', pod: () => 'Подняться хотя бы на одну ступеньку',
      all: () => 'Пропустить одну гонку и проверить, начнут ли без меня', miss: e => `Собрать 7 из 7. Не хватило одной: ${e}`,
      team: n => `Заказать команде «${n}» одинаковые футболки`, up: () => 'Уставать пораньше: после этого почему-то едется быстрее', solo: () => 'Снова 50 минут без замены. Зачем, не знаю',
      rise: n => `Стартовать повыше, чтобы не обгонять ${n} человек`, pole: () => 'Быть быстрее всех не только в квалификации', over: o => `Обойти в зачёте ${o}`,
      heat: () => 'Напоминать о победе в спринте только по праздникам', laps: n => `Накачать руки. ${n} ${pl(n, 'круг', 'круга', 'кругов')} за день были намёком`, mate: o => `Скинуться на бензин с ${o}`,
      fl: () => 'Вспоминать про свой лучший круг не чаще раза в день', pair: o => `Снова поехать с ${o}, но рулить больше половины`, often: n => `Объяснить дома, почему ${n} гонок за год это мало`,
      fight: [o => `Выяснить с ${o}, кто быстрее`, o => `Объехать ${o}. Можно не на парковке`, o => `Закрыть вопрос с ${o}. На трассе`], once: () => 'Приехать вдвое чаще. После одного раза это несложно', more: n => `Приехать больше ${n} раз. ${n === 2 ? 'Два' : n === 3 ? 'Три' : 'Четыре'} были разминкой`
    },
    back: { 'kiro': ['Рассказывать новичкам, что сезон начинался с KIRO'], 'campera-apr': ['Запомнить хоть кого-то из 34 соперников на Кампере', 'Снова на Камперу. И не заехать в аутлет', 'Вернуться на Камперу и привезти друга'], 'kip-may': ['Найти свой карт в Палмеле с первого раза', 'Вернуться в Палмелу и привезти друга', 'Найти себя в протоколе Палмелы без лупы'], 'almeirim-jun': ['Вернуться в Алмейрин, но не в июньскую жару'], 'batalha-sep': ['Вернуться в Баталию и не запутаться в финалах'], 'campera-oct': ['Снова на Камперу. И не заехать в аутлет'], 'endurance-nov': ['Отпустить руль после эндуранса. Уже можно', 'Перестать считать эндуранс в минутах до замены'] },
    jokes: ['Тормозить позже. Но не настолько', 'Винить карт не чаще раза за гонку', 'Выиграть спор с весами на взвешивании', 'Сказать «ещё один заезд» и правда остановиться', 'Объяснить дома, зачем второй комбинезон', 'Не рассказывать про лучший круг за ужином', 'Выспаться перед гонкой. Хоть раз', 'Приехать до брифинга, а не во время', 'Обогнать кого-нибудь не на парковке', 'Похудеть на две десятых', 'Перестать тормозить там, где не надо', 'Смотреть в поворот, а не на соперника', 'Не говорить «я просто покататься»', 'Выучить, где апекс, и иногда туда попадать', 'Не спорить с хронометражем', 'Накачать предплечья хотя бы до 20 минут'],
    share: 'Поделиться', hold: 'Задержи палец на картинке и сохрани', copy: 'Скопировать ссылку', copied: 'Ссылка скопирована',
    nextH: 'Увидимся в 2027', nextP: 'Хочешь свои итоги? Бот пришлёт их в Telegram, а потом напишет, когда откроется запись на гонку.', nextTg: 'Увидимся на старте.', seeAll: 'Смотреть весь сезон'
  },
  en: {
    title: 'Season 2026', all: 'Full season', close: 'Close', sec: 's', dec: '.', race: n => `race ${n}`,
    ev: { 'kiro': ['KIRO', '28 March', 'KIRO, March'], 'campera-apr': ['Campera', '12 April', 'Campera, April'], 'kip-may': ['Palmela', '23 May', 'Palmela, May'], 'almeirim-jun': ['Almeirim', '6 June', 'Almeirim, June'], 'batalha-sep': ['Batalha', '19 September', 'Batalha, September'], 'campera-oct': ['Campera', '18 October', 'Campera, October'], 'endurance-nov': ['Palmela endurance', '1 November', 'Palmela endurance, November'] },
    coverH: 'What a season that was!', coverP: 'In March we just turned up at KIRO for a drive. By November we were battling through a 50-minute endurance race, two to a kart. We sweated, spun, overtook and climbed straight back in : )',
    nums: ['events', 'tracks', 'drivers'],
    dayH: 'drivers in one day', dayP: 'Campera, 12 April. Our biggest day of the season. For 24 of them it was the first race of the year.',
    gapH: 'The closest finish', gapP: 'Dimas Calcai and Alex Bashlykov. Batalha, sprint A5, fighting for sixth. At 60 km/h that is 27 centimetres. Your shoe is longer.',
    nomH: 'Worth a mention', nomH2: 'And also',
    nom: [['Never missed one', 'Dimas Calcai, Vladislav Shkutte', '7 events out of 7'], ['Most improved', 'Miguel Bento', '18th in May, two wins in the autumn'], ['Came, won, left', 'Andrei Musinov', '3 wins in 5 races'], ['Cleanest driving', 'Igor Arkhangelskii', 'Best balance of votes for clean racing'], ['Family names', 'Buran, Ashrafedinov, Zhilkin, Frezza', 'Four surnames, two drivers each']],
    champH: 'The fight for points', champP: 'Only 23 points between second and seventh. Sixth and seventh were two points apart.', pts: n => n === 1 ? 'point' : 'points',
    endH: 'Now your season', endP: 'The bot will send you your own recap and your plans for 2027, then message you when race sign-up opens.', send: 'Send my recap on Telegram', noTg: 'No Telegram? Find yourself by name',
    findH: 'Find yourself', findPh: 'First or last name', none: 'No match. Try just your last name.',
    place: n => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'} in the standings`,
    win: () => ['wins this season', 'A win'], pod: { 2: 'Second place', 3: 'Third place' }, podP: 'Best finish of the season.',
    gap: o => `Close finish with ${o}`, gapAt: ([k, v]) => k === 'camp' ? `Campera, October, race ${v}` : k === 'final' ? `Batalha, final ${v}` : `Batalha, sprint ${v}`, forWin: 'fighting for the win', closest: 'The closest finish of the season.',
    heat: n => n > 1 ? ['sprint wins', 'A win'] : ['', 'Sprint win'], heatP: 'Batalha, 19 September. Nine short sprints per group.',
    pair: o => `50 minutes shared with ${o}`, pairP: d => d ? 'Palmela endurance. The draw picked the pair.' : 'Palmela endurance, one team.', solo: '50 minutes, no driver change', soloP: 'Palmela endurance, Iron Man class.',
    day: (e, kiro) => `${e.n} drivers that day. ` + (kiro ? 'The race that opened the season.' : `For ${e.first} of them it was the first race of the season.`),
    path: n => `${n} race ${n === 1 ? 'day' : 'days'}`,
    upH: 'Charge of the year', upP: 'Vladislav Shkutte. Palmela, May: 18th in qualifying, 9th at the flag. Just warming up, apparently.',
    winJ: n => n > 1 ? 'The trophy shelf is begging for mercy.' : 'Feel free to show the medal to guests.', podJ: { 2: 'The top step is taken until 2027.', 3: 'The view from the podium is better anyway.' },
    top: { 4: 'Fourth place', 5: 'Fifth place' }, topJ: { 4: 'The podium was within arm’s reach.', 5: 'You can see the podium from there.' },
    dist: m => m < 1 ? `At 60 km/h that is ${Math.round(m * 100)} cm.` : `At 60 km/h that is ${m.toFixed(1)} m.`, distJ: m => m < .3 ? 'Your shoe is longer.' : m < 1.9 ? 'Less than one kart.' : m < 4 ? 'A kart or two.' : 'Still nerve-racking.',
    rise: () => 'places gained in one race', riseP: (q, p) => p <= 10 ? `P${q} in qualifying, P${p} at the flag.` : 'From qualifying to the chequered flag.', riseJ: 'Starting at the front is boring.',
    pole: n => n > 1 ? `Fastest in qualifying, ${n} times` : 'Fastest in qualifying', poleJ: 'For a few whole minutes, everyone was behind.',
    fl: 'Fastest lap of the race', flJ: 'Nobody went quicker in that one.', heatJ: 'Short, but it counts.',
    pairJ: 'They agreed not to check who was slower.', team: n => `Team “${n}”.`, lapsN: n => `${n} laps.`, soloJ: 'Sweating for two.', soloUp: s => `The second half was ${s} s a lap quicker than the first. Being tired helps, it seems.`,
    mate: o => `Travel buddy of the season: ${o}`, mateP: (n, m) => `Together on ${n} race days out of ${m}.`, mateJ: 'Time to share a car and split the fuel.',
    fight: o => `Fight of the day: ${o}`, fightJ: 'Next to each other in the results. Something to settle in 2027.',
    dayJ: { 'kiro': 'Those who were there remember. Everyone else has to take our word.', 'campera-apr': 'The coffee queue was reportedly longer than the track.', 'kip-may': 'You found your kart by number and yourself in the results with a magnifying glass.', 'almeirim-jun': 'June, sun and a race suit. Sauna included.', 'batalha-sep': 'So many starts that people lost track of the finals.', 'campera-oct': 'At least there was no traffic.', 'endurance-nov': 'Fifty minutes straight. Some fingers are still curled.' },
    met: () => 'drivers at the same races', metJ: 'Half of them are only recognisable by helmet.', laps: 'laps in one day', lapsP: n => `Batalha, ${n} starts. The arms remembered it next morning.`,
    starts: (n, b) => `${n} ${n === 1 ? 'start' : 'starts'}${b ? ', sprints included' : ''}.`, pathJ: n => n >= 6 ? 'Nobody at home asks where you are going any more.' : n >= 4 ? 'Not a hobby any more. A schedule.' : 'Only more from here.',
    plansH: 'Plans for 2027', plansT: ['Plans', 'for 2027'], done: 'Survive the 2026 season',
    mine: {
      title: () => 'Defend the title. Stay calm', gap: f => `Find those ${f.s.toFixed(3)} s to ${f.o}`, ahead: f => `Beat ${f.o} by more than a kart length`,
      win: n => n > 1 ? `Make room for trophy number ${n + 1}` : 'Win again, so nobody calls it luck', pod: () => 'Move up at least one step',
      all: () => 'Skip one race and see if they start without me', miss: e => `Do all 7 out of 7. The one that got away: ${e}`,
      team: n => `Order matching T-shirts for team “${n}”`, up: () => 'Get tired sooner. Apparently that makes me quicker', solo: () => '50 minutes alone again. No idea why',
      rise: n => `Start higher up, so I don’t have to pass ${n} people`, pole: () => 'Be the fastest outside qualifying too', over: o => `Get ahead of ${o} in the standings`,
      heat: () => 'Mention my sprint win on public holidays only', laps: n => `Train my arms. ${n} laps in one day was a hint`, mate: o => `Split the fuel with ${o}`,
      fl: () => 'Bring up my fastest lap once a day at most', pair: o => `Race with ${o} again, but drive more than half`, often: n => `Explain at home why ${n} races a year is not enough`,
      fight: [o => `Find out who is quicker, me or ${o}`, o => `Pass ${o}. Preferably not in the car park`, o => `Settle it with ${o}. On track`], once: () => 'Double my number of race days. Easy, it was one', more: n => `Do more than ${n} race days. Those were the warm-up`
    },
    back: { 'kiro': ['Tell newcomers it all started at KIRO'], 'campera-apr': ['Remember at least one of my 34 rivals at Campera', 'Campera again. And drive past the outlet', 'Come back to Campera and bring a friend'], 'kip-may': ['Find my kart at Palmela on the first try', 'Come back to Palmela and bring a friend', 'Find myself in the Palmela results without a magnifying glass'], 'almeirim-jun': ['Back to Almeirim, but not in the June heat'], 'batalha-sep': ['Back to Batalha, and keep track of the finals'], 'campera-oct': ['Campera again. And drive past the outlet'], 'endurance-nov': ['Let go of the steering wheel. The endurance is over', 'Stop counting the minutes to the driver change'] },
    jokes: ['Brake later. But not that late', 'Blame the kart once per race, maximum', 'Win an argument with the scales at weigh-in', 'Say “one last run” and mean it', 'Explain at home why I need a second race suit', 'Not mention my best lap at dinner', 'Sleep before a race. Just once', 'Arrive before the briefing, not during it', 'Overtake someone outside the car park', 'Lose two tenths of body weight', 'Stop braking where nobody brakes', 'Look at the corner, not at the rival', 'Stop saying “I’m just here for fun”', 'Learn where the apex is and visit it sometimes', 'Stop arguing with the timing screen', 'Train my forearms for at least 20 minutes of racing'],
    share: 'Share', hold: 'Press and hold the picture to save it', copy: 'Copy link', copied: 'Link copied',
    nextH: 'See you in 2027', nextP: 'Want your own recap? The bot will send it on Telegram, then message you when race sign-up opens.', nextTg: 'See you on the grid.', seeAll: 'See the full season'
  },
  pt: {
    title: 'Época 2026', all: 'Toda a época', close: 'Fechar', sec: 's', dec: ',', race: n => `corrida ${n}`,
    ev: { 'kiro': ['KIRO', '28 de março', 'KIRO, março'], 'campera-apr': ['Campera', '12 de abril', 'Campera, abril'], 'kip-may': ['Palmela', '23 de maio', 'Palmela, maio'], 'almeirim-jun': ['Almeirim', '6 de junho', 'Almeirim, junho'], 'batalha-sep': ['Batalha', '19 de setembro', 'Batalha, setembro'], 'campera-oct': ['Campera', '18 de outubro', 'Campera, outubro'], 'endurance-nov': ['Endurance em Palmela', '1 de novembro', 'Endurance em Palmela, novembro'] },
    coverH: 'Que época, malta!', coverP: 'Em março fomos ao KIRO só dar umas voltas. Em novembro já lutávamos num endurance de 50 minutos, dois por kart. Suámos, fizemos piões, ultrapassámos e voltámos logo para o kart : )',
    nums: ['eventos', 'pistas', 'pilotos'],
    dayH: 'pilotos num só dia', dayP: 'Campera, 12 de abril. O nosso maior dia da época. Para 24 deles foi a primeira corrida do ano.',
    gapH: 'A chegada mais renhida', gapP: 'Dimas Calcai e Alex Bashlykov. Batalha, sprint A5, na luta pelo sexto lugar. A 60 km/h são 27 centímetros. O teu ténis é mais comprido.',
    nomH: 'Merecem destaque', nomH2: 'E ainda',
    nom: [['Não faltaram a nenhuma', 'Dimas Calcai, Vladislav Shkutte', '7 eventos em 7'], ['Maior evolução', 'Miguel Bento', '18.º lugar em maio, duas vitórias no outono'], ['Veio, venceu, foi embora', 'Andrei Musinov', '3 vitórias em 5 corridas'], ['Condução limpa', 'Igor Arkhangelskii', 'O melhor saldo de votos por corridas limpas'], ['Apelidos em dose dupla', 'Buran, Ashrafedinov, Zhilkin, Frezza', 'Quatro apelidos, dois pilotos em cada']],
    champH: 'A luta pelos pontos', champP: 'Só 23 pontos entre o segundo e o sétimo. O sexto e o sétimo ficaram a dois pontos.', pts: n => n === 1 ? 'ponto' : 'pontos',
    endH: 'Agora a tua época', endP: 'O bot envia-te o teu resumo pessoal e os teus planos para 2027. Depois avisa-te quando abrirem as inscrições.', send: 'Receber o meu resumo no Telegram', noTg: 'Sem Telegram? Procura pelo nome',
    findH: 'Encontra-te', findPh: 'Nome ou apelido', none: 'Sem resultados. Tenta só o apelido.',
    place: n => `${n}.º lugar na classificação`,
    win: () => ['vitórias na época', 'Vitória'], pod: { 2: 'Segundo lugar', 3: 'Terceiro lugar' }, podP: 'O melhor resultado da época.',
    gap: o => `Chegada renhida com ${o}`, gapAt: ([k, v]) => k === 'camp' ? `Campera, outubro, corrida ${v}` : k === 'final' ? `Batalha, final ${v}` : `Batalha, sprint ${v}`, forWin: 'na luta pela vitória', closest: 'A chegada mais renhida da época.',
    heat: n => n > 1 ? ['vitórias em sprints', 'Vitória'] : ['', 'Vitória num sprint'], heatP: 'Batalha, 19 de setembro. Nove sprints curtos por grupo.',
    pair: o => `50 minutos a dois com ${o}`, pairP: d => d ? 'Endurance em Palmela. O par saiu no sorteio.' : 'Endurance em Palmela, uma só equipa.', solo: '50 minutos sem troca de piloto', soloP: 'Endurance em Palmela, categoria Iron Man.',
    day: (e, kiro) => `${e.n} pilotos nesse dia. ` + (kiro ? 'A corrida que abriu a época.' : `Para ${e.first} deles foi a primeira corrida da época.`),
    path: n => `${n} ${n === 1 ? 'dia' : 'dias'} de corridas`,
    upH: 'A remontada do ano', upP: 'Vladislav Shkutte. Palmela, maio: 18.º na qualificação, 9.º na meta. Pelos vistos, era só aquecimento.',
    winJ: n => n > 1 ? 'A prateleira das taças pede clemência.' : 'A medalha já pode ser mostrada às visitas.', podJ: { 2: 'O degrau de cima está ocupado até 2027.', 3: 'A vista do pódio é melhor na mesma.' },
    top: { 4: 'Quarto lugar', 5: 'Quinto lugar' }, topJ: { 4: 'O pódio estava à distância de um braço.', 5: 'Dali já se vê o pódio.' },
    dist: m => m < 1 ? `A 60 km/h são ${Math.round(m * 100)} cm.` : `A 60 km/h são ${m.toFixed(1).replace('.', ',')} m.`, distJ: m => m < .3 ? 'O teu ténis é mais comprido.' : m < 1.9 ? 'Menos do que um kart.' : m < 4 ? 'Um ou dois karts.' : 'Mesmo assim, mete nervos.',
    rise: () => 'lugares ganhos numa corrida', riseP: (q, p) => p <= 10 ? `${q}.º na qualificação, ${p}.º na meta.` : 'Da qualificação até à bandeira de xadrez.', riseJ: 'Partir da frente é aborrecido.',
    pole: n => n > 1 ? `O melhor tempo na qualificação, ${n} vezes` : 'O melhor tempo na qualificação', poleJ: 'Durante uns minutos, estavam todos atrás.',
    fl: 'Volta mais rápida da corrida', flJ: 'Nessa corrida ninguém andou mais depressa.', heatJ: 'Curto, mas conta.',
    pairJ: 'Combinaram não verificar quem foi mais lento.', team: n => `Equipa «${n}».`, lapsN: n => `${n} voltas.`, soloJ: 'Suar por dois.', soloUp: s => `Na segunda metade, ${s} s por volta mais rápido do que na primeira. Parece que o cansaço ajuda.`,
    mate: o => `Companhia da época: ${o}`, mateP: (n, m) => `Juntos em ${n} dias de corridas de ${m}.`, mateJ: 'Está na hora de partilhar o carro e a gasolina.',
    fight: o => `Luta do dia: ${o}`, fightJ: 'Lado a lado nos resultados. Há contas para ajustar em 2027.',
    dayJ: { 'kiro': 'Quem lá esteve lembra-se. Os outros têm de acreditar em nós.', 'campera-apr': 'Dizem que a fila do café era maior do que a pista.', 'kip-may': 'O kart encontrava-se pelo número e o nome nos resultados com uma lupa.', 'almeirim-jun': 'Junho, sol e fato de competição. Sauna incluída.', 'batalha-sep': 'Tantas partidas que já ninguém sabia em que final ia.', 'campera-oct': 'Pelo menos não havia trânsito.', 'endurance-nov': 'Cinquenta minutos seguidos. Há dedos que ainda não esticaram.' },
    met: () => 'pilotos nas mesmas corridas', metJ: 'Metade só se reconhece pelo capacete.', laps: 'voltas num só dia', lapsP: n => `Batalha, ${n} partidas. Os braços lembraram-se na manhã seguinte.`,
    starts: (n, b) => `${n} ${n === 1 ? 'partida' : 'partidas'}${b ? ', sprints incluídos' : ''}.`, pathJ: n => n >= 6 ? 'Em casa já ninguém pergunta onde vais.' : n >= 4 ? 'Já não é um passatempo, é uma agenda.' : 'Daqui para a frente, só mais.',
    plansH: 'Planos para 2027', plansT: ['Planos', 'para 2027'], done: 'Sobreviver à época de 2026',
    mine: {
      title: () => 'Defender o título. Sem pânico', gap: f => `Encontrar os ${f.s.toFixed(3).replace('.', ',')} s até ${f.o}`, ahead: f => `Bater ${f.o} por mais do que um kart`,
      win: n => n > 1 ? `Arranjar espaço para a taça número ${n + 1}` : 'Ganhar outra vez, para não dizerem que foi sorte', pod: () => 'Subir pelo menos um degrau',
      all: () => 'Faltar a uma corrida e ver se começam sem mim', miss: e => `Fazer 7 em 7. Só faltou uma: ${e}`,
      team: n => `Encomendar T-shirts iguais para a equipa «${n}»`, up: () => 'Cansar-me mais cedo. Pelos vistos, ando mais depressa', solo: () => 'Outra vez 50 minutos sem troca. Não sei porquê',
      rise: n => `Partir mais à frente, para não ter de passar ${n} pessoas`, pole: () => 'Fazer o melhor tempo também fora da qualificação', over: o => `Passar ${o} na classificação`,
      heat: () => 'Falar da vitória no sprint só nos feriados', laps: n => `Treinar os braços. ${n} voltas num dia foram um aviso`, mate: o => `Dividir a gasolina com ${o}`,
      fl: () => 'Falar da minha melhor volta só uma vez por dia', pair: o => `Correr outra vez com ${o}, mas guiar mais de metade`, often: n => `Explicar em casa porque é que ${n} corridas por ano são poucas`,
      fight: [o => `Descobrir quem anda mais, eu ou ${o}`, o => `Passar ${o}. De preferência, não no estacionamento`, o => `Ajustar contas com ${o}. Na pista`], once: () => 'Duplicar as minhas corridas. É fácil, foi só uma', more: n => `Fazer mais de ${n} dias de corridas. Esses foram o aquecimento`
    },
    back: { 'kiro': ['Contar aos novatos que tudo começou no KIRO'], 'campera-apr': ['Lembrar-me de pelo menos um dos 34 rivais da Campera', 'Voltar à Campera. E não parar no outlet', 'Voltar à Campera e trazer um amigo'], 'kip-may': ['Encontrar o meu kart em Palmela à primeira', 'Voltar a Palmela e trazer um amigo', 'Encontrar-me nos resultados de Palmela sem lupa'], 'almeirim-jun': ['Voltar a Almeirim, mas sem o calor de junho'], 'batalha-sep': ['Voltar à Batalha sem me perder nas finais'], 'campera-oct': ['Voltar à Campera. E não parar no outlet'], 'endurance-nov': ['Largar o volante. O endurance já acabou', 'Deixar de contar os minutos até à troca'] },
    jokes: ['Travar mais tarde. Mas não tanto', 'Culpar o kart só uma vez por corrida', 'Ganhar uma discussão com a balança na pesagem', 'Dizer «só mais uma» e parar mesmo', 'Explicar em casa para que serve o segundo fato', 'Não falar da melhor volta ao jantar', 'Dormir antes de uma corrida. Uma vez que seja', 'Chegar antes do briefing, não a meio', 'Ultrapassar alguém fora do parque de estacionamento', 'Emagrecer dois décimos', 'Deixar de travar onde ninguém trava', 'Olhar para a curva e não para o adversário', 'Deixar de dizer «venho só pela diversão»', 'Aprender onde é o ápex e passar por lá às vezes', 'Não discutir com a cronometragem', 'Treinar os antebraços para 20 minutos'],
    share: 'Partilhar', hold: 'Mantém o dedo na imagem para guardar', copy: 'Copiar link', copied: 'Link copiado',
    nextH: 'Vemo-nos em 2027', nextP: 'Queres o teu resumo? O bot envia-o no Telegram e depois avisa-te quando abrirem as inscrições.', nextTg: 'Vemo-nos na grelha.', seeAll: 'Ver toda a época'
  }
};

/* ── Картинка «Планы на 2027», 1080×1920. Набор у каждого свой и постоянный: до четырёх пунктов из его сезона, остальное общие шутки ── */
const seed = p => [...p.id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
function planList(p, lang) {
  const t = T[lang], m = t.mine, x = seed(p), f = k => p.f.find(v => v.t === k), E = p.ev, out = [], met = new Set();
  // имя соперника или напарника упоминаем один раз
  const add = (s, who) => { if (out.length < 4 && s && !(who && met.has(who))) { out.push(s); if (who) met.add(who); } };
  const g = f('gap'), w = f('win'), en = f('pair'), so = f('solo'), one = E.length === 1, q = p.plan;
  if (p.r === 1) add(m.title());
  else if (q.t === 'gap' || q.t === 'ahead') add(m[q.t]({ s: g.s, o: g.o }), g.o);
  if (E.length === 7) add(m.all());
  if (E.length === 6) add(m.miss(t.ev[S26.events.find(e => !E.includes(e.id)).id][2]));
  if (en && en.team) { add(m.team(en.team)); met.add(en.o); }
  if (so) add(so.up ? m.up() : m.solo());
  if (en && !en.team) add(m.pair(en.o), en.o);
  if (f('rise') && f('rise').n > 4) add(m.rise(f('rise').n));
  if (w) add(m.win(w.n)); else if (f('pole')) add(m.pole()); else if (f('pod')) add(m.pod());
  if (p.r > 1) add(m.over(S26.pilots[p.r - 2].n), S26.pilots[p.r - 2].n);
  if (f('fight')) add(m.fight[x % 3](f('fight').o), f('fight').o);
  if (one) add(t.back[E[0]][(x >>> 3) % t.back[E[0]].length]);
  if (f('heat')) add(m.heat());
  if (f('laps')) add(m.laps(f('laps').l));
  if (f('mate')) add(m.mate(f('mate').o), f('mate').o);
  if (f('fl')) add(m.fl());
  if (E.length > 4) add(m.often(E.length)); else if (!one) add(m.more(E.length)); else add(m.once());
  const a = t.jokes.map((_, i) => i).filter(i => !(i === 8 && f('fight') && x % 3 === 1) && !(i === 15 && f('laps'))); let r = x;   // без двух шуток про одно
  for (let i = a.length - 1; i > 0; i--) { r = (r * 1103515245 + 12345) >>> 0; const j = (r >>> 16) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return [...out, ...a.slice(0, 4 - out.length).map(i => t.jokes[i])];
}
async function drawPlans(p, lang) {
  const n = seed(p) % 3, t = T[lang], D = '"Sofia Sans Extra Condensed","Arial Narrow",sans-serif', G = '"Golos Text",system-ui,sans-serif', v = document.createElement('canvas'), c = v.getContext('2d');
  v.width = 1080; v.height = 1920; v.lang = lang; v.style.display = 'none'; document.body.append(v);
  try { await Promise.all(['900 200px "Sofia Sans Extra Condensed"', '600 50px "Golos Text"'].map(f => document.fonts.load(f, 'Aяã1'))); } catch (e) {}
  const [bg, fg, box] = [['#fbfcfa', '#141210', '#d93025'], ['#d93025', '#fbfcfa', '#fbfcfa'], ['#141210', '#fbfcfa', '#f2c018']][n % 3];
  c.fillStyle = bg; c.fillRect(0, 0, 1080, 1920);
  for (const y of [0, 1872]) for (let i = 0; i < 15; i++) { c.fillStyle = i % 2 ? '#fbfcfa' : n % 3 === 1 ? '#141210' : '#d93025'; const q = i * 80 - 40; c.beginPath(); c.moveTo(q + 16, y); c.lineTo(q + 96, y); c.lineTo(q + 80, y + 48); c.lineTo(q, y + 48); c.fill(); }
  c.fillStyle = fg; c.font = `600 44px ${G}`; c.fillText(p.n, 80, 250);
  let z = 330; do { c.font = `900 ${z}px ${D}`; z -= 6; } while (Math.max(...t.plansT.map(s => c.measureText(s).width)) > 920);
  c.fillText(t.plansT[0], 72, 250 + z * .92); c.fillText(t.plansT[1], 72, 250 + z * 1.78);
  let y = 250 + z * 1.78 + 130; const items = [[t.done, 1], ...planList(p, lang).map(s => [s, 0])];
  c.font = `600 50px ${G}`;
  const lines = s => { const o = []; let l = ''; for (const w of s.split(' ')) { if (l && c.measureText(l + ' ' + w).width > 800) { o.push(l); l = w; } else l = l ? l + ' ' + w : w; } return o.concat(l); };
  const all = items.map(([s, d]) => [lines(s), d]), h = all.reduce((s, [l]) => s + l.length * 62, 0), gap = Math.min(56, (1770 - y - h) / (all.length - 1));
  for (const [l, d] of all) {
    c.lineWidth = 6; c.strokeStyle = box; c.strokeRect(83, y - 41, 46, 46);
    if (d) { c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(92, y - 20); c.lineTo(104, y - 6); c.lineTo(134, y - 50); c.stroke(); }
    c.globalAlpha = d ? .6 : 1; l.forEach((s, i) => { c.fillText(s, 170, y + i * 62); if (d) c.fillRect(170, y + i * 62 - 18, c.measureText(s).width, 5); }); c.globalAlpha = 1;
    y += l.length * 62 + gap;
  }
  c.font = `600 36px ${G}`; c.fillText('racechat.pt/2026', 80, 1830); v.remove();
  return { canvas: v, fits: y - gap < 1790 };
}
