// scenarios.js — all messages used in the "Phish or Legit?" game

export const scenarios = [
  {
    id: 1,
    channel: "sms",
    sender: "+998 90 123 45 67",
    text: "Your Click card is blocked. Verify now: click-uz-secure.top/verify",
    isPhish: true,
    redFlags: [
      { part: "click-uz-secure.top", why: "Fake domain. The real site is click.uz" },
      { part: "blocked", why: "Creates panic so you act without thinking" },
    ],
  },

  {
    id: 2,
    channel: "telegram",
    sender: "HR Manager Aziza",
    text: "We have a job for you! We pay 1000 som per day. Just open easy-job-uz.top, choose 3 pictures you like and send them to us.",
    isPhish: true,
    redFlags: [
      { part: "1000 som per day", why: "Easy money for no real work. Too good to be true" },
      { part: "easy-job-uz.top", why: "Unknown link from a stranger. It can steal your Telegram account" },
    ],
  },

  {
    id: 3,
    channel: "telegram",
    sender: "Rayana",
    text: "Want to go to a cafe for tea tomorrow?",
    isPhish: false,
    redFlags: [],
    whySafe: "It comes from a friend you know, has no link and does not ask for money or codes.",
  },

  {
    id: 4,
    channel: "email",
    sender: "support@instagram-help-center.co",
    text: "Your Instagram account will be deleted in 24 hours because of copyright violation. To keep it, confirm your login at instagram-help-center.co/appeal",
    isPhish: true,
    redFlags: [
      { part: "deleted in 24 hours", why: "A short deadline to scare you into acting fast" },
      { part: "instagram-help-center.co", why: "Not instagram.com. Scammers buy look-alike domains" },
    ],
  },

  {
    id: 5,
    channel: "sms",
    sender: "MyBank",
    text: "Your login code is 482913. Never share this code with anyone, including bank staff.",
    isPhish: false,
    redFlags: [],
    whySafe: "You asked for this code yourself, there is no link, and it warns you not to share the code.",
  },

  {
    id: 6,
    channel: "telegram",
    sender: "Aibek (friend)",
    text: "Hi! Please vote for my sister in a dance contest, it takes 1 minute: vote-konkurs.site. You just need to log in with your Telegram.",
    isPhish: true,
    redFlags: [
      { part: "vote-konkurs.site", why: "Unknown site. Your friend's account was probably hacked" },
      { part: "log in with your Telegram", why: "The fake page steals your Telegram account and then messages your friends" },
    ],
  },

  {
    id: 7,
    channel: "email",
    sender: "library@university.edu",
    text: "Reminder: the library will close at 6 pm this Friday because of the holiday. See you next week!",
    isPhish: false,
    redFlags: [],
    whySafe: "It comes from your university's real address, gives simple information and asks you to do nothing.",
  },

  {
    id: 8,
    channel: "sms",
    sender: "+996 555 01 02 03",
    text: "Congratulations! You won an iPhone 17 in our lottery. Pay 500 som for delivery here: prize-deliver.top",
    isPhish: true,
    redFlags: [
      { part: "You won an iPhone 17", why: "You never entered this lottery. Too good to be true" },
      { part: "Pay 500 som", why: "Real prizes never ask you to pay first" },
      { part: "prize-deliver.top", why: "Strange link from an unknown number" },
    ],
  },

  {
    id: 9,
    channel: "telegram",
    sender: "Telegram Support",
    text: "Someone is trying to log in to your account! Send us the code you just received so we can block them.",
    isPhish: true,
    redFlags: [
      { part: "Someone is trying to log in", why: "Panic first, then a request. Also, anyone can call themselves \"Telegram Support\"" },
      { part: "Send us the code", why: "Never share login codes. Whoever has the code gets your account" },
    ],
  },

  {
    id: 10,
    channel: "email",
    sender: "no-reply@accounts.google.com",
    text: "New sign-in on Windows. If this was you, you don't need to do anything. If not, check your account in your Google settings.",
    isPhish: false,
    redFlags: [],
    whySafe: "It comes from Google's real domain, asks for nothing, and tells you to check your settings yourself instead of clicking a link.",
  },
];
