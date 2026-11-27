# ECONOQUEST – Digital Board Game

## Paano patakbuhin
1. Ilagay ang buong folder sa laptop ng guro (isang device ang magpapatakbo ng laro; i-project ito o ipakita sa klase).
2. Buksan ang `index.html` sa Chrome o Edge para makapaglaro agad. Gumagana ang lahat maliban sa pag-install ng offline cache.
3. Pindutin ang Maglaro, ayusin ang mga pangalan ng pangkat at ang tagal, tapos Simulan ang Laro.
4. Hindi awtomatikong tatakbo ang oras. Pindutin ng guro ang "Simulan ang Oras" bago magsimulang mag-roll.

## Offline (PWA)
Kailangan ng `http://localhost` o HTTPS ang service worker (hindi ito gumagana sa `file://`).
- **Pinakasimple:** i-upload ang folder sa GitHub Pages (Settings → Pages), buksan ang link nang isang beses habang may internet, at i-install ("Install app" sa address bar). Pagkatapos nito, gumagana na ito offline.
- **Local:** sa loob ng folder, patakbuhin ang `python -m http.server 8000`, buksan ang `http://localhost:8000`, at hayaang ma-cache ang mga file.
- Kapag may binago sa anumang file, palitan ang `VERSION` sa `service-worker.js` (hal. `econoquest-v2`) para ma-update ang cache.

## Pag-edit ng mga tanong
Buksan ang `questions.js` sa anumang text editor. Ang `MC(numero, tanong, [A,B,C,D], 'letra ng sagot')` ay para sa Pink at Purple. Ang `SIT(numero, tanong, 'GDP' o 'GNP')` ay para sa Situation cards. Ang Bonus at Minus cards ay nasa `CARDS` sa dulo ng file.

## Mga tampok
- Orihinal na 27 tiles, 8 special tiles, START at FINISH, sa orihinal na zigzag na daan at kulay.
- Apat na token mula sa mga larawan ninyo, bawat isa may kulay at numero ng pangkat.
- Dalawang dice (1–3), may animation, at may proteksyon laban sa double-click.
- 36 na tanong (12 Pink, 12 Purple, 12 Situation) at 10 Bonus/Minus cards, na random at walang uulit hangga't hindi pa naubos.
- 5 segundong talakayan na may nakikitang countdown, kumpirmasyon ng sagot, at feedback.
- Kontrol ng guro: oras (simulan, pause, ituloy, i-reset), pause ng laro, susunod na turn, tapusin, restart (may kumpirmasyon), at pagtingin sa puntos at posisyon.
- Resulta na may ranking, panalo, at tabla na puwedeng lutasin ng guro.
- Naka-save sa localStorage; may Ipagpatuloy o Bagong Laro kapag na-refresh. Tunog at animasyon na puwedeng patayin.

## Mga limitasyon
- Isang device ang nagpapatakbo ng laro; hindi nagkakasabay ang mga device ng bawat pangkat.
- Ang mga tunog ay gawa sa WebAudio (walang sound file) kaya simple ang tunog.
- Ang board ay muling ginuhit gamit ang code; hindi eksakto ang mga ilustrasyon sa orihinal.
- Ang mga token ay nakuha sa PDF kaya maliit ang resolusyon. Kung may mas malinaw na PNG, palitan lang ang mga file sa `assets/` (parehong pangalan).
- Ang talakayan ay humihinto kapag naka-pause ang laro o oras.
