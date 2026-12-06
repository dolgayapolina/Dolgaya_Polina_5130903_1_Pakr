let box_cnt = 3;
let card_cnt = 12;

const RULES = {
    1: {
        name: 'Уровень 1',
        text: 'Стандартный уровень на карточках цвета',
        sublevels: {
            1: {
                sub_l_name: 'По смыслу',
                rule: 'Разложи карточку по слову на ней'
            },
            2: {
                sub_l_name: 'По цвету букв',
                rule: 'Смотри на цвет шрифта, а не на слово: КРАСНЫЙ синими буквами — в синий ящик'
            },
            3: {
                sub_l_name: 'По цвету фона',
                rule: 'Смотри на фон карточки: слово и цвет букв — помехи'
            },
            4: {
            sub_l_name: 'Секретный уровень',
                rule: 'Найдите карточки где '
            }
        }
    },
    2: {
        name: 'Уровень 2',
        text: 'На карточках существительные - ассоциации к цвету',
        sublevels: {
            1: {
                sub_l_name: 'По смыслу',
                rule: 'Вспомни цвет предмета: ПОМИДОР — в красный ящик, ТРАВА — в зелёный'
            },
            2: {
                sub_l_name: 'По цвету букв',
                rule: 'По цвету шрифта слова ассоциации перемести карточку в нужный блок'
            },
            3: {
                sub_l_name: 'По цвету фона',
                rule: 'По цвету фона перемести карточку со словом ассоциацией в нужный блок'
            },
            4: {
                sub_l_name: 'Секретный уровень',
                rule: 'Распределить карточки по принципу'
            }
        }
    },
    3: {
        name: 'Уровень 3',
        text: 'На карточках аннаграммы существительных ассоциаций к цвету',
        sublevels: {
            1: {
                sub_l_name: 'По смыслу',
                rule: 'Расшифруй анаграмму и вспомни цвет: МИДОРПО - ПОМИДОР — в красный ящик. Важно карточка перемещается по клику'
            },
            2: {
                sub_l_name: 'По цвету букв',
                rule: 'Расшифруй анаграмму и по цвету шрифта перемести карточку в нужный блок. Важно карточка перемещается по клику'
            },
            3: {
                sub_l_name: 'По цвету фона',
                rule: 'Расшифруй анаграмму и по цвету фона перемести карточку в нужный блок. Важно карточка перемещается по клику'
            }
        }
    }
};

const COLORS = ['red', 'blue', 'green', 'yellow'];

const COLOR_NAMES = {
    red: 'красный',
    blue: 'синий',
    green: 'зелёный', 
    yellow: 'жёлтый'
};

const SOFT_COLORS = {
    red: 'rgba(217, 83, 79, 0.5)',
    blue: 'rgba(93, 173, 226, 0.5)',
    green: 'rgba(79, 157, 105, 0.5)',
    yellow: 'rgba(241, 196, 15, 0.5)',
    grey: 'rgba(33, 32, 29, 0.5)'
};


const WORDS = {
    red: 'красный',
    blue: 'синий',
    green: 'зелёный',
    yellow: 'жёлтый'
};

CARDS = [];
RULES_COMBINATIONS = [];
for (const wordColor of COLORS) {
    for (const font of COLORS) {
        for (const bg of COLORS) {
            if (wordColor === font && font === bg)  continue;
            if (font === bg) continue;
            CARDS.push({ word: WORDS[wordColor], wordColor: wordColor, font: font, bg: bg });
            RULES_COMBINATIONS.push({text: 'Написано "' + WORDS[wordColor] + '", цвет шрифта "' + COLOR_NAMES[font] + '" и цвет фона "' + COLOR_NAMES[bg] + '"', type: 1, wordColor: wordColor, font: font, bg: bg});
            RULES_COMBINATIONS.push({text: 'Написано "' + WORDS[wordColor] + '" и цвет фона "' + COLOR_NAMES[bg] + '"', type: 4, wordColor: wordColor, bg: bg});
        }
        RULES_COMBINATIONS.push({text: 'Написано "' + WORDS[wordColor] + '" и цвет шрифта "' + COLOR_NAMES[font] + '"', type: 2, wordColor: wordColor, font: font});
    }
    RULES_COMBINATIONS.push({text: 'Написано "' + WORDS[wordColor] + '"', type: 3, wordColor: wordColor});
}


const WORDS_ASSOC = {
    red:    ['томат', 'клубника', 'огонь', 'сердце', 'помада', 'кровь', 'вишня'],
    green:  ['трава', 'лягушка', 'ёлка', 'огурец', 'алмаз', 'горох', 'оливка'],
    yellow: ['лимон', 'солнце', 'банан', 'цыплёнок', 'подсолнух', 'песок', 'ананас'],
    blue:   ['небо', 'море', 'лёд', 'василёк', 'вода', 'голубь', 'кит'],
};

const FRUITS = [
    { word: 'яблоко' }, { word: 'банан' }, { word: 'груша' },
    { word: 'апельсин' }, { word: 'киви' }, { word: 'алыча' },
    { word: 'слива' }, { word: 'айва' }, { word: 'ананас' },
    { word: 'инжир' }, { word: 'урюк' }, { word: 'абрикос' }
];

const VEGETABLES = [
    { word: 'морковь' }, { word: 'картофель' }, { word: 'капуста' },
    { word: 'лук' }, { word: 'свёкла' }, { word: 'огурец' },
    { word: 'помидор' }, { word: 'артишок' }, { word: 'укроп' },
    { word: 'эндивий' }, { word: 'имбирь' }, { word: 'олива' }
];

const LIVE = [
    { word: 'осёл' }, { word: 'собака' }, { word: 'дерево' },
    { word: 'аист' }, { word: 'акула' }, { word: 'бабочка' },
    { word: 'олень' }, { word: 'цветок' }, { word: 'человек' },
    { word: 'уж' }, { word: 'трава' }, { word: 'утка' }
];

const NOT_LIVE = [
    { word: 'камень' }, { word: 'автобус' }, { word: 'облако' },
    { word: 'туча' }, { word: 'утюг' }, { word: 'окно' },
    { word: 'экран' }, { word: 'робот' }, { word: 'юла' },
    { word: 'телефон' }, { word: 'снег' }, { word: 'эскалатор' }
];


const LETTERS = ['а', 'о', 'е', 'н', 'т', 'с', 'р', 'в', 'л', 'к', 'м', 'д'];

const CARDS_ASSOC = [];
for (const assocColor of COLORS) {
    for (const word of WORDS_ASSOC[assocColor]) {
        let font;
        do {
            font = COLORS[Math.floor(Math.random() * COLORS.length)];
        } while (font === assocColor);

        let bg;
        do {
            bg = COLORS[Math.floor(Math.random() * COLORS.length)];
        } while (bg === font);

        CARDS_ASSOC.push({ word: word, assoc: assocColor, font: font, bg: bg });
    }
}


const FULL = [...CARDS, ...CARDS_ASSOC, ...FRUITS, ...VEGETABLES, ...LIVE, ...NOT_LIVE]
const RULES_TYPE = [
    {
        text: 'Распределите слова, которые начинаются с гласных и согласных букв',
        type: 1,
        box: [{ name: 'Начинается с гласной', right: [] }, { name: 'Начинается с согласной', right: [] }]
    },
    {
        text: 'Распределите слова: живые и неживые предметы',
        type: 2,
        box: [{ name: 'Живое', right: LIVE.map(w => w.word) }, { name: 'Неживое', right: NOT_LIVE.map(w => w.word) }]
    },
    {
        text: 'Распределите слова: есть повторяющаяся буква или все буквы разные',
        type: 3,
        box: [{ name: 'Есть повторяющаяся буква', right: [] }, { name: 'Все буквы разные', right: [] }]
    },
    {
        text: 'Распределите слова: фрукты и овощи',
        type: 4,
        box: [{ name: 'Фрукты', right: FRUITS.map(w => w.word) }, { name: 'Овощи', right: VEGETABLES.map(w => w.word) }]
    },
    {
        text: 'Распределите слова: содержат букву или не содержат',
        type: 5,
        box: [{ name: 'Содержит букву', right: [] }, { name: 'Не содержит букву', right: [] }]
    }
];

const VOWELS = 'аеёиоуыэюя';

// тип 1: гласная / согласная
for (const w of FULL) {
    if (VOWELS.includes(w.word[0].toLowerCase())) {
        RULES_TYPE[0].box[0].right.push(w.word);
    } else {
        RULES_TYPE[0].box[1].right.push(w.word);
    }
}

// тип 3: повторяющаяся буква / все разные
for (const w of FULL) {
    if (new Set(w.word.toLowerCase()).size < w.word.length) {
        RULES_TYPE[2].box[0].right.push(w.word);
    } else {
        RULES_TYPE[2].box[1].right.push(w.word);
    }
}
