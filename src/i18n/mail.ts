import type { MailLang } from '../../shared/auth-mail/types.ts'

interface MailDict {
  footer: string
  auto: string
  code: { subject: (code: string) => string; title: string; lead: string; ttl: string; ignore: string }
  welcome: {
    subject: string
    title: (name: string) => string
    lead: string
    steps: [string, string][]
    button: string
  }
}

export const mailTexts: Record<MailLang, MailDict> = {
  uz: {
    footer: 'MoveMentor · movementor.uz',
    auto: 'Bu avtomatik xat, javob yoziş şart emas.',
    code: {
      subject: (c) => `${c} — MoveMentor tasdiqlaş kodi`,
      title: 'Parol örnatiş kodi',
      lead: 'Quyidagi kodni saytdagi oynaga kiriting:',
      ttl: 'Kod 10 daqiqa amal qiladi va bir marta işlatiladi.',
      ignore: 'Siz söramagan bölsangiz, bu xatni eʼtiborsiz qoldiring. Parolingiz özgarmaydi. Kodni heç kimga bermang.',
    },
    welcome: {
      subject: 'MoveMentor’ga xuş kelibsiz',
      title: (n) => (n ? `Xuş kelibsiz, ${n}!` : 'Xuş kelibsiz!'),
      lead: 'Hisobingiz tayyor. Endi öz öyinlaringizdan örganasiz.',
      steps: [
        ['Öyiningizni yuklang', 'Chess.com nomingizni yozing yoki PGN qöying.'],
        ['Tahlilni köring', 'Har yuriş izohi va eng yaxşi variant.'],
        ['Xatolaringizni maşq qiling', 'Öz xatolaringizdan tuzilgan masalalar.'],
      ],
      button: 'Birinçi öyinni tahlil qiliş',
    },
  },
  en: {
    footer: 'MoveMentor · movementor.uz',
    auto: 'This is an automatic message, no reply needed.',
    code: {
      subject: (c) => `${c} is your MoveMentor code`,
      title: 'Your password code',
      lead: 'Enter this code on the site:',
      ttl: 'The code works for 10 minutes and can be used once.',
      ignore: 'If you did not ask for it, ignore this email. Your password stays the same. Never share the code.',
    },
    welcome: {
      subject: 'Welcome to MoveMentor',
      title: (n) => (n ? `Welcome, ${n}!` : 'Welcome!'),
      lead: 'Your account is ready. Now you can learn from your own games.',
      steps: [
        ['Load a game', 'Type your Chess.com name or paste a PGN.'],
        ['Read the review', 'Every move explained, with the best line.'],
        ['Drill your mistakes', 'Puzzles built from your own errors.'],
      ],
      button: 'Review your first game',
    },
  },
  ru: {
    footer: 'MoveMentor · movementor.uz',
    auto: 'Это автоматическое письмо, отвечать не нужно.',
    code: {
      subject: (c) => `${c} — код MoveMentor`,
      title: 'Код для пароля',
      lead: 'Введите этот код на сайте:',
      ttl: 'Код действует 10 минут и только один раз.',
      ignore:
        'Если вы его не запрашивали, не обращайте внимания на письмо. Пароль не изменится. Никому не сообщайте код.',
    },
    welcome: {
      subject: 'Добро пожаловать в MoveMentor',
      title: (n) => (n ? `Добро пожаловать, ${n}!` : 'Добро пожаловать!'),
      lead: 'Аккаунт готов. Теперь вы можете учиться на своих партиях.',
      steps: [
        ['Загрузите партию', 'Введите ник Chess.com или вставьте PGN.'],
        ['Посмотрите разбор', 'Объяснение каждого хода и лучший вариант.'],
        ['Отработайте ошибки', 'Задачи из ваших собственных ошибок.'],
      ],
      button: 'Разобрать первую партию',
    },
  },
}
