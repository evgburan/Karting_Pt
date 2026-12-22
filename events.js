/*
 * racechat.pt — все гонки в одном месте. Отсюда берут данные и сайт, и скрипт записи (Code.gs), и боты.
 * Новая гонка = новый блок в списке. Скрипт подхватит её сам за ~5–15 минут, без нового развёртывания.
 *
 * ⚠️ Внутри списка — строгий JSON: двойные кавычки, без комментариев и без запятой после последнего элемента.
 *    Проверка: в Apps Script выбрать функцию checkEvents → «Выполнить».
 *
 * id        латиницей, не менять после открытия записи
 * kind      sprint (лимит max) · endurance (лимит maxTeams, форматы modes) · rental (окна sessions)
 * status    open — запись идёт · soon — анонс.  Запись сама закрывается в момент start (или раньше — regClose)
 * start     с поясом Лиссабона: зимой +00:00, летом +01:00
 * title     короткое имя для оргчата и листа таблицы;  sheetId — id Google-таблицы этой гонки
 * hidden    true — не показывать на главной и в списке для ботов
 */
window.RC_EVENTS = [
  {
    "id": "campera-oct",
    "kind": "sprint",
    "status": "open",
    "done": true,
    "start": "2026-10-18T15:00:00+01:00",
    "venue": "Campera Karting",
    "title": "Campera 18.10",
    "sheetId": "1mPkZ0Z3A_wfYig4qhG7PMeKQX6AWR9SRLlbe6t3E-yM",
    "karts": "карты 390cc",
    "logo": "photos/venue-campera.png",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Campera+Karting+Carregado",
    "slides": [
      {
        "src": "photos/campera-start.jpg"
      },
      {
        "src": "photos/campera-pack.jpg"
      },
      {
        "src": "photos/campera-aerial.jpg"
      },
      {
        "src": "photos/campera.jpg",
        "pos": "center 70%"
      }
    ],
    "price": 55,
    "max": 24,
    "beginners": true,
    "format": [
      {
        "k": "q",
        "min": 5
      },
      {
        "k": "r",
        "min": 10
      },
      {
        "k": "q",
        "min": 5
      },
      {
        "k": "r",
        "min": 10
      }
    ],
    "begNote": false,
    "text": {
      "ru": {
        "name": "Спринты в Кампере",
        "eyebrow": "Спринты в Кампере",
        "desc": [
          "Встречаемся <strong>18 октября в 15:00</strong> в Campera Karting — Carregado, рядом с Лиссабоном. 815 метров виражей и карты <strong>390cc</strong>.",
          "Формат плотный, без пауз на скуку: <strong>5 минут квалы — и сразу 10 минут гонки</strong>. Выдохнули — и ещё раз: вторая квала, вторая гонка. Два старта, два шанса, каждая гонка идёт в зачёт отдельно.",
          "<strong>Опыт не нужен!</strong> Можно поучаствовать в зачёте начинающих — просто поставь отметку при регистрации.",
          "После финиша — подиум, разбор обгонов и планы на следующие выезды.",
          "Участие — <strong>€55</strong>."
        ]
      },
      "pt": {
        "name": "Sprints no Campera",
        "eyebrow": "Sprints no Campera",
        "desc": [
          "Encontramo-nos a <strong>18 de outubro às 15:00</strong> no Campera Karting — Carregado, perto de Lisboa. 815 metros de curvas e karts <strong>390cc</strong>.",
          "Formato intenso, sem tempos mortos: <strong>5 minutos de qualificação — e logo 10 minutos de corrida</strong>. Respira fundo — e outra vez: segunda qualificação, segunda corrida. Duas partidas, duas oportunidades, cada corrida conta separadamente.",
          "<strong>Não é preciso experiência!</strong> Podes entrar na classificação de iniciantes — basta marcar a opção na inscrição.",
          "Depois da bandeirada — pódio, conversa sobre as ultrapassagens e planos para as próximas saídas.",
          "Participação — <strong>€55</strong>."
        ]
      },
      "en": {
        "name": "Sprints at Campera",
        "eyebrow": "Sprints at Campera",
        "desc": [
          "We meet on <strong>18 October at 15:00</strong> at Campera Karting — Carregado, near Lisbon. 815 metres of corners and <strong>390cc</strong> karts.",
          "Tight format, no dull moments: <strong>5 minutes of qualifying — straight into a 10-minute race</strong>. Catch your breath — and again: second qualifying, second race. Two starts, two chances, each race counts separately.",
          "<strong>No experience needed!</strong> You can join the beginners standings — just tick the box when you register.",
          "After the flag — podium, talking through the overtakes and plans for the next trips.",
          "Entry — <strong>€55</strong>."
        ]
      }
    }
  },
  {
    "id": "endurance-nov",
    "kind": "endurance",
    "status": "open",
    "done": true,
    "start": "2026-11-01T13:00:00+00:00",
    "venue": "KIP Palmela",
    "title": "Эндуранс KIP 01.11",
    "sheetId": "1Rpo827tpqXseK5GvJvH4I0x5Awl3zukg8Akvbmc95fo",
    "karts": "карты Sodi RT-10 390cc",
    "logo": "photos/venue-kip.png",
    "mapUrl": "https://maps.app.goo.gl/YktVAY4uJcGpSDyz5",
    "slides": [
      {
        "src": "photos/kip-sodi.jpg"
      },
      {
        "src": "photos/kip-karts.jpg"
      },
      {
        "src": "photos/kip-aerial.webp"
      },
      {
        "src": "photos/podium.png",
        "pos": "center 57%"
      }
    ],
    "trackMap": "photos/kip-track.png",
    "maxTeams": 36,
    "beginners": false,
    "modes": {
      "team": {
        "price": 75,
        "people": 2
      },
      "draft": {
        "price": 75,
        "people": 1
      },
      "ironman": {
        "price": 130,
        "people": 1
      }
    },
    "format": [
      {
        "k": "q",
        "min": 15
      },
      {
        "k": "r",
        "min": 50
      }
    ],
    "text": {
      "ru": {
        "name": "Эндуранс в Палмеле",
        "eyebrow": "Эндуранс в Палмеле",
        "desc": [
          "<strong>1 ноября, 13:00</strong> · KIP — Kartódromo Internacional de Palmela. Карты <strong>Sodi RT-10 390cc</strong>.",
          "<strong>15 минут квалификации + 50 минут гонки</strong>. Обязательно: <strong>1 пит-стоп</strong> со сменой пилотов и <strong>1 джокер</strong> — проезд по пит-лейну.",
          "<strong>Три зачёта:</strong> общий, пилоты из жеребьёвки и Iron Man."
        ],
        "modes": {
          "team": {
            "ico": "",
            "t": "Командой из двух",
            "d": "Вписываешь себя и напарника — едете вдвоём."
          },
          "draft": {
            "ico": "",
            "t": "Без команды — жеребьёвка",
            "d": "Пары определим жеребьёвкой, уравнивая шансы: опытный пилот с менее опытным. Честно и весело."
          },
          "ironman": {
            "ico": "",
            "t": "Iron Man",
            "d": "Один пилот на всю гонку."
          }
        },
        "rules": [
          [
            "Пит",
            "1 обязательный пит-стоп: заезжаете в боксы и меняетесь пилотами, без ограничения по времени."
          ],
          [
            "Джокер",
            "1 обязательный джокер на команду — проезд по пит-лейну"
          ]
        ]
      },
      "pt": {
        "name": "Endurance em Palmela",
        "eyebrow": "Endurance em Palmela",
        "desc": [
          "<strong>1 de novembro, 13:00</strong> · KIP — Kartódromo Internacional de Palmela. Karts <strong>Sodi RT-10 390cc</strong>.",
          "<strong>15 min de qualificação + 50 min de corrida</strong>. Obrigatório: <strong>1 paragem nas boxes</strong> com troca de piloto e <strong>1 joker</strong> — passagem pelo pit lane.",
          "<strong>Três classificações:</strong> geral, pilotos do sorteio e Iron Man."
        ],
        "modes": {
          "team": {
            "ico": "",
            "t": "Equipa de dois",
            "d": "Inscreves-te a ti e ao teu colega — correm os dois."
          },
          "draft": {
            "ico": "",
            "t": "Sem equipa — sorteio",
            "d": "Os pares são definidos por sorteio, equilibrando as hipóteses: um piloto experiente com um menos experiente. Justo e divertido."
          },
          "ironman": {
            "ico": "",
            "t": "Iron Man",
            "d": "Um piloto para a corrida inteira."
          }
        },
        "rules": [
          [
            "Box",
            "1 paragem obrigatória: entram nas boxes e trocam de piloto, sem tempo mínimo."
          ],
          [
            "Joker",
            "1 joker obrigatório por equipa — passagem pelo pit lane"
          ]
        ]
      },
      "en": {
        "name": "Endurance at Palmela",
        "eyebrow": "Endurance at Palmela",
        "desc": [
          "<strong>1 November, 13:00</strong> · KIP — Kartódromo Internacional de Palmela. <strong>Sodi RT-10 390cc</strong> karts.",
          "<strong>15 min qualifying + 50 min race</strong>. Mandatory: <strong>1 pit stop</strong> with a driver swap and <strong>1 joker</strong> — a pass through the pit lane.",
          "<strong>Three standings:</strong> overall, drafted drivers and Iron Man."
        ],
        "modes": {
          "team": {
            "ico": "",
            "t": "Team of two",
            "d": "Register yourself and your teammate — you race as a pair."
          },
          "draft": {
            "ico": "",
            "t": "No team — draft",
            "d": "Pairs are decided by draw, evening out the chances: an experienced driver with a less experienced one. Fair and fun."
          },
          "ironman": {
            "ico": "",
            "t": "Iron Man",
            "d": "One driver for the whole race."
          }
        },
        "rules": [
          [
            "Pit",
            "1 mandatory pit stop: come into the pits and swap drivers, no minimum time."
          ],
          [
            "Joker",
            "1 mandatory joker per team — a pass through the pit lane"
          ]
        ]
      }
    }
  },
  {
    "id": "rotax-nov",
    "kind": "rental",
    "status": "open",
    "done": true,
    "hidden": true,
    "start": "2026-11-07T10:00:00+00:00",
    "venue": "Kartódromo de Almeirim",
    "title": "Rotax Almeirim 07.11",
    "sheetId": "1bOEKeKWwiZl2qZ5Y9ZCCvY_De7Wx-MjCEcalo4m8U0w",
    "sessions": [
      "10:00–12:00",
      "12:00–14:00",
      "14:00–16:00"
    ],
    "windowCap": 12,
    "classes": {
      "max": {
        "label": "Rotax Max"
      },
      "dd2": {
        "label": "Rotax DD2"
      },
      "junior": {
        "label": "Rotax Junior"
      }
    },
    "price": null,
    "dmFormat": "Сессии по 15 минут, шасси Tony Kart.",
    "text": {
      "ru": {
        "name": "Прокат Rotax"
      }
    }
  }
];
