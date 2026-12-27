import type { PlatformContent } from "@/lib/catalog/content/types";

export type EditorialOverride = {
  content: PlatformContent;
  title?: string;
  category?: string;
  // Undefined keeps the snapshot and any valid referral. Null disables the external CTA.
  href?: string | null;
  linkLabel?: string;
  status?: "archive" | "unverified" | "winddown";
  source?: string;
};

function entry(
  short: string,
  long: string,
  options: Omit<EditorialOverride, "content"> = {},
  warning?: string,
): EditorialOverride {
  return {
    ...options,
    content: {
      short,
      long,
      tagline: short,
      highlight: long,
      ...(warning ? { warnings: [warning] } : {}),
    },
  };
}

const octo = entry(
  "Браузер с профилями для командной работы и доступом к API на отдельных тарифах.",
  "Стоимость подписки зависит от числа профилей и участников команды. Если нужна автоматизация, проверьте доступ к API на выбранном тарифе.",
  { title: "Octo Browser", category: "Инструменты", source: "https://octobrowser.net/pricing/" },
);
const adsPower = entry(
  "Браузер для команд, которые ведут несколько рабочих аккаунтов.",
  "Разделяет сессии по профилям. Для каждого проекта можно использовать отдельное окружение браузера.",
  { title: "AdsPower", category: "Инструменты", source: "https://www.adspower.com/" },
);

const editorial: Readonly<Record<string, EditorialOverride>> = {
  "octo-browser": octo,
  octobrowser: octo,
  "ads-power": adsPower,
  adspower: adsPower,
  google: entry(
    "Управляемые блокчейн-ноды для разработчиков приложений.",
    "Blockchain Node Engine в Google Cloud позволяет развернуть выделенную ноду и обращаться к блокчейну из приложения. В документации есть инструкция для Ethereum.",
    { title: "Google Cloud Blockchain Node Engine", href: "https://docs.cloud.google.com/blockchain-node-engine/docs/overview", linkLabel: "Открыть документацию" },
  ),
  predict: entry(
    "Рынок прогнозов на BNB Chain.",
    "На Predict можно смотреть рынки по политике, криптовалютам и спорту. У каждого вопроса свои условия определения результата.",
    { title: "Predict", source: "https://docs.predict.fun/" },
  ),
  "ambire-wallet": entry(
    "Смарт-кошелёк для Ethereum и совместимых сетей.",
    "Ambire поддерживает пакетные операции и гибкую оплату сетевых комиссий. Перед использованием проверьте сеть и настройте способ восстановления.",
    { source: "https://www.ambire.com/" },
  ),
  argent: entry(
    "Ready вырос из кошелька Argent и развивает продукты для хранения и платежей.",
    "У Ready и исторического Argent Vault разные интерфейсы и условия. Перед переносом средств сверяйтесь с документацией именно вашего продукта.",
    { title: "Ready (бывший Argent)", href: "https://www.ready.co/", source: "https://docs.ready.co/other-products/wallet-connect-and-argent" },
  ),
  aztec: entry(
    "Сеть второго уровня Ethereum с поддержкой приватных приложений.",
    "Aztec работает в ранней фазе основной сети Alpha и отдельно поддерживает тестовую сеть. Перед использованием Alpha проверьте её ограничения и условия обновления.",
    { href: "https://aztec.network/", source: "https://docs.aztec.network/participate/alpha" },
    "Alpha — ранняя стадия основной сети. Возможны сбои, включая критические.",
  ),
  balancer: entry(
    "Balancer сворачивает работу; доступен вывод существующих позиций.",
    "На официальном сайте описан вывод из старых пулов. Новые вклады в приостановленные пулы недоступны. Условия и сроки выкупа BAL проверяйте по официальному плану.",
    { status: "winddown", href: "https://balancer.fi/", linkLabel: "О завершении работы", source: "https://balancer.fi/" },
    "Не используйте прежние ссылки для новых депозитов. Программа вознаграждений за сообщения об уязвимостях закрыта.",
  ),
  based: entry(
    "Кошелёк и торговый интерфейс для рынков Hyperliquid.",
    "Based даёт доступ к рынкам Hyperliquid. Бессрочный контракт следует за ценой, но не даёт прав на базовый актив.",
    { source: "https://based.one/about" },
    "У бессрочных контрактов есть фандинг; позиции с плечом может ликвидировать.",
  ),
  "bip-39": entry(
    "Технический стандарт фраз восстановления, не кошелёк.",
    "В спецификации Bitcoin Improvement Proposal 39 описан формат мнемонических фраз, используемых в совместимых кошельках. Ссылка ведёт на текст стандарта.",
    { title: "BIP-39", category: "Инструменты", href: "https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki", linkLabel: "Читать стандарт", source: "https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki" },
    "Не вводите действующую фразу восстановления или закрытые ключи на сайтах и не отправляйте их никому.",
  ),
  blast: entry(
    "Blast L2 закрыта; официальный сайт предназначен для возврата активов.",
    "На официальной странице описан возврат оставшихся активов на Ethereum. Она не предназначена для нового депозита в Blast.",
    { status: "archive", href: "https://blast.io/", linkLabel: "О возврате активов", source: "https://blast.io/" },
    "Не вводите фразу восстановления на сайтах.",
  ),
  bunnyfi: entry(
    "Актуальный официальный сайт BunnyFi не подтверждён.",
    "Старый адрес перенаправляет на другой домен. Запись оставлена для справки без внешней кнопки.",
    { status: "unverified", href: null },
    "Не подключайте кошелёк по старому адресу.",
  ),
  bybit: entry(
    "Криптобиржа со спотом и деривативами, если они доступны в вашем регионе.",
    "У Bybit есть спот, деривативы и единый торговый счёт. Доступность функций зависит от страны и версии платформы; для ЕЭЗ действуют отдельные условия. Проверьте ограничения до пополнения счёта.",
    { source: "https://www.bybit.com/en/help-center/article/Service-Restricted-Countries" },
    "Биржа хранит активы на кастодиальном счёте. Доступность деривативов не устраняет риск ликвидации.",
  ),
  cdn: entry(
    "В исходном каталоге указано изображение, а не адрес продукта.",
    "По ссылке на файл Webflow не удалось установить сервис и официальный сайт. Внешнего перехода нет.",
    { title: "Неидентифицированная запись Webflow", href: null, status: "unverified" },
  ),
  chainbase: entry(
    "Инфраструктура для работы с блокчейн-данными.",
    "Chainbase предоставляет инструменты доступа к ончейн-данным. Актуальные условия и документацию смотрите на официальном сайте.",
    { href: "https://chainbase.com/", source: "https://chainbase.com/" },
  ),
  codeium: entry(
    "Расширение для подсказок кода и чата в редакторе.",
    "Codeium переименован в Windsurf Plugin. Это расширение для редактора; его не следует путать с отдельным приложением Devin Desktop.",
    { title: "Windsurf Plugin (бывший Codeium)", href: "https://marketplace.windsurf.com/namespace/Codeium", linkLabel: "Открыть каталог расширений", source: "https://marketplace.windsurf.com/namespace/Codeium" },
  ),
  codewhisperer: entry(
    "Функции CodeWhisperer перенесены в Amazon Q Developer.",
    "CodeWhisperer перестал быть отдельным продуктом в апреле 2024 года. Для интеграции с редактором сверяйтесь с документацией AWS; для командной строки AWS переводит пользователей на Kiro CLI.",
    { title: "Amazon CodeWhisperer (архив названия)", status: "archive", href: "https://docs.aws.amazon.com/toolkit-for-vscode/latest/userguide/amazonq.html", linkLabel: "Читать документацию AWS", source: "https://docs.aws.amazon.com/toolkit-for-vscode/latest/userguide/amazonq.html" },
  ),
  "connext-bridge": entry(
    "Бывший межсетевой мост. Интерфейс закрыт.",
    "Connext перешёл в Everclear; позднее команда объявила о завершении работы протокола и интерфейса. Запись сохранена для истории.",
    { title: "Connext / Everclear (архив)", href: null, status: "archive", source: "https://x.com/EverclearOrg/status/2057488003082092751" },
    "Не используйте старый адрес для маршрутизации или ввода средств.",
  ),
  coresky: entry(
    "Документация проекта запуска мем-токенов Coresky.",
    "Документация описывает создание токенов, голосование и торговый модуль. Работа прежнего интерфейса не подтверждена.",
    { status: "unverified", href: "https://coresky-1.gitbook.io/coresky-docs/", linkLabel: "Читать документацию", source: "https://dappbay.bnbchain.org/detail/coresky" },
    "Каталог BNB Chain DappBay помечал приложение как высокорисковое.",
  ),
  "crypto-wiki": entry(
    "Информационный криптоканал в Telegram, не кошелёк.",
    "Канал публикует материалы о криптовалютах. Ссылки и условия сервисов перепроверяйте по первоисточникам.",
    { category: "Сервисы", linkLabel: "Открыть канал" },
  ),
  cursor: entry(
    "Настольный и терминальный агент для разработки ПО.",
    "Grok Build объединяет настольное приложение Cursor, облачных агентов и терминальный режим. Он помогает ориентироваться в коде, планировать изменения и запускать проверки. Доступность моделей и условия смотрите в текущих тарифах.",
    { title: "Grok Build (бывший Cursor)", source: "https://grok.com/news/cursor-is-now-grok-build" },
  ),
  datagram: entry(
    "Сеть инфраструктуры для передачи данных и вычислений.",
    "Datagram описывает применение распределённых ресурсов для связи и других сервисов. Перед покупкой лицензии отдельно проверяйте условия участия.",
    { href: "https://datagram.network/", source: "https://doc.datagram.network/" },
    "Работа узла не означает гарантированных наград.",
  ),
  deepseek: entry(
    "ИИ-чат для текста, работы с кодом и анализа.",
    "Пользовательский чат и API — разные продукты. Модели и лимиты меняются, API оплачивается отдельно по действующим тарифам.",
    { source: "https://api-docs.deepseek.com/quick_start/pricing/" },
    "Проверяйте ответы по исходным данным и не загружайте секреты и конфиденциальные документы.",
  ),
  etherscan: entry(
    "Обозреватель Ethereum: транзакции, адреса, блоки и контракты.",
    "Etherscan — независимый обозреватель. Его команда также управляет BscScan, а в 2024 году приобрела Solscan. API V2 объединяет доступ к данным десятков EVM-сетей.",
    { source: "https://etherscan.io/aboutus" },
  ),
  fableborne: entry(
    "Игра Pixion Games: ролевые сражения и строительство базы.",
    "Fableborne сочетает развитие героев, укрепление базы и асинхронные рейды. Текущую доступность проверяйте на официальном сайте игры.",
    { href: "https://fableborne.com/", source: "https://pixiongames.com/games/" },
  ),
  fastlane: entry(
    "Инфраструктура стейкинга и исполнения для Monad.",
    "Репозитории FastLane Labs описывают инфраструктуру и shMON — токен ликвидного стейкинга. Проверяйте условия каждого протокола и не переносите параметры тестовой сети в основную.",
    { title: "FastLane Labs", href: "https://github.com/FastLane-Labs", linkLabel: "Открыть репозитории", source: "https://github.com/FastLane-Labs/fastlane-contracts" },
  ),
  fig: entry(
    "Терминальный помощник Fig закрыт.",
    "Доступ прекращён 1 сентября 2024 года. AWS перенёс функции в Amazon Q Developer; командный интерфейс впоследствии перешёл в Kiro CLI.",
    { title: "Fig (архив)", status: "archive", href: "https://app.fig.io/", linkLabel: "О закрытии Fig", source: "https://app.fig.io/" },
  ),
  fragmetric: entry(
    "Протокол ликвидного рестейкинга на Solana.",
    "Fragmetric выпускает токены, представляющие позиции в стейкинге и рестейкинге. Сверяйте порядок и сроки вывода с документацией.",
    { href: "https://fragmetric.xyz/", source: "https://github.com/fragmetric-labs" },
    "Доходность меняется, а баллы не гарантируют вознаграждение.",
  ),
  "friend-tech": entry(
    "Историческая карточка социального протокола friend.tech.",
    "Ссылка ведёт на запись контракта в BaseScan, а не на действующий торговый интерфейс. Работа старого приложения не подтверждена.",
    { status: "archive", href: "https://basescan.org/address/0xcf205808ed36593aa40a44f10c7f7c2f67d4a4d4", linkLabel: "Посмотреть контракт", source: "https://basescan.org/address/0xcf205808ed36593aa40a44f10c7f7c2f67d4a4d4" },
  ),
  funpay: entry(
    "Маркетплейс внутриигровых товаров и услуг.",
    "Оплата удерживается до подтверждения заказа. Споры и возвраты рассматривает поддержка согласно правилам площадки.",
    { source: "https://funpay.com/en/trade/info" },
    "Удержание оплаты не исключает потерю доступа или ограничения со стороны издателя игры.",
  ),
  galxe: entry(
    "Galxe сворачивает старые квесты и Passport при переходе в Gravity.",
    "Выпуск Galxe Passport прекращён. Срок получения обычных наград по прежним кампаниям закончился 15 декабря 2026 года. Порядок действий для оставшихся активов описан в официальной справке.",
    { status: "winddown", href: "https://help.galxe.com/en/articles/18361711-galxe-is-integrating-into-gravity-what-you-need-to-know", linkLabel: "О переходе в Gravity", source: "https://help.galxe.com/en/articles/18361711-galxe-is-integrating-into-gravity-what-you-need-to-know" },
  ),
  "gate-io": entry(
    "Криптобиржа Gate с торговыми и другими сервисами.",
    "Gate использует домен Gate.com. Доступность торговли, деривативов и способов пополнения зависит от страны и аккаунта.",
    { title: "Gate (бывшая Gate.io)", source: "https://www.gate.com/about-us" },
  ),
  "hop-exchange": entry(
    "Мост для перевода поддерживаемых токенов между сетями.",
    "Hop переносит активы между Ethereum и сетями второго уровня на поддерживаемых маршрутах. Это не площадка деривативов.",
    { title: "Hop Protocol", href: "https://docs.hop.exchange/basics/faq/what-is-hop-protocol", linkLabel: "Читать документацию", source: "https://docs.hop.exchange/basics/faq/what-is-hop-protocol" },
    "До перевода проверяйте сеть получателя, доступность маршрута и стоимость.",
  ),
  hyena: entry(
    "Торговля HyENA прекращена; порядок вывода опубликован на официальной странице.",
    "HyENA была площадкой бессрочных контрактов на инфраструктуре Hyperliquid. Команда закрыла торговлю и сообщает прежним пользователям порядок вывода в официальном интерфейсе.",
    { title: "HyENA", status: "archive", href: "https://app.hyena.trade/", linkLabel: "О закрытии и выводе", source: "https://app.hyena.trade/" },
  ),
  kiichain: entry(
    "Сеть первого уровня для расчётов со стейблкоинами и токенизированными активами.",
    "Документация KiiChain описывает тестовую сеть Oro, актуальные способы доступа и тестовый кран.",
    { title: "KiiChain", href: "https://docs.kiiglobal.io/docs/learn/getting-started", linkLabel: "Читать документацию", source: "https://docs.kiiglobal.io/docs/learn/getting-started" },
    "Не отправляйте реальные активы на адрес тестовой сети. Награды за тестирование не гарантированы.",
  ),
  kintsu: entry(
    "Инфраструктура ликвидного стейкинга и кредитных рынков.",
    "Kintsu описывает стейкинг, хранилища и кредитование. Доступность зависит от сети и продукта; проверяйте текущие условия и адрес в документации.",
    { href: "https://kintsu.xyz/", source: "https://kintsu.xyz/" },
    "Ставка доходности и ликвидность токена не гарантированы.",
  ),
  liskbridge: entry(
    "Мост Lisk закрыт вместе с сетью Lisk L2.",
    "Сеть и её пользовательские сервисы закрылись 2 ноября 2026 года. За информацией о ранее переведённых активах следите по официальному объявлению.",
    { title: "Lisk Bridge (архив)", status: "archive", href: "https://lisk.com/blog/posts/lisk-chain-has-closed/", linkLabel: "О закрытии моста", source: "https://lisk.com/blog/posts/lisk-chain-has-closed/" },
    "Не отправляйте средства на старые адреса моста.",
  ),
  messari: entry(
    "Аналитика и исследования крипторынка в группе Blockworks.",
    "Messari входит в Blockworks с июня 2026 года. Раздел отчётов находится на сайте Blockworks Intel; доступ к отдельным материалам и API зависит от подписки.",
    { title: "Messari / Blockworks Research", href: "https://app.blockworks.com/research", linkLabel: "Открыть исследования", source: "https://blockworks.com/insights/blockworks-acquires-messari" },
  ),
  "near-wallet": entry(
    "Официальный каталог кошельков для NEAR.",
    "wallet.near.org больше не является самостоятельным кошельком. Он помогает выбрать сторонний интерфейс для аккаунта NEAR.",
    { title: "Каталог кошельков NEAR", category: "Инструменты", linkLabel: "Открыть каталог", source: "https://docs.near.org/communities" },
  ),
  noya: entry(
    "Торговый интерфейс Noya с инструментами анализа и автоматизации.",
    "Команда описывает Noya HUD как приложение для работы с рынками и торговыми правилами. Возможности указаны как предварительные. Старый маршрут Space Race недоступен.",
    { href: "https://noya.ai/", source: "https://noya.ai/" },
  ),
  openai: entry(
    "Разработчик моделей и API для приложений.",
    "OpenAI разрабатывает ChatGPT и платформу API. Пользовательская подписка ChatGPT не включает использование API; условия оплаты для разработчиков приведены отдельно.",
    { href: "https://openai.com/", source: "https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus" },
  ),
  pharosnetwork: entry(
    "Сеть первого уровня с инструментами для токенизированных активов.",
    "Официальный сайт даёт отдельный доступ к основной сети, обозревателю и документации. Прежний маршрут тестовой кампании больше не работает.",
    { title: "Pharos Network", href: "https://www.pharos.xyz/", source: "https://github.com/PharosNetwork" },
  ),
  plantvsundead: entry(
    "Историческая карточка игры с NFT-растениями.",
    "Текущая доступность игры и рабочий официальный сайт не подтверждены. Карточка не является рекомендацией к покупке игровых токенов или NFT.",
    { title: "Plant vs Undead", status: "unverified", href: null },
  ),
  revolvinggames: entry(
    "Студия и издатель видеоигр.",
    "Revolving Games разрабатывает и издаёт игры. Условия доступа и наличие внутриигровых наград проверяйте для конкретной игры.",
    { title: "Revolving Games", href: "https://revolvinggames.com/", source: "https://revolvinggames.com/" },
  ),
  sns: entry(
    "Сервис доменных имён .sol для адресов Solana.",
    "Запись .sol может связывать понятное имя с адресом Solana. Перед отправкой активов проверяйте полный адрес получателя, а перед покупкой имени — цену и условия владения.",
    { title: "Solana Name Service", href: "https://www.sns.id/", source: "https://www.sns.id/" },
  ),
  solend: entry(
    "Протокол займов и кредитования на Solana.",
    "Save — новое название Solend. Протокол позволяет вносить обеспечение и брать займы. Порог ликвидации и ставки зависят от пула.",
    { title: "Save (бывший Solend)", href: "https://save.finance/", source: "https://blog.save.finance/solend-is-now-save-c8a204ce5ea5" },
  ),
  "sourcegraph-cody": entry(
    "Sourcegraph Cody выводится из эксплуатации.",
    "Тарифы Free и Pro закрылись в 2025 году. Sourcegraph объявил полное завершение Cody 31 января 2027 года; не выбирайте его для новых проектов.",
    { status: "winddown", href: "https://sourcegraph.com/blog/sunsetting-cody-future-of-code-intelligence", linkLabel: "О завершении Cody", source: "https://sourcegraph.com/blog/sunsetting-cody-future-of-code-intelligence" },
  ),
  stargate: entry(
    "Сервис межсетевых переводов LayerZero.",
    "Stargate входит в экосистему LayerZero. Опубликованный срок конвертации STG в ZRO истёк 15 декабря 2026 года. Старые описания стейкинга STG не отражают текущую модель.",
    { source: "https://layerzero.network/blog/ecosystem-update-november-2026" },
    "Перед переводом проверяйте обе сети, комиссию и итоговую сумму.",
  ),
  "sui-wallet": entry(
    "Официальный кошелёк Mysten Labs для сети Sui.",
    "Slush объединил Sui Wallet и Stashed. Существующие аккаунты сохранились; скачивайте приложение только по официальной ссылке.",
    { title: "Slush (бывший Sui Wallet)", href: "https://slush.app/", source: "https://www.mystenlabs.com/blog/sui-wallet-and-stashed-are-now-slush" },
  ),
  theo: entry(
    "Ончейн-продукты на базе реальных активов.",
    "thBILL даёт экспозицию на токенизированные краткосрочные казначейские бумаги США. Доходность thUSD зависит от хеджированной стратегии с золотом. Это не спотовая или фьючерсная биржа.",
    { source: "https://theo.xyz/" },
    "Учитывайте риски эмитента, стратегии и ликвидности.",
  ),
  treehouse: entry(
    "DeFi-протокол ставок и токенизированных стратегий доходности.",
    "Treehouse публикует продукты tETH, tAVAX и tHYPE, а также инфраструктуру справочных ставок. Фактическая доходность и ликвидность зависят от продукта и базовых протоколов.",
    { href: "https://www.treehouse.finance/", source: "https://www.treehouse.finance/" },
  ),
  "wombat-exchange": entry(
    "Протокол обмена стейблкоинов.",
    "Сравнивайте котировку, резерв пула и проскальзывание для конкретного маршрута. Paxos не поддерживает прямой выкуп BUSD в BNB Chain.",
    { source: "https://support.paxos.com/articles/9347469064-busd-overview-and-redemptions" },
  ),
  zksync: entry(
    "Сеть второго уровня Ethereum из экосистемы ZKsync.",
    "Era — первая сеть на ZK Stack и часть Elastic Network. Отдельная ZKsync Lite прекратила выпуск блоков 4 мая 2026 года.",
    { title: "ZKsync Era", href: "https://www.zksync.io/", source: "https://www.zksync.io/blog/zksync-lite-sunset" },
    "Не путайте сервис возврата активов ZKsync Lite с действующим мостом Era.",
  ),
};

export function getEditorialOverride(slug: string): EditorialOverride | undefined {
  return Object.prototype.hasOwnProperty.call(editorial, slug) ? editorial[slug] : undefined;
}
