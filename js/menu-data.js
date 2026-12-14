/* Grill Theory — menu content. Content only: no DOM, no pricing logic. */
(function (global) {
  'use strict';

  global.GrillTheoryData = {
    brand: {
      name: 'GRILL THEORY',
      tagline: 'Смэш-бургеры с характером',
      phone: '+7 (495) 128-45-67',
      phoneHref: 'tel:+74951284567',
      whatsapp: '79991284567',
      email: 'hello@grilltheory.ru',
      address: 'Москва, Большая Никитская, 12',
      addressNote: 'Никитский бульвар · 4 минуты от метро Арбатская',
      hours: 'Ежедневно 12:00 — 23:00',
      hoursNote: 'Кухня работает до 22:30',
      mapUrl: 'https://yandex.ru/maps/?text=Москва%2C%20Большая%20Никитская%2C%2012',
      instagram: 'https://www.instagram.com/',
      telegram: 'https://t.me/',
      vk: 'https://vk.com/'
    },

    ingredients: {
      bun: { name: 'Бриошь с кунжутом', price: 0, maxAdditions: 0, removable: false },
      beefPatty: { name: 'Котлета из мраморной говядины', price: 160, maxAdditions: 2, removable: false, extraLabel: 'Дополнительная котлета' },
      chickenPatty: { name: 'Куриное филе в хрустящей панировке', price: 140, maxAdditions: 2, removable: false, extraLabel: 'Дополнительное куриное филе' },
      veggiePatty: { name: 'Котлета из свёклы и нута', price: 120, maxAdditions: 2, removable: false, extraLabel: 'Дополнительная растительная котлета' },
      cheddar: { name: 'Выдержанный чеддер', price: 60, maxAdditions: 3, removable: true },
      swiss: { name: 'Швейцарский сыр', price: 70, maxAdditions: 2, removable: true },
      pepperJack: { name: 'Сыр пеппер-джек', price: 70, maxAdditions: 2, removable: true },
      halloumi: { name: 'Халлуми', price: 90, maxAdditions: 2, removable: true },
      bacon: { name: 'Бекон', price: 90, maxAdditions: 3, removable: true },
      onion: { name: 'Красный лук', price: 40, maxAdditions: 2, removable: true },
      crispyOnion: { name: 'Хрустящий лук', price: 40, maxAdditions: 2, removable: true },
      pickles: { name: 'Маринованные огурцы', price: 30, maxAdditions: 3, removable: true },
      tomato: { name: 'Помидор', price: 40, maxAdditions: 2, removable: true },
      lettuce: { name: 'Салат айсберг', price: 20, maxAdditions: 2, removable: true },
      arugula: { name: 'Руккола', price: 25, maxAdditions: 2, removable: true },
      avocado: { name: 'Авокадо', price: 60, maxAdditions: 2, removable: true },
      mushrooms: { name: 'Жареные грибы', price: 70, maxAdditions: 2, removable: true },
      jalapeno: { name: 'Халапеньо', price: 35, maxAdditions: 2, removable: true },
      parmesan: { name: 'Пармезан', price: 40, maxAdditions: 2, removable: true },
      sauce: { name: 'Фирменный соус', price: 30, maxAdditions: 3, removable: true },
      bbq: { name: 'Соус BBQ', price: 35, maxAdditions: 2, removable: true },
      truffleSauce: { name: 'Трюфельный айоли', price: 50, maxAdditions: 2, removable: true },
      honeyMustard: { name: 'Медово-горчичный соус', price: 35, maxAdditions: 2, removable: true },
      coleslaw: { name: 'Коул-слоу', price: 30, maxAdditions: 2, removable: true },
      yogurt: { name: 'Соус из греческого йогурта', price: 30, maxAdditions: 2, removable: true }
    },

    categories: [
      { id: 'all', label: 'Всё меню' },
      { id: 'beef', label: 'Говядина' },
      { id: 'chicken', label: 'Курица' },
      { id: 'veg', label: 'Растительное' }
    ],

    menu: [
      {
        id: 'theory-classic',
        type: 'burger',
        category: 'beef',
        name: 'Theory Classic',
        shortDescription: 'Двойная говядина, чеддер, огурцы и фирменный соус',
        description: 'Две котлеты из мраморной говядины, выдержанный чеддер, хрустящий салат, маринованные огурцы и фирменный соус на поджаренной бриоши. Тот самый вкус, с которого начиналась наша теория.',
        basePrice: 690,
        image: 'assets/images/burger-classic.jpg',
        badge: 'Легенда',
        badgeType: 'classic',
        weight: 340,
        calories: 780,
        baseIngredients: [
          { id: 'bun', qty: 1 },
          { id: 'beefPatty', qty: 2 },
          { id: 'cheddar', qty: 1 },
          { id: 'lettuce', qty: 1 },
          { id: 'onion', qty: 1 },
          { id: 'pickles', qty: 1 },
          { id: 'sauce', qty: 1 }
        ],
        extraPattyId: 'beefPatty',
        extraIds: ['onion', 'patty', 'bacon', 'cheddar', 'tomato', 'pickles', 'sauce'],
        featured: true,
        accent: '#e9a15a'
      },
      {
        id: 'smoke-theory',
        type: 'burger',
        category: 'beef',
        name: 'Smoke Theory',
        shortDescription: 'Копчёный бекон, карамелизованный лук и BBQ',
        description: 'Двойной смэш, копчёный бекон, хрустящие луковые кольца и густой BBQ-соус. Дымный, насыщенный и слегка дерзкий бургер для тех, кто любит вкус с историей.',
        basePrice: 790,
        image: 'assets/images/burger-smoke.jpg',
        badge: 'Хит',
        badgeType: 'hot',
        weight: 390,
        calories: 910,
        baseIngredients: [
          { id: 'bun', qty: 1 },
          { id: 'beefPatty', qty: 2 },
          { id: 'cheddar', qty: 1 },
          { id: 'bacon', qty: 2 },
          { id: 'crispyOnion', qty: 1 },
          { id: 'bbq', qty: 1 }
        ],
        extraPattyId: 'beefPatty',
        extraIds: ['onion', 'patty', 'bacon', 'cheddar', 'pickles', 'sauce', 'bbq', 'crispyOnion'],
        featured: false,
        accent: '#c96a3a'
      },
      {
        id: 'truffle-theory',
        type: 'burger',
        category: 'beef',
        name: 'Truffle Theory',
        shortDescription: 'Грибы, швейцарский сыр и трюфельный айоли',
        description: 'Толстая котлета из мраморной говядины, жареные грибы, швейцарский сыр, руккола и трюфельный айоли. Тихая роскошь в каждом слое — без лишнего шума.',
        basePrice: 820,
        image: 'assets/images/burger-truffle.jpg',
        badge: 'Шеф',
        badgeType: 'chef',
        weight: 360,
        calories: 820,
        baseIngredients: [
          { id: 'bun', qty: 1 },
          { id: 'beefPatty', qty: 1 },
          { id: 'swiss', qty: 1 },
          { id: 'mushrooms', qty: 1 },
          { id: 'arugula', qty: 1 },
          { id: 'parmesan', qty: 1 },
          { id: 'truffleSauce', qty: 1 }
        ],
        extraPattyId: 'beefPatty',
        extraIds: ['onion', 'patty', 'cheddar', 'tomato', 'pickles', 'sauce', 'mushrooms', 'truffleSauce', 'parmesan'],
        featured: false,
        accent: '#b9a17a'
      },
      {
        id: 'fire-theory',
        type: 'burger',
        category: 'beef',
        name: 'Fire Theory',
        shortDescription: 'Пеппер-джек, халапеньо и хрустящий лук',
        description: 'Смэш-котлета, острый пеппер-джек, свежий халапеньо и хрустящий лук под соусом чипотле. Огонь, который хочется повторить. Уровень остроты — честный средний.',
        basePrice: 740,
        image: 'assets/images/burger-spicy.jpg',
        badge: 'Остро',
        badgeType: 'spicy',
        weight: 330,
        calories: 760,
        baseIngredients: [
          { id: 'bun', qty: 1 },
          { id: 'beefPatty', qty: 1 },
          { id: 'pepperJack', qty: 1 },
          { id: 'jalapeno', qty: 1 },
          { id: 'crispyOnion', qty: 1 },
          { id: 'tomato', qty: 1 },
          { id: 'sauce', qty: 1 }
        ],
        extraPattyId: 'beefPatty',
        extraIds: ['onion', 'patty', 'bacon', 'pepperJack', 'tomato', 'pickles', 'sauce', 'jalapeno'],
        featured: false,
        accent: '#e0522e'
      },
      {
        id: 'chicken-crunch',
        type: 'burger',
        category: 'chicken',
        name: 'Chicken Crunch',
        shortDescription: 'Хрустящее филе, коул-слоу и медово-горчичный соус',
        description: 'Куриное филе в тонкой хрустящей панировке, прохладный коул-слоу, маринованные огурцы и медово-горчичный соус. Сочность внутри, характер снаружи.',
        basePrice: 650,
        image: 'assets/images/burger-chicken.jpg',
        badge: 'Новинка',
        badgeType: 'new',
        weight: 320,
        calories: 690,
        baseIngredients: [
          { id: 'bun', qty: 1 },
          { id: 'chickenPatty', qty: 1 },
          { id: 'cheddar', qty: 1 },
          { id: 'coleslaw', qty: 1 },
          { id: 'pickles', qty: 1 },
          { id: 'lettuce', qty: 1 },
          { id: 'honeyMustard', qty: 1 }
        ],
        extraPattyId: 'chickenPatty',
        extraIds: ['onion', 'patty', 'bacon', 'cheddar', 'tomato', 'pickles', 'sauce', 'honeyMustard'],
        featured: false,
        accent: '#e6b35c'
      },
      {
        id: 'green-theory',
        type: 'burger',
        category: 'veg',
        name: 'Green Theory',
        shortDescription: 'Свёкла и нут, халлуми, авокадо и йогуртовый соус',
        description: 'Растительная котлета из свёклы и нута, обжаренный халлуми, авокадо, руккола и соус из греческого йогурта. Доказательство того, что растительное может быть убедительнее мясного.',
        basePrice: 620,
        image: 'assets/images/burger-veggie.jpg',
        badge: 'Veggie',
        badgeType: 'veg',
        weight: 310,
        calories: 610,
        baseIngredients: [
          { id: 'bun', qty: 1 },
          { id: 'veggiePatty', qty: 1 },
          { id: 'halloumi', qty: 1 },
          { id: 'avocado', qty: 1 },
          { id: 'arugula', qty: 1 },
          { id: 'onion', qty: 1 },
          { id: 'yogurt', qty: 1 }
        ],
        extraPattyId: 'veggiePatty',
        extraIds: ['onion', 'patty', 'cheddar', 'tomato', 'pickles', 'sauce', 'avocado', 'halloumi'],
        featured: false,
        accent: '#8ea46b'
      }
    ],

    combos: [
      {
        id: 'combo-solo',
        type: 'combo',
        name: 'Solo Theory',
        description: 'Один идеальный вечер: Theory Classic, трюфельный картофель и домашний лимонад.',
        basePrice: 890,
        oldPrice: 980,
        image: 'assets/images/combo-solo.jpg',
        badge: '−90 ₽',
        badgeType: 'classic',
        includes: ['Theory Classic', 'Трюфельный картофель', 'Домашний лимонад'],
        composition: [
          { name: 'Theory Classic', qty: 1 },
          { name: 'Трюфельный картофель', qty: 1 },
          { name: 'Домашний лимонад', qty: 1 }
        ],
        note: 'Идеально для одного',
        featured: true
      },
      {
        id: 'combo-fire',
        type: 'combo',
        name: 'Duo Fire',
        description: 'Два Smoke Theory, две порции картофеля и два лимонада. Для тех, кто пришёл всерьёз.',
        basePrice: 1690,
        oldPrice: 1880,
        image: 'assets/images/combo-duo.jpg',
        badge: '−190 ₽',
        badgeType: 'hot',
        includes: ['2 × Smoke Theory', '2 × Трюфельный картофель', '2 × Домашний лимонад'],
        composition: [
          { name: 'Smoke Theory', qty: 2 },
          { name: 'Трюфельный картофель', qty: 2 },
          { name: 'Домашний лимонад', qty: 2 }
        ],
        note: 'Самый популярный',
        featured: false
      },
      {
        id: 'combo-green',
        type: 'combo',
        name: 'Green Theory',
        description: 'Green Theory, запечённый батат и холодный зелёный чай. Лёгкая версия большого удовольствия.',
        basePrice: 950,
        oldPrice: 1040,
        image: 'assets/images/combo-green.jpg',
        badge: 'Veggie',
        badgeType: 'veg',
        includes: ['Green Theory', 'Запечённый батат', 'Зелёный чай'],
        composition: [
          { name: 'Green Theory', qty: 1 },
          { name: 'Запечённый батат', qty: 1 },
          { name: 'Зелёный чай', qty: 1 }
        ],
        note: 'Растительное меню',
        featured: false
      }
    ],

    reviews: [
      {
        id: 'review-anna',
        name: 'Анна К.',
        role: 'Гость с 2021 года',
        rating: 5,
        date: '18 ноября',
        source: 'Яндекс Карты',
        initials: 'АК',
        text: 'Лучший смэш-бургер в Москве, и это не преувеличение. Котлета с хрустящей корочкой, булочка не размокает, соус — отдельная любовь. Прихожу каждую пятницу и каждый раз без разочарований.'
      },
      {
        id: 'review-maxim',
        name: 'Максим Р.',
        role: 'Food-блогер',
        rating: 5,
        date: '2 ноября',
        source: 'Telegram',
        initials: 'МР',
        text: 'Здесь понимают, что такое баланс. Fire Theory действительно острый, но не убивает вкус мяса. Отдельный респект за конструктор: собрал свой вариант с тройным беконом и не пожалел ни разу.'
      },
      {
        id: 'review-daria',
        name: 'Дарья С.',
        role: 'Гость',
        rating: 5,
        date: '27 октября',
        source: 'Яндекс Карты',
        initials: 'ДС',
        text: 'Атмосфера дорогого ресторана, а цены — адекватные. Свет, музыка, подача — всё на месте. Брали Duo Fire, еле доели, но было слишком вкусно, чтобы остановиться. Вернёмся обязательно.'
      },
      {
        id: 'review-ilya',
        name: 'Илья В.',
        role: 'Гость',
        rating: 4,
        date: '14 октября',
        source: 'Google Maps',
        initials: 'ИВ',
        text: 'Очень сильный Truffle Theory: грибы и трюфельный соус звучат как обещание и полностью его выполняют. Минус звезда только за то, что в пятницу пришлось ждать столик около двадцати минут.'
      },
      {
        id: 'review-polina',
        name: 'Полина М.',
        role: 'Гость',
        rating: 5,
        date: '30 сентября',
        source: 'Telegram',
        initials: 'ПМ',
        text: 'Green Theory — лучший растительный бургер, который я пробовала. Свёкла чувствуется, но не перебивает всё остальное, халлуми идеально обжарен. Спасибо команде за то, что не сделали veggie-версию «на всякий случай».'
      }
    ],

    features: [
      { number: '01', title: 'Мясо без компромиссов', text: 'Мраморная говядина из проверенных хозяйств. Обвалка и жиловка на месте, никакой заморозки.' },
      { number: '02', title: 'Смэш при 240°', text: 'Котлета прижимается к раскалённой плите — так появляется та самая карамелизованная корочка.' },
      { number: '03', title: 'Хлеб каждое утро', text: 'Бриошь печём сами: мягкая внутри, достаточно плотная, чтобы держать сок и соус.' },
      { number: '04', title: 'Соусы своей лаборатории', text: 'От классического до трюфельного. Рецептуры выверены до грамма, без готовых смесей.' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
