/* Jude se Plaas – al 50 diere (plus trekker en kruiwa) en watter diere in watter speletjie kom.
   cat: vorm-groep (vir 3–4: kies diere uit verskillende groepe, dan lyk hulle baie anders)
   set: "lyk-amper-eenders"-stel (vir 5–6). */
(function () {
  const JP = window.JP = window.JP || {};
  const A = (id, af, en, cat, set) => ({ id, af, en, cat, set, src: 'img/animals/' + id + '.webp' });
  // ander soorte van dieselfde dier (bv. Jersey- en Nguni-koeie); die speletjies kies willekeurig een
  JP.ALTS = {"cow": ["jersey", "angus", "nguni"], "horse": ["black", "grey"], "pig": ["black", "red"], "hen": ["white", "black"], "rooster": ["white"], "dog": ["black", "brown"], "sheep": ["brown", "merino"], "goat": ["white", "brown"], "duck": ["brown"], "cat": ["grey", "black"], "calf": ["jersey", "nguni", "angus"], "bull": ["nguni"], "foal": ["black", "grey"], "piglet": ["black", "red"], "puppy": ["black", "brown"], "lamb": ["brown", "merino"], "kid": ["white", "brown"]};
  JP.ANIMALS = [
    A('cow', 'Koei', 'Cow', 'big', 'cattle'), A('bull', 'Bul', 'Bull', 'big', 'cattle'), A('calf', 'Kalf', 'Calf', 'big', 'cattle'), A('ox', 'Os', 'Ox', 'big', 'cattle'),
    A('horse', 'Perd', 'Horse', 'big', 'horses'), A('foal', 'Vul', 'Foal', 'big', 'horses'), A('donkey', 'Donkie', 'Donkey', 'big', 'horses'), A('mule', 'Muil', 'Mule', 'big', 'horses'),
    A('pig', 'Vark', 'Pig', 'big', 'pigs'), A('piglet', 'Varkie', 'Piglet', 'big', 'pigs'),
    A('sheep', 'Skaap', 'Sheep', 'big', 'woolly'), A('lamb', 'Lam', 'Lamb', 'big', 'woolly'), A('ram', 'Ram', 'Ram', 'big', 'woolly'),
    A('goat', 'Bok', 'Goat', 'big', 'woolly'), A('kid', 'Bokkie', 'Kid', 'big', 'woolly'), A('alpaca', 'Alpakka', 'Alpaca', 'big', 'woolly'),
    A('ostrich', 'Volstruis', 'Ostrich', 'bird', 'tallbirds'),
    A('hen', 'Hen', 'Hen', 'bird', 'poultry'), A('rooster', 'Haan', 'Rooster', 'bird', 'poultry'), A('chick', 'Kuiken', 'Chick', 'small', 'chicks'),
    A('duck', 'Eend', 'Duck', 'bird', 'poultry'), A('duckling', 'Eendjie', 'Duckling', 'small', 'chicks'), A('goose', 'Gans', 'Goose', 'bird', 'poultry'),
    A('turkey', 'Kalkoen', 'Turkey', 'bird', 'poultry'), A('guinea', 'Tarentaal', 'Guineafowl', 'bird', 'poultry'), A('pigeon', 'Duif', 'Pigeon', 'bird', 'poultry'),
    A('owl', 'Uil', 'Owl', 'bird', 'tallbirds'), A('parrot', 'Papegaai', 'Parrot', 'bird', 'tallbirds'), A('crow', 'Kraai', 'Crow', 'bird', 'tallbirds'), A('hadeda', 'Hadeda', 'Hadeda ibis', 'bird', 'tallbirds'), A('egret', 'Bosluisvoël', 'Cattle egret', 'bird', 'tallbirds'),
    A('dog', 'Hond', 'Dog', 'big', 'dogs'), A('puppy', 'Hondjie', 'Puppy', 'big', 'dogs'), A('cat', 'Kat', 'Cat', 'small', 'furry'), A('kitten', 'Katjie', 'Kitten', 'small', 'furry'),
    A('rabbit', 'Konyn', 'Rabbit', 'small', 'furry'), A('mouse', 'Muis', 'Mouse', 'small', 'furry'),
    A('frog', 'Padda', 'Frog', 'small', 'veld'), A('tortoise', 'Skilpad', 'Tortoise', 'small', 'veld'), A('lizard', 'Akkedis', 'Lizard', 'small', 'veld'),
    A('hare', 'Haas', 'Hare', 'small', 'furry'), A('meerkat', 'Meerkat', 'Meerkat', 'small', 'furry'), A('springbok', 'Springbok', 'Springbok', 'big', 'horses'), A('jackal', 'Jakkals', 'Jackal', 'big', 'dogs'),
    A('bee', 'By', 'Bee', 'bug', 'bugs'), A('butterfly', 'Skoenlapper', 'Butterfly', 'bug', 'bugs'), A('ladybird', 'Lieweheersbesie', 'Ladybird', 'bug', 'bugs'), A('snail', 'Slak', 'Snail', 'bug', 'bugs'),
    A('grasshopper', 'Sprinkaan', 'Grasshopper', 'bug', 'bugs'), A('ant', 'Mier', 'Ant', 'bug', 'bugs'), A('worm', 'Erdwurm', 'Earthworm', 'bug', 'bugs'), A('cricket', 'Kriek', 'Cricket', 'bug', 'bugs'),
    A('tractor', 'Trekker', 'Tractor', 'machine', 'machines'), A('barrow', 'Kruiwa', 'Wheelbarrow', 'machine', 'machines')
  ];
  JP.A = {}; JP.ANIMALS.forEach((a) => { JP.A[a.id] = a; });
  JP.ANIMALS.forEach((a) => { a.alts = (JP.ALTS[a.id] || []).map((v) => (window.JP_IMG || {})[a.id + '-' + v] || ('img/animals/' + a.id + '-' + v + '.webp')); });
  // 'n willekeurige prent van die dier (die gewone een of een van sy ander soorte)
  JP.pic = (id) => { const a = JP.A[id], all = [a.src].concat(a.alts || []); return all[Math.floor(Math.random() * all.length)]; };

  /* ---- Skadu-Kraal ----
     3–4 jaar: 3 skaduwees, elk uit 'n ander vorm-groep, sodat hulle baie verskil.
     5–6 jaar: 4 skaduwees: 3 uit een "lyk-amper-eenders"-stel + 1 ander; een gespieël, een effens skuins. */
  JP.SKADU = {
    small: {
      big: ['cow', 'pig', 'sheep', 'horse', 'dog', 'donkey', 'goat'],
      bird: ['hen', 'duck', 'owl', 'turkey', 'ostrich', 'rooster', 'parrot', 'crow'],
      small: ['cat', 'rabbit', 'tortoise', 'frog', 'chick'],
      bug: ['snail', 'butterfly', 'bee', 'ladybird'],
      machine: ['tractor', 'barrow']
    },
    sets: {
      cattle: ['cow', 'bull', 'calf', 'ox'],
      horses: ['horse', 'donkey', 'mule', 'foal'],
      woolly: ['sheep', 'ram', 'lamb', 'goat', 'kid', 'alpaca'],
      poultry: ['hen', 'rooster', 'duck', 'goose', 'turkey', 'guinea', 'pigeon'],
      tallbirds: ['hadeda', 'egret', 'ostrich', 'owl'],
      dogs: ['dog', 'puppy', 'jackal'],
      furry: ['rabbit', 'hare', 'mouse', 'meerkat', 'cat', 'kitten'],
      veld: ['frog', 'tortoise', 'lizard'],
      bugs: ['ant', 'cricket', 'grasshopper', 'ladybird', 'bee', 'butterfly', 'snail', 'worm']
    }
  };

  /* ---- Modderpaadjie (later): baba stap terug na sy ma ---- */
  JP.MODDER = {
    small: [['lamb', 'sheep'], ['calf', 'cow'], ['chick', 'hen'], ['duckling', 'duck'], ['piglet', 'pig']],
    big: [['lamb', 'sheep'], ['calf', 'cow'], ['chick', 'hen'], ['duckling', 'duck'], ['piglet', 'pig'], ['foal', 'horse'], ['kid', 'goat'], ['puppy', 'dog'], ['kitten', 'cat']],
    obstacles: ['tortoise', 'snail', 'frog']
  };

  /* ---- Koor-Skure (later) ---- */
  JP.KOOR = {
    small: ['cow', 'dog', 'cat', 'duck', 'pig', 'rooster', 'sheep', 'horse', 'frog', 'owl', 'bee', 'donkey', 'parrot', 'crow'],
    bigSets: [['hen', 'rooster', 'chick'], ['sheep', 'goat', 'lamb'], ['cow', 'bull', 'calf'], ['dog', 'puppy', 'jackal'], ['duck', 'goose', 'duckling'], ['cat', 'kitten'], ['horse', 'foal', 'donkey'], ['pig', 'piglet'], ['crow', 'parrot', 'owl'], ['cricket', 'frog', 'bee']]
  };
})();
