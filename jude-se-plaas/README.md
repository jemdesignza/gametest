# Jude se Plaas / Jude's Farm

JEM Play-speletjie vir 3–6-jariges. Jude die skaaphond lei die kind oor 'n geverfde plaas na drie stasies.
Daar is geen sterre, tellings of pryse nie: as 'n rondte klaar is, gebeur daar net iets snaaks op die plaas.

**Nou speelbaar:** die plaas (hub) en **Skadu-Kraal / Shadow Pen**.
Modderpaadjie en Koor-Skure wys nog "Binnekort / Coming soon".

## Skadu-Kraal

Sleep elke dier na sy skaduwee op die bord, of tik die dier en dan die skaduwee.

- **3–4 jaar** (kuikentjie): 3 skaduwees, elk uit 'n ander vorm-groep, sodat hulle baie verskil. Die regte skaduwee gloei as die dier naby kom.
- **5–6 jaar** (hen): 4 skaduwees: 3 diere wat amper eenders lyk (bv. koei, bul, kalf) plus een ander. Een skaduwee is gespieël en een effens skuins. Die gloei kom eers ná twee verkeerde pogings.
- 'n Verkeerde dier wiebel net en gaan terug; Jude kantel sy kop.
- As niks gebeur nie, blaf Jude ná 9 sekondes en sy pootjie wys watter dier waarheen moet. Die eerste keer op die klein vlak wys hy dit dadelik.
- As 'n kind op 5–6 baie sukkel (5 of meer foute in 'n rondte), is die volgende rondte makliker.

## Lêers

```
jude-se-plaas/
  index.html        bladsy, skerms en knoppies
  style.css         uitleg en alle animasies (Jude, sleep, snaakse oomblikke)
  js/animals.js     al 50 diere (AF/EN) + watter diere in watter speletjie en vlak
  js/sound.js       klein klankies met Web Audio (geen klanklêers)
  js/jude.js        Jude se SVG
  js/paint.js       die geverfde agtergronde (plaas, Skadu-Kraal) op canvas
  js/skadu.js       Skadu-Kraal se speletjie
  js/main.js        skerms, taal, vlak, klank, volskerm, skaal na elke skerm
  img/animals/      52 geverfde diere (webp, saam ±600 KB)
  thumbnail.jpg, preview.jpg, preview1.jpg
```

## Skerms en toestelle

Die verhoog is 1280×720 en skaal na enige skerm. Op breë fone word die rande met 'n
sagte kopie van die agtergrond gevul. In portret op 'n foon vra die speletjie om die foon te draai.
Taal (AF/EN), vlak, klank en of die eerste wenk al gewys is, word in `localStorage` bewaar
(die JEM Play-portaal hou dit per kind).
