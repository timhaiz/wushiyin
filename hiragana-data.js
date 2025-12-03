// 五十音数据结构
const hiraganaData = {
  // あ行
  a: [
    { hiragana: 'あ', katakana: 'ア', romaji: 'a', sound: 'あ' },
    { hiragana: 'い', katakana: 'イ', romaji: 'i', sound: 'い' },
    { hiragana: 'う', katakana: 'ウ', romaji: 'u', sound: 'う' },
    { hiragana: 'え', katakana: 'エ', romaji: 'e', sound: 'え' },
    { hiragana: 'お', katakana: 'オ', romaji: 'o', sound: 'お' }
  ],
  // か行
  ka: [
    { hiragana: 'か', katakana: 'カ', romaji: 'ka', sound: 'か' },
    { hiragana: 'き', katakana: 'キ', romaji: 'ki', sound: 'き' },
    { hiragana: 'く', katakana: 'ク', romaji: 'ku', sound: 'く' },
    { hiragana: 'け', katakana: 'ケ', romaji: 'ke', sound: 'け' },
    { hiragana: 'こ', katakana: 'コ', romaji: 'ko', sound: 'こ' }
  ],
  // さ行
  sa: [
    { hiragana: 'さ', katakana: 'サ', romaji: 'sa', sound: 'さ' },
    { hiragana: 'し', katakana: 'シ', romaji: 'shi', sound: 'し' },
    { hiragana: 'す', katakana: 'ス', romaji: 'su', sound: 'す' },
    { hiragana: 'せ', katakana: 'セ', romaji: 'se', sound: 'せ' },
    { hiragana: 'そ', katakana: 'ソ', romaji: 'so', sound: 'そ' }
  ],
  // た行
  ta: [
    { hiragana: 'た', katakana: 'タ', romaji: 'ta', sound: 'た' },
    { hiragana: 'ち', katakana: 'チ', romaji: 'chi', sound: 'ち' },
    { hiragana: 'つ', katakana: 'ツ', romaji: 'tsu', sound: 'つ' },
    { hiragana: 'て', katakana: 'テ', romaji: 'te', sound: 'て' },
    { hiragana: 'と', katakana: 'ト', romaji: 'to', sound: 'と' }
  ],
  // な行
  na: [
    { hiragana: 'な', katakana: 'ナ', romaji: 'na', sound: 'な' },
    { hiragana: 'に', katakana: 'ニ', romaji: 'ni', sound: 'に' },
    { hiragana: 'ぬ', katakana: 'ヌ', romaji: 'nu', sound: 'ぬ' },
    { hiragana: 'ね', katakana: 'ネ', romaji: 'ne', sound: 'ね' },
    { hiragana: 'の', katakana: 'ノ', romaji: 'no', sound: 'の' }
  ],
  // は行
  ha: [
    { hiragana: 'は', katakana: 'ハ', romaji: 'ha', sound: 'は' },
    { hiragana: 'ひ', katakana: 'ヒ', romaji: 'hi', sound: 'ひ' },
    { hiragana: 'ふ', katakana: 'フ', romaji: 'fu', sound: 'ふ' },
    { hiragana: 'へ', katakana: 'ヘ', romaji: 'he', sound: 'へ' },
    { hiragana: 'ほ', katakana: 'ホ', romaji: 'ho', sound: 'ほ' }
  ],
  // ま行
  ma: [
    { hiragana: 'ま', katakana: 'マ', romaji: 'ma', sound: 'ま' },
    { hiragana: 'み', katakana: 'ミ', romaji: 'mi', sound: 'み' },
    { hiragana: 'む', katakana: 'ム', romaji: 'mu', sound: 'む' },
    { hiragana: 'め', katakana: 'メ', romaji: 'me', sound: 'め' },
    { hiragana: 'も', katakana: 'モ', romaji: 'mo', sound: 'も' }
  ],
  // や行
  ya: [
    { hiragana: 'や', katakana: 'ヤ', romaji: 'ya', sound: 'や' },
    { hiragana: 'ゆ', katakana: 'ユ', romaji: 'yu', sound: 'ゆ' },
    { hiragana: 'よ', katakana: 'ヨ', romaji: 'yo', sound: 'よ' }
  ],
  // ら行
  ra: [
    { hiragana: 'ら', katakana: 'ラ', romaji: 'ra', sound: 'ら' },
    { hiragana: 'り', katakana: 'リ', romaji: 'ri', sound: 'り' },
    { hiragana: 'る', katakana: 'ル', romaji: 'ru', sound: 'る' },
    { hiragana: 'れ', katakana: 'レ', romaji: 're', sound: 'れ' },
    { hiragana: 'ろ', katakana: 'ロ', romaji: 'ro', sound: 'ろ' }
  ],
  // わ行
  wa: [
    { hiragana: 'わ', katakana: 'ワ', romaji: 'wa', sound: 'わ' },
    { hiragana: 'を', katakana: 'ヲ', romaji: 'wo', sound: 'を' },
    { hiragana: 'ん', katakana: 'ン', romaji: 'n', sound: 'ん' }
  ]
};

// 获取所有假名的平铺数组
function getAllKana() {
  const allKana = [];
  Object.values(hiraganaData).forEach(row => {
    allKana.push(...row);
  });
  return allKana;
}

// 随机获取一个假名
function getRandomKana() {
  const allKana = getAllKana();
  return allKana[Math.floor(Math.random() * allKana.length)];
}

// 获取随机的多个假名（用于选择题）
function getRandomKanaSet(count) {
  const allKana = getAllKana();
  const shuffled = [...allKana].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
