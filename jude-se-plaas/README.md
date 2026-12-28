# Jude se Plaas / Jude's Farm

JEM Play-speletjie vir 3–6-jariges. Jude die skaaphond lei die kind oor 'n geverfde plaas na drie afdelings.
Daar is geen sterre, tellings of pryse nie. As 'n rondte klaar is, gebeur daar iets snaaks, en dan kom die volgende prent vanself.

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
Luister na die klank en tik die dier wat dit maak. As die kind die verkeerde dier tik, sing daardie dier sy eie klank, sodat die kind hom ook leer ken.
1. 2 diere
2. 3 diere
3. 4 diere
4. 3 diere wat amper eenders klink (hen, haan, kuiken; skaap, bok, lam; ens.)
5. Onthou 3 klanke in 'n ry

Aan die einde sing al die diere saam, of daar gebeur 'n snaakse oomblik.

### Dierestemme
Die stemme word nou met Web Audio gemaak (geen lêers nie). Regte opnames sal beter klink. Om dit by te voeg:
sit `sounds/<id>.mp3` in die vouer (bv. `sounds/cow.mp3`) en voeg die id by `JP.RECORDED` in `js/voices.js`.
Die ids is: cow, bull, calf, sheep, lamb, goat, kid, dog, puppy, jackal, cat, kitten, duck, duckling, goose,
pig, piglet, hen, rooster, chick, horse, foal, donkey, frog, cricket, owl, pigeon, bee.

## Lêers

```
jude-se-plaas/
  index.html        bladsy, skerms en knoppies
  style.css         uitleg en alle animasies
  js/animals.js     al 50 diere (AF/EN) + watter diere in watter afdeling kom
  js/sound.js       klein klankies (Web Audio)
  js/voices.js      dierestemme (Web Audio, of opnames in sounds/)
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
