const en = {
  lead: 'Your year on GitHub in one card, private and work repos included.',
  theme: (n) => `Colours ${n}`, loading: 'Drawing…',
  save: 'Save picture', share: 'Share',
  counted: 'Counted everything your GitHub CLI can reach, private and work repos included.',
  counted_partly: 'Almost everything is counted. GitHub did not open some repos, so their languages are missing.',
  broken: 'This link is damaged. Run the command again.',
  old_browser: 'This browser could not draw the card. Try a newer one.',
  fullTitle: 'Make your own card',
  fullText: 'It counts on your computer. The page gets only totals, never code, repo names or your token.',
  copy: 'Copy command', copied: 'Copied',
  needGh: 'Run it in a terminal. You need GitHub CLI, signed in to your account:',
  about: '“Commits” is GitHub’s contribution count: commits, pull requests, issues and reviews. Languages show what the repos you commit to are written in.',
  footer: 'An independent project, not affiliated with GitHub.',
  alt: (l, y) => `${y} on GitHub for ${l}`,
};
const ru = {
  lead: 'Твой год на GitHub в одной карточке, вместе с приватными и рабочими репозиториями.',
  theme: (n) => `Цвета ${n}`, loading: 'Рисую…',
  save: 'Сохранить картинку', share: 'Поделиться',
  counted: 'Посчитано всё, до чего достаёт твой GitHub CLI: и приватное, и рабочее.',
  counted_partly: 'Посчитано почти всё. Часть репозиториев GitHub не открыл, их языков в карточке нет.',
  broken: 'Ссылка повреждена. Запусти команду ещё раз.',
  old_browser: 'Этот браузер не смог нарисовать карточку. Попробуй браузер поновее.',
  fullTitle: 'Сделать свою карточку',
  fullText: 'Всё считается на твоём компьютере. На страницу попадают только итоги, без кода, названий репозиториев и токена.',
  copy: 'Скопировать команду', copied: 'Скопировано',
  needGh: 'Запусти в терминале. Нужен GitHub CLI, где выполнен вход в твой аккаунт:',
  about: '«Commits» здесь – все contributions GitHub: коммиты, pull requests, issues и ревью. Языки показывают, на чём написаны репозитории, куда ты коммитишь.',
  footer: 'Независимый проект, не связан с GitHub.',
  alt: (l, y) => `${y} год на GitHub: ${l}`,
};
export const lang = navigator.language?.startsWith('ru') ? 'ru' : 'en';
export const t = lang === 'ru' ? ru : en;
