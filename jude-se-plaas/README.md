# Jude se Plaas / Jude's Farm

JEM Play-speletjie vir 3–6-jariges. Jude die skaaphond lei die kind oor 'n geverfde plaas na drie afdelings.
Daar is geen sterre, tellings of pryse nie. As 'n rondte klaar is, spring Jude en kom die volgende prent vanself.
Die snaakse oomblikke (die vark in die modder, die skaap wat hardloop, die koor ens.) gebeur net wanneer die kind 'n vlak opskuif.

## Geen lees nodig nie

- **Wys-vinger:** die eerste keer in elke afdeling blaf Jude en wys 'n hand wat om te doen. Dinge wat bymekaar hoort flikker saam (dier en skaduwee, kleintjie en die volgende teël, luidspreker en die regte dier). Modderpaadjie se pyltjies kry hul eie eerste wys.
- As die kind 9 sekondes niks doen nie, wys die vinger weer.
- Daar is geen ouderdomsknoppie nie. Die moeilikheid pas vanself aan.

## Moeilikheid (soos die ander JEM Play-speletjies)

Elke afdeling het 5 vlakke en begin op vlak 1.
- 4 skoon rondtes in 'n ry (hoogstens 1 fout) → een vlak moeiliker.
- 'n Rondte met 3 of meer foute → een vlak makliker.

Die vlak word per kind bewaar. Vir toetsers: `?vlak=3` agter die adres begin elke afdeling op vlak 3.

## Skadu-Kraal / Shadow Pen
Sleep elke dier na sy skaduwee, of tik die dier en dan die skaduwee.
1. 2 skaduwees wat baie verskil; die regte een gloei
2. 3 wat baie verskil; gloei
3. 3 wat baie verskil; gloei eers ná 2 foute
4. 3 wat amper eenders lyk (bv. koei, bul, kalf)
5. 4 skaduwees (3 eenders + 1), een gespieël en een skuins

## Modderpaadjie / Mud Path
'n Heining-doolhof op die plaas. Die kind sit sy vinger op die kleintjie en trek 'n modderpaadjie tot by sy ma in die kraal
(lam → skaap, kalf → koei, ens.). Die kleintjie loop saam met die vinger en kan nie deur die heining nie. Om terug te trek, vee die spoor uit.
Tik op die volgende blok werk ook, vir kinders wat nog nie kan sleep nie.
1. Klein doolhof (3×2); spore wys die regte pad
2. 4×3; spore wys die pad
3. 5×3, sonder spore
4. 6×4
5. 7×5

'n Fout tel net as die kind 'n doodloopstraat in gaan (nie as die vinger teen die heining stamp nie).

## Koor-Skure / Barn Choir
Luister na die klank en tik die dier wat dit maak. Elke klank kry sy eie nuwe groep diere, sodat die kind nie teen die
laaste dier kan raai deur uitskakeling nie. 'n Rondte is 3 groepe. As die kind die verkeerde dier tik, sing daardie dier
sy eie klank, sodat die kind hom ook leer ken.
1. 2 diere
2. 3 diere
3. 4 diere
4. 3 diere wat amper eenders klink (hen, haan, kuiken; skaap, bok, lam; ens.)
5. 4 diere en 2 klanke in 'n ry om te onthou (2 groepe per rondte)

As die kind 'n vlak opskuif, sing al die diere saam of gebeur daar 'n snaakse oomblik.
Die dier speel by die regte antwoord presies dieselfde opname as wat in die vraag gespeel is.

### Klanke
Al die klanke is regte opnames in `sounds/` (klein MP3's, mono 48 kbps, saam ±500 KB), uit twee gratis versamelings:
`game-sound-effects` (CC0) en earshot deur Leon Lin (MIT, gemaak van CC0-opnames). Sien `sounds/BRONNE.txt`.

Die meeste diere het 2 of 3 verskillende opnames (`koei.mp3`, `koei-2.mp3` …) en die speletjie kies elke keer 'n ander een,
sodat dit nie heeltyd dieselfde klink nie. Donkie, bok, gans en hondjie is regte opnames. Die ander kleintjies
(kalf, vul, lam, bokkie, varkie, eendjie, katjie) en die bul en jakkals is regte opnames wat hoër of laer gestel is.
Papegaai en kraai is nuut bygeteken, met hul eie opnames. Daar is nog geen duif- of kalkoenklank nie. Daar is geen rekenaar-gemaakte klanke meer nie: die speletjie speel net die MP3's (`JP.SYNTH_FALLBACK = false` in `js/voices.js`).
Tussen rondtes en skerms speel daar geen klank nie.

### Ander soorte diere
Baie diere kom in meer as een soort voor, en elke keer kies die speletjie willekeurig een:
koei (Fries, bruin gevlek, Angus, Nguni), kalf, bul, perd (bruin, swart, grys), vul, vark (pienk, swart, rooi),
varkie, hen (bruin, wit, swart), haan, hond (geelbruin, swart, sjokolade), hondjie, skaap (swartkop, bruin, Merino), lam,
bok (Boerbok, wit, bruin), bokkie, eend (wit, bruin) en kat (rooi, grys, swart). Hulle lê in `img/animals/` as
`<dier>-<soort>.webp` en word in `JP.ALTS` in `js/animals.js` gelys.

## Lêers

```
jude-se-plaas/
  index.html        bladsy, skerms en knoppies
  style.css         uitleg en alle animasies
  js/animals.js     al 50 diere (AF/EN) + watter diere in watter afdeling kom
  js/sound.js       klein klankies (Web Audio)
  js/voices.js      speel die dierestemme (opnames in sounds/, met sintese as rugsteun)
  sounds/           regte dier- en knoppieklanke (CC0)
  js/adapt.js       moeilikheid wat vanself aanpas
  js/hint.js        die wys-vinger en flikker
  js/moments.js     snaakse oomblikke
  js/jude.js        Jude se SVG
  js/paint.js       geverfde agtergronde (plaas, Skadu-Kraal, Modderpaadjie, Koor-Skure); die doolhof self word in js/modder.js geteken
  js/skadu.js, js/modder.js, js/koor.js   die drie afdelings
  js/main.js        skerms, taal, klank, volskerm, skaal na elke skerm
  img/animals/      52 geverfde diere (webp)
```

## Skerms en toestelle
Die verhoog is 1280×720 en skaal na enige skerm. Op breë fone word die rande met 'n sagte kopie van die agtergrond gevul.
Op 'n foon in portret vra die speletjie om die foon te draai. Taal (AF/EN op die plaas), klank, vlakke en watter wenke
al gewys is, word in `localStorage` bewaar (die JEM Play-portaal hou dit per kind).
