import type { PlatformContent } from "@/lib/catalog/content/types";

export const DEFI_BATCH_1: Record<string, PlatformContent> = {
  "10kswap": {
    short:
      "AMM на Starknet — свапы и пулы ликвидности, когда нужен нативный DEX без выхода из экосистемы.",
    long:
      "10kSwap — один из ранних DEX на Starknet с классической AMM-моделью. Подходит для базовых свапов и LP, пока экосистема L2 набирает объём.",
    tagline: "Нативный AMM Starknet — свап без моста на Ethereum mainnet.",
    highlight:
      "10kSwap работает прямо в Starknet: подключаешь ArgentX или Braavos и меняешь токены ончейн с комиссией в STRK или ETH. Концентрированной ликвидности здесь нет — это классический пул с постоянным произведением, понятный любому, кто торговал на Uniswap v2. Объёмы скромнее, чем на зрелой L1, но для местных пар и ранних токенов Starknet это рабочая точка входа. Следи за непостоянными потерями на волатильных парах и помни, что часть токенов может оказаться неликвидной.",
    facts: [
      "Гонка DEX на Starknet в 2023: 10kSwap конкурировал с JediSwap и MySwap за «первый миллиард TVL» — победил тот, кто первым раздал incentives, а не тот, у кого лучший UX.",
      "Название отсылает к мем-эре «10k swaps» — сообщество любит бренды с цифрами, даже если за ними стоит обычный fork.",
      "После эйрдропа STRK добыча ликвидности на биржах Starknet резко просела — классический сценарий новых L2: собрал награды, обвал, пустой город.",
    ],
    tips: [
      "Проверяй price impact на мелких парах — глубина пула на Starknet часто тонкая.",
    ],
    warnings: [
      "Неликвидные пары могут дать огромный slippage — всегда смотри превью перед подтверждением.",
    ],
  },
  "9inch": {
    short:
      "DEX на PulseChain — форк-эстетика с высоким APR на LP, когда готов к экзотике и рискам.",
    long:
      "9inch — AMM в сети PulseChain от команды, известной по 9mm и мем-брендингу. Высокие цифры доходности притягивают фармеров, но риски контрагента и смарт-контракта здесь выше, чем на топовых биржах.",
    tagline: "DEX PulseChain — высокий APR, высокий скептицизм.",
    highlight:
      "9inch работает на PulseChain — форке Ethereum от сообщества Ричарда Харта. Свопы, фарминг и стейкинг по модели ve-токена напоминают Solidly и Velodrome, только сеть куда менее ликвидна. Доходность в пулах часто выглядит слишком хорошо, чтобы быть правдой: за ней либо эмиссия, либо будущие непостоянные потери. Продукт для опытных активных трейдеров, понимающих риски молодых сетей и неаудированных форков. Для капитала по принципу «вложил и забыл» это точно не место.",
    facts: [
      "Запуск PulseChain в 2023: DEX вроде 9inch подняли TVL на миллионы за дни — потом половина ушла с первым обвалом PLS.",
      "Соперничество 9inch vs 9mm — два DEX с похожим брендингом на одной chain; пользователи путали домены и теряли на phishing-клонах.",
      "Модель ve(3,3) в сети с крошечной капитализацией: блокируешь токены на год ради трёхзначной доходности, а день разблокировки оказывается страшнее любого медвежьего рынка.",
    ],
    tips: [
      "Доходность складывается из эмиссии и комиссий. Считай реальный результат после непостоянных потерь, а не цифру с витрины.",
    ],
    warnings: [
      "PulseChain и биржи-форки — экзотика с повышенным риском смарт-контракта и проблемами на выходе из ликвидности.",
    ],
  },
  aave: {
    short:
      "Кредитование первого эшелона — вклады и займы, флеш-кредиты и работа в десятках сетей, когда нужен проверенный денежный рынок.",
    long:
      "Aave — один из старейших и крупнейших кредитных протоколов DeFi. Третья версия работает в десятках сетей и предлагает изолированные рынки, флеш-кредиты и институциональный слой через Aave Arc и стейблкоин GHO.",
    tagline: "Стандарт кредитования в DeFi — занимай, вноси, бери флеш-кредит без посредника.",
    highlight:
      "Aave V3 — эталон переобеспеченного кредитования: вносишь ETH, занимаешь USDC и платишь по плавающей или фиксированной ставке. Изолированные рынки не дают проблемам с новыми активами расползтись на весь протокол. Флеш-кредиты остаются главной находкой для арбитража и ликвидаций без стартового капитала. GHO — собственный стейблкоин протокола. Работа в Ethereum, Arbitrum, Polygon, Base и других сетях делает Aave хабом доходности и плеча. Фактор здоровья ниже единицы означает ликвидацию, поэтому следи за ценой оракула и отношением займа к залогу.",
    facts: [
      "2022 год: Aave отклонил выплату в миллион долларов исследователю, нашедшему уязвимость, а позже тот же баг обнаружили другие. Спор о том, что важнее — ответственное раскрытие или экономия казны протокола, навсегда вошёл в историю DeFi.",
      "Эпоха атак через флеш-кредиты в 2020–2021 годах: механика Aave стала одновременно инструментом и оружием — эксплойты на сотни миллионов проворачивались на заёмные средства в пределах одной транзакции.",
      "2023: Aave DAO проголосовало за запуск на zkSync и Scroll — экспансия на L2 быстрее, чем большинство TradFi-банков успели сказать «blockchain».",
    ],
    tips: [
      "Перед займом посмотри на загрузку пула: при высокой загрузке плавающая ставка взлетает за считанные часы.",
      "На L2 gas дешевле, но ликвидность collateral может быть тоньше — риск ликвидации выше на экзотике.",
    ],
    warnings: [
      "Ликвидация срабатывает автоматически, когда фактор здоровья опускается ниже единицы, — держи запас, особенно на волатильном залоге.",
    ],
  },
  abs: {
    short:
      "Мост Abstract L2 — перевод активов между Ethereum и consumer L2 от экосистемы Pudgy Penguins.",
    long:
      "Abs Bridge — официальный шлюз в Abstract, сеть L2 с прицелом на потребительскую крипту и игры. Депозит идёт из Ethereum, а вывод обратно работает по обычной механике моста роллапа.",
    tagline: "Вход в Abstract — мост, когда зовёт penguin L2.",
    highlight:
      "Abstract — потребительская сеть L2 от Igloo Inc, компании за Pudgy Penguins. Мост на bridge.abs.xyz служит точкой входа для ETH и поддерживаемых токенов из мейннета. Как и у большинства роллапов, депозит проходит быстро, а вывод занимает часы или дни из-за периода оспаривания. Экосистема растёт вокруг игр и NFT, так что мост пригодится, если ты уже в Ethereum и хочешь активности в Abstract без захода через биржу.",
    facts: [
      "Pivot Pudgy Penguins → Abstract L2 в 2024: NFT-коллекция стала L2-брендом — редкий случай, когда JPEG-команда строит инфраструктуру.",
      "Хайп вокруг потребительских L2: TVL моста подскакивает в неделю запуска и оседает, если нет приложений, которые удерживают. Abstract борется именно за удержание, а не только за эйрдроп-фармеров.",
      "Коллизия имён ABS: пользователи путали bridge.abs.xyz с другими «ABS» токенами — всегда проверяй контракт на официальном сайте.",
    ],
    tips: [
      "Для крупных сумм делай тестовую tx — UI новых L2-мостов иногда показывает устаревшие адреса контрактов.",
    ],
    warnings: [
      "Вывод с L2 на Ethereum не мгновенный — закладывай время challenge period, не последний день дедлайна.",
    ],
  },
  "across-bridge": {
    short:
      "Быстрый оптимистичный мост — переводы между L2 и L1 за минуты через сеть релееров.",
    long:
      "Across — межсетевой мост от Risk Labs с оптимистичной проверкой. Релееры авансируют капитал, поэтому пользователь получает средства почти сразу, а окно оспаривания защищает от мошенничества.",
    tagline: "Мост за минуты, а не за дни — оптимистичная скорость на ликвидности релееров.",
    highlight:
      "Across.to — один из самых быстрых мостов в DeFi: ETH и стейблкоины между Ethereum, Arbitrum, Optimism, Base, Polygon и другими сетями. Модель простая: релеер сразу выдаёт токены в сети назначения, а протокол рассчитывается с ним позже в исходной сети. Поставщики ликвидности зарабатывают на комиссиях. Мост встроен в агрегаторы вроде Bungee. В большинстве сценариев он дешевле и быстрее канонического, но допущения о доверии здесь другие, чем у родного моста роллапа.",
    facts: [
      "Гонка за скорость между Across, Hop и Stargate в 2023 году: на маршрутах с ETH Across выигрывал по медианному времени, а обещание перевода за две минуты стало отраслевым ориентиром.",
      "В основе Across лежит оптимистичный оракул UMA: одно оспаривание способно заморозить средства релеера. Случается это редко, но никакого волшебства в архитектуре нет.",
      "Risk Labs привлекла более $10 млн, и мост пережил несколько медвежьих рынков без крупных эксплойтов — для этого сегмента большая редкость.",
    ],
    tips: [
      "Сравни комиссию и расчётное время с каноническим мостом: на небольших суммах Across почти всегда выигрывает.",
    ],
    warnings: [
      "Риск моста остаётся: используй официальный UI across.to, не случайные клоны агрегаторов.",
    ],
  },
  alcor: {
    short:
      "Биржа с ордербуком в сети Antelope (EOS и WAX) — лимитные ордера ончейн для тех, кто ещё помнит DeFi на EOS.",
    long:
      "Alcor — децентрализованная биржа с CLOB-моделью на Antelope blockchain. Работает на WAX и других форках EOSIO — ниша, но с лояльным сообществом.",
    tagline: "Ончейн-ордербук в Antelope — старая сеть, зато настоящие лимитные ордера.",
    highlight:
      "Alcor.exchange — редкий зверь: полноценная биржа с ордербуком за пределами Ethereum. Лимитные и рыночные заявки исполняются ончейн в сетях WAX и Antelope с низкими комиссиями и быстрой финальностью. Здесь же торгуются NFT и игровые токены экосистемы WAX. С Uniswap по ликвидности не сравнить, но для местных активов это основная площадка. Межсетевые операции не входят в число ключевых функций — это локальная биржа для локальной сети.",
    facts: [
      "Золотой век DeFi на EOS в 2020 году: Alcor и Newdex делили поток заявок между собой. Позже DeFi на Ethereum обошёл их по объёму в сотню раз, но сообщество WAX никуда не делось.",
      "Игровые NFT в WAX дают миллионы микротранзакций: Alcor живёт на потоке сделок из Alien Worlds и похожих игр, а не на китах из DeFi.",
      "Rebrand Antelope от EOSIO: Alcor пережил chain politics, которые убили половину EOS dApps.",
    ],
    tips: [
      "Для токенов WAX убедись, что пара на Alcor действительно основная по ликвидности, а не побочный пул.",
    ],
    warnings: [
      "Экосистема Antelope маленькая — exit liquidity на крупных позициях может быть проблемой.",
    ],
  },
  allbridge: {
    short:
      "Multi-chain bridge — переводы между EVM, Solana, Stellar и другими сетями через единый UI.",
    long:
      "Allbridge — межсетевой мост с поддержкой десятков сетей, включая не совместимые с EVM. Переводит и нативные, и обёрнутые токены, опираясь на пулы ликвидности в сети назначения.",
    tagline: "Много chain — один мост, когда токены живут везде.",
    highlight:
      "Allbridge.io связывает Ethereum, BSC, Solana, Polygon, Avalanche, NEAR, Stellar и другие сети. Модель построена на пулах: поставщики ликвидности зарабатывают комиссии, пользователи переводят активы между сетями. Поддерживаются форматы SPL, ERC-20 и более экзотические. Пригодится, когда нужного маршрута нет у Celer или Stargate. В истории проекта были инциденты с безопасностью, поэтому сообщество внимательно следит за аудитами и обновлениями.",
    facts: [
      "Взлом в марте 2023 года: Allbridge потерял около $570 тысяч из пула в BSC. Протокол приостановили, часть средств вернули — для сегмента мостов очередной подобный случай.",
      "Маршрут между Solana и EVM-сетями через Allbridge был популярен до того, как его вытеснили Wormhole и deBridge, — классический размен скорости на доверие.",
      "Интеграция Stellar — редкий мост для XLM ecosystem в DeFi; ниша, но уникальная.",
    ],
    tips: [
      "После любого инцидента с мостом смотри, какие пулы восстановлены: сети возвращаются к работе неравномерно.",
    ],
    warnings: [
      "Межсетевые мосты остаются главным вектором атак в DeFi — не перегоняй через них больше, чем готов потерять.",
    ],
  },
  altura: {
    short:
      "Перпетуалы и спот — позиции с плечом и рынки для активных трейдеров.",
    long:
      "Altura Trade — торговый интерфейс с перпетуалами и спотом. Упор сделан на качество исполнения и работу с плечом для тех, кому нужен полноценный терминал.",
    tagline: "Торговля с плечом — перп-терминал для активных трейдеров.",
    highlight:
      "Altura на app.altura.trade объединяет бессрочные контракты и спот в одном интерфейсе. Плечо, ставки финансирования и механика ликвидаций устроены стандартно для перпетуалов. Ликвидность и набор рынков зависят от инфраструктуры под капотом, поэтому перед крупной позицией смотри глубину. Продукт для трейдеров, которым нужен альтернативный интерфейс к ончейн- или гибридной ликвидности.",
    facts: [
      "Boom perp DEX 2024–2025: десятки новых terminals как Altura боролись за долю после того, как dYdX и Hyperliquid доказали размер рынка.",
      "Туризм по плечам: трейдер заходит на двадцатикратном, и одного периода финансирования хватает, чтобы обнулить счёт. Altura здесь не исключение.",
      "Поддельные домены под app.altura.trade появляются регулярно: перп-терминалы — популярная мишень фишинга, так что держи официальный адрес в закладках.",
    ],
    tips: [
      "Перед тем как оставить позицию на ночь, посмотри ставку финансирования и открытый интерес — на альткоиновых перпетуалах они способны съесть весь результат.",
    ],
    warnings: [
      "Торговля с плечом — это риск ликвидации. Подбирай размер позиции под волатильность, а не под максимум на ползунке.",
    ],
  },
  ambient: {
    short:
      "Биржа с концентрированной ликвидностью в Ethereum — свопы и пулы с более высокой эффективностью капитала, чем у классического AMM.",
    long:
      "Ambient Finance (бывший CrocSwap) — AMM нового поколения с моделью рассеянной ликвидности в мейннете Ethereum. Той же глубины удаётся достичь меньшим капиталом, чем в Uniswap v2.",
    tagline: "Capital-efficient AMM — больше глубины на каждый доллар LP.",
    highlight:
      "Ambient.finance переосмысляет маркет-мейкинг: ликвидность динамически собирается вокруг текущей цены, а комиссии копятся у поставщиков. Ребрендинг из CrocSwap случился после долгих лет разработки, и за командой стоит серьёзный академический бэкграунд. Основная сеть — мейннет Ethereum, где газ ощутим, но на крупных объёмах эффективность окупается. Интерфейс свопа простой, а вот работа с ликвидностью требует понимания диапазонов и непостоянных потерь.",
    facts: [
      "Ребрендинг CrocSwap в Ambient в 2023 году завершил годы тихой разработки. Сообщество ждало убийцу Uniswap, реальные обещания оказались скромнее, но технология крепкая.",
      "Научные публикации по модели рассеянной ликвидности: академический DeFi редко доходит до мейннета, и Ambient здесь исключение с опубликованным исследованием.",
      "Ставка только на Ethereum в мультичейн-эпоху: безопасность и глубина ликвидности одной сети против распыления по всем L2 подряд.",
    ],
    tips: [
      "Начинать вносить ликвидность лучше с узкого диапазона на парах стейблов: непостоянные потери ниже, а механика понятнее.",
    ],
    warnings: [
      "Концентрированная ликвидность означает более высокий риск непостоянных потерь: как только цена выходит за диапазон, они растут.",
    ],
  },
  arbitrum: {
    short:
      "Ведущая сеть L2 для Ethereum — роллап с самой глубокой экосистемой DeFi после мейннета, дешёвым газом и быстрыми транзакциями.",
    long:
      "Arbitrum — оптимистичный роллап от Offchain Labs. Сеть Arbitrum One обслуживает основное DeFi, Nova рассчитана на игры и дешёвые операции. Токен ARB отвечает за управление и гранты экосистеме.",
    tagline: "Ethereum, но быстрее — L2, где реально живёт DeFi.",
    highlight:
      "Arbitrum One — первая сеть L2 по TVL и активности в DeFi: здесь есть Uniswap, Aave, GMX, Camelot и Radiant. Обновление Nitro резко снизило комиссии. Секвенсер пока централизован, но доказательства мошенничества уже работают. Эйрдроп ARB в 2023 году стал одним из крупнейших в истории розничных раздач. Перейти из Ethereum можно официальным мостом или быстрыми вроде Across. Экосистема разработки зрелая: если приложение есть в Ethereum, скорее всего, оно развёрнуто и здесь.",
    facts: [
      "Эйрдроп ARB в марте 2023 года раздал пользователям около 625 млн токенов: медианное получение превышало тысячу долларов, а отдельные кошельки забрали больше пятидесяти тысяч. Именно он задал эпоху лояльного пользователя L2.",
      "Война L2 между Arbitrum и Optimism: лидерство по TVL переходило из рук в руки, но Arbitrum годами удерживает первое место за счёт реального использования DeFi, а не одних стимулов.",
      "2024: Robinhood EU использовал Arbitrum для tokenized stocks — TradFi встретился с L2 быстрее, чем многие ожидали.",
    ],
    tips: [
      "Если транзакций много, держи запас ETH на газ прямо в Arbitrum — перегоняй его партиями, а не под каждый своп из мейннета.",
    ],
    warnings: [
      "Вывод официальным мостом в Ethereum занимает семь дней из-за периода оспаривания — если нужно срочно, бери быстрый мост.",
    ],
  },
  arbswap: {
    short:
      "Native DEX на Arbitrum — свапы и выращивание доходности для локальных пар, когда не хочешь идти на Camelot.",
    long:
      "Arbswap — биржа на Arbitrum One со свопами, пулами ликвидности и фармингом. Развивается силами сообщества и заметно меньше, чем Camelot и Sushi в той же сети.",
    tagline: "Нативный swap Arbitrum — локальный DEX для локальных активных трейдеров.",
    highlight:
      "Arbswap.io — биржа среднего эшелона в Arbitrum с классической моделью пулов и стимулами за фарминг. Подходит для токенов экосистемы, у которых нет глубокой ликвидности на Uniswap. Комиссии ниже, чем в мейннете, но на экзотических парах проскальзывание бывает серьёзным. Это часть длинного хвоста местного DeFi: полезна под конкретные токены, но не как площадка по умолчанию для ETH и USDC.",
    facts: [
      "Фрагментация DEX на Arbitrum: Camelot, Sushi, Uniswap, Ramses, Arbswap — ликвидность размазана; пользователи гоняются за APR по всем.",
      "Сливы токена за фарминг: эмиссия Arbswap исторически шла по сценарию «высокая доходность на старте, всплеск TVL, минус девяносто процентов по токену».",
      "Небольшая биржа в крупной сети L2 выживает за счёт токенов своего сообщества, а не за счёт объёмов по ETH и BTC.",
    ],
    tips: [
      "Для основных пар бери Uniswap или Camelot, а Arbswap оставь на случай, когда нужен конкретный токен экосистемы.",
    ],
    warnings: [
      "Доходность фарминга здесь держится в основном на эмиссии — считай реальный результат с поправкой на падение курса самого токена.",
    ],
  },
  archly: {
    short:
      "Биржа на модели ve(3,3) в нескольких сетях — свопы, пулы и эмиссия, распределяемая голосованием заблокированных токенов, в духе Solidly.",
    long:
      "Archly Finance — AMM с управлением через ve-токен в Base, Arbitrum, BSC и других сетях. Здесь есть и войны за подкуп голосов, и голосование за распределение наград, и вариант концентрированной ликвидности.",
    tagline: "ve(3,3) на твоей chain — голосуй за emissions, участвуй в фарминге со стратегией.",
    highlight:
      "Archly.fi воспроизводит механику Solidly: блокируешь ARCH и получаешь veARCH, голосуешь за распределение эмиссии по пулам, а поставщики ликвидности зарабатывают на комиссиях и подкупе голосов. Присутствие в нескольких сетях позволяет ловить рост местных экосистем. Это мета-игра для стратегов DeFi: рынки подкупа, оптимизация голосов, размытие от новых пулов. Новичкам здесь делать нечего, а вознаграждается активное управление.",
    facts: [
      "Взрыв форков Solidly в 2022–2024 годах: запустилось больше сотни бирж на модели ve(3,3), из них выжило едва ли пять процентов. Archly оказался среди выживших в Base и Arbitrum.",
      "Драма рынков подкупа: протоколы платят держателям ve-токенов за то, чтобы те направили эмиссию в их пулы. Совершенно прозрачная коррупция, версия для DeFi.",
      "Блокировка на четыре года ради максимального веса голоса: годы в крипте ощущаются как десятилетия, и до конца срока досиживают немногие.",
    ],
    tips: [
      "Перед LP проверь breakdown gauge APR — fees vs emissions vs bribes, а не headline number.",
    ],
    warnings: [
      "ve-token locks длинные — early exit часто невозможен; не lock средства, которые нужны ликвидными.",
    ],
  },
  arkm: {
    short:
      "Arkham Intelligence — on-chain analytics и deanonymization labels, когда нужно знать, кто стоит за wallet.",
    long:
      "Arkham — blockchain analytics platform с entity labels, wallet profiling и Intel Marketplace. Токен ARKM для доступа к platform и rewards.",
    tagline: "Чей это wallet? — on-chain intelligence для детективов.",
    highlight:
      "Arkham.com агрегирует публичные chain data и применяет ML/heuristics для entity attribution — биржи, фонды, хакеры labeled. Intel Exchange позволяет покупать/продавать alpha о wallet identities. Спорно: privacy advocates ненавидят, трейдеры и compliance любят. Полезен для tracking smart money, hack fund flows, whale movements. Не trading venue — research tool.",
    facts: [
      "Arkham раскрытие личности drama 2023: платформа случайно слила planned dashboard раньше срока — паника crypto Twitter про «surveillance state».",
      "Запуск ARKM через Binance Launchpad — аналитический токен, который охотники за эйрдропами тут же слили по факту новости.",
      "Intel Marketplace: кто-то продал «кто этот hack wallet» за ETH — bounty hunter economy on-chain.",
    ],
    tips: [
      "Сверь labels Arkham с raw Etherscan — ML labels могут быть wrong или outdated.",
    ],
    warnings: [
      "Entity attribution ≠ proof — false positives случаются; не обвиняй только по label.",
    ],
  },
  arthswap: {
    short:
      "Ведущий DEX на Astar Network — свапы и liquidity для Polkadot ecosystem parachain.",
    long:
      "ArthSwap — primary AMM на Astar (Polkadot parachain) с multi-token pools и фарминг programs. Gateway для Substrate-ecosystem DeFi.",
    tagline: "Домашний DEX Astar — свап в multi-chain backyard Polkadot.",
    highlight:
      "ArthSwap на Astar Network обслуживает Polkadot-adjacent liquidity: DOT derivatives, ASTR, ecosystem tokens. Cross-chain через Polkadot XCM расширяет reach. Fees ниже, чем на Ethereum, TVL меньше, чем у top L2 DEX. Нужен, если ты в экосистеме Astar; optional иначе.",
    facts: [
      "Astar $22M+ raised от Polychain и других — победитель parachain auction нуждался в native DeFi; ArthSwap занял слот.",
      "Polkadot DeFi vs Ethereum: доля объёма меньше, но loyal builders; ArthSwap пережил bear, когда многие parachain dApps — нет.",
      "ASTR token incentives гнали TVL peaks — post-incentive retention всегда главный тест.",
    ],
    tips: [
      "Bridge assets на Astar через official Polkadot routes перед swap — проверь token contract.",
    ],
    warnings: [
      "Parachain liquidity тоньше, чем на Ethereum L2 — size accordingly.",
    ],
  },
  atomichub: {
    short:
      "NFT marketplace на WAX — mint, buy и sell digital collectibles с zero gas fee UX.",
    long:
      "AtomicHub — крупнейший NFT marketplace на WAX blockchain. Gaming items, collectibles, drops без Ethereum gas pain.",
    tagline: "NFT без gas pain — WAX marketplace для gaming collectibles.",
    highlight:
      "AtomicHub на wax.atomichub.io — NFT infrastructure для WAX: creators mint collections, users trade через WAX Cloud Wallet в пару кликов. Zero gas model через resource staking. Dominant venue для gaming NFTs (Alien Worlds и др.). Не fine art OpenSea — functional gaming assets и collectibles at scale.",
    facts: [
      "WAX NFT volume peaked 2021–2022 с play-to-earn — AtomicHub обработал миллионы txs, когда Ethereum NFTs стоили $50 gas.",
      "AtomicAssets standard на WAX — template-based NFTs позволили game studios mint миллионы дёшево.",
      "P2E collapse: volume AtomicHub рухнул с ценами токенов — infrastructure осталась, hype — нет.",
    ],
    tips: [
      "Проверь creator коллекции перед покупкой — scam collections копируют popular game assets.",
    ],
    warnings: [
      "Gaming NFTs часто illiquid — floor price ≠ exit price для твоего specific asset.",
    ],
  },
  aurigami: {
    short:
      "Lending protocol на Aurora (Near) — supply, borrow и yield на EVM-compatible Near L2.",
    long:
      "Aurigami — money market на Aurora chain с algorithmic interest rates. Модель как Aave/Compound в экосистеме Near.",
    tagline: "Lend и borrow на Aurora — money market Near на EVM.",
    highlight:
      "Aurigami Finance на Aurora предлагает supply/borrow для NEAR-wrapped и bridged assets. Aurora приносит EVM на Near — Aurigami native DeFi layer. Меньше Aave, но закрывает gap для Near community. Liquidation risks, utilization dynamics — standard lending playbook. Проверяй oracle sources и collateral factors.",
    facts: [
      "Aurora launch as Near EVM: Aurigami среди первых lending protocols — first mover на small chain.",
      "TVL экосистемы Near так и не дотянул до звёзд из мира L2 — Aurigami тихо обслуживает свою нишу и без громких взломов.",
      "Медвежий 2022: Near-native protocols потеряли users на миграцию в Arbitrum — Aurigami удержал core Near believers.",
    ],
    tips: [
      "Сравни ставки по займам в разных протоколах Aurora — экосистема небольшая, и ставки могут заметно расходиться.",
    ],
    warnings: [
      "Малые lending markets = thinner liquidation liquidity — volatile collateral extra risky.",
    ],
  },
  avalaunch: {
    short:
      "Launchpad на Avalanche — IDO и продажи токенов для новых проектов экосистемы AVAX.",
    long:
      "Avalaunch — децентрализованная fundraising platform на Avalanche. Stakers получают allocation в IDO через tier system.",
    tagline: "IDO pad экосистемы AVAX — stake за allocation, ape responsibly.",
    highlight:
      "Avalaunch.app проводит IDO для Avalanche-native projects: stake AVAX или platform token за tier, участвуй в sales, claim tokens на TGE. Реальность launchpad post-2021: большинство IDO underperform, gems единицы. Due diligence по fundamentals проекта обязателен. KYC иногда требуется в зависимости от sale.",
    facts: [
      "Launchpad golden era 2021: sales Avalaunch sold out за секунды — average ROI positive тогда, negative сейчас.",
      "AVAX ATH $146 → launchpad hype correlated — tier stakers felt rich on paper, illiquid на порог.",
      "Rug IDOs на каждой chain: Avalaunch delisted projects после community outrage — reputation management ongoing.",
    ],
    tips: [
      "Читай vesting schedule перед IDO — liquid на TGE vs 12-month порог меняет math полностью.",
    ],
    warnings: [
      "IDO ≠ investment advice — majority launchpad tokens trend to zero; size as lottery ticket.",
    ],
  },
  avnu: {
    short:
      "DEX aggregator на Starknet — лучший маршрут свапа через AMMs в одной транзакции.",
    long:
      "Avnu — умная маршрутизация ордеров в Starknet: дробит сделку между JediSwap, 10kSwap, SithSwap и другими ради лучшей цены.",
    tagline: "Лучший маршрут свапа на Starknet — один клик, много пулов.",
    highlight:
      "Avnu.fi собирает ликвидность DEX внутри Starknet — пользователь получает оптимальную цену, не проверяя каждую площадку вручную. По сути тот же 1inch, только для Starknet. Поддерживает лимитные ордера, набор продвинутых функций расширяется. Чем сильнее фрагментируется ликвидность в Starknet, тем нужнее такой инструмент. Газ платится в STRK или ETH.",
    facts: [
      "Свой агрегатор рано или поздно появляется в каждой L2 — Avnu стал «1inch для Starknet» за считанные месяцы взросления экосистемы.",
      "В сезон эйрдропов объём агрегатора обгоняет отдельные DEX — на кампаниях STRK число маршрутизируемых транзакций резко растёт.",
      "Split routing saved users single-digit % на large swaps — adds up на whale size, invisible на $10 trades.",
    ],
    tips: [
      "Допуск по проскальзыванию: в Starknet обычно хватает 0,5%, а на волатильных токенах нужен 1% и выше.",
    ],
    warnings: [
      "Aggregator adds smart contract layer — use official app.avnu.fi, verify URL.",
    ],
  },
  axiom: {
    short:
      "Pro trading terminal на Solana — perps, spot и analytics в одном UI для speed traders.",
    long:
      "Axiom.trade — advanced trading interface для Solana ecosystem: fast execution, perp access, wallet tracking. Популярен среди memecoin и perp traders.",
    tagline: "Speed trading Solana — terminal для clicks per second.",
    highlight:
      "Axiom агрегирует Solana trading workflows: connect wallet, trade tokens и perps с minimal latency UI. Charting, order flow и social features target active traders, не long-term holders. Solana meme season drove adoption — speed matters когда token moves 50% за minutes. Не DEX сам по себе — frontend и routing layer.",
    facts: [
      "Solana meme mania 2024–2025: terminals like Axiom, Photon, BullX competed — UX war as fierce as chain TPS war.",
      "Копитрейдинг на Solana: подписался на кошелёк, покупки идут автоматически — на одной и той же неделе это делало и миллионеров, и пострадавших.",
      "axiom.trade phishing clones rampant during SOL peaks — bookmark official domain.",
    ],
    tips: [
      "Set slippage и priority fee перед FOMO click — Solana congested = failed or sandwiched txs.",
    ],
    warnings: [
      "Memecoin trading — gambling — terminal speed doesn't fix 99% loss rate на random tokens.",
    ],
  },
  "base-name-service": {
    short:
      "ENS на Base — human-readable .base names для wallet и on-chain identity.",
    long:
      "Base Name Service (Basenames) — naming protocol на Base L2 от Coinbase ecosystem. Register username.base linked to address.",
    tagline: "Yourname.base — identity на L2 от Coinbase.",
    highlight:
      "Basenames на basename.app — ончейн-имена в сети Base: отправляешь на «alice.base» вместо длинного 0x… Интегрировано с Coinbase Wallet и приложениями экосистемы Base. Регистрация дешевле, чем у ENS в мейннете. Это слой идентичности для социальных и платёжных сценариев в Base. Резолверы, поддомены и продления работают по модели, знакомой по ENS.",
    facts: [
      "Coinbase pushed Basenames hard at Base launch — free/discounted names drove millions of registrations.",
      "ENS vs Basenames: two namespaces, potential confusion — alice.eth ≠ alice.base.",
      "Onchain Summer 2023: basename became flex PFP equivalent для Base builders.",
    ],
    tips: [
      "Зарегистрируй основное имя, пока твой бренд не занял сквоттер — дешёвая страховка.",
    ],
    warnings: [
      "Names expire без renewal — set reminder like domain registration.",
    ],
  },
  "bastion-protocol": {
    short:
      "Lending на Aurora/Near — algorithmic rates для supply и borrow в Near EVM ecosystem.",
    long:
      "Bastion Protocol — money market на Aurora с cToken model similar to Compound. Near-native DeFi lending option.",
    tagline: "Compound vibes на Aurora — lending экосистемы Near.",
    highlight:
      "Bastion на Aurora даёт рынки кредитования и займов для мостовых активов в EVM-слое Near. Ставки считаются алгоритмически по загрузке пулов. Конкурирует с Aurigami за одну и ту же аудиторию. TVL меньше, а относительный риск на экзотическом залоге выше. Один из старожилов экосистемы Near — пережил несколько рыночных циклов на нишевой сети.",
    facts: [
      "Двойной брендинг Near и Aurora годами путал пользователей — Bastion работает на Aurora, а не напрямую на L1 Near.",
      "Крах Terra в 2022 разорил заёмщиков под алгоритмические стейблы во всех кредитных протоколах — у Bastion экспозиция на UST была минимальной.",
      "Bastion против Aurigami в одной сети — расщепление ликвидности бьёт по обоим, классическая беда маленькой экосистемы.",
    ],
    tips: [
      "Проверь utilization на borrow asset — high utilization spikes borrow APR fast.",
    ],
    warnings: [
      "Кредитование в нишевой сети: и ликвидность на выходе, и надёжность оракулов ниже, чем у голубых фишек Ethereum.",
    ],
  },
  bebop: {
    short:
      "Professional DEX aggregator — RFQ и aggregated liquidity для size trades с minimal slippage.",
    long:
      "Bebop — liquidity aggregator targeting professional и semi-pro traders. Request-for-quote model alongside AMM aggregation для better execution на size.",
    tagline: "Размер имеет значение — RFQ aggregation для тех, кто двигает рынок.",
    highlight:
      "Bebop.xyz routes large swaps через market maker quotes и DEX liquidity — minimizes price impact vs single-pool AMM. Supports multiple chains и pairs. PMM и RFQ hybrid reduces MEV exposure для takers. Built для traders frustrated с Uniswap slippage на $100K+ trades. Gas и approval flow optimized для repeat users.",
    facts: [
      "RFQ models gained share post-MEV awareness — Bebop rode «private market maker fills your trade» narrative.",
      "Wintermute и другие маркет-мейкеры интегрированы с Bebop — институциональная ликвидность становится доступна рознице.",
      "Aggregator wars: 1inch, Matcha, Bebop, CowSwap — each claims best execution; truth is pair-dependent.",
    ],
    tips: [
      "Сравни котировку Bebop с CowSwap и 1inch на одной и той же сделке — лучшая площадка меняется в зависимости от пары и объёма.",
    ],
    warnings: [
      "RFQ quotes expire — confirm quickly or refresh before sign.",
    ],
  },
  "beefy-finance": {
    short:
      "Оптимизатор доходности — хранилища с автокомпаундингом в разных сетях для тех, кто не хочет собирать награды вручную каждый день.",
    long:
      "Beefy Finance — multi-chain yield aggregator. Deposit LP or single assets, vault auto-compounds rewards into more yield.",
    tagline: "Поставил vault — забыл harvest — auto-compound на 30+ chain.",
    highlight:
      "Beefy.finance разворачивает vault-стратегии на BSC, Ethereum, Arbitrum, Polygon, Fantom и десятках других сетей. Принимает LP-токены или активы, участвует в фарминге, продаёт и реинвестирует автоматически — экономит gas и время по сравнению с ручным compound. Токен BIFI даёт долю revenue. Стратегии различаются по риску: stable pools безопаснее, дегень фарминг — выше APY и выше риск обмана. Всегда читай strategy contract и underlying protocol.",
    facts: [
      "Beefy пережил медвежий 2022, когда многие yield aggregators умерли — мем «billion dollar compounding» стал брендом доверия.",
      "Vault hack 2021 на старой стратегии — Beefy компенсировала и ужесточила approval process; playbook прозрачности.",
      "Multi-chain vault count 1000+: вручную не аудируешь все — держись blue chip underlying pools.",
    ],
    tips: [
      "Предпочитай vaults с audited underlying (Curve, Uniswap) экзотическим single-audit фарминг.",
    ],
    warnings: [
      "Auto-compound ≠ safe — vault strategy может потерять, если underlying фарминг обман или взлом.",
    ],
  },
  benqi: {
    short:
      "Core lending и liquid staking на Avalanche — QI markets plus sAVAX для staking liquidity.",
    long:
      "Benqi — leading Avalanche DeFi: money markets for supply/borrow and sAVAX liquid staking token. AVAX ecosystem pillar.",
    tagline: "Опора DeFi Avalanche — lend, borrow, stake без lock AVAX.",
    highlight:
      "Benqi.fi ведёт supply/borrow markets (QI) и liquid staking (sAVAX) на Avalanche C-Chain. sAVAX представляет заблокированный в стейкинге AVAX, пригодный в DeFi — composability win. Глубокая интеграция с Avalanche DeFi stack. Механика ликвидации стандартная; волатильность AVAX движет collateral risk. Native AVAX yield + DeFi leverage в одной точке экосистемы.",
    facts: [
      "Benqi годами доминировал в Avalanche lending TVL — неофициальное звание «Aave of AVAX».",
      "AVAX -90% от ATH stress-tested ликвидации Benqi — протокол выстоял, часть пользователей — нет.",
      "sAVAX depeg scare во время хаоса FTX — восстановился; момент доверия к LST для Avalanche.",
    ],
    tips: [
      "sAVAX полезен как DeFi collateral; сравни borrow rate vs staking yield перед leverage loop.",
    ],
    warnings: [
      "Depeg liquid staking token в панике рынка — не считай 1:1 AVAX гарантией всегда.",
    ],
  },
  bitcow: {
    short:
      "MEV-aware trading на Bitcoin L2 — свапы с защитой от sandwich на emerging BTC DeFi.",
    long:
      "BitCow — DEX/trading на Bitcoin Layer 2 с фокусом на честное исполнение и MEV mitigation для BTC trades.",
    tagline: "Честные свапы на Bitcoin L2 — меньше sandwich, больше satoshis.",
    highlight:
      "BitCow.xyz работает в пространстве Bitcoin L2 DeFi: свапы и ликвидность, пока BTC ecosystem расширяется за пределы store of value. MEV protection narrative похож на CowSwap на Ethereum. Инфраструктура BTC DeFi на ранней стадии — ликвидность растёт, но тоньше, чем на Ethereum. Для пионеров, исследующих programmable money на Bitcoin.",
    facts: [
      "Bitcoin DeFi renaissance 2024–2025: Ordinals, Runes, L2 — BitCow среди инструментов, ловящих волну.",
      "BTC maxis vs DeFi дегены — вечный спор; BitCow обслуживает меньшинство, которому нужно и то, и другое.",
      "Каждый новый BTC L2 заявляет «native Bitcoin DeFi» — большинство ликвидности всё ещё экспериментальное.",
    ],
    tips: [
      "Начни с малых сумм — BTC L2 bridges и DEX liquidity ещё созревают.",
    ],
    warnings: [
      "Модели безопасности BTC L2 сильно различаются — разберись с мостом перед депозитом.",
    ],
  },
  bitgenie: {
    short:
      "Bitcoin ecosystem platform — tools и markets на стыке BTC и DeFi utility.",
    long:
      "BitGenie — платформа в Bitcoin DeFi/inscriptions space с trading, tools или launchpad features в зависимости от фазы продукта.",
    tagline: "Bitcoin utility play — когда BTC нужен не только HODL.",
    highlight:
      "BitGenie.io участвует в расширении Bitcoin ecosystem за пределы простых переводов — inscriptions, swaps и ecosystem tools по мере эволюции рынка. Сектор движется быстро; продуктовая поверхность меняется с BTC L2 и meta trends. Для пользователей уже на Bitcoin DeFi frontier, исследующих новые интерфейсы.",
    facts: [
      "Ordinals explosion породил десятки Bit* брендов — BitGenie среди имён, борющихся за Bitcoin DeFi mindshare.",
      "Inscription summer 2023: платформы взлетали и падали с floor prices — инфраструктура пережила hype cycles.",
      "Bitcoin DeFi UX всё ещё clunky vs Solana one-click — BitGenie и peers закрывают gap.",
    ],
    tips: [
      "Проверь, какой Bitcoin L2 или layer использует BitGenie — совместимость с кошельком критична.",
    ],
    warnings: [
      "Ранний BTC DeFi — smart contract и bridge risk выше, чем у зрелых Ethereum протоколов.",
    ],
  },
  bitstar: {
    short:
      "Trading и DeFi platform — swap и earn products для retail crypto users.",
    long:
      "BitStar — multi-feature crypto platform с swap, earn и возможными launchpad elements на bitstar.pro.",
    tagline: "Swap и earn hub — retail DeFi в одном dashboard.",
    highlight:
      "BitStar.pro предлагает консолидированные DeFi-ish сервисы: token swaps, yield products и promotional campaigns. Mid-tier platform без tier-1 audit brand — due diligence по каждому продукту отдельно. Полезен как aggregator entry, если ecosystem matches твоим chains и tokens.",
    facts: [
      "Bit* naming crowded в crypto — BitStar часто путают с unrelated projects; проверяй domain bitstar.pro.",
      "Retail DeFi platforms взлетают на bull и затихают на bear — TVL говорит правду.",
      "Promotional APR campaigns: читай fine print про lock period и withdrawal fees.",
    ],
    tips: [
      "Earn products — отдельный risk от swap; разные contracts, разные audits.",
    ],
    warnings: [
      "Non-blue-chip platforms — не депозить больше, чем готов потерять полностью.",
    ],
  },
  bloctoswap: {
    short:
      "DEX на Flow blockchain — свапы для Flow NFT и token ecosystem с Blocto wallet UX.",
    long:
      "BloctoSwap — AMM на Flow с интеграцией Blocto wallet. Низкий friction для Flow-native users и NBA Top Shot adjacent ecosystem.",
    tagline: "Дружелюбный DEX Flow — свап через Blocto wallet в пару тапов.",
    highlight:
      "BloctoSwap на swap.blocto.app обслуживает Flow blockchain — Cadence smart contracts, consumer-friendly onboarding через Blocto. Ликвидность для FLOW и ecosystem tokens. Не deep DeFi — доступные свапы для Flow community и NFT collectors, выводящих активы in/out.",
    facts: [
      "Flow позиционировался как consumer chain — BloctoSwap matched UX для non-crypto-native Top Shot users.",
      "Layoffs Dapper Labs и pivot Flow: ecosystem сжался, но core DEX продолжил обслуживать loyal base.",
      "TVL в DeFi на Flow так и не выстрелил — BloctoSwap остаётся скромным, рабочим и нишевым.",
    ],
    tips: [
      "Blocto wallet — smoothest Flow DEX experience; wallet fragmentation hurts на Flow.",
    ],
    warnings: [
      "Thin pools на Flow — проверяй liquidity перед крупными swaps.",
    ],
  },
  bluemove: {
    short:
      "Leading DEX на Sui и Aptos — Move-language chains native AMM с concentrated liquidity.",
    long:
      "BlueMove — primary DEX на Sui и Aptos Move VM chains. Swap, LP, launchpad features по мере роста ecosystem.",
    tagline: "DEX Move chain — ликвидность Sui и Aptos в одном бренде.",
    highlight:
      "BlueMove.net работает и на Sui, и на Aptos — ставка на экосистему языка Move независимо от того, какая L1 в итоге победит. Есть свопы и пулы ликвидности для нативных токенов, а исторически площадка оживала в сезоны эйрдропов и стимулов. Присутствие сразу в двух сетях снижает зависимость от одной. Конкуренция с Cetus на Sui и другими давит и на комиссии, и на размер стимулов.",
    facts: [
      "Sui mainnet launch 2023: BlueMove day-one DEX — first mover advantage в gold rush новой L1.",
      "Move VM chains compete: Sui vs Aptos — BlueMove hedged обе в отличие от chain-maximalist DEX.",
      "Incentive фарминг на new L1s: BlueMove TVL correlated с token emission schedule, не organic volume.",
    ],
    tips: [
      "Same brand, different chains — проверь correct network перед connect wallet.",
    ],
    warnings: [
      "New L1 DEX liquidity volatile — IL и риск обмана на fresh token pairs.",
    ],
  },
  blur: {
    short:
      "Pro NFT marketplace — zero fees для traders, bidding и analytics для serious flippers.",
    long:
      "Blur.io — NFT marketplace для professional traders: aggregation, portfolio tools, zero marketplace fees, BLUR token incentives.",
    tagline: "NFT trading terminal — нулевые fees, максимальная скорость, pro tools.",
    highlight:
      "Blur встряхнул OpenSea дизайном, сделанным под трейдера: скупка по флору, обзор портфеля, споры вокруг принудительных роялти и целая эпоха фарминга эйрдропа BLUR. Собирает листинги с разных маркетплейсов. Встроено кредитование Blend под залог NFT. Фокус только на NFT в Ethereum — это не универсальный мультичейн-маркетплейс. Авторы спорят с площадкой из-за позиции по роялти, а флипперы любят её за экономику.",
    facts: [
      "Blur airdrop Season 1–2 распределил сотни миллионов BLUR — defined 2023 NFT trader behavior.",
      "OpenSea vs Blur market share war: Blur took #1 volume weeks running — first real OpenSea challenger.",
      "Кредитование Blend под NFT: берёшь ETH под залог Punk или Azuki — а аукционы ликвидации превратились в зрелищный вид спорта.",
    ],
    tips: [
      "Проверь royalty и marketplace fee по коллекции перед list — Blur rules differ от OpenSea.",
    ],
    warnings: [
      "NFT lending liquidation — floor drop может уничтожить collateral value; borrow conservatively.",
    ],
  },
  bulk: {
    short:
      "Trading terminal — aggregated execution и tools для active on-chain traders.",
    long:
      "Bulk.trade — professional trading interface с fast routing, analytics и workflow tools для DeFi traders.",
    tagline: "Торгуй bulk — terminal speed для on-chain size.",
    highlight:
      "Bulk даёт единый торговый интерфейс поверх поддерживаемых сетей и площадок, чтобы активный трейдер меньше скакал по вкладкам. Графики, исполнение ордеров и обзор портфеля рассчитаны на тех, кому тесно в простом окне свопа. Часть растущей категории DeFi-терминалов, которые конкурируют задержкой и глубиной функций.",
    facts: [
      "Terminal wars 2024: dozens «fastest swap UI» — Bulk among names targeting pro segment, не retail.",
      "Когда мемкоины ходят на 100% в час, скорость интерфейса важнее того, что у агрегатора под капотом.",
      "За каждым популярным терминалом тянутся фишинговые клоны — проверяй сертификат bulk.trade и держи адрес в закладках.",
    ],
    tips: [
      "Test с small trade first на new terminal — confirm routing и slippage behavior.",
    ],
    warnings: [
      "Терминал это только интерфейс — риски самих DEX и сетей под ним никуда не деваются.",
    ],
  },
  bungee: {
    short:
      "Bridge aggregator от Socket — один UI для лучшего cross-chain маршрута и fee.",
    long:
      "Bungee.exchange — aggregates bridges (Across, Stargate, Hop и др.) для optimal cross-chain transfer по time и cost.",
    tagline: "Один bridge UI для всех — агрегация Socket.",
    highlight:
      "Bungee от Socket.tech сравнивает маршруты через основные мосты: разные пути, комиссии и время прибытия показаны прозрачно. Пользователь выбирает сам или доверяет автоподбору. Функция Refuel отправляет газовый токен в сеть назначения и снимает классическую боль «перевёл USDC, а ETH на газ нет». Полезный инструмент для тех, кто устал открывать пять сайтов мостов подряд.",
    facts: [
      "Socket powered половину DeFi aggregator integrations — Bungee consumer face того же routing engine.",
      "Refuel feature saved millions «stuck on new chain» support tickets across crypto Twitter.",
      "Агрегатор мостов не убирает риск моста — он лишь выбирает, какому протоколу довериться на этот раз.",
    ],
    tips: [
      "Enable refuel с small native amount на first bridge to new chain — prevents stuck funds.",
    ],
    warnings: [
      "Aggregators route through third-party bridges — each has own trust assumptions.",
    ],
  },
  bunnyfi: {
    short:
      "Yield фарминг platform — auto-compound и vault strategies на supported chains.",
    long:
      "Bunnyfi — yield optimizer с vault products, auto-harvesting и reinvesting фарминг rewards.",
    tagline: "Фарми без ежедневного harvest — Bunny делает compound.",
    highlight:
      "Bunnyfi.io предлагает доходные хранилища той же категории, что и Beefy: вносишь средства, стратегия сама реинвестирует награды. Проект меньше по охвату, поэтому до депозита проверь аудиты и протоколы, лежащие в основе стратегий. Крупные цифры APR на витрине держатся на эмиссии токена — реальная доходность обычно ниже.",
    facts: [
      "После 2020 года агрегаторов доходности расплодилось много — Bunnyfi в длинном хвосте тех, кто борется за одни и те же токены для фарминга.",
      "Автокомпаундинг экономит газ мелким участникам, но экономический смысл появляется только начиная с определённой суммы депозита.",
      "Farm token -95% destroys compounded gains — math cruel на high APR vaults.",
    ],
    tips: [
      "Проверь underlying фарминг protocol audit status перед Bunny vault deposit.",
    ],
    warnings: [
      "Optimizer adds smart contract layer on top of фарминг — stacked risk.",
    ],
  },
  cashmere: {
    short:
      "Stable swap bridge — optimized для USDC/USDT transfers между chains с minimal slippage.",
    long:
      "Cashmere — cross-chain bridge с фокусом на stablecoin transfers, low slippage и competitive fees via optimized routing.",
    tagline: "Stablecoins cross chains smoothly — minimal depeg on bridge.",
    highlight:
      "Cashmere.exchange снимает боль перевода стейблкоинов: крупные суммы USDC между Ethereum, Arbitrum, Base и другими сетями с плотной привязкой и понятными комиссиями. Заточенность под стейблы убирает волатильность во время перевода, в отличие от моста для летучих токенов. Удобно перебрасывать свободный капитал между сетями под появляющиеся возможности.",
    facts: [
      "Stablecoin bridge competition fierce — Cashmere vs Across vs Stargate на USDC routes.",
      "USDC circle CCTP changed bridge landscape 2023 — native burn/mint safer than liquidity pool bridges.",
      "Проскальзывание при переводе стейблов должно быть около нуля — если это не так, с ликвидностью пула что-то не в порядке.",
    ],
    tips: [
      "Для крупных stables сравни Cashmere quote с CCTP-native bridges на supported routes.",
    ],
    warnings: [
      "Всегда проверяй receiving USDC contract address на destination — fake stables exist.",
    ],
  },
  "celer-cbridge": {
    short:
      "Celer cBridge — established cross-chain bridge с liquidity pools и wide chain support.",
    long:
      "cBridge от Celer Network — pool-based bridge connecting 40+ chains. Fast transfers, liquidity provider yields, deep integrations.",
    tagline: "40+ chain connected — OG liquidity bridge всё ещё роутит.",
    highlight:
      "cBridge.celer.network — ветеран среди межсетевых мостов: вносишь средства в исходной сети, а выплату в сети назначения делает пул поставщиков ликвидности. Поддерживает EVM, Cosmos и другие среды, встроен во множество кошельков и dApps. После инцидента 2022 года протокол заметно усилил безопасность и мониторинг. Поставщики ликвидности зарабатывают на комиссиях, пользователи выигрывают в скорости по сравнению с каноническим мостом.",
    facts: [
      "August 2022 cBridge hack: ~$240K exploited, quick pause and fix — smaller than Ronin but wake-up call.",
      "Celer founded by PhD team from UIUC — academic cred rare among bridge teams.",
      "Объёмы cBridge взлетают на запусках новых сетей — все разом мостят средства фармить очередной эйрдроп.",
    ],
    tips: [
      "Проверь transfer limits и estimated time in UI — large transfers may hit pool caps.",
    ],
    warnings: [
      "Pool-based bridges have liquidity constraints — max transfer depends on destination pool depth.",
    ],
  },
  cetus: {
    short:
      "Top DEX на Sui — concentrated liquidity AMM, ecosystem hub для Move DeFi.",
    long:
      "Cetus Protocol — leading DEX на Sui с CLMM model, deep integrations и CETUS token incentives.",
    tagline: "Центр ликвидности Sui — CLMM для экосистемы Move.",
    highlight:
      "Cetus.zone держит основной объём среди DEX в Sui: пулы с концентрированной ликвидностью, интеграция со своп-агрегаторами, поддержка лаунчпада. Статус почти официальный — гранты и партнёрства экосистемы Sui. Стимулы в CETUS привлекают поставщиков ликвидности, а ключевая метрика — сколько их останется после эйрдропа. Площадка обязательна к знакомству любому пользователю DeFi в Sui.",
    facts: [
      "Cetus mainnet day one with Sui — captured majority DEX share while BlueMove split Aptos focus.",
      "Sui Foundation поддерживала нарратив «экосистемной DEX» — Cetus получил от этого и гранты, и совместный маркетинг.",
      "Концентрированная ликвидность на новой L1: поставщики ликвидности заново прошли болезненный урок Uniswap v3.",
    ],
    tips: [
      "For Sui swaps default to Cetus aggregator view — checks internal pools first.",
    ],
    warnings: [
      "New ecosystem tokens extremely volatile — IL на concentrated ranges hurts fast.",
    ],
  },
  chainspot: {
    short:
      "Cross-chain swap hub — exchange tokens между networks через aggregated liquidity.",
    long:
      "Chainspot — platform для cross-chain token swaps, combining bridge и DEX routing в unified flow.",
    tagline: "Свопы между сетями — один сценарий от токена A в сети X до токена B в сети Y.",
    highlight:
      "Chainspot.io упрощает многошаговые сделки: указываешь исходную сеть с токеном и точку назначения, а бэкенд сам собирает маршрут из моста и свопа. Ручных шагов меньше, чем когда мостишь и меняешь по отдельности. Комиссии и время показываются заранее. Удобно для ситуативного межсетевого арбитража и ребалансировки портфеля.",
    facts: [
      "Cross-chain swap UX improved 2023–2025 — Chainspot among interfaces hiding bridge+DEX complexity.",
      "Every aggregator faces same pain: one broken hop fails entire route — customer support nightmare.",
      "Chainspot volume correlates с alt season — quiet когда everyone stays on one chain.",
    ],
    tips: [
      "Allow slippage buffer на cross-chain swaps — two hops compound price uncertainty.",
    ],
    warnings: [
      "Multi-hop trades increase failure points — start with moderate size.",
    ],
  },
  coinlist: {
    short:
      "Token launch platform — compliance-heavy sales для early access к топ проектам до биржи.",
    long:
      "CoinList.co — регулируемая площадка продажи токенов, через которую прошли Solana, Filecoin, Ocean и другие исторические запуски. Нужен KYC, формат — лотерея или аукцион.",
    tagline: "Ранние токены до CEX — KYC, lottery, надежда.",
    highlight:
      "Через CoinList прошли одни из самых известных продаж: Solana по $0,04, Flow, Mina и десятки других. Подход строится вокруг соответствия требованиям, а не вокруг дегень-лаунчпадов. Из-за переподписки продажи часто идут лотереей. После продажи токены разлочиваются по графику вестинга. Репутация у площадки честная, но доходность сильно зависит от конкретного проекта и цены входа.",
    facts: [
      "Solana CoinList sale 2020: $0.04 per SOL — best ROI in platform history, created permanent FOMO for every future sale.",
      "CoinList Mini и система Karma: фарминг репутации ради аллокации превратился для охотников за запусками в подработку.",
      "От неудачных продаж не застрахован никто: проекты с сильным листингом всё равно падали на 80% — легальность площадки не равна прибыли по токену.",
    ],
    tips: [
      "Изучи график разлока до продажи — полностью ликвидный листинг и вестинг на 12 месяцев требуют совершенно разных стратегий выхода.",
    ],
    warnings: [
      "Token sales — high risk — past Solana returns won't repeat; most sales underperform.",
    ],
  },
  cometbridge: {
    short:
      "Cross-chain bridge — transfer assets между supported networks через Comet liquidity protocol.",
    long:
      "CometBridge — интерфейс моста на cometbridge.app, маршрутизирующий межсетевые переводы токенов экосистемы и стейблов.",
    tagline: "Мост под кометой — cross-chain, когда звёзды сходятся.",
    highlight:
      "CometBridge даёт интерфейс межсетевых переводов между поддерживаемыми сетями L1 и L2. Это длинный хвост рынка мостов, поэтому перед крупными переводами проверь аудиты, доступные маршруты и ликвидность. Полезен, когда нужный токен или направление не покрывают крупные агрегаторы.",
    facts: [
      "Bridge proliferation 2023–2024: hundreds of interfaces, dozen secure backends — Comet among niche routers.",
      "New bridge UIs spike usage during airdrop campaigns — sustainability depends on repeat users.",
      "Прежде чем идти в незнакомый мост, сравни с Bungee и Across — это всегда размен между комиссией и безопасностью.",
    ],
    tips: [
      "Test bridge with minimum amount on new route before moving size.",
    ],
    warnings: [
      "Lesser-known bridges carry higher smart contract и liquidity risk — DYOR.",
    ],
  },
  compound: {
    short:
      "OG DeFi lending — algorithmic rates, cTokens и governance через COMP since 2018.",
    long:
      "Compound Finance — первопроходец алгоритмических денежных рынков на Ethereum. Вносишь средства и получаешь процент, берёшь займ под залог, а ранним пользователям начислялись награды в COMP.",
    tagline: "OG DeFi lending — где cTokens и liquidity mining начались.",
    highlight:
      "Compound придумал современный интерфейс кредитования в DeFi: вносишь ETH, получаешь cETH, зарабатываешь процент и можешь занять под этот залог. Ликвидити-майнинг COMP в июне 2020 запустил всё «лето DeFi». Версия v3 сделана вокруг эффективности капитала и изоляции рисков. Сетей поддерживает меньше, чем Aave, зато в мейннете Ethereum протокол признан институционально. Управление у держателей COMP, и драмы вокруг предложений случаются регулярно.",
    facts: [
      "COMP фарминг June 2020: TVL 0 → $1B in weeks — invented liquidity mining, changed crypto forever.",
      "Compound Treasury proposal 2021: attempted corporate structure for protocol — legal innovation ahead of DAO law.",
      "2021 bug: $80M at risk, whitehat saved funds — Compound compensated generously; responsible disclosure win.",
    ],
    tips: [
      "Mainnet gas makes Compound best for larger positions — small deposits eat yield on gas.",
    ],
    warnings: [
      "Governance can change collateral factors — monitor proposals if heavily borrowed.",
    ],
  },
  "connext-bridge": {
    short:
      "Modular bridge (Everclear) — fast cross-chain transfers через intent-based routing.",
    long:
      "Connext (rebranding toward Everclear) — cross-chain interoperability using modular intent architecture for fast cheap transfers.",
    tagline: "Intents cross chains — modular bridge Connext/Everclear.",
    highlight:
      "Connext Bridge на bridge.connext.network делает межсетевые свопы и переводы, а исполняют их солверы по заявленным интентам. Проект эволюционировал в сторону бренда Everclear с идеей клирингового слоя. По скорости конкурирует с Across и Socket. Архитектура сделана модульной, а список поддерживаемых сетей растёт.",
    facts: [
      "Connext → Everclear pivot 2024: rebrand reflected shift from bridge to clearing network narrative.",
      "Мосты на интентах стали трендом 2024 года — Connext зашёл сюда раньше, чем термин раскрутили Anoma и другие.",
      "Рынок мостов консолидируется: выжившие отличаются удобством и ликвидностью солверов, а не длиной списка поддерживаемых сетей.",
    ],
    tips: [
      "Сравни котировку Connext с агрегацией Bungee — маршрут может пройти через тех же солверов, но по-разному.",
    ],
    warnings: [
      "Intent systems rely on solver honesty и liquidity — rare failures possible on exotic routes.",
    ],
  },
  convex: {
    short:
      "Curve booster — max CVX rewards и simplified Curve/Frax staking без lock complexity.",
    long:
      "Convex Finance — deposits Curve LP tokens, maximizes CRV rewards, aggregates veCRV power. Dominates Curve gauge wars.",
    tagline: "Curve yield на стероидах — veCRV power без lock.",
    highlight:
      "Convexfinance.com держит в локе больше veCRV, чем кто-либо: поставщики вносят токены пулов Curve и получают усиленные CRV, CVX и комиссии, не возясь с локами veCRV самостоятельно. С 2021 года это центральный элемент экономики вокруг Curve. Держатели vlCVX голосуют за гейджи и собирают взятки за голоса. Интеграции с Frax и другими расширили охват. Смарт-контракты проверены временем, но зависимость от Curve означает, что риск Curve автоматически становится риском Convex.",
    facts: [
      "Convex launch 2021: TVL $0 → $15B in months — most successful Curve meta-protocol ever.",
      "Gauge wars: protocols paid Convex voters millions in bribes — DeFi political economy thesis material.",
      "CRV price -90% hurt CVX holders harder — leveraged bet on Curve ecosystem revenue.",
    ],
    tips: [
      "Помни, что доход идёт сразу в CRV, CVX и комиссиях пула — выход по трём токенам стоит разносить во времени.",
    ],
    warnings: [
      "Convex is Curve wrapper — if Curve pool exploited, Convex LPs affected.",
    ],
  },
  "core-bridge-by-l0": {
    short:
      "Official Core DAO bridge через LayerZero — BTC staking chain ↔ multichain assets.",
    long:
      "Core Bridge (LayerZero) — cross-chain gateway for Core blockchain connecting BTC-aligned L1 with EVM ecosystems via LayerZero OFT.",
    tagline: "Gateway Core chain — LayerZero мост для экосистемы Satoshi Plus.",
    highlight:
      "Core DAO на bridge.coredao.org использует LayerZero для переводов токенов между Core и Ethereum, BSC и другими сетями. Сама Core сочетает хешрейт Bitcoin с делегированным стейкингом, а мост связывает эту экосистему с остальным DeFi. Скорость обеспечивает LayerZero, поддержка нативных токенов Core есть. Обязательно сверяй официальный адрес контракта моста для CORE и обёрнутых активов.",
    facts: [
      "Core launch 2023 with Satoshi Plus consensus — bridge essential for DeFi beyond native chain.",
      "LayerZero integration meant Core users участвовали ZRO eligibility — bridge txs partly управляемый множественными аккаунтами.",
      "BTC staking narrative 2024: Core positioned at intersection — bridge connects story to usable DeFi.",
    ],
    tips: [
      "Confirm destination token contract on Core — wrapped assets have multiple versions historically.",
    ],
    warnings: [
      "New L1 bridges — wait for audit maturity before life-changing sums.",
    ],
  },
  cowswap: {
    short:
      "MEV-protected DEX — batch auctions от CoW Protocol, traders не платят sandwich tax.",
    long:
      "CowSwap (CoW Protocol) — DEX aggregating via batch auctions where solvers compete to fill orders at best price, MEV returned to users.",
    tagline: "Торговля защищена от MEV — solvers конкурируют, surplus остаётся тебе.",
    highlight:
      "Swap.cow.fi работает на пакетных аукционах с интентами: ты подписываешь ордер, а солвер исполняет его в общем пакете, улучшая цену. Главная ценность — защита от MEV: сэндвича на твоём свопе не будет. В качестве источников ликвидности подключены Uniswap, Curve и другие. Через релееров возможны ордера без газа. Основная площадка — мейннет Ethereum, поддержка L2 расширяется. Выбор китов и DAO, которым нужно двигать объём ончейн.",
    facts: [
      "CoW Protocol name from «Coincidence of Wants» — economic concept became MEV solution brand.",
      "Solver competition returned $100M+ MEV surplus to users cumulative — rare DeFi win for retail.",
      "Gnosis merged ecosystem alignment — CoW DAO governance independent but GNO family connections.",
    ],
    tips: [
      "На несрочных сделках ставь лимитные ордера — солверы могут подождать более выгодной цены в пакете.",
    ],
    warnings: [
      "Срок жизни ордера важен: неисполненный придётся подписывать заново, так что не рассчитывай на мгновенное исполнение.",
    ],
  },
  crodex: {
    short:
      "DEX на Cronos — swap и фарминг в Crypto.com ecosystem chain.",
    long:
      "Crodex — AMM в сети Cronos (EVM от Crypto.com): свопы, пулы ликвидности и фарминг доходности.",
    tagline: "Нативный DEX Cronos — swap в экосистеме CRO.",
    highlight:
      "Crodex.app обслуживает пользователей DeFi в Cronos — пары к CRO, токены экосистемы, стимулы за фарминг. Активность в Cronos завязана на маркетинг Crypto.com и ценовые циклы CRO. Глобально глубокой ликвидности здесь нет, но для нативных активов Cronos площадка рабочая, если ты уже зашёл в сеть через мост Crypto.com.",
    facts: [
      "Cronos launch 2021 with $500M marketing — Crodex among first DEXes riding CRO hype wave.",
      "CRO -90% from ATH drained Cronos DeFi TVL — Crodex quiet but operational.",
      "Crypto.com app integration drove users who never used MetaMask — different demographic than Ethereum DeFi.",
    ],
    tips: [
      "Bridge CRO via official Crypto.com Cronos bridge — third-party routes add risk.",
    ],
    warnings: [
      "Ecosystem chain concentration risk — Cronos activity follows CRO price и CEX marketing.",
    ],
  },
  "dao-maker": {
    short:
      "Launchpad и incubator — SHO sales, strong holder offerings для retail early access.",
    long:
      "DAO Maker — площадка запуска токенов с форматом Strong Holder Offering, уровнями стейкинга и венчурным инкубатором, поддерживающим проекты.",
    tagline: "SHO launchpad — stake DAO, молись за allocation.",
    highlight:
      "На app.daomaker.com проходят продажи в формате SHO: стейкаешь токен DAO ради веса в аллокации и участвуешь в отобранных запусках. В послужном списке инкубатора есть громкие имена, но результаты неровные. KYC обычно обязателен. В 2021 году платформа пережила взлом и с тех пор усилила безопасность. Доходность на лаунчпадах распределена крайне неравномерно: победителей мало, проигравших много.",
    facts: [
      "August 2021 hack: ~$7M stolen from user wallets via compromised widget — DAO Maker rebuilt trust slowly.",
      "SHO format copied across industry — DAO Maker's brand became verb for «staking for allocation».",
      "Top SHO winners (ORAO, etc.) created permanent FOMO — statistical survivors, not guaranteed formula.",
    ],
    tips: [
      "Tier weight from DAO staking — calculate cost of capital vs expected allocation EV.",
    ],
    warnings: [
      "Токены с лаунчпадов часто заливают на разлоке — не неси в стейкинг последние сбережения ради лотерейного билета.",
    ],
  },
  debank: {
    short:
      "DeFi portfolio tracker — все wallets и chains в одном dashboard с social feed.",
    long:
      "DeBank — агрегатор портфеля в режиме чтения по 100+ сетям: общий капитал, позиции в DeFi, интерфейс свопов и социальный слой Web3.",
    tagline: "Всё, что есть on-chain — один dashboard, все chain.",
    highlight:
      "DeBank.com индексирует кошельки в Ethereum, сетях L2, Solana, BSC и десятках других — показывает общий капитал и разбивку по протоколам. Встроены свопы и мост. Социальная лента («профиль Web3») публично показывает ончейн-активность, пока не изменишь настройки приватности. Полезный исследовательский инструмент, чтобы следить за китами и проверять себя. По умолчанию работает только на чтение — кошелёк подключается лишь для подписи транзакции при свопе.",
    facts: [
      "DeBank стал стандартным способом «пробить кошелёк» — не один инфлюенсер раскрыл себя через публичный профиль.",
      "Rank feature gamified net worth — культура демонстрации успеха в крипте, выраженная в USD в таблице лидеров.",
      "DeBank swap aggregator volume significant — portfolio app became trading entry point organically.",
    ],
    tips: [
      "Настрой приватность, если не хочешь, чтобы весь портфель светился в публичном профиле DeBank.",
    ],
    warnings: [
      "Публичный профиль раскрывает состав активов — для крупных кошельков это прямой риск конфиденциальности.",
    ],
  },
  debridge: {
    short:
      "Fast cross-chain bridge — swaps и transfers с DLN (DeBridge Liquidity Network) solver model.",
    long:
      "deBridge — протокол интероперабельности: межсетевые свопы, передача сообщений и исполнение интентов через DLN в 20+ сетях.",
    tagline: "Cross-chain на скорости — DLN solvers исполняют intent.",
    highlight:
      "deBridge.finance переносит активы и передаёт произвольные сообщения между EVM-сетями и Solana. DLN работает на офчейн-солверах с ончейн-расчётом, и по скорости это сопоставимо с Across. Кампания баллов deBridge разогнала объёмы в 2024 году. Интеграций в кошельках и dApps становится больше. Обязательно сверяйся со списком поддерживаемых активов — не каждый токен доступен на каждом маршруте.",
    facts: [
      "Фарминг эйрдропа за баллы deBridge в 2024: объёмы взлетели, а следом, как и у любой программы баллов, начались споры о мультиаккаунтах.",
      "Solana ↔ EVM through deBridge captured flow as Wormhole faced competition.",
      "Межсетевые сообщения нужны не только для переводов — сценарии с NFT и управлением тоже расширяются.",
    ],
    tips: [
      "Сравни комиссию и время deBridge с котировкой Bungee на том же маршруте — победитель меняется чуть ли не ежедневно.",
    ],
    warnings: [
      "Solver model trust assumptions — use official app for large cross-chain moves.",
    ],
  },
  dedust: {
    short:
      "Leading DEX на TON — swap и pools для Telegram/crypto native TON ecosystem.",
    long:
      "DeDust.io — основной AMM в сети TON с глубокой интеграцией в Web3-экосистему Telegram.",
    tagline: "Главный swap TON — хаб ликвидности Telegram chain.",
    highlight:
      "DeDust держит основной объём среди DEX в TON после крипто-рывка Telegram: свопы TON, джеттоны, пулы ликвидности. Интеграция с нативными кошельками TON бесшовна для пользователей мессенджера. Рост экосистемы завязан на мини-приложения Telegram и волну NOTcoin. За ликвидность TON конкурирует со Ston.fi — сверяй цену в обоих.",
    facts: [
      "TON revival 2024 via Telegram: DeDust volume 100x as mini-app users discovered on-chain swap.",
      "NOT и мем-джеттоны в TON — DeDust на передовой мемкоин-казино в сети Telegram.",
      "Dedust vs Ston.fi TON DEX war mirrors every L1 — incentives decide LP loyalty.",
    ],
    tips: [
      "Для комфортной работы с DeDust бери нативный кошелёк TON вроде Tonkeeper — MetaMask здесь не подойдёт.",
    ],
    warnings: [
      "Meme jettons on TON mostly zero value — treat as speculation not investment.",
    ],
  },
  defibox: {
    short:
      "DeFi suite на EOS — swap, lending, stablecoin в одной экосистеме Antelope chain.",
    long:
      "Defibox — comprehensive DeFi platform на EOS/Antelope: swap, USN stablecoin, lending и resource management.",
    tagline: "EOS DeFi all-in-one — swap, lend, mint USN.",
    highlight:
      "Defibox.io — DeFi-хаб экосистемы EOS, который старше большинства DeFi на L2. Пулы свопов, алгоритмический стейблкоин USN, рынки кредитования. Продукт лояльного сообщества EOS: по масштабу крошечный на фоне Ethereum, но для нативных активов EOS вполне рабочий. Историческая ценность — один из первых DeFi за пределами Ethereum.",
    facts: [
      "EOS DeFi peak 2020–2021: Defibox TVL in hundreds of millions when EOS price alive.",
      "USN stablecoin depeg scares tested Defibox — survived where Terra didn't, different mechanism.",
      "Block.one EOS abandonment hurt all ecosystem apps — Defibox persisted on community EOS forks.",
    ],
    tips: [
      "Уточняй, в каком именно форке EOS развёрнут Defibox — фрагментация вокруг Antelope продолжается.",
    ],
    warnings: [
      "EOS ecosystem shrunk — liquidity и developer activity far below peak.",
    ],
  },
  desyn: {
    short:
      "Structured DeFi products — on-chain fund pools, LSD и yield strategies as vaults.",
    long:
      "DeSyn Protocol — децентрализованная платформа структурных продуктов: здесь создают ончейн-фонды и доходные стратегии и вкладываются в них.",
    tagline: "Structured products DeFi — pools со стратегией, не просто APY.",
    highlight:
      "DeSyn.io позволяет управляющим собирать токенизированные пулы-стратегии: комбинации ликвидного стейкинга, агрегация доходности, структурные выплаты. Инвесторы вносят средства в пулы с прозрачными ончейн-правилами. Ниша ровно между голым фармингом и фондами традиционных финансов. У кастомных стратегий свой риск смарт-контракта — изучи состав пула до входа.",
    facts: [
      "Structured products in DeFi repeatedly attempted since 2020 — DeSyn among survivors in bear market.",
      "LSD boom 2023: DeSyn pools packaged stETH + rewards strategies — composability marketing.",
      "On-chain fund manager reputation unenforceable — past performance ≠ future, especially in crypto.",
    ],
    tips: [
      "Читай pool strategy contract и underlying assets — structured ≠ safe.",
    ],
    warnings: [
      "Custom strategy pools carry manager и smart contract risk — no FDIC.",
    ],
  },
  dexguru: {
    short:
      "Аналитический агрегатор для DEX — графики, данные по пулам и торговый интерфейс сразу для нескольких сетей.",
    long:
      "DexGuru (dex.guru) — analytics и trading front-end aggregating DEX data, charts и swap execution multi-chain.",
    tagline: "Chart, analyze, swap — DEX terminal с data layer.",
    highlight:
      "Dex.guru объединяет TradingView-style charts для on-chain pairs с aggregated swap execution. Отслеживай new pools, liquidity changes и whale trades. Tool для power user DEX traders, которым нужны data + execution без смены tab. Supported chains: Ethereum, BSC, Polygon и др. Guru Network token для ecosystem incentives.",
    facts: [
      "DexGuru rose as Dextools competitor — cleaner UI won segment active DEX traders.",
      "New pool alerts saved дегены и created bag holders — speed to ape unchanged outcome variance.",
      "Aggregator analytics + swap: data moat harder than execution — DexGuru bet on both.",
    ],
    tips: [
      "Проверь contract address на chart — совпадает ли с token, который хочешь купить; scam pairs клонируют names.",
    ],
    warnings: [
      "Charts показывают price, не legitimacy — обманные токены chart beautifully, пока не перестанут.",
    ],
  },
};
