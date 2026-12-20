// scenarios.js — all messages used in the "Phish or Legit?" game
//
// Every text is written in three languages: { en, ru, ky }.
// level: "easy" | "medium" | "hard". Each level has 8 messages.
// A red flag's "part" must appear word for word in the text of the same
// language, so the game can highlight it (the tests check this).

export const LEVELS = ["easy", "medium", "hard"];

export const scenarios = [
  // ======================= EASY =======================
  {
    id: 1,
    level: "easy",
    channel: "sms",
    sender: "+998 90 123 45 67",
    text: {
      en: "Your Click card is blocked. Verify now: click-uz-secure.top/verify",
      ru: "Ваша карта Click заблокирована. Подтвердите сейчас: click-uz-secure.top/verify",
      ky: "Click картаңыз бөгөттөлдү. Азыр ырастаңыз: click-uz-secure.top/verify",
    },
    isPhish: true,
    redFlags: [
      {
        part: { en: "click-uz-secure.top", ru: "click-uz-secure.top", ky: "click-uz-secure.top" },
        why: {
          en: "Fake domain. The real site is click.uz",
          ru: "Поддельный домен. Настоящий сайт — click.uz",
          ky: "Жасалма домен. Чыныгы сайт — click.uz",
        },
      },
      {
        part: { en: "blocked", ru: "заблокирована", ky: "бөгөттөлдү" },
        why: {
          en: "Creates panic so you act without thinking",
          ru: "Вызывает панику, чтобы вы действовали не думая",
          ky: "Ойлонбой аракет кылышың үчүн дүрбөлөң түзөт",
        },
      },
    ],
  },

  {
    id: 2,
    level: "easy",
    channel: "telegram",
    sender: { en: "HR Manager Aziza", ru: "HR-менеджер Азиза", ky: "HR-менеджер Азиза" },
    text: {
      en: "We have a job for you! We pay 1000 som per day. Just open easy-job-uz.top, choose 3 pictures you like and send them to us.",
      ru: "У нас есть работа для вас! Платим 1000 сом в день. Просто откройте easy-job-uz.top, выберите 3 картинки и отправьте нам.",
      ky: "Сизге жумуш бар! Күнүнө 1000 сом төлөйбүз. Болгону easy-job-uz.top сайтын ачып, 3 сүрөт тандап, бизге жөнөтүңүз.",
    },
    isPhish: true,
    redFlags: [
      {
        part: { en: "1000 som per day", ru: "1000 сом в день", ky: "Күнүнө 1000 сом" },
        why: {
          en: "Easy money for no real work. Too good to be true",
          ru: "Лёгкие деньги без настоящей работы. Слишком хорошо, чтобы быть правдой",
          ky: "Чыныгы жумушсуз оңой акча. Өтө эле жакшы, чындыкка окшобойт",
        },
      },
      {
        part: { en: "easy-job-uz.top", ru: "easy-job-uz.top", ky: "easy-job-uz.top" },
        why: {
          en: "Unknown link from a stranger. It can steal your Telegram account",
          ru: "Неизвестная ссылка от незнакомца. Она может украсть ваш Telegram",
          ky: "Бейтааныш адамдан белгисиз шилтеме. Ал Telegram аккаунтуңду уурдашы мүмкүн",
        },
      },
    ],
  },

  {
    id: 3,
    level: "easy",
    channel: "telegram",
    sender: { en: "Rayana", ru: "Раяна", ky: "Раяна" },
    text: {
      en: "Want to go to a cafe for tea tomorrow?",
      ru: "Пойдём завтра в кафе попить чаю?",
      ky: "Эртең кафеге чай ичкени барабызбы?",
    },
    isPhish: false,
    redFlags: [],
    whySafe: {
      en: "It comes from a friend you know, has no link and does not ask for money or codes.",
      ru: "Сообщение от знакомой подруги, без ссылок, и в нём не просят денег или кодов.",
      ky: "Тааныш курбуңдан келди, шилтеме жок, акча же код сурабайт.",
    },
  },

  {
    id: 8,
    level: "easy",
    channel: "sms",
    sender: "+996 555 01 02 03",
    text: {
      en: "Congratulations! You won an iPhone 17 in our lottery. Pay 500 som for delivery here: prize-deliver.top",
      ru: "Поздравляем! Вы выиграли iPhone 17 в нашей лотерее. Оплатите 500 сом за доставку здесь: prize-deliver.top",
      ky: "Куттуктайбыз! Сиз биздин лотереяда iPhone 17 утуп алдыңыз. Жеткирүү үчүн 500 сом бул жерге төлөңүз: prize-deliver.top",
    },
    isPhish: true,
    redFlags: [
      {
        part: { en: "You won an iPhone 17", ru: "Вы выиграли iPhone 17", ky: "iPhone 17 утуп алдыңыз" },
        why: {
          en: "You never entered this lottery. Too good to be true",
          ru: "Вы не участвовали в этой лотерее. Слишком хорошо, чтобы быть правдой",
          ky: "Сен бул лотереяга катышкан эмессиң. Өтө эле жакшы, чындыкка окшобойт",
        },
      },
      {
        part: { en: "Pay 500 som", ru: "Оплатите 500 сом", ky: "500 сом" },
        why: {
          en: "Real prizes never ask you to pay first",
          ru: "Настоящие призы никогда не требуют оплаты заранее",
          ky: "Чыныгы байге эч качан алдын ала төлөм сурабайт",
        },
      },
      {
        part: { en: "prize-deliver.top", ru: "prize-deliver.top", ky: "prize-deliver.top" },
        why: {
          en: "Strange link from an unknown number",
          ru: "Странная ссылка с незнакомого номера",
          ky: "Белгисиз номерден келген шектүү шилтеме",
        },
      },
    ],
  },

  {
    id: 11,
    level: "easy",
    channel: "sms",
    sender: "+996 707 48 19 36",
    text: {
      en: "Mom, it's me. My phone broke, this is my new number. Please send 5000 som to this card urgently, I'll explain later: 4169 5853 0012 7741",
      ru: "Мам, это я. Телефон сломался, это мой новый номер. Срочно скинь 5000 сом на эту карту, потом объясню: 4169 5853 0012 7741",
      ky: "Апа, бул менмин. Телефонум бузулду, бул жаңы номерим. Шашылыш бул картага 5000 сом салып жибериңизчи, кийин түшүндүрөм: 4169 5853 0012 7741",
    },
    isPhish: true,
    redFlags: [
      {
        part: { en: "this is my new number", ru: "это мой новый номер", ky: "бул жаңы номерим" },
        why: {
          en: "A classic trick: a \"relative\" with a new number. Call their old number first",
          ru: "Классическая схема: «родственник» с нового номера. Сначала позвоните на старый номер",
          ky: "Белгилүү айла: «тууганың» жаңы номерден жазат. Адегенде эски номерине чал",
        },
      },
      {
        part: { en: "send 5000 som to this card urgently", ru: "Срочно скинь 5000 сом", ky: "Шашылыш бул картага 5000 сом" },
        why: {
          en: "Urgent money to an unknown card, with no time to check",
          ru: "Срочный перевод на незнакомую карту, без времени на проверку",
          ky: "Белгисиз картага шашылыш акча, текшерүүгө убакыт калтырбайт",
        },
      },
    ],
  },

  {
    id: 12,
    level: "easy",
    channel: "sms",
    sender: "Mbank",
    text: {
      en: "Top-up: +1 500 KGS to card *4521. Balance: 3 240 KGS.",
      ru: "Пополнение: +1 500 KGS на карту *4521. Баланс: 3 240 KGS.",
      ky: "Толуктоо: *4521 картасына +1 500 KGS. Калдык: 3 240 KGS.",
    },
    isPhish: false,
    redFlags: [],
    whySafe: {
      en: "It only gives information: no link, no request, no deadline. You can check the same numbers in the bank app.",
      ru: "Только информация: нет ссылки, нет просьбы, нет срока. Те же цифры можно проверить в приложении банка.",
      ky: "Жөн гана маалымат: шилтеме, өтүнүч же мөөнөт жок. Ошол эле сандарды банктын тиркемесинен текшере аласың.",
    },
  },

  {
    id: 13,
    level: "easy",
    channel: "telegram",
    sender: "Telegram Premium 🎁",
    text: {
      en: "Free Telegram Premium for 1 year! Activate before midnight: tg-premium-gift.click",
      ru: "Бесплатный Telegram Premium на 1 год! Активируйте до полуночи: tg-premium-gift.click",
      ky: "1 жылга акысыз Telegram Premium! Түн ортосуна чейин активдештириңиз: tg-premium-gift.click",
    },
    isPhish: true,
    redFlags: [
      {
        part: { en: "Free Telegram Premium", ru: "Бесплатный Telegram Premium", ky: "акысыз Telegram Premium" },
        why: {
          en: "Telegram does not hand out free Premium in chat messages",
          ru: "Telegram не раздаёт бесплатный Premium в личных сообщениях",
          ky: "Telegram акысыз Premium'ду жеке билдирүүдө таратпайт",
        },
      },
      {
        part: { en: "before midnight", ru: "до полуночи", ky: "Түн ортосуна чейин" },
        why: {
          en: "A short deadline so you don't stop to think",
          ru: "Короткий срок, чтобы вы не успели подумать",
          ky: "Ойлонууга убакыт калтырбаган кыска мөөнөт",
        },
      },
      {
        part: { en: "tg-premium-gift.click", ru: "tg-premium-gift.click", ky: "tg-premium-gift.click" },
        why: {
          en: "Not telegram.org. The page will ask for your login code",
          ru: "Это не telegram.org. Страница попросит ваш код входа",
          ky: "Бул telegram.org эмес. Барак кирүү кодуңду сурайт",
        },
      },
    ],
  },

  {
    id: 14,
    level: "easy",
    channel: "telegram",
    sender: { en: "Mom", ru: "Мама", ky: "Апам" },
    text: {
      en: "Did you eat? Buy bread on the way home, please.",
      ru: "Ты поел? Купи хлеба по дороге домой, пожалуйста.",
      ky: "Тамак ичтиңби? Үйгө келатып нан ала келчи.",
    },
    isPhish: false,
    redFlags: [],
    whySafe: {
      en: "From a contact you already know, in their usual style, with no link and no request for money or codes.",
      ru: "От знакомого контакта, в привычном стиле, без ссылок и без просьб о деньгах или кодах.",
      ky: "Тааныш адамдан, адаттагыдай жазылган, шилтеме жок, акча же код сурабайт.",
    },
  },

  // ======================= MEDIUM =======================
  {
    id: 4,
    level: "medium",
    channel: "email",
    sender: "support@instagram-help-center.co",
    text: {
      en: "Your Instagram account will be deleted in 24 hours because of copyright violation. To keep it, confirm your login at instagram-help-center.co/appeal",
      ru: "Ваш аккаунт Instagram будет удалён через 24 часа за нарушение авторских прав. Чтобы сохранить его, подтвердите вход на instagram-help-center.co/appeal",
      ky: "Автордук укукту бузгандыгыңыз үчүн Instagram аккаунтуңуз 24 сааттан кийин өчүрүлөт. Аны сактап калуу үчүн instagram-help-center.co/appeal сайтында кирүүнү ырастаңыз",
    },
    isPhish: true,
    redFlags: [
      {
        part: { en: "deleted in 24 hours", ru: "удалён через 24 часа", ky: "24 сааттан кийин өчүрүлөт" },
        why: {
          en: "A short deadline to scare you into acting fast",
          ru: "Короткий срок, чтобы напугать и заставить действовать быстро",
          ky: "Коркутуп, тез аракет кылдыруу үчүн кыска мөөнөт",
        },
      },
      {
        part: { en: "instagram-help-center.co", ru: "instagram-help-center.co", ky: "instagram-help-center.co" },
        why: {
          en: "Not instagram.com. Scammers buy look-alike domains",
          ru: "Это не instagram.com. Мошенники покупают похожие домены",
          ky: "Бул instagram.com эмес. Алдамчылар окшош домендерди сатып алышат",
        },
      },
    ],
  },

  {
    id: 6,
    level: "medium",
    channel: "telegram",
    sender: { en: "Aibek (friend)", ru: "Айбек (друг)", ky: "Айбек (дос)" },
    text: {
      en: "Hi! Please vote for my sister in a dance contest, it takes 1 minute: vote-konkurs.site. You just need to log in with your Telegram.",
      ru: "Привет! Проголосуй, пожалуйста, за мою сестру в конкурсе танцев, это 1 минута: vote-konkurs.site. Нужно только войти через свой Telegram.",
      ky: "Салам! Бий конкурсунда карындашым үчүн добуш берип койчу, 1 мүнөт эле: vote-konkurs.site. Болгону Telegram аркылуу кирүү керек.",
    },
    isPhish: true,
    redFlags: [
      {
        part: { en: "vote-konkurs.site", ru: "vote-konkurs.site", ky: "vote-konkurs.site" },
        why: {
          en: "Unknown site. Your friend's account was probably hacked",
          ru: "Неизвестный сайт. Скорее всего, аккаунт друга взломали",
          ky: "Белгисиз сайт. Досуңдун аккаунту бузулган болушу мүмкүн",
        },
      },
      {
        part: { en: "log in with your Telegram", ru: "войти через свой Telegram", ky: "Telegram аркылуу кирүү" },
        why: {
          en: "The fake page steals your Telegram account and then messages your friends",
          ru: "Фальшивая страница крадёт ваш Telegram и пишет вашим друзьям",
          ky: "Жасалма барак Telegram'ыңды уурдап, досторуңа жаза баштайт",
        },
      },
    ],
  },

  {
    id: 9,
    level: "medium",
    channel: "telegram",
    sender: "Telegram Support",
    text: {
      en: "Someone is trying to log in to your account! Send us the code you just received so we can block them.",
      ru: "Кто-то пытается войти в ваш аккаунт! Отправьте нам код, который вы только что получили, чтобы мы его заблокировали.",
      ky: "Кимдир бирөө аккаунтуңузга кирүүгө аракет кылып жатат! Аны бөгөттөшүбүз үчүн азыр келген кодду бизге жөнөтүңүз.",
    },
    isPhish: true,
    redFlags: [
      {
        part: { en: "Someone is trying to log in", ru: "Кто-то пытается войти", ky: "Кимдир бирөө аккаунтуңузга кирүүгө аракет кылып жатат" },
        why: {
          en: "Panic first, then a request. Also, anyone can call themselves \"Telegram Support\"",
          ru: "Сначала паника, потом просьба. И назвать себя «Telegram Support» может кто угодно",
          ky: "Адегенде дүрбөлөң, анан өтүнүч. «Telegram Support» деп ар ким атала алат",
        },
      },
      {
        part: { en: "Send us the code", ru: "Отправьте нам код", ky: "кодду бизге жөнөтүңүз" },
        why: {
          en: "Never share login codes. Whoever has the code gets your account",
          ru: "Никогда не сообщайте коды входа. У кого код — у того и аккаунт",
          ky: "Кирүү кодун эч кимге бербе. Код кимде болсо, аккаунт ошондо",
        },
      },
    ],
  },

  {
    id: 5,
    level: "medium",
    channel: "sms",
    sender: "MyBank",
    text: {
      en: "Your login code is 482913. Never share this code with anyone, including bank staff.",
      ru: "Ваш код для входа: 482913. Никому не сообщайте этот код, даже сотрудникам банка.",
      ky: "Кирүү кодуңуз: 482913. Бул кодду эч кимге, банктын кызматкерлерине да айтпаңыз.",
    },
    isPhish: false,
    redFlags: [],
    whySafe: {
      en: "You asked for this code yourself, there is no link, and it warns you not to share the code.",
      ru: "Вы сами запросили этот код, ссылки нет, и сообщение предупреждает не делиться кодом.",
      ky: "Бул кодду өзүң сурагансың, шилтеме жок, жана кодду эч кимге бербө деп эскертет.",
    },
  },

  {
    id: 7,
    level: "medium",
    channel: "email",
    sender: "library@university.edu",
    text: {
      en: "Reminder: the library will close at 6 pm this Friday because of the holiday. See you next week!",
      ru: "Напоминание: в эту пятницу библиотека закроется в 18:00 из-за праздника. До встречи на следующей неделе!",
      ky: "Эскертүү: майрамга байланыштуу китепкана ушул жумада саат 18:00дө жабылат. Кийинки жумада көрүшөбүз!",
    },
    isPhish: false,
    redFlags: [],
    whySafe: {
      en: "It comes from your university's real address, gives simple information and asks you to do nothing.",
      ru: "Письмо с настоящего адреса университета, в нём простая информация и никаких просьб.",
      ky: "Университеттин чыныгы дарегинен келди, жөнөкөй маалымат берет жана эч нерсе сурабайт.",
    },
  },

  {
    id: 15,
    level: "medium",
    channel: "sms",
    sender: "KG-POST",
    text: {
      en: "Your parcel could not be delivered: the address is incomplete. Pay 45 som to reschedule delivery: kgpost-delivery.online",
      ru: "Ваша посылка не доставлена: адрес указан неполностью. Оплатите 45 сом для повторной доставки: kgpost-delivery.online",
      ky: "Посылкаңыз жеткирилген жок: дарек толук эмес. Кайра жеткирүү үчүн 45 сом төлөңүз: kgpost-delivery.online",
    },
    isPhish: true,
    redFlags: [
      {
        part: { en: "Pay 45 som", ru: "Оплатите 45 сом", ky: "45 сом төлөңүз" },
        why: {
          en: "A tiny fee is the bait. The fake page then steals your full card details",
          ru: "Маленькая сумма — приманка. Фальшивая страница крадёт все данные карты",
          ky: "Кичинекей сумма бул жем. Жасалма барак картаңдын бардык маалыматын уурдайт",
        },
      },
      {
        part: { en: "kgpost-delivery.online", ru: "kgpost-delivery.online", ky: "kgpost-delivery.online" },
        why: {
          en: "Not the official post site. Check delivery in the official app or by tracking number",
          ru: "Это не официальный сайт почты. Проверяйте доставку в официальном приложении или по трек-номеру",
          ky: "Бул почтанын расмий сайты эмес. Жеткирүүнү расмий тиркемеден же трек-номер менен текшер",
        },
      },
    ],
  },

  {
    id: 16,
    level: "medium",
    channel: "email",
    sender: "grants@study-europe-grant.info",
    text: {
      en: "Congratulations! You were selected for a full scholarship in Germany. Pay a 2000 som registration fee within 48 hours to keep your place.",
      ru: "Поздравляем! Вы отобраны на полную стипендию в Германии. Оплатите регистрационный взнос 2000 сом в течение 48 часов, чтобы сохранить место.",
      ky: "Куттуктайбыз! Сиз Германиядагы толук стипендияга тандалдыңыз. Ордуңузду сактоо үчүн 48 сааттын ичинде 2000 сом каттоо төлөмүн төлөңүз.",
    },
    isPhish: true,
    redFlags: [
      {
        part: { en: "You were selected", ru: "Вы отобраны", ky: "тандалдыңыз" },
        why: {
          en: "You never applied. Real scholarships need an application first",
          ru: "Вы не подавали заявку. Настоящая стипендия начинается с заявки",
          ky: "Сен арыз берген эмессиң. Чыныгы стипендия арыздан башталат",
        },
      },
      {
        part: { en: "registration fee", ru: "регистрационный взнос", ky: "каттоо төлөмүн" },
        why: {
          en: "Paying to receive money is always a trap",
          ru: "Платить, чтобы получить деньги, — всегда ловушка",
          ky: "Акча алуу үчүн акча төлөө дайыма тузак",
        },
      },
      {
        part: { en: "within 48 hours", ru: "в течение 48 часов", ky: "48 сааттын ичинде" },
        why: {
          en: "A deadline so you don't have time to ask anyone",
          ru: "Срок, чтобы вы не успели ни у кого спросить",
          ky: "Эч кимден сураганга үлгүрбөшүң үчүн мөөнөт",
        },
      },
    ],
  },

  {
    id: 17,
    level: "medium",
    channel: "email",
    sender: "noreply@lalafo.kg",
    text: {
      en: "Your ad \"Samsung A54, 128 GB\" is now published. Buyers will write to you in the Lalafo chat.",
      ru: "Ваше объявление «Samsung A54, 128 ГБ» опубликовано. Покупатели напишут вам в чат Lalafo.",
      ky: "«Samsung A54, 128 ГБ» жарнамаңыз жарыяланды. Сатып алуучулар сизге Lalafo чатына жазышат.",
    },
    isPhish: false,
    redFlags: [],
    whySafe: {
      en: "It comes from the real lalafo.kg domain, right after you posted an ad, and asks for nothing.",
      ru: "Письмо с настоящего домена lalafo.kg сразу после публикации объявления, и в нём ничего не просят.",
      ky: "Жарнама жайгаштырганыңдан кийин чыныгы lalafo.kg доменинен келди жана эч нерсе сурабайт.",
    },
  },

  // ======================= HARD =======================
  {
    id: 10,
    level: "hard",
    channel: "email",
    sender: "no-reply@accounts.google.com",
    text: {
      en: "New sign-in on Windows. If this was you, you don't need to do anything. If not, check your account in your Google settings.",
      ru: "Новый вход с Windows. Если это были вы, ничего делать не нужно. Если нет, проверьте аккаунт в настройках Google.",
      ky: "Windows'тон жаңы кирүү. Эгер бул сиз болсоңуз, эч нерсе кылуунун кереги жок. Болбосо, Google жөндөөлөрүнөн аккаунтуңузду текшериңиз.",
    },
    isPhish: false,
    redFlags: [],
    whySafe: {
      en: "It comes from Google's real domain, asks for nothing, and tells you to check your settings yourself instead of clicking a link.",
      ru: "Письмо с настоящего домена Google, ничего не просит и советует самому проверить настройки, а не переходить по ссылке.",
      ky: "Google'дун чыныгы доменинен келди, эч нерсе сурабайт жана шилтемени баспай, жөндөөлөрдү өзүң текшер дейт.",
    },
  },

  {
    id: 18,
    level: "hard",
    channel: "sms",
    sender: "Mbank",
    text: {
      // The "а" in "mbаnk" below is a Cyrillic letter, not a Latin "a"!
      en: "Your Mbank app is out of date and will stop working. Update it here: mbаnk.kg/app",
      ru: "Ваше приложение Mbank устарело и перестанет работать. Обновите его здесь: mbаnk.kg/app",
      ky: "Mbank тиркемеңиз эскирди жана иштебей калат. Аны бул жерден жаңылаңыз: mbаnk.kg/app",
    },
    isPhish: true,
    redFlags: [
      {
        part: { en: "mbаnk.kg", ru: "mbаnk.kg", ky: "mbаnk.kg" },
        why: {
          en: "The \"а\" here is a Cyrillic letter. It looks the same, but it's a different site",
          ru: "Буква «а» здесь кириллическая. Выглядит так же, но это другой сайт",
          ky: "Бул жердеги «а» тамгасы кириллица. Окшош көрүнөт, бирок бул башка сайт",
        },
      },
      {
        part: { en: "Update it here", ru: "Обновите его здесь", ky: "бул жерден жаңылаңыз" },
        why: {
          en: "Apps are updated in Google Play or the App Store, never from a link in an SMS",
          ru: "Приложения обновляют в Google Play или App Store, а не по ссылке из SMS",
          ky: "Тиркемелер Google Play же App Store аркылуу жаңыланат, SMS'теги шилтеме аркылуу эмес",
        },
      },
    ],
  },

  {
    id: 19,
    level: "hard",
    channel: "sms",
    sender: "SALYK",
    text: {
      en: "You have a tax debt of 1 240 som. Pay today to avoid a fine: salyk.gov.kg-pay.com",
      ru: "У вас налоговая задолженность 1 240 сом. Оплатите сегодня, чтобы избежать штрафа: salyk.gov.kg-pay.com",
      ky: "Сизде 1 240 сом салык карызы бар. Айыптан качуу үчүн бүгүн төлөңүз: salyk.gov.kg-pay.com",
    },
    isPhish: true,
    redFlags: [
      {
        part: { en: "salyk.gov.kg-pay.com", ru: "salyk.gov.kg-pay.com", ky: "salyk.gov.kg-pay.com" },
        why: {
          en: "Read a domain from the right: this site is kg-pay.com, not gov.kg",
          ru: "Читайте домен справа налево: это сайт kg-pay.com, а не gov.kg",
          ky: "Доменди оңдон солго оку: бул kg-pay.com сайты, gov.kg эмес",
        },
      },
      {
        part: { en: "to avoid a fine", ru: "избежать штрафа", ky: "Айыптан качуу үчүн" },
        why: {
          en: "Fear of a fine pushes you to pay without checking. Check debts on the official tax site yourself",
          ru: "Страх штрафа заставляет платить без проверки. Проверяйте долги на официальном сайте налоговой сами",
          ky: "Айыптан коркуу текшербей төлөөгө түртөт. Карызды салык кызматынын расмий сайтынан өзүң текшер",
        },
      },
    ],
  },

  {
    id: 20,
    level: "hard",
    channel: "telegram",
    sender: { en: "Buyer from Lalafo", ru: "Покупатель с Lalafo", ky: "Lalafo'дон сатып алуучу" },
    text: {
      en: "Hi, I'll take your bike! I already paid through the \"Safe deal\" service. To receive the money, open lalafo.safe-deal.pro and enter your card details.",
      ru: "Здравствуйте, беру ваш велосипед! Я уже оплатил через сервис «Безопасная сделка». Чтобы получить деньги, откройте lalafo.safe-deal.pro и введите данные карты.",
      ky: "Саламатсызбы, велосипедиңизди алам! Мен «Коопсуз келишим» кызматы аркылуу төлөп койдум. Акчаны алуу үчүн lalafo.safe-deal.pro сайтын ачып, картаңыздын маалыматын киргизиңиз.",
    },
    isPhish: true,
    redFlags: [
      {
        part: { en: "lalafo.safe-deal.pro", ru: "lalafo.safe-deal.pro", ky: "lalafo.safe-deal.pro" },
        why: {
          en: "The word lalafo is at the start, but the site is safe-deal.pro",
          ru: "Слово lalafo в начале, но сам сайт — safe-deal.pro",
          ky: "lalafo деген сөз башында турат, бирок сайт — safe-deal.pro",
        },
      },
      {
        part: { en: "enter your card details", ru: "введите данные карты", ky: "картаңыздын маалыматын киргизиңиз" },
        why: {
          en: "To receive money you only need your card number, never the CVV or SMS code",
          ru: "Чтобы получить деньги, нужен только номер карты, но никогда не CVV или код из SMS",
          ky: "Акча алуу үчүн картанын номери гана керек, CVV же SMS-код эч качан керек эмес",
        },
      },
    ],
  },

  {
    id: 21,
    level: "hard",
    channel: "sms",
    sender: "Optima Bank",
    text: {
      en: "Purchase 2 350 KGS, GLOBUS, card *8812. If this wasn't you, call the number on the back of your card.",
      ru: "Покупка 2 350 KGS, GLOBUS, карта *8812. Если это были не вы, позвоните по номеру на обороте карты.",
      ky: "Сатып алуу 2 350 KGS, GLOBUS, карта *8812. Эгер бул сиз болбосоңуз, картаңыздын артындагы номерге чалыңыз.",
    },
    isPhish: false,
    redFlags: [],
    whySafe: {
      en: "It looks alarming, but it has no link and no number to call: it sends you to the number printed on your own card.",
      ru: "Выглядит тревожно, но в нём нет ни ссылки, ни номера: оно отправляет вас к номеру на вашей собственной карте.",
      ky: "Коркунучтуу көрүнөт, бирок шилтеме да, номер да жок: өз картаңдагы номерге чал дейт.",
    },
  },

  {
    id: 22,
    level: "hard",
    channel: "telegram",
    sender: "Uzum Market",
    text: {
      en: "Your order #48213 has been shipped. You can track it in the Uzum app under \"My orders\".",
      ru: "Ваш заказ №48213 отправлен. Отслеживать его можно в приложении Uzum в разделе «Мои заказы».",
      ky: "№48213 буйрутмаңыз жөнөтүлдү. Аны Uzum тиркемесиндеги «Менин буйрутмаларым» бөлүмүнөн көзөмөлдөй аласыз.",
    },
    isPhish: false,
    redFlags: [],
    whySafe: {
      en: "No link, no payment, no code. It sends you to the official app you already use.",
      ru: "Нет ссылки, оплаты или кода. Оно отправляет вас в официальное приложение, которым вы уже пользуетесь.",
      ky: "Шилтеме, төлөм же код жок. Сен колдонгон расмий тиркемеге жиберет.",
    },
  },

  {
    id: 23,
    level: "hard",
    channel: "email",
    sender: "no-reply@apple-id-support.com",
    text: {
      en: "Receipt: TikTok Coins, $49.99, paid with your Apple ID. Didn't make this purchase? Cancel it within 24 hours at apple-id-support.com/refund",
      ru: "Чек: TikTok Coins, $49.99, оплачено с Apple ID. Не совершали эту покупку? Отмените её в течение 24 часов на apple-id-support.com/refund",
      ky: "Чек: TikTok Coins, $49.99, Apple ID менен төлөндү. Бул сатып алууну жасаган жоксузбу? Аны 24 сааттын ичинде apple-id-support.com/refund сайтында жокко чыгарыңыз",
    },
    isPhish: true,
    redFlags: [
      {
        part: { en: "apple-id-support.com", ru: "apple-id-support.com", ky: "apple-id-support.com" },
        why: {
          en: "Apple writes from apple.com. Look-alike domains are a trap",
          ru: "Apple пишет с apple.com. Похожие домены — ловушка",
          ky: "Apple apple.com доменинен жазат. Окшош домендер тузак",
        },
      },
      {
        part: { en: "Didn't make this purchase?", ru: "Не совершали эту покупку?", ky: "Бул сатып алууну жасаган жоксузбу?" },
        why: {
          en: "A fake receipt makes you worry and click. Check purchases in your phone's settings",
          ru: "Фальшивый чек пугает и заставляет нажать. Проверяйте покупки в настройках телефона",
          ky: "Жасалма чек тынчсыздандырып, шилтемени бастырат. Сатып алууларды телефондун жөндөөлөрүнөн текшер",
        },
      },
    ],
  },

  {
    id: 24,
    level: "hard",
    channel: "telegram",
    sender: { en: "Nurlan 🎓", ru: "Нурлан 🎓", ky: "Нурлан 🎓" },
    text: {
      en: "Bro, can you lend me 2000 till tomorrow? My card is blocked, so send it to my sister's card: 5536 9137 4402 1180. I'll pay you back tomorrow 🙏",
      ru: "Брат, займёшь 2000 до завтра? Моя карта заблокирована, так что скинь на карту сестры: 5536 9137 4402 1180. Завтра верну 🙏",
      ky: "Бро, эртеңге чейин 2000 карызга берип турчу? Картам бөгөттөлүп калды, карындашымдын картасына салып жибер: 5536 9137 4402 1180. Эртең кайтарам 🙏",
    },
    isPhish: true,
    redFlags: [
      {
        part: { en: "send it to my sister's card", ru: "скинь на карту сестры", ky: "карындашымдын картасына салып жибер" },
        why: {
          en: "Money to someone else's card is the scammer's card. A hacked friend account sounds just like your friend",
          ru: "Чужая карта — это карта мошенника. Взломанный аккаунт друга пишет совсем как друг",
          ky: "Башка бирөөнүн картасы — алдамчынын картасы. Бузулган аккаунт досуңдай эле жазат",
        },
      },
      {
        part: { en: "My card is blocked", ru: "Моя карта заблокирована", ky: "Картам бөгөттөлүп калды" },
        why: {
          en: "An excuse for the strange card. Call your friend before you send anything",
          ru: "Оправдание для чужой карты. Позвоните другу, прежде чем что-то отправлять",
          ky: "Башка картага шылтоо. Бир нерсе жөнөтүүдөн мурун досуңа чал",
        },
      },
    ],
  },
];
