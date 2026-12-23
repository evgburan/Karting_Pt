/* Итоги сезона 2026: все тексты на трёх языках. Общий файл для страницы и для картинок бота в /2026/cards/. */
const pl = (n, a, b, c) => n % 10 == 1 && n % 100 != 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c;
const T = {
  ru: {
    title: 'Сезон 2026', all: 'Весь сезон', close: 'Закрыть', sec: 'с', dec: ',', race: n => `гонка ${n}`,
    ev: { 'kiro': ['KIRO', '28 марта', 'KIRO, март'], 'campera-apr': ['Кампера', '12 апреля', 'Кампера, апрель'], 'kip-may': ['Палмела', '23 мая', 'Палмела, май'], 'almeirim-jun': ['Алмейрин', '6 июня', 'Алмейрин, июнь'], 'batalha-sep': ['Баталия', '19 сентября', 'Баталия, сентябрь'], 'campera-oct': ['Кампера', '18 октября', 'Кампера, октябрь'], 'endurance-nov': ['Эндуранс в Палмеле', '1 ноября', 'Эндуранс в Палмеле, ноябрь'] },
    coverP: 'Как это было. От KIRO в марте до эндуранса в ноябре.',
    nums: ['событий', 'трасс', 'пилотов'],
    dayH: 'пилотов за один день', dayP: 'Кампера, 12 апреля. Столько за сезон больше не собиралось. Для 24 из них это была первая гонка сезона.',
    gapH: 'Самый плотный финиш', gapP: 'Dimas Calcai и Alex Bashlykov. Баталия, спринт A5, борьба за шестое место. На скорости 60 км/ч это 27 сантиметров, кроссовок длиннее.',
    nomH: 'Отдельно отметим', nomH2: 'И ещё',
    nom: [['Ни одной не пропустили', 'Dimas Calcai, Vladislav Shkutte', '7 событий из 7'], ['Прокачка года', 'Miguel Bento', '18-е место в мае, две победы осенью'], ['Приехал, победил, уехал', 'Andrei Musinov', '3 победы в 5 гонках'], ['Чистая езда', 'Igor Arkhangelskii', 'Лучший баланс голосов за чистую борьбу'], ['Не по одному', 'Бураны, Ашрафединовы, Жилкины, Frezza', 'Четыре фамилии, в каждой по два пилота']],
    champH: 'Dimas Calcai, чемпион сезона', champP: '5 побед и 10 подиумов в 11 гонках. Лидер с апреля и до конца.', pts: n => pl(n, 'очко', 'очка', 'очков'),
    endH: 'А теперь твой сезон', endP: 'Бот пришлёт личные итоги и планы на 2027. А когда откроется запись на гонку, напишет.', send: 'Прислать мои итоги в Telegram', noTg: 'Без Telegram: найти себя по имени',
    findH: 'Найди себя', findPh: 'Имя или фамилия', none: 'Не нашли. Попробуй фамилию латиницей.',
    place: n => `${n}-е место в зачёте`,
    win: n => [`${pl(n, 'победа', 'победы', 'побед')} за сезон`, 'Победа'], pod: { 2: 'Второе место', 3: 'Третье место' }, podP: 'Лучший финиш сезона.',
    gap: o => `Плотный финиш с ${o}`, gapAt: ([k, v]) => k === 'camp' ? `Кампера, октябрь, гонка ${v}` : k === 'final' ? `Баталия, финал ${v}` : `Баталия, спринт ${v}`, forWin: 'борьба за победу', closest: 'Самый плотный финиш сезона.',
    heat: n => n > 1 ? ['победы в спринтах', 'Победа'] : ['', 'Победа в спринте'], heatP: 'Баталия, 19 сентября. Девять коротких заездов на группу.',
    beat: 'Финиш выше чемпиона', beatP: 'Dimas Calcai в этой гонке был позади.',
    pair: o => `50 минут на двоих с ${o}`, pairP: d => d ? 'Эндуранс в Палмеле. Пару выбрал жребий.' : 'Эндуранс в Палмеле, одна команда.', solo: '50 минут без замены', soloP: 'Эндуранс в Палмеле, зачёт Iron Man.',
    day: (e, kiro) => `${e.n} ${pl(e.n, 'пилот', 'пилота', 'пилотов')} за день. ` + (kiro ? 'С этой гонки начался сезон.' : `Для ${e.first} из них это была первая гонка сезона.`),
    path: n => `${n} ${pl(n, 'гоночный день', 'гоночных дня', 'гоночных дней')}`,
    upH: 'Прорыв года', upP: 'Vladislav Shkutte. Палмела, май: 18-й в квалификации, 9-й на финише. Видимо, просто хотел размяться.',
    winJ: n => n > 1 ? 'Полка для кубков просит пощады.' : 'Медаль можно показывать гостям.', podJ: { 2: 'Верхняя ступенька занята до 2027.', 3: 'Обзор с подиума всё равно лучше.' },
    top: { 4: 'Четвёртое место', 5: 'Пятое место' }, topJ: { 4: 'Подиум был на расстоянии вытянутой руки.', 5: 'Подиум уже видно невооружённым глазом.' },
    dist: m => m < 1 ? `На скорости 60 км/ч это ${Math.round(m * 100)} см.` : `На скорости 60 км/ч это ${m.toFixed(1).replace('.', ',')} м.`, distJ: m => m < .3 ? 'Кроссовок длиннее.' : m < 1.9 ? 'Меньше длины карта.' : m < 4 ? 'Пара картов в длину.' : 'И всё равно нервно.',
    rise: n => `${pl(n, 'позиция', 'позиции', 'позиций')} за одну гонку`, riseP: (q, p) => p <= 10 ? `${q}-е место в квалификации, ${p}-е на финише.` : 'Столько отыграно от квалификации до финиша.', riseJ: 'Стартовать впереди слишком скучно.',
    pole: n => n > 1 ? `Быстрее всех в квалификации, ${n} раза` : 'Быстрее всех в квалификации', poleJ: 'Целых несколько минут позади были вообще все.',
    fl: 'Лучший круг гонки', flJ: 'В этой гонке быстрее не ехал никто.', beatJ: 'Такое рассказывают внукам.', heatJ: 'Коротко, но считается.',
    pairJ: 'Кто из двоих медленнее, решили не выяснять.', team: n => `Команда «${n}».`, lapsN: n => `${n} ${pl(n, 'круг', 'круга', 'кругов')}.`, soloJ: 'Потеть пришлось за двоих.', soloUp: s => `Вторая половина на ${s} с быстрее первой. Усталость, видимо, помогает.`,
    mate: o => `Попутчик сезона: ${o}`, mateP: (n, m) => `Вместе на ${n} ${pl(n, 'гоночном дне', 'гоночных днях', 'гоночных днях')} из ${m}.`, mateJ: 'Пора ездить на одной машине и делить бензин.',
    star: o => `На одной трассе с ${o}`, starP: { 1: 'Тогда ещё никто не знал, что это будущий чемпион сезона.', 3: 'Будущий призёр сезона. Можно говорить «мы гонялись».', late: 'Да, с тем самым чемпионом сезона. Можно говорить «мы гонялись».' },
    dayJ: { 'kiro': 'Кто был, тот помнит. Кто не был, тот уже не догонит.', 'campera-apr': 'Очередь за кофе, говорят, была длиннее трассы.', 'kip-may': 'Искать свой карт приходилось по номеру, а себя в протоколе с лупой.', 'almeirim-jun': 'Июнь, солнце и комбинезон. Сауна в подарок.', 'batalha-sep': 'Столько стартов за день, что под конец путались в финалах.', 'campera-oct': 'Зато пробок на трассе не было.', 'endurance-nov': 'Пятьдесят минут подряд. Кто-то до сих пор разгибает пальцы.' },
    met: n => `${pl(n, 'пилот', 'пилота', 'пилотов')} на тех же гонках`, metJ: 'Половину узнаёшь только по шлему.', laps: 'кругов за один день', lapsP: (n, s) => `Баталия, ${n} ${pl(n, 'старт', 'старта', 'стартов')}. Руки вспомнили об этом утром.`, 
    starts: (n, b) => `${n} ${pl(n, 'старт', 'старта', 'стартов')}${b ? ' вместе со спринтами' : ''}.`, pathJ: n => n >= 6 ? 'Дома уже не спрашивают, куда ты.' : n >= 4 ? 'Это уже не хобби, это расписание.' : 'Дальше только чаще.',
    plansH: 'Планы на 2027', shuffle: 'Перемешать', plansS: 'Не твоё? Перемешай.', plansT: ['Планы', 'на 2027'], done: 'Пережить сезон 2026',
    mine: { title: () => 'Защитить титул. Без паники', gap: p => `Найти эти ${p.s.toFixed(3).replace('.', ',')} с до ${p.o}`, win: () => 'Выиграть ещё раз, чтобы не думали, что случайно', pod: () => 'Подняться хотя бы на одну ступеньку', ahead: p => `Оторваться от ${p.o} больше чем на длину карта`, pair: p => `Снова поехать с ${p.o}, но рулить больше половины`, solo: () => 'Снова 50 минут без замены. Зачем, не знаю', more: () => 'Приехать чаще, чем в 2026', back: () => 'Вернуться и привезти друга' },
    jokes: ['Тормозить позже. Но не настолько', 'Винить карт не чаще раза за гонку', 'Купить свой шлем и забыть запах прокатного', 'Сказать «ещё один заезд» и правда остановиться', 'Объяснить дома, зачем второй комбинезон', 'Не рассказывать про лучший круг за ужином', 'Выспаться перед гонкой. Хоть раз', 'Приехать до брифинга, а не во время', 'Обогнать кого-нибудь не на парковке', 'Похудеть на две десятых', 'Перестать тормозить там, где не надо', 'Смотреть в поворот, а не на соперника', 'Не говорить «я просто покататься»', 'Выучить, где апекс, и иногда туда попадать', 'Не спорить с хронометражем', 'Накачать предплечья хотя бы до 20 минут'],
    share: 'Поделиться', hold: 'Задержи палец на картинке и сохрани', copy: 'Скопировать ссылку', copied: 'Ссылка скопирована',
    nextH: 'Увидимся в 2027', nextP: 'Хочешь свои итоги? Бот пришлёт их в Telegram, а потом напишет, когда откроется запись на гонку.', nextTg: 'Увидимся на старте.', seeAll: 'Смотреть весь сезон'
  },
  en: {
    title: 'Season 2026', all: 'Full season', close: 'Close', sec: 's', dec: '.', race: n => `race ${n}`,
    ev: { 'kiro': ['KIRO', '28 March', 'KIRO, March'], 'campera-apr': ['Campera', '12 April', 'Campera, April'], 'kip-may': ['Palmela', '23 May', 'Palmela, May'], 'almeirim-jun': ['Almeirim', '6 June', 'Almeirim, June'], 'batalha-sep': ['Batalha', '19 September', 'Batalha, September'], 'campera-oct': ['Campera', '18 October', 'Campera, October'], 'endurance-nov': ['Palmela endurance', '1 November', 'Palmela endurance, November'] },
    coverP: 'How it went, from KIRO in March to the endurance race in November.',
    nums: ['events', 'tracks', 'drivers'],
    dayH: 'drivers in one day', dayP: 'Campera, 12 April. Our biggest day of the season. For 24 of them it was the first race of the year.',
    gapH: 'The closest finish', gapP: 'Dimas Calcai and Alex Bashlykov. Batalha, sprint A5, fighting for sixth. At 60 km/h that is 27 centimetres. Your shoe is longer.',
    nomH: 'Worth a mention', nomH2: 'And also',
    nom: [['Never missed one', 'Dimas Calcai, Vladislav Shkutte', '7 events out of 7'], ['Most improved', 'Miguel Bento', '18th in May, two wins in the autumn'], ['Came, won, left', 'Andrei Musinov', '3 wins in 5 races'], ['Cleanest driving', 'Igor Arkhangelskii', 'Best balance of votes for clean racing'], ['Family names', 'Buran, Ashrafedinov, Zhilkin, Frezza', 'Four surnames, two drivers each']],
    champH: 'Dimas Calcai, season champion', champP: '5 wins and 10 podiums in 11 races. In the lead from April to the end.', pts: n => n === 1 ? 'point' : 'points',
    endH: 'Now your season', endP: 'The bot will send you your own recap and your plans for 2027, then message you when race sign-up opens.', send: 'Send my recap on Telegram', noTg: 'No Telegram? Find yourself by name',
    findH: 'Find yourself', findPh: 'First or last name', none: 'No match. Try just your last name.',
    place: n => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'} in the standings`,
    win: () => ['wins this season', 'A win'], pod: { 2: 'Second place', 3: 'Third place' }, podP: 'Best finish of the season.',
    gap: o => `Close finish with ${o}`, gapAt: ([k, v]) => k === 'camp' ? `Campera, October, race ${v}` : k === 'final' ? `Batalha, final ${v}` : `Batalha, sprint ${v}`, forWin: 'fighting for the win', closest: 'The closest finish of the season.',
    heat: n => n > 1 ? ['sprint wins', 'A win'] : ['', 'Sprint win'], heatP: 'Batalha, 19 September. Nine short sprints per group.',
    beat: 'Ahead of the champion', beatP: 'Dimas Calcai finished behind in this one.',
    pair: o => `50 minutes shared with ${o}`, pairP: d => d ? 'Palmela endurance. The draw picked the pair.' : 'Palmela endurance, one team.', solo: '50 minutes, no driver change', soloP: 'Palmela endurance, Iron Man class.',
    day: (e, kiro) => `${e.n} drivers that day. ` + (kiro ? 'The race that opened the season.' : `For ${e.first} of them it was the first race of the season.`),
    path: n => `${n} race ${n === 1 ? 'day' : 'days'}`,
    upH: 'Charge of the year', upP: 'Vladislav Shkutte. Palmela, May: 18th in qualifying, 9th at the flag. Just warming up, apparently.',
    winJ: n => n > 1 ? 'The trophy shelf is begging for mercy.' : 'Feel free to show the medal to guests.', podJ: { 2: 'The top step is taken until 2027.', 3: 'The view from the podium is better anyway.' },
    top: { 4: 'Fourth place', 5: 'Fifth place' }, topJ: { 4: 'The podium was within arm’s reach.', 5: 'You can see the podium from there.' },
    dist: m => m < 1 ? `At 60 km/h that is ${Math.round(m * 100)} cm.` : `At 60 km/h that is ${m.toFixed(1)} m.`, distJ: m => m < .3 ? 'Your shoe is longer.' : m < 1.9 ? 'Less than one kart.' : m < 4 ? 'A kart or two.' : 'Still nerve-racking.',
    rise: () => 'places gained in one race', riseP: (q, p) => p <= 10 ? `P${q} in qualifying, P${p} at the flag.` : 'From qualifying to the chequered flag.', riseJ: 'Starting at the front is boring.',
    pole: n => n > 1 ? `Fastest in qualifying, ${n} times` : 'Fastest in qualifying', poleJ: 'For a few whole minutes, everyone was behind.',
    fl: 'Fastest lap of the race', flJ: 'Nobody went quicker in that one.', beatJ: 'One for the grandchildren.', heatJ: 'Short, but it counts.',
    pairJ: 'They agreed not to check who was slower.', team: n => `Team “${n}”.`, lapsN: n => `${n} laps.`, soloJ: 'Sweating for two.', soloUp: s => `The second half was ${s} s a lap quicker than the first. Being tired helps, it seems.`,
    mate: o => `Travel buddy of the season: ${o}`, mateP: (n, m) => `Together on ${n} race days out of ${m}.`, mateJ: 'Time to share a car and split the fuel.',
    star: o => `On track with ${o}`, starP: { 1: 'Nobody knew yet that this was the future champion.', 3: 'A future top-three finisher. “We raced each other” is fair to say.', late: 'Yes, that champion. “We raced each other” is fair to say.' },
    dayJ: { 'kiro': 'Those who were there remember. Everyone else has to take our word.', 'campera-apr': 'The coffee queue was reportedly longer than the track.', 'kip-may': 'You found your kart by number and yourself in the results with a magnifying glass.', 'almeirim-jun': 'June, sun and a race suit. Sauna included.', 'batalha-sep': 'So many starts that people lost track of the finals.', 'campera-oct': 'At least there was no traffic.', 'endurance-nov': 'Fifty minutes straight. Some fingers are still curled.' },
    met: () => 'drivers at the same races', metJ: 'Half of them are only recognisable by helmet.', laps: 'laps in one day', lapsP: n => `Batalha, ${n} starts. The arms remembered it next morning.`,
    starts: (n, b) => `${n} ${n === 1 ? 'start' : 'starts'}${b ? ', sprints included' : ''}.`, pathJ: n => n >= 6 ? 'Nobody at home asks where you are going any more.' : n >= 4 ? 'Not a hobby any more. A schedule.' : 'Only more from here.',
    plansH: 'Plans for 2027', shuffle: 'Shuffle', plansS: 'Not you? Shuffle.', plansT: ['Plans', 'for 2027'], done: 'Survive the 2026 season',
    mine: { title: () => 'Defend the title. Stay calm', gap: p => `Find those ${p.s.toFixed(3)} s to ${p.o}`, win: () => 'Win again, so nobody calls it luck', pod: () => 'Move up at least one step', ahead: p => `Beat ${p.o} by more than a kart length`, pair: p => `Race with ${p.o} again, but drive more than half`, solo: () => '50 minutes alone again. No idea why', more: () => 'Turn up more often than in 2026', back: () => 'Come back and bring a friend' },
    jokes: ['Brake later. But not that late', 'Blame the kart once per race, maximum', 'Buy my own helmet and forget the rental smell', 'Say “one last run” and mean it', 'Explain at home why I need a second race suit', 'Not mention my best lap at dinner', 'Sleep before a race. Just once', 'Arrive before the briefing, not during it', 'Overtake someone outside the car park', 'Lose two tenths of body weight', 'Stop braking where nobody brakes', 'Look at the corner, not at the rival', 'Stop saying “I’m just here for fun”', 'Learn where the apex is and visit it sometimes', 'Stop arguing with the timing screen', 'Train my forearms for at least 20 minutes of racing'],
    share: 'Share', hold: 'Press and hold the picture to save it', copy: 'Copy link', copied: 'Link copied',
    nextH: 'See you in 2027', nextP: 'Want your own recap? The bot will send it on Telegram, then message you when race sign-up opens.', nextTg: 'See you on the grid.', seeAll: 'See the full season'
  },
  pt: {
    title: 'Época 2026', all: 'Toda a época', close: 'Fechar', sec: 's', dec: ',', race: n => `corrida ${n}`,
    ev: { 'kiro': ['KIRO', '28 de março', 'KIRO, março'], 'campera-apr': ['Campera', '12 de abril', 'Campera, abril'], 'kip-may': ['Palmela', '23 de maio', 'Palmela, maio'], 'almeirim-jun': ['Almeirim', '6 de junho', 'Almeirim, junho'], 'batalha-sep': ['Batalha', '19 de setembro', 'Batalha, setembro'], 'campera-oct': ['Campera', '18 de outubro', 'Campera, outubro'], 'endurance-nov': ['Endurance em Palmela', '1 de novembro', 'Endurance em Palmela, novembro'] },
    coverP: 'Como foi, do KIRO em março ao endurance em novembro.',
    nums: ['eventos', 'pistas', 'pilotos'],
    dayH: 'pilotos num só dia', dayP: 'Campera, 12 de abril. O nosso maior dia da época. Para 24 deles foi a primeira corrida do ano.',
    gapH: 'A chegada mais renhida', gapP: 'Dimas Calcai e Alex Bashlykov. Batalha, sprint A5, na luta pelo sexto lugar. A 60 km/h são 27 centímetros. O teu ténis é mais comprido.',
    nomH: 'Merecem destaque', nomH2: 'E ainda',
    nom: [['Não faltaram a nenhuma', 'Dimas Calcai, Vladislav Shkutte', '7 eventos em 7'], ['Maior evolução', 'Miguel Bento', '18.º lugar em maio, duas vitórias no outono'], ['Veio, venceu, foi embora', 'Andrei Musinov', '3 vitórias em 5 corridas'], ['Condução limpa', 'Igor Arkhangelskii', 'O melhor saldo de votos por corridas limpas'], ['Apelidos em dose dupla', 'Buran, Ashrafedinov, Zhilkin, Frezza', 'Quatro apelidos, dois pilotos em cada']],
    champH: 'Dimas Calcai, campeão da época', champP: '5 vitórias e 10 pódios em 11 corridas. Líder de abril até ao fim.', pts: n => n === 1 ? 'ponto' : 'pontos',
    endH: 'Agora a tua época', endP: 'O bot envia-te o teu resumo pessoal e os teus planos para 2027. Depois avisa-te quando abrirem as inscrições.', send: 'Receber o meu resumo no Telegram', noTg: 'Sem Telegram? Procura pelo nome',
    findH: 'Encontra-te', findPh: 'Nome ou apelido', none: 'Sem resultados. Tenta só o apelido.',
    place: n => `${n}.º lugar na classificação`,
    win: () => ['vitórias na época', 'Vitória'], pod: { 2: 'Segundo lugar', 3: 'Terceiro lugar' }, podP: 'O melhor resultado da época.',
    gap: o => `Chegada renhida com ${o}`, gapAt: ([k, v]) => k === 'camp' ? `Campera, outubro, corrida ${v}` : k === 'final' ? `Batalha, final ${v}` : `Batalha, sprint ${v}`, forWin: 'na luta pela vitória', closest: 'A chegada mais renhida da época.',
    heat: n => n > 1 ? ['vitórias em sprints', 'Vitória'] : ['', 'Vitória num sprint'], heatP: 'Batalha, 19 de setembro. Nove sprints curtos por grupo.',
    beat: 'À frente do campeão', beatP: 'Nesta corrida, Dimas Calcai terminou atrás.',
    pair: o => `50 minutos a dois com ${o}`, pairP: d => d ? 'Endurance em Palmela. O par saiu no sorteio.' : 'Endurance em Palmela, uma só equipa.', solo: '50 minutos sem troca de piloto', soloP: 'Endurance em Palmela, categoria Iron Man.',
    day: (e, kiro) => `${e.n} pilotos nesse dia. ` + (kiro ? 'A corrida que abriu a época.' : `Para ${e.first} deles foi a primeira corrida da época.`),
    path: n => `${n} ${n === 1 ? 'dia' : 'dias'} de corridas`,
    upH: 'A remontada do ano', upP: 'Vladislav Shkutte. Palmela, maio: 18.º na qualificação, 9.º na meta. Pelos vistos, era só aquecimento.',
    winJ: n => n > 1 ? 'A prateleira das taças pede clemência.' : 'A medalha já pode ser mostrada às visitas.', podJ: { 2: 'O degrau de cima está ocupado até 2027.', 3: 'A vista do pódio é melhor na mesma.' },
    top: { 4: 'Quarto lugar', 5: 'Quinto lugar' }, topJ: { 4: 'O pódio estava à distância de um braço.', 5: 'Dali já se vê o pódio.' },
    dist: m => m < 1 ? `A 60 km/h são ${Math.round(m * 100)} cm.` : `A 60 km/h são ${m.toFixed(1).replace('.', ',')} m.`, distJ: m => m < .3 ? 'O teu ténis é mais comprido.' : m < 1.9 ? 'Menos do que um kart.' : m < 4 ? 'Um ou dois karts.' : 'Mesmo assim, mete nervos.',
    rise: () => 'lugares ganhos numa corrida', riseP: (q, p) => p <= 10 ? `${q}.º na qualificação, ${p}.º na meta.` : 'Da qualificação até à bandeira de xadrez.', riseJ: 'Partir da frente é aborrecido.',
    pole: n => n > 1 ? `O melhor tempo na qualificação, ${n} vezes` : 'O melhor tempo na qualificação', poleJ: 'Durante uns minutos, estavam todos atrás.',
    fl: 'Volta mais rápida da corrida', flJ: 'Nessa corrida ninguém andou mais depressa.', beatJ: 'História para contar aos netos.', heatJ: 'Curto, mas conta.',
    pairJ: 'Combinaram não verificar quem foi mais lento.', team: n => `Equipa «${n}».`, lapsN: n => `${n} voltas.`, soloJ: 'Suar por dois.', soloUp: s => `Na segunda metade, ${s} s por volta mais rápido do que na primeira. Parece que o cansaço ajuda.`,
    mate: o => `Companhia da época: ${o}`, mateP: (n, m) => `Juntos em ${n} dias de corridas de ${m}.`, mateJ: 'Está na hora de partilhar o carro e a gasolina.',
    star: o => `Em pista com ${o}`, starP: { 1: 'Ainda ninguém sabia que ali ia o futuro campeão.', 3: 'Futuro top 3 da época. Já dá para dizer «corremos juntos».', late: 'Sim, esse campeão. Já dá para dizer «corremos juntos».' },
    dayJ: { 'kiro': 'Quem lá esteve lembra-se. Os outros têm de acreditar em nós.', 'campera-apr': 'Dizem que a fila do café era maior do que a pista.', 'kip-may': 'O kart encontrava-se pelo número e o nome nos resultados com uma lupa.', 'almeirim-jun': 'Junho, sol e fato de competição. Sauna incluída.', 'batalha-sep': 'Tantas partidas que já ninguém sabia em que final ia.', 'campera-oct': 'Pelo menos não havia trânsito.', 'endurance-nov': 'Cinquenta minutos seguidos. Há dedos que ainda não esticaram.' },
    met: () => 'pilotos nas mesmas corridas', metJ: 'Metade só se reconhece pelo capacete.', laps: 'voltas num só dia', lapsP: n => `Batalha, ${n} partidas. Os braços lembraram-se na manhã seguinte.`,
    starts: (n, b) => `${n} ${n === 1 ? 'partida' : 'partidas'}${b ? ', sprints incluídos' : ''}.`, pathJ: n => n >= 6 ? 'Em casa já ninguém pergunta onde vais.' : n >= 4 ? 'Já não é um passatempo, é uma agenda.' : 'Daqui para a frente, só mais.',
    plansH: 'Planos para 2027', shuffle: 'Baralhar', plansS: 'Não és tu? Baralha.', plansT: ['Planos', 'para 2027'], done: 'Sobreviver à época de 2026',
    mine: { title: () => 'Defender o título. Sem pânico', gap: p => `Encontrar os ${p.s.toFixed(3).replace('.', ',')} s até ${p.o}`, win: () => 'Ganhar outra vez, para não dizerem que foi sorte', pod: () => 'Subir pelo menos um degrau', ahead: p => `Bater ${p.o} por mais do que um kart`, pair: p => `Correr outra vez com ${p.o}, mas guiar mais de metade`, solo: () => 'Outra vez 50 minutos sem troca. Não sei porquê', more: () => 'Aparecer mais vezes do que em 2026', back: () => 'Voltar e trazer um amigo' },
    jokes: ['Travar mais tarde. Mas não tanto', 'Culpar o kart só uma vez por corrida', 'Comprar capacete e esquecer o cheiro do alugado', 'Dizer «só mais uma» e parar mesmo', 'Explicar em casa para que serve o segundo fato', 'Não falar da melhor volta ao jantar', 'Dormir antes de uma corrida. Uma vez que seja', 'Chegar antes do briefing, não a meio', 'Ultrapassar alguém fora do parque de estacionamento', 'Emagrecer dois décimos', 'Deixar de travar onde ninguém trava', 'Olhar para a curva e não para o adversário', 'Deixar de dizer «venho só pela diversão»', 'Aprender onde é o ápex e passar por lá às vezes', 'Não discutir com a cronometragem', 'Treinar os antebraços para 20 minutos'],
    share: 'Partilhar', hold: 'Mantém o dedo na imagem para guardar', copy: 'Copiar link', copied: 'Link copiado',
    nextH: 'Vemo-nos em 2027', nextP: 'Queres o teu resumo? O bot envia-o no Telegram e depois avisa-te quando abrirem as inscrições.', nextTg: 'Vemo-nos na grelha.', seeAll: 'Ver toda a época'
  }
};

/* ── Картинка «Планы на 2027», 1080×1920. Номер варианта n даёт новый набор шуток и цвет ── */
function planList(p, lang, n) {
  const t = T[lang], a = t.jokes.map((_, i) => i); let x = [...p.id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
  for (let i = a.length - 1; i > 0; i--) { x = (x * 1103515245 + 12345) >>> 0; const j = (x >>> 16) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return [t.mine[p.plan.t](p.plan), ...[0, 1, 2].map(i => t.jokes[a[(n * 3 + i) % a.length]])];
}
async function drawPlans(p, lang, n) {
  const t = T[lang], D = '"Sofia Sans Extra Condensed","Arial Narrow",sans-serif', G = '"Golos Text",system-ui,sans-serif', v = document.createElement('canvas'), c = v.getContext('2d');
  v.width = 1080; v.height = 1920; v.lang = lang; v.style.display = 'none'; document.body.append(v);
  try { await Promise.all(['900 200px "Sofia Sans Extra Condensed"', '600 50px "Golos Text"'].map(f => document.fonts.load(f, 'Aяã1'))); } catch (e) {}
  const [bg, fg, box] = [['#f2c018', '#141210', '#141210'], ['#d93025', '#fbfcfa', '#fbfcfa'], ['#141210', '#fbfcfa', '#f2c018']][n % 3];
  c.fillStyle = bg; c.fillRect(0, 0, 1080, 1920);
  for (const y of [0, 1872]) for (let i = 0; i < 15; i++) { c.fillStyle = i % 2 ? '#fbfcfa' : n % 3 === 1 ? '#141210' : '#d93025'; const q = i * 80 - 40; c.beginPath(); c.moveTo(q + 16, y); c.lineTo(q + 96, y); c.lineTo(q + 80, y + 48); c.lineTo(q, y + 48); c.fill(); }
  c.fillStyle = fg; c.font = `600 44px ${G}`; c.fillText(p.n, 80, 250);
  let z = 330; do { c.font = `900 ${z}px ${D}`; z -= 6; } while (Math.max(...t.plansT.map(s => c.measureText(s).width)) > 920);
  c.fillText(t.plansT[0], 72, 250 + z * .92); c.fillText(t.plansT[1], 72, 250 + z * 1.78);
  let y = 250 + z * 1.78 + 130; const items = [[t.done, 1], ...planList(p, lang, n).map(s => [s, 0])];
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
