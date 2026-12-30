const en = {
  lead: 'Your year on GitHub in one card, private and work repos included.',
  login: 'GitHub username', go: 'Show my year', theme: (n) => `Colours ${n}`,
  loading: 'Loading…', not_found: 'There is no GitHub user with this name.', failed: 'GitHub did not answer. Try again in a minute.',
  save: 'Save picture', share: 'Share', hold: 'In the Telegram browser, press and hold the picture to save it.',
  fullTitle: 'Count everything, work included',
  fullText: 'Languages on this card come from public repos only. This command adds private and work repos. It runs on your computer: only totals reach this page, never code, repo names or your token.',
  copy: 'Copy command', copied: 'Copied',
  needGh: 'You need GitHub CLI, signed in to your account:',
  hiddenTip: 'No private activity is visible on this profile. If you have some, turn on “Private contributions” in the contribution settings of your GitHub profile, or run the command below.',
  counted: 'Counted everything your GitHub CLI can reach, private and work repos included.',
  about: '“Commits” is GitHub’s contribution count: commits, pull requests, issues and reviews. Languages show what the repos you commit to are written in.',
  footer: 'An independent project, not affiliated with GitHub.',
  alt: (l, y) => `${y} on GitHub for ${l}`,
};
const ru = {
  lead: 'Твой год на GitHub в одной карточке, вместе с приватными и рабочими репозиториями.',
  login: 'Ник на GitHub', go: 'Показать мой год', theme: (n) => `Цвета ${n}`,
  loading: 'Загружаю…', not_found: 'На GitHub нет пользователя с таким ником.', failed: 'GitHub не ответил. Попробуй ещё раз через минуту.',
  save: 'Сохранить картинку', share: 'Поделиться', hold: 'В браузере Телеграма: зажми картинку, чтобы сохранить.',
  fullTitle: 'Посчитать всё, включая работу',
  fullText: 'Языки на этой карточке – только из публичных репозиториев. Команда добавит приватные и рабочие. Она считает на твоём компьютере: на страницу попадают только итоги, без кода, названий репозиториев и токена.',
  copy: 'Скопировать команду', copied: 'Скопировано',
  needGh: 'Нужен GitHub CLI, где выполнен вход в твой аккаунт:',
  hiddenTip: 'Приватной активности в этом профиле не видно. Если она есть, включи «Private contributions» в настройках активности профиля GitHub или запусти команду ниже.',
  counted: 'Посчитано всё, до чего достаёт твой GitHub CLI: и приватное, и рабочее.',
  about: '«Commits» здесь – все contributions GitHub: коммиты, pull requests, issues и ревью. Языки показывают, на чём написаны репозитории, куда ты коммитишь.',
  footer: 'Независимый проект, не связан с GitHub.',
  alt: (l, y) => `${y} год на GitHub: ${l}`,
};
export const lang = navigator.language?.startsWith('ru') ? 'ru' : 'en';
export const t = lang === 'ru' ? ru : en;
