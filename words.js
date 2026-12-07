const TIME_LIMIT = 30;
const PLAYLIST = [
  { title: "Зимняя сказка", file: "music/winter.mp3" },
  { title: "Спокойная", file: "music/lofi.mp3" },
  { title: "Волшебная", file: "music/magic.mp3" }
];

const WORDS = [
  { ru: "привет", en: "hello", emoji: "👋" }, { ru: "спасибо", en: "thanks", emoji: "🙏" }, { ru: "пойдём", en: "letsgo", emoji: "🏃" }, 
  { ru: "муравей", en: "ant", emoji: "🐜" }, { ru: "кошка", en: "cat", emoji: "🐱" }, { ru: "собака", en: "dog", emoji: "🐶" }, 
  { ru: "лошадь", en: "horse", emoji: "🐴" }, { ru: "кенгуру", en: "kangaroo", emoji: "🦘" }, { ru: "мышь", en: "mouse", emoji: "🐭" }, 
  { ru: "кролик", en: "rabbit", emoji: "🐰" }, { ru: "змея", en: "snake", emoji: "🐍" }, { ru: "овца", en: "sheep", emoji: "🐑" }, 
  { ru: "рыба", en: "fish", emoji: "🐟" }, { ru: "цыплёнок", en: "chick", emoji: "🐤" }, { ru: "дельфин", en: "dolphin", emoji: "🐬" }, 
  { ru: "слон", en: "elephant", emoji: "🐘" },
  { ru: "кровать", en: "bed", emoji: "🛏️" }, { ru: "яйцо", en: "egg", emoji: "🥚" }, { ru: "флаг", en: "flag", emoji: "🚩" }, 
  { ru: "стакан", en: "glass", emoji: "🥛" }, { ru: "чернила", en: "ink", emoji: "🖋️" }, { ru: "кувшин", en: "jug", emoji: "🏺" }, 
  { ru: "лампа", en: "lamp", emoji: "💡" }, { ru: "гнездо", en: "nest", emoji: "🪹" }, { ru: "апельсин", en: "orange", emoji: "🍊" }, 
  { ru: "булавка", en: "pin", emoji: "📌" }, { ru: "королева", en: "queen", emoji: "👑" }, { ru: "дерево", en: "tree", emoji: "🌳" }, 
  { ru: "зонт", en: "umbrella", emoji: "☂️" }, { ru: "жилет", en: "vest", emoji: "🦺" }, { ru: "окно", en: "window", emoji: "🪟" }, 
  { ru: "коробка", en: "box", emoji: "📦" }, { ru: "яхта", en: "yacht", emoji: "⛵" }, { ru: "молния", en: "zip", emoji: "🤐" }, 
  { ru: "корабль", en: "ship", emoji: "🚢" }, { ru: "большой палец", en: "thumb", emoji: "👍" }, { ru: "фото", en: "photo", emoji: "📷" },
  { ru: "дети", en: "children", emoji: "🧒" }, { ru: "сестра", en: "sister", emoji: "👧" }, { ru: "брат", en: "brother", emoji: "👦" }, 
  { ru: "папа", en: "daddy", emoji: "👨" }, { ru: "мама", en: "mummy", emoji: "👩" }, { ru: "бабушка", en: "grandma", emoji: "👵" }, 
  { ru: "дедушка", en: "grandpa", emoji: "👴" }, { ru: "открыть", en: "open", emoji: "🚪" },
  { ru: "красный", en: "red", emoji: "🔴" }, { ru: "жёлтый", en: "yellow", emoji: "🟡" }, { ru: "зелёный", en: "green", emoji: "🟢" }, 
  { ru: "белый", en: "white", emoji: "⚪" }, { ru: "синий", en: "blue", emoji: "🔵" }, { ru: "чёрный", en: "black", emoji: "⚫" }, 
  { ru: "коричневый", en: "brown", emoji: "🟤" },
  { ru: "дом на дереве", en: "treehouse", emoji: "🏡" }, { ru: "стул", en: "chair", emoji: "🪑" }, { ru: "стол", en: "table", emoji: "🪑" }, 
  { ru: "радио", en: "radio", emoji: "📻" }, { ru: "сад", en: "garden", emoji: "🌷" }, { ru: "спальня", en: "bedroom", emoji: "🛏️" }, 
  { ru: "кухня", en: "kitchen", emoji: "🍳" }, { ru: "гостиная", en: "livingroom", emoji: "🛋️" }, { ru: "ванная", en: "bathroom", emoji: "🛁" }, 
  { ru: "ванна", en: "bath", emoji: "🛁" },
  { ru: "маленький", en: "little", emoji: "🐭" }, { ru: "маленький (2)", en: "small", emoji: "🔹" },
  { ru: "один", en: "one", emoji: "1️⃣" }, { ru: "два", en: "two", emoji: "2️⃣" }, { ru: "три", en: "three", emoji: "3️⃣" }, 
  { ru: "четыре", en: "four", emoji: "4️⃣" }, { ru: "пять", en: "five", emoji: "5️⃣" }, { ru: "шесть", en: "six", emoji: "6️⃣" }, 
  { ru: "семь", en: "seven", emoji: "7️⃣" }, { ru: "восемь", en: "eight", emoji: "8️⃣" }, { ru: "девять", en: "nine", emoji: "9️⃣" }, 
  { ru: "десять", en: "ten", emoji: "🔟" }, { ru: "одиннадцать", en: "eleven", emoji: "1️⃣1️⃣" }, { ru: "двенадцать", en: "twelve", emoji: "1️⃣2️⃣" },
  { ru: "счастливый", en: "happy", emoji: "😊" }, { ru: "грустный", en: "sad", emoji: "😢" }, { ru: "праздник", en: "party", emoji: "🎉" }, 
  { ru: "свечи", en: "candles", emoji: "🕯️" }, { ru: "день рождения", en: "birthday", emoji: "🎂" },
  { ru: "бургеры", en: "burgers", emoji: "🍔" }, { ru: "чипсы", en: "chips", emoji: "🍟" }, { ru: "яблоки", en: "apples", emoji: "🍎" }, 
  { ru: "бананы", en: "bananas", emoji: "🍌" }, { ru: "сэндвичи", en: "sandwiches", emoji: "🥪" }, { ru: "мороженое", en: "icecream", emoji: "🍦" }, 
  { ru: "пицца", en: "pizza", emoji: "🍕" }, { ru: "молоко", en: "milk", emoji: "🥛" }, { ru: "апельсиновый сок", en: "orangejuice", emoji: "🧃" }, 
  { ru: "шоколадный торт", en: "chocolatecake", emoji: "🍰" },
  { ru: "девочки", en: "girls", emoji: "👧" }, { ru: "мальчики", en: "boys", emoji: "👦" }
];

const PETS = [
  { id: 'cat', emoji: '🐱', name: 'Котик', price: 50 },
  { id: 'dog', emoji: '🐶', name: 'Собачка', price: 50 },
  { id: 'fox', emoji: '🦊', name: 'Лисёнок', price: 100 },
  { id: 'panda', emoji: '🐼', name: 'Панда', price: 100 },
  { id: 'dragon', emoji: '🐉', name: 'Дракончик', price: 200 },
  { id: 'unicorn', emoji: '🦄', name: 'Единорог', price: 300 }
];

const STORY_LEVELS = [
  { id: 1, name: "Уровень 1: Животные", words: ["cat", "dog", "fish", "bird", "mouse"], reward: 10 },
  { id: 2, name: "Уровень 2: Еда", words: ["apple", "milk", "bread", "egg", "cake"], reward: 15 },
  { id: 3, name: "Уровень 3: Цвета", words: ["red", "blue", "green", "yellow", "black"], reward: 20 }
];