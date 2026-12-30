/* ================= Birthday Carols Radio =================
   Shared by radio.html (Kids Station) and adult/radio.html (Grown-Ups Station).

   OWNER SETUP. The radio plays a 30-second preview clip of each song through
   its own audio player, so a song starts by itself the moment the dial stops.
   The clips are Apple Music previews; each one must keep its "Apple Music"
   link beside it. RADIO_CLIPS has one line per song: "Song title|Artist"
   exactly as written in the SONGS list further down, then the Apple track
   number, the clip address and the Apple Music page. The page refreshes the
   clip addresses from the track numbers each visit. A song without a line
   (and without a music-box tune) is left off the dial. Kids Station clips
   must be clean versions.

   The one exception is our own song (genre "ours"): it leads every station and
   plays the site's theme file, so it has no RADIO_CLIPS line and no outside link.

   RADIO_TRACKS holds Spotify track IDs. They only add an "Open in Spotify"
   link for the full song. */
var RADIO_CLIPS = {
  "Es el Dia de Tu Cumpleaños|Nina Storey & Zihua Girls": [303434416,"https://audio-ssl.itunes.apple.com/itunes-assets/Music/d3/d4/c3/mzm.vtzfausq.aac.p.m4a","https://music.apple.com/us/album/es-el-dia-de-tu-cumplea%C3%B1os/303434411?i=303434416"],
  "Cumpleaños Feliz|The Countdown Kids": [1584622302,"https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/c2/14/72/c21472dd-2260-27ad-3166-456083d8bff8/mzaf_15306666548993878806.plus.aac.p.m4a","https://music.apple.com/us/album/cumplea%C3%B1os-feliz/1584622265?i=1584622302"],
  "Happy Birthday to You|Patty & Mildred J. Hill": [6804046746, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/10/12/60/1012608a-6b7a-a18a-37ea-f2689d8f09b4/mzaf_8608534495571146583.plus.aac.p.m4a", "https://music.apple.com/us/album/happy-birthday-to-you/6804046745?i=6804046746"],
  "For He's a Jolly Good Fellow|Traditional (British/French)": [437429699, "https://audio-ssl.itunes.apple.com/itunes-assets/Music/26/97/a9/mzm.ezzddrjx.aac.p.m4a", "https://music.apple.com/us/album/for-hes-a-jolly-good-fellow/437429697?i=437429699"],
  "Las Mañanitas|Traditional (Mexican); classic recording by Pedro Infante": [390312277, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/9a/d0/da/9ad0da14-9eee-b63b-b269-e1143aaa3166/mzaf_2856076366346659080.plus.aac.p.m4a", "https://music.apple.com/us/album/las-ma%C3%B1anitas/390311932?i=390312277"],
  "Cumpleaños Feliz|Traditional (Spanish-language)": [1439535581, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/05/dc/a1/05dca144-21bb-8931-cf57-ade576197b2b/mzaf_7329588250512675546.plus.aac.p.m4a", "https://music.apple.com/us/album/cumplea%C3%B1os-fel%C3%ADz/1439535445?i=1439535581"],
  "Parabéns a Você|Bertha Celeste Homem de Mello": [1760578568, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/f1/a7/88/f1a7882e-b578-9740-1d9d-4f2ad0d0d7a8/mzaf_16151886085794303384.plus.aac.p.m4a", "https://music.apple.com/us/album/parab%C3%A9ns-a-voc%C3%AA/1760578566?i=1760578568"],
  "Lang zal ze/hij leven|Traditional (Dutch)": [1618943908, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview116/v4/7c/a2/2f/7ca22f2e-7e65-6367-5e9b-66b010bffd9e/mzaf_8318532299647970639.plus.aac.p.m4a", "https://music.apple.com/us/album/lang-zal-ze-leven/1618943903?i=1618943908"],
  "Ja, må han (hon) leva|Traditional (Swedish)": [1531255736, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview114/v4/fd/e9/d9/fde9d965-9b61-6be2-f433-4f492450b834/mzaf_10372728704032926202.plus.aac.p.m4a", "https://music.apple.com/us/album/ja-m%C3%A5-han-leva/1531255623?i=1531255736"],
  "Sto lat|Traditional (Polish)": [1739750478, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/7a/e0/60/7ae060a7-e9a8-8858-b7b9-a927e6d999cb/mzaf_8703538869884548610.plus.aac.p.m4a", "https://music.apple.com/us/album/sto-lat/1739749634?i=1739750478"],
  "Zum Geburtstag viel Glück|Traditional (German)": [464028775, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/eb/44/70/eb4470b4-dde6-83e5-ade0-ecadda258b3a/mzaf_1328258927927642345.plus.aac.p.m4a", "https://music.apple.com/us/album/zum-geburtstag-viel-gl%C3%BCck/464028329?i=464028775"],
  "Zhu Ni Shengri Kuaile|Traditional (Mandarin)": [430898746, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/99/5a/e8/995ae850-decb-efd9-a725-b98e56c8b556/mzaf_12061315229473968203.plus.aac.p.m4a", "https://music.apple.com/us/album/zhu-ni-sheng-ri-kuai-le-mandarin/430898304?i=430898746"],
  "The Unbirthday Song|Disney's Alice in Wonderland cast": [1444107960, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/4c/5f/91/4c5f9107-924d-1a7e-6461-bb09c8791654/mzaf_17603988415633780472.plus.aac.p.m4a", "https://music.apple.com/us/album/unbirthday-song/1444107214?i=1444107960"],
  "Happy Birthday, Mr. President|Marilyn Monroe": [358660634, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/68/5f/72/685f7238-c93c-e572-0c85-eaa7319afde1/mzaf_17193793824165775886.plus.aac.p.m4a", "https://music.apple.com/us/album/happy-birthday-mr-president/358658787?i=358660634"],
  "Happy Birthday|Stevie Wonder": [1440821356, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/c7/ec/49/c7ec49c2-928f-ca06-a3b8-d88ed558db1e/mzaf_7219514641896647669.plus.aac.p.m4a", "https://music.apple.com/us/album/happy-birthday/1440820988?i=1440821356"],
  "Celebration|Kool & The Gang": [1444107530, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/08/a2/0b/08a20b4a-ec07-2efc-f000-bd23db36672c/mzaf_3503892147503876458.plus.aac.p.m4a", "https://music.apple.com/us/album/celebration-single-version/1444107292?i=1444107530"],
  "Birthday|Destiny's Child": [153425987, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/c2/c2/9f/c2c29f04-438e-16d2-236f-ed7cac311182/mzaf_4489994322602883697.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday/153425563?i=153425987"],
  "Birthday Sex|Jeremih": [1444029383, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ce/f8/ae/cef8ae38-c007-8951-4997-ed80c8d57327/mzaf_6610145743011991240.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday-sex/1444029374?i=1444029383"],
  "Birthday Cake|Rihanna": [1443105586, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/1a/f0/40/1af040a2-1550-66bc-717f-5f2988552fb2/mzaf_15475642867095318049.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday-cake/1443105016?i=1443105586"],
  "Happy Birthday|Kygo feat. John Legend": [1713785281, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/17/58/e9/1758e947-10c2-9ad7-2b5e-d34b4d532502/mzaf_6152626137778764288.plus.aac.p.m4a", "https://music.apple.com/us/album/happy-birthday-feat-john-legend/1713785270?i=1713785281"],
  "Birthday|Disclosure feat. Kehlani & Syd": [1511914545, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/93/8e/0f/938e0f69-f249-2b3d-b6f1-f50019654ff4/mzaf_14764708692959200068.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday/1511913981?i=1511914545"],
  "Birthday Girl|Lizzo": [1634656143, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/4e/de/c9/4edec972-94ba-8f8a-10c2-7a3b0a4388c6/mzaf_10228260511061561466.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday-girl/1634655863?i=1634656143"],
  "In Da Club|50 Cent": [1440907550, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/6e/6a/04/6e6a0436-3bd4-1f71-02df-6bcffe76e636/mzaf_3291234595362168142.plus.aac.p.m4a", "https://music.apple.com/us/album/in-da-club/1440907378?i=1440907550"],
  "Happy Birthday|Flipsyde": [1443924033, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/7d/84/e0/7d84e072-f03e-a8a9-2b95-955cc44ff3d4/mzaf_6494846938884016646.plus.aac.p.m4a", "https://music.apple.com/us/album/happy-birthday-feat-piper/1443923699?i=1443924033"],
  "Birthday Girl|The Roots feat. Patrick Stump": [1443195844, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/04/d6/65/04d66555-062a-b4a3-d8b0-4e723386efc3/mzaf_7770460704777565044.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday-girl-feat-patrick-stump-bonus-track/1443194995?i=1443195844"],
  "Birthday|Twista": [1278502369, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/39/01/97/39019713-3511-5d11-bed1-02bd1f4f1e78/mzaf_7736410924072480602.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday/1278500572?i=1278502369"],
  "Birthday Song|2 Chainz feat. Kanye West": [1443737233, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/5c/28/9f/5c289fcd-a076-d059-b367-7e058ffbe82e/mzaf_17516031980535354725.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday-song-feat-kanye-west/1443737114?i=1443737233"],
  "Birthday|Migos": [1572352478, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/df/05/20/df052057-732e-5bdd-d409-9707b43fe2bc/mzaf_9161728019468883222.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday/1572352289?i=1572352478"],
  "Happy, Happy Birthday Baby|The Tune Weavers": [427674417, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/31/7d/20/317d2043-b1a9-ce00-c2a9-761980b3dac8/mzaf_14912392882639927872.plus.aac.p.m4a", "https://music.apple.com/us/album/happy-happy-birthday-baby-digitally-remastered/427674372?i=427674417"],
  "Sixteen Candles|The Crests": [121576959, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/7b/84/bf/7b84bfeb-33df-54d3-518e-651d6bf39e88/mzaf_13057639048965908155.plus.aac.p.m4a", "https://music.apple.com/us/album/sixteen-candles-re-recording/121577602?i=121576959"],
  "Happy Birthday Sweet Sixteen|Neil Sedaka": [255267396, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/33/09/ea/3309ea71-1057-4a65-59d6-4fde449c6f67/mzaf_8881369992242402763.plus.aac.p.m4a", "https://music.apple.com/us/album/happy-birthday-sweet-sixteen/255266755?i=255267396"],
  "It's My Party|Lesley Gore": [1444105756, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/e2/65/34/e265345e-2b06-75d2-c7a3-88c55e2fc9ea/mzaf_16833676545990694161.plus.aac.p.m4a", "https://music.apple.com/us/album/its-my-party/1444105522?i=1444105756"],
  "Birthday Morning|The Association": [140777110, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/e8/34/7d/e8347d03-7668-19a9-0847-effff5d0605a/mzaf_4772848745294815953.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday-morning/140777219?i=140777110"],
  "Birthday|The Sugarcubes": [282970875, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d3/b8/ed/d3b8ed15-acf4-adfc-3ade-4cce5ffc3b07/mzaf_6757952029962323681.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday/282970870?i=282970875"],
  "Happy Birthday|Carly Simon": [288753242, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/74/b6/e7/74b6e713-35f5-2812-acb8-8e77680097eb/mzaf_9037097597969507173.plus.aac.p.m4a", "https://music.apple.com/us/album/happy-birthday/288753148?i=288753242"],
  "Birthday Boy|Pet Shop Boys": [1244261386, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ae/1d/51/ae1d514b-29b5-633b-9a94-5cd63211d4b8/mzaf_15551896536068833212.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday-boy/1244261381?i=1244261386"],
  "It's Your Birthday|Nina Storey": [77500972, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/e5/18/62/e518628e-10c2-8151-9103-b0da6f195a30/mzaf_1212537554185962526.plus.aac.p.m4a", "https://music.apple.com/us/album/its-your-birthday/77501000?i=77500972"],
  "Hau'oli La Hanau|Alicia Bay Laurel": [120410071, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/20/0a/e8/200ae8e7-033c-930e-a5b8-b818edb698a0/mzaf_2631230809980579699.plus.aac.p.m4a", "https://music.apple.com/us/album/hauoli-la-hanau-happy-birthday/120411198?i=120410071"],
  "Happy Birthday|The Ting Tings": [1770582825, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/51/24/55/5124550b-5c41-ab49-feba-7802c3307c3b/mzaf_2263717569959181326.plus.aac.p.m4a", "https://music.apple.com/us/album/happy-birthday/1770582017?i=1770582825"],
  "Birthday Bite|Recess Monkey": [434962600, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview116/v4/e2/2a/59/e22a599a-0497-a83a-d9f4-b3a40e359a54/mzaf_14047545171712229820.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday-bite/434962564?i=434962600"],
  "Happy Birthday|The Countdown Kids": [1716579661, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/e4/0f/4c/e40f4c4f-eade-3942-0729-9b420e0b6bb5/mzaf_13128881410332901306.plus.aac.p.m4a", "https://music.apple.com/us/album/happy-birthday-to-you/1716578140?i=1716579661"],
  "B-Day Song|Madonna feat. M.I.A.": [1862324948, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/9b/ce/35/9bce35a7-a929-1279-bd9d-695412da3210/mzaf_2730833129326380181.plus.aac.p.m4a", "https://music.apple.com/us/album/b-day-song-feat-m-i-a/1862324693?i=1862324948"],
  "22|Taylor Swift": [1440935562, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/95/e7/bb/95e7bb40-f0e3-11c1-08d4-73626d8d8e94/mzaf_6190233390504127357.plus.aac.p.m4a", "https://music.apple.com/us/album/22/1440935340?i=1440935562"],
  "Birthday|Selena Gomez": [1440625014, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/91/67/44/91674478-e7b3-918e-0432-062f126ac008/mzaf_17986789051093763120.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday/1440625012?i=1440625014"],
  "Birthday|Katy Perry": [1440871467, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/92/2b/22/922b22d8-df31-1cff-d673-1a64f5b4cad8/mzaf_1483153304731986959.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday/1440871208?i=1440871467"],
  "It's My Birthday|will.i.am & Cody Wise": [1444890717, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/6e/cb/6d/6ecb6dc2-7a80-4477-a92a-1c214addae5c/mzaf_2746449235354514438.plus.aac.p.m4a", "https://music.apple.com/us/album/its-my-birthday-feat-cody-wise/1444890712?i=1444890717"],
  "Birthday Party|AJR": [1710154569, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ea/3d/30/ea3d30c8-0c92-cec2-472d-21c8ccd5e9cb/mzaf_18116673417972148458.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday-party/1710154567?i=1710154569"],
  "Yeah Ok Alright It's Your Birthday|Pomplamoose": [1495209203, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/8f/fc/94/8ffc9496-67a5-5772-46f7-861c167d5179/mzaf_15014139899468158729.plus.aac.p.m4a", "https://music.apple.com/us/album/yeah-ok-alright-its-your-birthday/1495209202?i=1495209203"],
  "Birthday|Anne-Marie": [1495360252, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/63/eb/bb/63ebbb56-10ee-8daa-5586-9d049af6dfbc/mzaf_11648324435541594584.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday/1495360251?i=1495360252"],
  "When I'm Sixty-Four|The Beatles": [1573251670, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/4c/8c/27/4c8c27f8-3781-c09b-8257-f8a3fb27f5f3/mzaf_5771080090564747435.plus.aac.p.m4a", "https://music.apple.com/us/album/when-im-sixty-four-2017-mix/1573250333?i=1573251670"],
  "Birthday|The Beatles": [1441134086, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/cc/40/76/cc4076a1-9000-808c-7079-d17a9a615ea9/mzaf_3399960243570605978.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday/1441133180?i=1441134086"],
  "The Birthday|The Idle Race": [691413860, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/26/64/0c/26640c1b-31f4-7209-89ff-fc52131c7883/mzaf_3877340544400463645.plus.aac.p.m4a", "https://music.apple.com/us/album/the-birthday/691412925?i=691413860"],
  "Birthday Special|Peter Hammill": [714563418, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/47/9e/9f/479e9f16-33d1-4060-a64d-c2ae6b62350f/mzaf_4930946371038074346.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday-special/714563307?i=714563418"],
  "Happy Birthday|Altered Images": [287792931, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/79/eb/6a/79eb6af7-2821-403f-a6d9-8218df1b1f19/mzaf_14604215030962378992.plus.aac.p.m4a", "https://music.apple.com/us/album/happy-birthday/287792819?i=287792931"],
  "Happy Birthday|“Weird Al” Yankovic": [295421228, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/4d/a7/11/4da711e8-3bf6-4d54-8650-7ace43018a7e/mzaf_8179715917867621380.plus.aac.p.m4a", "https://music.apple.com/us/album/happy-birthday-placebo-e-p-version/295421144?i=295421228"],
  "Unhappy Birthday|The Smiths": [803459999, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/23/5c/85/235c859e-f0ba-b967-4f89-2df132b22b8d/mzaf_6422395504396680759.plus.aac.p.m4a", "https://music.apple.com/us/album/unhappy-birthday/803459952?i=803459999"],
  "Happy Birthday|Concrete Blonde": [1443412024, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/01/c0/59/01c05922-6d87-72af-d204-d9c688a11b34/mzaf_5983622432480814513.plus.aac.p.m4a", "https://music.apple.com/us/album/happy-birthday/1443411946?i=1443412024"],
  "Happy Birthday|New Kids on the Block": [157282054, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/09/86/87/098687e3-eff8-384e-6702-73d89734d0cc/mzaf_13457580080893815068.plus.aac.p.m4a", "https://music.apple.com/us/album/happy-birthday/157281688?i=157282054"],
  "Birthday Boy|Ween": [162562738, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/33/f2/aa/33f2aa3c-010c-9e83-4475-47e74d9672b0/mzaf_7382409523736148878.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday-boy/162562276?i=162562738"],
  "Birthday|Blur": [699689902, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/b7/11/b7/b711b75f-088c-6c5b-be56-44ecafea6109/mzaf_10212351239907811771.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday/699689006?i=699689902"],
  "Birthday|Kings of Leon": [457503093, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/cf/72/6e/cf726eda-cbb4-902a-a0c7-c50e387795ec/mzaf_384205133352961374.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday/457503067?i=457503093"],
  "Birthday Song|Frankie Cosmos": [1505810205, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/8d/eb/c2/8debc237-cb42-ad35-cdf9-debe00dc0b5d/mzaf_1643522578421024918.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday-song/1505810198?i=1505810205"],
  "Happy Birthday|Loretta Lynn": [1440796245, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/8d/25/b1/8d25b19e-060e-ad84-4d24-3ca242ae5abc/mzaf_7355078144733568804.plus.aac.p.m4a", "https://music.apple.com/us/album/happy-birthday/1440795935?i=1440796245"],
  "Birthday Song|Don McLean": [1598980553, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/af/4d/d8/af4dd866-7ab0-7a7e-e0d2-ac88a6d051b7/mzaf_10084157475598675098.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday-song/1598980384?i=1598980553"],
  "Happy Birthday Darlin'|Conway Twitty": [1445751414, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/13/81/6e/13816e9e-cbe4-31bc-8475-75a84a3b24f3/mzaf_13417258805104525568.plus.aac.p.m4a", "https://music.apple.com/us/album/happy-birthday-darlin/1445750474?i=1445751414"],
  "Happy Birthday 1975|Joni Mitchell": [1742023575, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/52/6e/ae/526eae77-1680-36e4-e685-2885f78ba9b5/mzaf_3977881492914625794.plus.aac.p.m4a", "https://music.apple.com/us/album/happy-birthday-1975-rap-2024-remaster/1742022683?i=1742023575"],
  "Happy Birthday Dear Heartache|Barbara Mandrell": [1440922085, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/b5/df/f3/b5dff3be-55f1-9a7a-49da-8faac49fb493/mzaf_17410904081791485925.plus.aac.p.m4a", "https://music.apple.com/us/album/happy-birthday-dear-heartache-single-version/1440921231?i=1440922085"],
  "Happy Birthday to Me|Cracker": [723742988, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/93/11/cb/9311cbc6-d264-f9ad-435b-309e75999f59/mzaf_14315057415165697278.plus.aac.p.m4a", "https://music.apple.com/us/album/happy-birthday-to-me/723742777?i=723742988"],
  "Older|They Might Be Giants": [635921290, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/13/5a/51/135a5165-ffe7-1fdc-dff1-5523a47cf882/mzaf_615611437929585248.plus.aac.p.m4a", "https://music.apple.com/us/album/older/635920776?i=635921290"],
  "Happy Birthday|Sufjan Stevens": [309223532, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/d1/ae/b6/d1aeb6a7-cce5-3997-253a-9dc97d39320b/mzaf_4490270865190115276.plus.aac.p.m4a", "https://music.apple.com/us/album/happy-birthday/309223445?i=309223532"],
  "Birthday|The Lumineers": [1753810935, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/b0/b6/b1/b0b6b1f7-3d30-f0a6-a638-edd73630297c/mzaf_468554316856448689.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday/1753810920?i=1753810935"],
  "Birthday|Jeon Somi": [1467846642, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/58/3e/22/583e2254-7c43-6283-28fa-d3721f98145b/mzaf_13509328443571723703.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday/1467846641?i=1467846642"],
  "Birthday|Red Velvet": [1655291572, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/70/c3/91/70c3917e-1222-4dbb-4a7b-c853f6e6189c/mzaf_10301906091066517776.plus.aac.p.m4a", "https://music.apple.com/us/album/birthday/1655291569?i=1655291572"],
  "Wie schön, dass du geboren bist|Rolf Zuckowski": [1442535677, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/5c/5b/84/5c5b840e-ba8f-569d-7721-6571bfebb94a/mzaf_2965912669576954873.plus.aac.p.m4a", "https://music.apple.com/de/album/wie-sch%C3%B6n-dass-du-geboren-bist/1442534575?i=1442535677"],
  "Ratchet Happy Birthday|Drake": [1406109898, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/37/51/9f/37519fa0-5f1b-9a19-3433-04eb0e5c4d72/mzaf_466771708763103818.plus.aac.p.m4a", "https://music.apple.com/us/album/ratchet-happy-birthday/1406109769?i=1406109898"],
  "HAPPY BIRTHDAY|back number": [1452746756, "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/45/e2/dd/45e2dd99-0329-24ec-2dc1-0ac023968f46/mzaf_16742052514676404149.plus.aac.p.m4a", "https://music.apple.com/jp/album/happy-birthday/1452746605?i=1452746756"]
};

var RADIO_TRACKS = {
  "Birthday|Anne-Marie": "5hff5RQeE84pznOt8WEWeO",
  "Happy Birthday|Stevie Wonder": "01lewSOj9ZaXplh9TpNKL4",
  "Birthday|Katy Perry": "2xLOMHjkOK8nzxJ4r6yOKR",
  "It's My Birthday|will.i.am & Cody Wise": "63Dkg4hzP6PTVspHLkQGBL",
  "Happy Birthday|Altered Images": "7G2oCOFBXTaaMa12WuDOni",
  "Birthday Sex|Jeremih": "4NpDZPwSXmL0cCTaJuVrCw",
  "Happy Birthday Sweet Sixteen|Neil Sedaka": "5ttys6S3vGWCgOpiuB5axN",
  "Birthday|The Sugarcubes": "6jgXBeSwZs1s2ri5ry9Scm",
  "Happy, Happy Birthday Baby|The Tune Weavers": "5GhntCKfQp8MoMGf0Zz29x",
  "It's My Party|Lesley Gore": "5KWkrqLnKc13HTQjOhXF5i",
  "Unhappy Birthday|The Smiths": "0LQBVQgU1NKDMigWel9fyv",
  "Birthday|Selena Gomez": "345HZXxfL8S8HkVzytD1Pw",
  "B-Day Song|Madonna feat. M.I.A.": "5ikG3xm47oLXYTmkun7uQy",
  "Birthday Song|2 Chainz feat. Kanye West": "5qkWTBmDmZjogwIvbKtJQv",
  "In Da Club|50 Cent": "4RY96Asd9IefaL3X4LOLZ8",
  "Birthday Cake|Rihanna": "4EfN6bixdOOgoLYR5C4cWo",
  "Birthday|Destiny's Child": "4z1vdwtLHxGmH69zxfazb4",
  "Birthday|Kings of Leon": "2uDXoZot9AtykYylsLHlpL",
  "Happy Birthday|Loretta Lynn": "7EAAnF7M2KmT5v7HFa3sxV",
  "Happy Birthday, Mr. President|Marilyn Monroe": "1Fk7y9wnhodbwJGcfxsPcC",
  "Birthday|Twista": "0uDVtZdA2VLumh9fDz3x3K",
  "Happy Birthday|Flipsyde": "7n1ZLmvhK03P777vNOEpMx",
  "Happy Birthday|“Weird Al” Yankovic": "2ycobpjUnnzl8xFQkyvx12",
  "Birthday|The Beatles": "1ABegtCPBMMJaMpfDyATjE",
  "Celebration|Kool & The Gang": "3K7Q9PHUWPTaknlbFPThn2",
  "Happy Birthday to You|Patty & Mildred J. Hill": "4KstW0YjGxUA6aVA4uOBY1",
  "Happy Birthday|Kygo feat. John Legend": "5SAckbSHhNJ41b3bn5XwPL",
  "Older|They Might Be Giants": "3mizoVo4P1JdTaljSuzFj8",
  "Happy Birthday|Sufjan Stevens": "5nFMezJHVckuKaGj0iHFzS",
  "Birthday Boy|Ween": "5u5gj4Gz7FyZKKijKOb8iD",
  "Birthday|Blur": "1lY1WNXur2N379331Dkoe6",
  "Birthday Song|Frankie Cosmos": "0Y6VQpeVEkUl4ckTLCrQkO",
  "22|Taylor Swift": "2ULNeSomDxVNmdDy8VxEBU",
  "When I'm Sixty-Four|The Beatles": "1NrbnHlR2BFREcyWXHIHip",
  "Birthday|Usher & Zaytoven": "3eKNhLFP3smSZTsyXFZchJ",
  "Birthday|Disclosure feat. Kehlani & Syd": "1LnEy9O3sYTeO6KiPHKGHq",
  "Birthday|Migos": "7tt5I7ztXfKzZRqyL2FCYb",
  "Ratchet Happy Birthday|Drake": "4SUwJA3eUVNHExxMPEUhQe",
  "Birthday Girl|Lizzo": "7IoLdpqB5igE13t12SKV8g",
  "The Birthday Party|The 1975": "3wFPsw1WQJevCFoKpoLyTF",
  "Birthday|Red Velvet": "4LJgBT9yo0beHlaBesCFEv",
  "Birthday|Jeon Somi": "5XcM0eD1lsWZibqJ9AUTFq",
  "Birthday|The Lumineers": "6h3gi4FRhJl9FTW10TOvop",
  "Sixteen Candles|The Crests": "1mg8DMNNAxD8Eo86wovGUl",
  "Birthday Party|AJR": "7hBRNyuEkGR4qj5nTDGTry",
  "Happy Birthday|New Kids on the Block": "6zfvGwHCF75v3TUWmQQCqK",
  "Las Mañanitas|Traditional (Mexican); classic recording by Pedro Infante": "6aIxiBSTPNZn7GSsv1ddIW",
  "The Unbirthday Song|Disney's Alice in Wonderland cast": "5t0tbaIH7RCrKODgLGJNp1",
  "Happy Birthday|The Countdown Kids": "6e8vib73wrM7ZezT3oldg9",
  "Happy Birthday|The Ting Tings": "0DSgRO8iVgAY2d2UYiSt70",
  "Cumpleaños Feliz|Traditional (Spanish-language)": "4694OsqaHuBkXiLyaAipw7",
  "Wie schön, dass du geboren bist|Rolf Zuckowski": "2Kl6yZcXGY1I8aubPaqSJl",
  "Zum Geburtstag viel Glück|Traditional (German)": "1ER00oguG8qgGluyfLjycf",
  "Sto lat|Traditional (Polish)": "3zmYWyLVt7L9td74PKZQr2",
  "Parabéns a Você|Bertha Celeste Homem de Mello": "1QmRzl5eplgYxdbx5valgB"
};

(function () {
  'use strict';
  var ES = /[?&]lang=es/.test(location.search);
  // our own song is served by this site; the address is relative to this script, so adult/radio.html finds it too
  var OURS = new URL('adult/assets/audio/' + (ES ? 'theme-es.m4a' : 'theme.m4a') + '?v=1', document.currentScript.src).href;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var L = ES ? {
    kids: 'Estación de Niños', adults: 'Estación de Grandes',
    pos: function (i, n) { return 'Canción ' + i + ' de ' + n; },
    mbPlay: '♪ Tocar la versión de cajita de música', mbStop: '■ Parar la cajita de música',
    sMb: 'La radio guarda esta melodía en su cajita de música.',
    sMbOn: 'Sonando en la cajita de música de la radio.',
    sTuning: 'Sintonizando…', sAir: 'Al aire: ',
    sTap: 'Toca el botón de play para empezar.',
    clipNote: 'Adelanto de 30 segundos. Canción completa:', ourNote: 'Adelanto de 1:05. La canción completa aún no ha salido.', send: 'Enviar esta canción', aPlay: 'Reproducir', aPause: 'Pausar',
    listH: { kids: 'Canciones de la Estación de Niños', adults: 'Canciones de la Estación de Grandes' },
    listCount: function (n) { return n + ' canciones'; }, listHint: 'Toca una canción y la radio la sintoniza.',
    listOff: 'aún no está en el dial', moreLang: 'Ver la radio en inglés',
    moreKids: 'Los clásicos para cantar y las canciones para toda la familia están en la Estación de Niños',
    vol: function (v) { return 'Volumen ' + v + ' de 10'; },
    centuries: { '18th C.': 's. XVIII', '19th C.': 's. XIX', '20th C.': 's. XX' }
  } : {
    kids: 'Kids Station', adults: 'Grown-Ups Station',
    pos: function (i, n) { return 'Song ' + i + ' of ' + n; },
    mbPlay: '♪ Play the music-box version', mbStop: '■ Stop the music box',
    sMb: 'The radio keeps this tune in its music box.',
    sMbOn: 'Playing on the radio’s music box.',
    sTuning: 'Tuning in…', sAir: 'On air: ',
    sTap: 'Tap the play button to start.',
    clipNote: '30-second preview. Full song:', ourNote: '52-second preview. The full song isn’t out yet.', send: 'Send this song', aPlay: 'Play', aPause: 'Pause',
    listH: { kids: 'Songs on the Kids Station', adults: 'Songs on the Grown-Ups Station' },
    listCount: function (n) { return n + ' songs'; }, listHint: 'Tap a song and the radio tunes to it.',
    listOff: 'not on the dial yet', moreLang: 'Songs in Spanish play on the radio en español',
    moreKids: 'The sing-along classics and family songs are on the Kids Station',
    vol: function (v) { return 'Volume ' + v + ' of 10'; },
    centuries: {}
  };

  /* genre: color, short name (knob), full name per band, blurb per band */
  var GENRES = {
    ours:    { c: '#FF6F91', s: ['Our song', 'Nuestra canción'],
               all: [['Our Song', 'Ours goes first. Play it, then send it to somebody with a birthday.'],
                     ['Nuestra canción', 'La nuestra va primero. Escúchala y envíasela a alguien que cumpla años.']] },
    trad:    { c: '#FFC93C', s: ['Classics', 'Clásicos'],
               kids:   [['Classic Birthday Sing-Alongs', 'The songs every kid knows, plus versions from around the world.'],
                        ['Clásicos para cantar en el cumpleaños', 'Las canciones que todo niño conoce, más versiones de todo el mundo.']],
               adults: [['Traditional Anthems & Cultural Classics', 'The standards sung at family gatherings and parties worldwide.'],
                        ['Himnos tradicionales y clásicos del mundo', 'Los clásicos que se cantan en reuniones familiares y fiestas de todo el mundo.']] },
    made:    { c: '#7EE0B5', s: ['For Kids', 'Para niños'],
               all: [['Made for Kids', 'Birthday songs written for kids by children’s and family artists.'],
                     ['Hechas para niños', 'Canciones de cumpleaños escritas para niños por artistas infantiles y familiares.']] },
    soul:    { c: '#B794F6', s: ['Soul & Funk', 'Soul y funk'],
               all: [['Soul, R&B, Funk & Disco', 'Groove-driven celebration anthems that anchor birthday playlists, DJ sets, and milestone parties.'],
                     ['Soul, R&B, funk y disco', 'Himnos de celebración con mucho ritmo, la base de las listas de cumpleaños, los sets de DJ y las grandes fiestas.']] },
    hip:     { c: '#FF9F45', s: ['Hip-Hop', 'Hip-hop'],
               all: [['Hip-Hop & Rap', 'Club bangers, celebratory flexes, and reflective verses about making it another year.'],
                     ['Hip-hop y rap', 'Temazos de club, alardes de celebración y versos que reflexionan sobre llegar a un año más.']] },
    pop:     { c: '#FF7EB6', s: ['Pop', 'Pop'],
               all: [['Pop & Dance', 'Radio hits, teen-pop classics, and dance tracks built for birthday festivities.'],
                     ['Pop y dance', 'Éxitos de la radio, clásicos del pop juvenil y temas bailables hechos para festejar.']] },
    rock:    { c: '#6EC8FF', s: ['Rock', 'Rock'],
               all: [['Rock, Punk, Indie & Alternative', 'Guitar anthems, ironic celebrations, and coming-of-age reflections.'],
                     ['Rock, punk, indie y alternativo', 'Himnos de guitarra, celebraciones irónicas y reflexiones sobre crecer.']] },
    country: { c: '#E8B77A', s: ['Country', 'Country'],
               all: [['Country, Folk & Americana', 'Storytelling, honky-tonk toasts, and acoustic reflections on getting older.'],
                     ['Country, folk y americana', 'Historias, brindis de cantina y reflexiones acústicas sobre cumplir años.']] },
    global:  { c: '#5FE0D0', s: ['Global', 'Global'],
               all: [['K-Pop, J-Pop & Global', 'Modern international releases that show up on birthday playlists across Asia.'],
                     ['K-pop, J-pop y el mundo', 'Estrenos internacionales recientes que suenan en las listas de cumpleaños de toda Asia.']] }
  };
  var ORDER = {
    kids:   ['ours', 'trad', 'made', 'soul', 'pop', 'rock', 'country', 'global'],
    adults: ['ours', 'trad', 'soul', 'hip', 'pop', 'rock', 'country', 'global']
  };

  /* Songs, from the two station playlists.
     [title, artist, year, grown-ups genre, kids genre, note EN, note ES, extras]
     A null genre means the song is not on that station. Order inside a genre
     is the playlist order. extras: ae = artist in Spanish, q = Spotify search
     words, mb = tune held in the built-in music box, es = sung in Spanish
     (those play on the Spanish radio only, ?lang=es). */
  var T_ES = 'Tradicional';
  var SONGS = [
    ["Glad You Were Born Today", "Starry & the Birthday Crasherz", "—", "ours", "ours", "A birthday song from the whole crew, for the person whose day it is.", "Una canción de cumpleaños de toda la tripulación, para quien cumple años hoy.", { ours: 1 }],

    ["Happy Birthday to You", "Patty & Mildred J. Hill", "1893", "trad", "trad", "Originally “Good Morning to All”. Dozens of versions exist, from kids’ sing-alongs to jazz.", "Nació como «Good Morning to All». Existen decenas de versiones, desde infantiles hasta jazz.", { mb: 'hbd', q: "Happy Birthday to You song" }],
    ["For He's a Jolly Good Fellow", "Traditional (British/French)", "18th C.", "trad", "trad", "Tune from the French “Marlbrough s'en va-t-en guerre”; a common British and Commonwealth toast.", "La melodía viene de la francesa «Marlbrough s'en va-t-en guerre»; es un brindis muy común en el Reino Unido y la Commonwealth.", { mb: 'jolly', ae: T_ES + " (británica/francesa)", q: "For He's a Jolly Good Fellow song" }],
    ["Las Mañanitas", "Traditional (Mexican); classic recording by Pedro Infante", "19th C.", "trad", "trad", "Mexican dawn serenade, sung before the cake is cut. Vicente Fernández's version is also popular.", "Serenata mexicana al amanecer; se canta antes de partir el pastel. La versión de Vicente Fernández también es muy querida.", { es: 1, ae: T_ES + " (mexicana); grabación clásica de Pedro Infante", q: "Las Mañanitas Pedro Infante" }],
    ["Cumpleaños Feliz", "Traditional (Spanish-language)", "20th C.", "trad", "trad", "Standard Spanish birthday song across Spain and Latin America.", "La canción de cumpleaños de siempre en España y América Latina.", { es: 1, ae: T_ES + " (en español)", q: "Cumpleaños Feliz canción" }],
    ["Parabéns a Você", "Bertha Celeste Homem de Mello", "1942", "trad", "trad", "Standard Portuguese birthday song in Brazil and Portugal.", "La canción de cumpleaños en portugués, en Brasil y Portugal.", { q: "Parabéns a Você música" }],
    ["Lang zal ze/hij leven", "Traditional (Dutch)", "19th C.", "trad", "trad", "Dutch song wishing the celebrant many more years.", "Canción neerlandesa que le desea muchos años más a quien cumple.", { ae: T_ES + " (neerlandesa)", q: "Lang zal ze leven verjaardagslied" }],
    ["Ja, må han (hon) leva", "Traditional (Swedish)", "18th C.", "trad", "trad", "Swedish birthday toast that ends with four cheers (“Hurra!”).", "Brindis sueco de cumpleaños que termina con cuatro vivas («¡Hurra!»).", { ae: T_ES + " (sueca)", q: "Ja må han leva" }],
    ["Sto lat", "Traditional (Polish)", "19th C.", "trad", "trad", "“A Hundred Years”; sung at birthdays and weddings.", "«Cien años»; se canta en cumpleaños y bodas.", { ae: T_ES + " (polaca)", q: "Sto lat piosenka" }],
    ["Zum Geburtstag viel Glück", "Traditional (German)", "20th C.", "trad", "trad", "Standard German birthday song.", "La canción de cumpleaños de siempre en alemán.", { ae: T_ES + " (alemana)", q: "Zum Geburtstag viel Glück Lied" }],
    ["Wie schön, dass du geboren bist", "Rolf Zuckowski", "1981", "trad", "trad", "Germany's modern birthday favorite.", "La favorita moderna de los cumpleaños en Alemania."],
    ["Saeng-il Chukhahamnida", "Traditional (Korean)", "20th C.", "trad", "trad", "Standard Korean birthday song.", "La canción de cumpleaños de siempre en coreano.", { ae: T_ES + " (coreana)", q: "Saeng-il Chukhahamnida Korean birthday song" }],
    ["Zhu Ni Shengri Kuaile", "Traditional (Mandarin)", "20th C.", "trad", "trad", "Standard Mandarin birthday song.", "La canción de cumpleaños de siempre en mandarín.", { ae: T_ES + " (mandarín)", q: "Zhu Ni Shengri Kuaile Mandarin birthday song" }],
    ["The Unbirthday Song", "Disney's Alice in Wonderland cast", "1951", null, "trad", "“A Very Merry Unbirthday to You” from the Mad Tea Party scene; great for little kids.", "«Feliz, feliz no cumpleaños», de la escena de la merienda de locos; ideal para los más pequeños.", { ae: "Elenco de Alicia en el País de las Maravillas, de Disney", q: "The Unbirthday Song Alice in Wonderland" }],
    ["Happy Birthday, Mr. President", "Marilyn Monroe", "1962", "trad", null, "Her famous performance at Madison Square Garden for JFK's 45th birthday.", "Su famosa actuación en el Madison Square Garden por los 45 años de JFK."],

    ["Happy Birthday", "Stevie Wonder", "1980", "soul", "soul", "From Hotter than July; written to campaign for Martin Luther King Jr. Day as a national holiday. The Black-family birthday standard.", "De Hotter than July; escrita para pedir que el Día de Martin Luther King Jr. fuera feriado nacional. El clásico de cumpleaños de las familias afroamericanas."],
    ["Celebration", "Kool & The Gang", "1980", "soul", "soul", "Universal party staple from Celebrate!, played at birthdays and milestones worldwide.", "Infaltable en cualquier fiesta, del álbum Celebrate!; suena en cumpleaños y celebraciones de todo el mundo."],
    ["Birthday", "Destiny's Child", "1998", "soul", null, "Slow jam from the group's self-titled debut album.", "Balada lenta del álbum debut homónimo del grupo."],
    ["Birthday Sex", "Jeremih", "2009", "soul", null, "Breakout R&B hit from his self-titled debut album.", "Su gran éxito de R&B, del álbum debut homónimo."],
    ["Birthday Cake", "Rihanna", "2011", "soul", null, "Hard-hitting electro-R&B club track from Talk That Talk.", "Tema electro-R&B de club, bien potente, de Talk That Talk."],
    ["Happy Birthday", "Kygo feat. John Legend", "2016", "soul", "soul", "Tropical house and soul ballad from Kygo's debut album Cloud Nine.", "Balada de tropical house y soul del álbum debut de Kygo, Cloud Nine."],
    ["Birthday", "Usher & Zaytoven", "2018", "soul", null, "From their joint EP A; Atlanta trap-soul birthday cut.", "Del EP conjunto A; trap-soul de Atlanta para cumpleaños."],
    ["Birthday", "Disclosure feat. Kehlani & Syd", "2020", "soul", null, "Smooth UK garage and R&B collaboration from Disclosure's album Energy.", "Colaboración suave de UK garage y R&B del álbum Energy, de Disclosure."],
    ["Birthday Girl", "Lizzo", "2022", "soul", null, "Party track from Special (explicit lyrics).", "Tema de fiesta de Special (letra explícita)."],

    ["In Da Club", "50 Cent", "2003", "hip", null, "“Go shawty, it's your birthday”; Dr. Dre production from Get Rich or Die Tryin'; nine weeks at No. 1.", "«Go shawty, it's your birthday»; producción de Dr. Dre de Get Rich or Die Tryin'; nueve semanas en el n.º 1."],
    ["Happy Birthday", "Flipsyde", "2005", "hip", null, "Introspective track sampling t.A.T.u.'s “Gomenasai”, from We the People.", "Tema introspectivo con un sample de «Gomenasai», de t.A.T.u.; del álbum We the People."],
    ["Birthday Girl", "The Roots feat. Patrick Stump", "2008", "hip", null, "Pulled from Rising Down as too poppy; released as a single and bonus track.", "Quedó fuera de Rising Down por ser demasiado pop; salió como sencillo y tema extra."],
    ["Birthday", "Twista", "2009", "hip", null, "Chicago rapid-fire track that shouts out every zodiac sign.", "Rap veloz de Chicago que saluda a todos los signos del zodiaco."],
    ["Birthday Song", "2 Chainz feat. Kanye West", "2012", "hip", null, "Club anthem from Based on a T.R.U. Story.", "Himno de club de Based on a T.R.U. Story."],
    ["Happy Birthday", "Mac Miller", "2014", "hip", null, "Dark-humored, introspective track from the mixtape Faces.", "Tema introspectivo y de humor negro del mixtape Faces."],
    ["Ratchet Happy Birthday", "Drake", "2018", "hip", null, "Playful birthday dedication from the double album Scorpion.", "Dedicatoria de cumpleaños juguetona del álbum doble Scorpion."],
    ["Birthday", "Migos", "2021", "hip", null, "Celebratory trap cut from Culture III.", "Trap de celebración de Culture III."],

    ["Happy, Happy Birthday Baby", "The Tune Weavers", "1957", "pop", null, "Doo-wop ballad and the group's only hit; Top 5 on the Hot 100.", "Balada doo-wop y el único éxito del grupo; Top 5 del Hot 100."],
    ["Sixteen Candles", "The Crests", "1958", "pop", "pop", "Doo-wop ballad whose title was later borrowed by John Hughes's 1984 film.", "Balada doo-wop cuyo título tomó prestado la película de John Hughes de 1984."],
    ["Happy Birthday Sweet Sixteen", "Neil Sedaka", "1961", "pop", "pop", "Brill Building pop classic about a milestone sixteenth.", "Clásico pop del Brill Building sobre unos dieciséis muy especiales."],
    ["It's My Party", "Lesley Gore", "1963", "pop", "pop", "Teen-pop heartbreak hit produced by Quincy Jones.", "Éxito de desamor adolescente producido por Quincy Jones."],
    ["Birthday Morning", "The Association", "1968", "pop", null, "Sunshine-pop track from the album Birthday.", "Sunshine pop del álbum Birthday."],
    ["Birthday", "The Sugarcubes", "1987", "pop", null, "Art-pop breakthrough that introduced Björk's voice to the world.", "El art-pop que le presentó al mundo la voz de Björk."],
    ["Happy Birthday", "Carly Simon", "1990", "pop", null, "From Have You Seen Me Lately.", "De Have You Seen Me Lately."],
    ["Birthday Boy", "Pet Shop Boys", "2002", "pop", null, "Reflective synth-pop track from Release.", "Synth-pop reflexivo de Release."],
    ["Es el Dia de Tu Cumpleaños", "Nina Storey & Zihua Girls", "2008", null, "made", "The Spanish version of “It’s Your Birthday”, the title song of her birthday album.", "La versión en español de «It’s Your Birthday», la canción que da título a su álbum de cumpleaños.", { es: 1 }],
    ["Cumpleaños Feliz", "The Countdown Kids", "—", null, "made", "Spanish sing-along version from the kids’ music group.", "Versión en español para cantar, del grupo de música infantil.", { es: 1 }],
    ["It's Your Birthday", "Nina Storey", "2004", null, "made", "Title song of her birthday album; she also made a Spanish version, Es El Dia De Tu Cumpleaños (2008).", "La canción que da título a su álbum de cumpleaños; también grabó una versión en español, Es El Dia De Tu Cumpleaños (2008)."],
    ["Hau'oli La Hanau", "Alicia Bay Laurel", "2001", null, "made", "Hawaiian birthday song on ukulele, from Living in Hawaii Style.", "Canción hawaiana de cumpleaños con ukelele, de Living in Hawaii Style."],
    ["Happy Birthday", "The Ting Tings", "2008", "pop", "made", "Cover of the Altered Images hit, recorded for Yo Gabba Gabba!", "Versión del éxito de Altered Images, grabada para Yo Gabba Gabba!"],
    ["Birthday Bite", "Recess Monkey", "—", null, "made", "Kindie-rock party song from Tabby Road.", "Rock para niños, bien fiestero, de Tabby Road."],
    ["Happy Birthday", "The Countdown Kids", "—", null, "made", "Sing-along version from the kids' music group; they also have a Spanish “Cumpleaños Feliz”.", "Versión para cantar del grupo de música infantil; también tienen un «Cumpleaños Feliz» en español."],
    ["B-Day Song", "Madonna feat. M.I.A.", "2012", "pop", null, "Bubblegum party track from MDNA.", "Tema fiestero y pegajoso de MDNA."],
    ["22", "Taylor Swift", "2012", "pop", "pop", "Anthem about turning 22 with friends, from Red.", "Himno sobre cumplir 22 entre amigas, de Red."],
    ["Birthday", "Selena Gomez", "2013", "pop", null, "Electropop opener from Stars Dance.", "El electropop que abre Stars Dance."],
    ["Birthday", "Katy Perry", "2013", "pop", null, "Disco-infused single from Prism (released as a single in 2014).", "Sencillo con aires disco de Prism (salió como sencillo en 2014)."],
    ["It's My Birthday", "will.i.am & Cody Wise", "2014", "pop", "pop", "UK No. 1 dance-pop single.", "Sencillo dance-pop que fue n.º 1 en el Reino Unido."],
    ["Birthday Party", "AJR", "2019", "pop", "pop", "Clarinet-driven alt-pop track from Neotheater.", "Alt-pop a puro clarinete, de Neotheater."],
    ["Yeah Ok Alright It's Your Birthday", "Pomplamoose", "2019", "pop", null, "Playful indie-pop birthday song.", "Canción de cumpleaños indie-pop y juguetona."],
    ["Birthday", "Anne-Marie", "2020", "pop", null, "Upbeat self-love anthem, later included on Therapy.", "Himno animado de amor propio, incluido después en Therapy."],

    ["When I'm Sixty-Four", "The Beatles", "1967", "rock", "rock", "Music-hall track from Sgt. Pepper's about growing old.", "Tema de music hall de Sgt. Pepper's sobre hacerse mayor."],
    ["Birthday", "The Beatles", "1968", "rock", "rock", "Hard-rocking staple from the White Album, written in the studio during the session.", "Rock potente del Álbum Blanco, escrito en el estudio durante la sesión."],
    ["The Birthday", "The Idle Race", "1968", "rock", null, "Psychedelic pop from The Birthday Party, Jeff Lynne's pre-ELO band.", "Pop psicodélico de The Birthday Party, la banda de Jeff Lynne antes de ELO."],
    ["Birthday Special", "Peter Hammill", "1975", "rock", null, "Prog-punk celebration from Nadir's Big Chance.", "Celebración prog-punk de Nadir's Big Chance."],
    ["Happy Birthday", "Altered Images", "1981", "rock", "rock", "UK No. 2 new wave classic produced by Martin Rushent.", "Clásico new wave, n.º 2 en el Reino Unido, producido por Martin Rushent."],
    ["Happy Birthday", "“Weird Al” Yankovic", "1983", "rock", null, "Darkly comic punk-polka from his self-titled debut.", "Punk-polka de humor negro de su debut homónimo.", { q: "Happy Birthday Weird Al Yankovic" }],
    ["Unhappy Birthday", "The Smiths", "1987", "rock", null, "Sardonic track from Strangeways, Here We Come.", "Tema sardónico de Strangeways, Here We Come."],
    ["Happy Birthday", "Concrete Blonde", "1989", "rock", null, "Alternative rock track from Free.", "Rock alternativo de Free."],
    ["Happy Birthday", "New Kids on the Block", "1990", "rock", "rock", "Pop-rock ballad from Step by Step.", "Balada pop-rock de Step by Step."],
    ["Birthday Boy", "Ween", "1990", "rock", null, "Lo-fi cult favorite from GodWeenSatan: The Oneness.", "Favorita de culto lo-fi de GodWeenSatan: The Oneness."],
    ["Birthday", "Blur", "1991", "rock", null, "Dreamy, melancholic track from debut album Leisure.", "Tema soñador y melancólico del álbum debut Leisure."],
    ["Happy Birthday, Mr. Burns", "Ramones", "1993", "rock", null, "Punk take on the classic from The Simpsons (“Rosebud”); on the 1999 soundtrack Go Simpsonic with The Simpsons.", "Versión punk del clásico, de Los Simpson («Rosebud»); está en la banda sonora de 1999 Go Simpsonic with The Simpsons."],
    ["Birthday", "Kings of Leon", "2010", "rock", null, "Southern-tinged arena rock from Come Around Sundown.", "Rock de estadio con aire sureño, de Come Around Sundown."],
    ["The Birthday Party", "The 1975", "2020", "rock", null, "Country-tinged single from Notes on a Conditional Form (some strong language).", "Sencillo con toques country de Notes on a Conditional Form (algo de lenguaje fuerte)."],
    ["Birthday Song", "Frankie Cosmos", "—", "rock", null, "Lo-fi indie-pop track.", "Indie-pop lo-fi."],

    ["Happy Birthday", "Loretta Lynn", "1964", "country", null, "Classic country single about a lonely birthday.", "Sencillo country clásico sobre un cumpleaños solitario."],
    ["Birthday Song", "Don McLean", "1972", "country", null, "Gentle folk ballad from his self-titled third album.", "Balada folk suave de su tercer álbum, homónimo."],
    ["Happy Birthday Darlin'", "Conway Twitty", "1979", "country", null, "No. 1 country ballad.", "Balada country que llegó al n.º 1."],
    ["Happy Birthday 1975", "Joni Mitchell", "1979", "country", null, "Short spoken/sung recording that opens Mingus.", "Grabación breve, hablada y cantada, que abre Mingus."],
    ["Happy Birthday Dear Heartache", "Barbara Mandrell", "1984", "country", null, "Country heartbreak hit marking the anniversary of a breakup.", "Éxito country de desamor por el aniversario de una ruptura."],
    ["Happy Birthday to Me", "Cracker", "1992", "country", null, "Alt-country/roots-rock track from their self-titled debut.", "Alt-country y roots rock de su debut homónimo."],
    ["Older", "They Might Be Giants", "1999", "country", "country", "Witty reminder that you're older than you've ever been.", "Recordatorio ingenioso de que nunca has sido tan mayor como ahora."],
    ["Happy Birthday", "Sufjan Stevens", "1999", "country", null, "Early, emotionally heavy track from A Sun Came.", "Tema temprano y muy emotivo de A Sun Came."],
    ["Birthday", "The Lumineers", "2022", "country", null, "Stripped-back folk-rock track from Brightside.", "Folk-rock sin adornos de Brightside."],

    ["HAPPY BIRTHDAY", "back number", "2019", "global", null, "Japan: 20th single, theme for the TBS drama Hajimete Koi o Shita Hi ni Yomu Hanashi; passed 100M streams.", "Japón: su 20.º sencillo, tema del drama de TBS Hajimete Koi o Shita Hi ni Yomu Hanashi; superó los 100 millones de reproducciones."],
    ["Birthday", "Jeon Somi", "2019", "global", "global", "South Korea: debut solo single, energetic hip-hop/dance-pop.", "Corea del Sur: su sencillo debut en solitario, hip-hop y dance-pop con mucha energía."],
    ["Birthday", "Red Velvet", "2022", "global", "global", "South Korea: title track of The ReVe Festival 2022 - Birthday.", "Corea del Sur: tema principal de The ReVe Festival 2022 - Birthday."]
  ];

  /* Music box: two public-domain tunes the radio can play by itself.
     [note, length in beats]; beat = seconds per beat. */
  var TUNES = {
    hbd: { beat: .46, notes: [
      ['D4', .75], ['D4', .25], ['E4', 1], ['D4', 1], ['G4', 1], ['F#4', 2],
      ['D4', .75], ['D4', .25], ['E4', 1], ['D4', 1], ['A4', 1], ['G4', 2],
      ['D4', .75], ['D4', .25], ['D5', 1], ['B4', 1], ['G4', 1], ['F#4', 1], ['E4', 2],
      ['C5', .75], ['C5', .25], ['B4', 1], ['G4', 1], ['A4', 1], ['G4', 3]] },
    jolly: { beat: .2, notes: [
      ['G4', 1],
      ['E4', 2], ['E4', 1], ['E4', 1], ['D4', 1], ['E4', 1], ['F4', 3], ['E4', 2], ['E4', 1],
      ['D4', 2], ['D4', 1], ['D4', 1], ['C4', 1], ['D4', 1], ['E4', 3], ['C4', 2], ['D4', 1],
      ['E4', 2], ['E4', 1], ['E4', 1], ['D4', 1], ['E4', 1], ['F4', 3], ['A4', 4], ['A4', 1],
      ['G4', 1], ['A4', 1], ['G4', 1], ['F4', 2], ['D4', 1], ['C4', 4]] }
  };

  function $(id) { return document.getElementById(id); }
  var root = document.documentElement, radio = $('radio');
  /* One radio per site: the page says which station it is with
     <html data-band="kids"> (radio.html) or "adults" (adult/radio.html). */
  var S = { band: root.getAttribute('data-band') === 'adults' ? 'adults' : 'kids', idx: 0, power: false, vol: .7 };
  var list = [], all = [], genreIdx = [];      // list: songs on the dial; all: every song on this station
  var pick = function (pair) { return pair[ES ? 1 : 0]; };

  function gInfo(g, band) { var G = GENRES[g]; return pick(G[band] || G.all); }

  function isEs(r) { return !!(r[7] && r[7].es); }
  function buildList(band) {
    var out = [];
    ORDER[band].forEach(function (g, gi) {
      // songs sung in Spanish live on the Spanish radio only, where they lead their genre
      var rows = SONGS.filter(function (r) { return r[band === 'kids' ? 4 : 3] === g && (ES || !isEs(r)); });
      // no song plays on both stations (owner's direction): a song on the kids' playlist stays off the grown-ups' dial
      if (band === 'adults') rows = rows.filter(function (r) { return !r[4] || r[4] === 'ours'; });
      if (ES) rows = rows.filter(isEs).concat(rows.filter(function (r) { return !isEs(r); }));
      rows.forEach(function (r) {
        var x = r[7] || {}, c = RADIO_CLIPS[r[0] + '|' + r[1]];
        // like a real dial, only songs with a signal (a clip or a music-box tune) get a spot: off = none yet
        out.push({ t: r[0], a: (ES && x.ae) || r[1], y: L.centuries[r[2]] || r[2], g: g, gi: gi,
                   n: ES ? r[6] : r[5], mb: x.mb || null, q: x.q || (r[0] + ' ' + r[1]),
                   sp: RADIO_TRACKS[r[0] + '|' + r[1]] || null, off: !c && !x.mb && !x.ours, ours: !!x.ours,
                   cid: c ? c[0] : 0, clip: x.ours ? OURS : c ? c[1] : null, view: c ? c[2] : null });
      });
    });
    return out;
  }

  /* ---------- rendering ---------- */
  function renderScale() {
    var n = list.length, segs = $('segs'), start = 0;
    segs.textContent = '';
    genreIdx = [];
    ORDER[S.band].forEach(function (g) {
      var c = list.filter(function (s) { return s.g === g; }).length;
      genreIdx.push(start);
      var a = Math.max(0, (start - .5) / (n - 1)), b = Math.min(1, (start + c - .5) / (n - 1));
      var el = document.createElement('i');
      el.style.left = (a * 100) + '%'; el.style.width = ((b - a) * 100) + '%'; el.style.background = GENRES[g].c;
      segs.appendChild(el);
      start += c;
    });
    $('ticks').style.setProperty('--n', n);
    $('kTune').setAttribute('aria-valuemax', n);
  }

  function update() {
    var s = list[S.idx], n = list.length;
    $('bandName').textContent = L[S.band];
    $('freq').textContent = s.f;
    $('dTitle').textContent = gInfo(s.g, S.band)[0];
    $('dArtist').textContent = L.pos(S.idx + 1, n);
    $('needle').style.setProperty('--p', S.idx / (n - 1));
    var kt = $('kTune');
    kt.style.setProperty('--rot', (S.idx * 18 + tuneAcc) + 'deg');
    kt.setAttribute('aria-valuenow', S.idx + 1);
    kt.setAttribute('aria-valuetext', s.f + ' FM: ' + s.t + ', ' + s.a);
    $('tuneRead').textContent = s.f + ' FM';
    gSelect.value = String(s.gi);
    gLamp.style.setProperty('--c', GENRES[s.g].c);

    $('nowTitle').textContent = s.t;
    $('nowBy').textContent = s.a + (s.y && s.y !== '—' ? ' · ' + s.y : '');
    $('nowNote').textContent = s.n;
    $('amLink').href = s.view || 'https://music.apple.com/';
    $('amLink').hidden = s.ours;
    $('clipNote').textContent = s.ours ? L.ourNote : L.clipNote;
    $('clipLinks').classList.toggle('tv__links--ours', s.ours);
    $('sendBtn').hidden = !s.ours;
    var sl = $('spLink'); sl.hidden = !s.sp;
    if (s.sp) sl.href = 'https://open.spotify.com/track/' + s.sp;
    songRows.forEach(function (b, i) {
      b.classList.toggle('is-on', i === S.idx);
      if (i === S.idx) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    if (!reduce) { var so = $('nowSong'); so.classList.remove('pop'); void so.offsetWidth; so.classList.add('pop'); }
    status();
  }

  function status() {
    var s = list[S.idx], mb = $('mbBtn'), on = !!(s.clip && S.power);
    mb.hidden = !!s.clip || !s.mb;
    mb.textContent = mbOn ? L.mbStop : L.mbPlay;
    $('screen').hidden = !on;
    $('clipLinks').hidden = !on;
    var cb = $('clipBtn');
    cb.textContent = Y.playing ? '❚❚' : '▶';
    cb.setAttribute('aria-label', Y.playing ? L.aPause : L.aPlay);
    var txt = '';
    if (!S.power) txt = '';
    else if (mbOn) txt = L.sMbOn;
    else if (s.clip) txt = Y.playing ? '' : (Y.blocked ? L.sTap : '');
    else if (s.mb) txt = L.sMb;
    $('nowStatus').textContent = txt;
    radio.setAttribute('data-onair', (S.power && (mbOn || Y.playing)) ? 'yes' : 'no');
  }

  /* ---------- sound: static + music box ---------- */
  var AC = null, master = null, noiseGain = null, analyser = null, buf = null;
  var mbOn = false, mbBus = null, mbTimer = 0;
  function audio() {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return AC; }
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    AC = new C();
    master = AC.createGain(); master.gain.value = S.vol;
    analyser = AC.createAnalyser(); analyser.fftSize = 256; buf = new Uint8Array(analyser.fftSize);
    master.connect(analyser); analyser.connect(AC.destination);
    var len = Math.floor(AC.sampleRate * 1.5), nb = AC.createBuffer(1, len, AC.sampleRate), d = nb.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var src = AC.createBufferSource(); src.buffer = nb; src.loop = true;
    var bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = .6;
    noiseGain = AC.createGain(); noiseGain.gain.value = 0;
    src.connect(bp); bp.connect(noiseGain); noiseGain.connect(master); src.start();
    return AC;
  }
  function staticBurst(len) {
    if (!S.power || !audio()) return;
    var t = AC.currentTime, g = noiseGain.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(.2, t);
    g.exponentialRampToValueAtTime(.0008, t + (len || .42)); g.setValueAtTime(0, t + (len || .42) + .02);
  }
  function noteHz(n) {
    var m = /^([A-G])(#?)(\d)$/.exec(n);
    var semi = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12 - 9;
    return 440 * Math.pow(2, semi / 12);
  }
  function stopTune() {
    clearTimeout(mbTimer);
    if (mbBus && AC) {
      var b = mbBus, t = AC.currentTime;
      b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b.gain.value, t); b.gain.linearRampToValueAtTime(0, t + .06);
      setTimeout(function () { try { b.disconnect(); } catch (e) {} }, 200);
    }
    mbBus = null; mbOn = false;
  }
  function playTune(key) {
    stopTune();
    var tune = TUNES[key];
    if (!tune || !S.power || !audio()) return;
    hushSite();
    mbBus = AC.createGain(); mbBus.gain.value = 1; mbBus.connect(master);
    var t = AC.currentTime + .35, bus = mbBus;
    tune.notes.forEach(function (n) {
      var dur = n[1] * tune.beat, ring = Math.max(.5, dur * 1.7), hz = noteHz(n[0]);
      var g = AC.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.34, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + ring);
      g.connect(bus);
      [[hz, 'triangle', 1], [hz * 2, 'sine', .28], [hz * 3, 'sine', .08]].forEach(function (v) {
        var o = AC.createOscillator(), og = AC.createGain();
        o.type = v[1]; o.frequency.value = v[0]; og.gain.value = v[2];
        o.connect(og); og.connect(g); o.start(t); o.stop(t + ring + .05);
      });
      t += dur;
    });
    mbOn = true;
    mbTimer = setTimeout(function () { mbOn = false; status(); }, (t - AC.currentTime) * 1000 + 500);
    status();
  }

  /* ---------- clip player: the radio's own audio, so songs start by themselves ---------- */
  var A = new Audio();
  A.preload = 'auto';
  var Y = { playing: false, blocked: false, cur: '', fails: 0 };
  function clipSync() {
    var s = list[S.idx];
    if (!S.power || !s.clip) {
      if (!A.paused) A.pause();
      Y.playing = false; status(); return;
    }
    stopTune();
    if (Y.cur !== s.clip) { Y.cur = s.clip; A.src = s.clip; clipBar(0, 0); }
    A.volume = S.vol;
    var p = A.play();
    if (p && p.then) p.then(function () { Y.blocked = false; }, function (err) {
      if (err && err.name === 'NotAllowedError') { Y.blocked = true; status(); }
    });
    status();
  }
  function clipBar(t, d) {
    $('clipBar').style.width = (d ? Math.min(100, t / d * 100) : 0) + '%';
    var sec = Math.floor(t || 0);
    $('clipTime').textContent = Math.floor(sec / 60) + ':' + (sec % 60 < 10 ? '0' : '') + sec % 60;
  }
  A.addEventListener('playing', function () { Y.playing = true; Y.blocked = false; Y.fails = 0; status(); });
  A.addEventListener('pause', function () { Y.playing = false; status(); });
  A.addEventListener('waiting', function () { Y.playing = false; status(); });
  A.addEventListener('timeupdate', function () { clipBar(A.currentTime, A.duration); });
  // the clip is over: roll on to the next station, like a radio that keeps playing
  A.addEventListener('ended', function () { if (S.power) nextPlayable(); });
  A.addEventListener('error', function () {
    Y.playing = false; status();
    if (!S.power || !Y.cur || ++Y.fails > 3) return;      // a clip that won't load: skip it, but don't spin forever
    setTimeout(function () { if (S.power) nextPlayable(); }, 1200);
  });
  function nextPlayable() { setIndex((S.idx + 1) % list.length); }

  /* The radio and the site's song player (site.js) never play over each other.
     site.js is deferred, so GY exists by DOMContentLoaded. */
  var counted = false;
  function hushSite() { if (window.GY) GY.song.pause(); }
  A.addEventListener('play', function () {
    hushSite();
    if (!counted && Y.cur === OURS && window.GY) { counted = true; GY.track('song_play', 'radio'); }
  });
  document.addEventListener('DOMContentLoaded', function () {
    if (window.GY) GY.song.audio.addEventListener('play', function () {
      clearTimeout(settleTimer); settleTimer = 0; stopTune(); A.pause(); status();
    });
  });
  // fresh clip addresses for this visit, from the Apple track numbers (one request)
  function refreshClips() {
    var ids = list.filter(function (s) { return s.cid; }).map(function (s) { return s.cid; });
    if (!ids.length || !window.fetch) return;
    fetch('https://itunes.apple.com/lookup?country=US&id=' + ids.join(',')).then(function (r) { return r.json(); }).then(function (j) {
      var m = {};
      (j.results || []).forEach(function (x) { if (x.previewUrl) m[x.trackId] = x.previewUrl; });
      list.forEach(function (s) { if (s.cid && m[s.cid]) s.clip = m[s.cid]; });
    }).catch(function () {});
  }

  /* ---------- state changes ---------- */
  var settleTimer = 0, tuneAcc = 0;
  function settle() {            // the dial has stopped moving: start whatever can play here
    clearTimeout(settleTimer);
    settleTimer = setTimeout(function () {
      settleTimer = 0;
      if (!S.power) return;
      clipSync();
      if (!list[S.idx].clip && list[S.idx].mb) playTune(list[S.idx].mb);
    }, 250);
  }
  function setIndex(i, o) {
    i = Math.max(0, Math.min(list.length - 1, i));
    if (i === S.idx) return false;
    S.idx = i;
    stopTune(); if (!A.paused) A.pause(); staticBurst();
    update(); settle();
    return true;
  }
  function setPower(on) {
    S.power = on;
    radio.setAttribute('data-power', on ? 'on' : 'off');
    $('power').setAttribute('aria-pressed', on ? 'true' : 'false');
    if (on) { audio(); staticBurst(.7); clipSync(); settle(); }
    else { clearTimeout(settleTimer); settleTimer = 0; stopTune(); if (noiseGain) noiseGain.gain.value = 0; clipSync(); }
    status();
  }
  function ensureOn() { if (!S.power) setPower(true); }
  function setVol(v) {
    S.vol = Math.max(0, Math.min(1, v));
    var kv = $('kVol'), ten = Math.round(S.vol * 10);
    kv.style.setProperty('--rot', (-135 + S.vol * 270) + 'deg');
    kv.setAttribute('aria-valuenow', ten); kv.setAttribute('aria-valuetext', L.vol(ten));
    $('volRead').textContent = ten;
    if (master) master.gain.value = S.vol;
    A.volume = S.vol;
  }

  /* ---------- knobs ---------- */
  function bindKnob(el, o) {
    var last = null, wheel = 0;
    function ang(e) {
      var r = el.getBoundingClientRect();
      return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
    }
    el.addEventListener('pointerdown', function (e) {
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      last = ang(e); el.classList.add('is-grab'); ensureOn(); el.focus(); e.preventDefault();
      if (o.start) o.start();
    });
    el.addEventListener('pointermove', function (e) {
      if (last === null) return;
      var a = ang(e), d = a - last;
      if (d > 180) d -= 360; if (d < -180) d += 360;
      last = a; o.turn(d);
    });
    function up() { if (last === null) return; last = null; el.classList.remove('is-grab'); if (o.end) o.end(); }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', function (e) {
      e.preventDefault(); wheel += e.deltaY;
      while (Math.abs(wheel) >= 40) { var s = wheel > 0 ? 1 : -1; wheel -= s * 40; ensureOn(); o.step(s); }
    }, { passive: false });
    el.addEventListener('keydown', function (e) {
      var k = e.key, s = (k === 'ArrowRight' || k === 'ArrowUp') ? 1 : (k === 'ArrowLeft' || k === 'ArrowDown') ? -1 : 0;
      if (k === 'Home' && o.edge) { e.preventDefault(); ensureOn(); o.edge(-1); return; }
      if (k === 'End' && o.edge) { e.preventDefault(); ensureOn(); o.edge(1); return; }
      if (!s) return;
      e.preventDefault(); ensureOn(); o.step(s);
    });
  }

  bindKnob($('kTune'), {
    turn: function (d) {
      tuneAcc += d;
      while (Math.abs(tuneAcc) >= 18) {
        var s = tuneAcc > 0 ? 1 : -1;
        if (!setIndex(S.idx + s)) { tuneAcc = 0; break; }   // end of the dial: the knob stops
        tuneAcc -= s * 18;
      }
      $('kTune').style.setProperty('--rot', (S.idx * 18 + tuneAcc) + 'deg');
    },
    end: function () { tuneAcc = 0; $('kTune').style.setProperty('--rot', (S.idx * 18) + 'deg'); },
    step: function (s) { setIndex(S.idx + s); },
    edge: function (s) { setIndex(s < 0 ? 0 : list.length - 1); }
  });

  var volRot = 0;
  bindKnob($('kVol'), {
    start: function () { volRot = -135 + S.vol * 270; },
    turn: function (d) { volRot = Math.max(-135, Math.min(135, volRot + d)); setVol((volRot + 135) / 270); },
    step: function (s) { setVol(Math.round(S.vol * 10 + s) / 10); },
    edge: function (s) { setVol(s < 0 ? 0 : 1); }
  });

  function toGenre(gi) {
    gi = Math.max(0, Math.min(genreIdx.length - 1, gi));
    if (list[S.idx].gi !== gi) setIndex(genreIdx[gi]);
  }
  /* genre selector: a drop-down menu of the station's genres, with a lamp in the chosen genre's color */
  var gSelect = document.createElement('select'), gLamp = document.createElement('i');
  (function () {
    var wrap = document.createElement('span');
    wrap.className = 'gdrop'; gLamp.className = 'gdrop__lamp'; gLamp.setAttribute('aria-hidden', 'true');
    gSelect.className = 'gdrop__sel'; gSelect.setAttribute('aria-labelledby', 'gSelLabel');
    ORDER[S.band].forEach(function (g, gi) {
      var o = document.createElement('option');
      o.value = String(gi); o.textContent = gInfo(g, S.band)[0];
      gSelect.appendChild(o);
    });
    gSelect.addEventListener('change', function () { ensureOn(); toGenre(+gSelect.value); });
    wrap.appendChild(gLamp); wrap.appendChild(gSelect);
    $('gSel').appendChild(wrap);
  })();

  /* ---------- buttons, dial, meter ---------- */
  $('power').addEventListener('click', function () { setPower(!S.power); });
  $('prev').addEventListener('click', function () { ensureOn(); setIndex(S.idx - 1); });
  $('next').addEventListener('click', function () { ensureOn(); setIndex(S.idx + 1); });
  $('surprise').addEventListener('click', function () {
    ensureOn();
    var i = S.idx;
    while (i === S.idx) i = Math.floor(Math.random() * list.length);
    setIndex(i);
  });
  $('scale').addEventListener('click', function (e) {
    var r = this.getBoundingClientRect();
    ensureOn(); setIndex(Math.round((e.clientX - r.left) / r.width * (list.length - 1)));
  });
  $('clipBtn').addEventListener('click', function () {
    if (!A.paused) { A.pause(); return; }
    ensureOn(); clipSync();
  });
  $('mbBtn').addEventListener('click', function () {
    if (mbOn) { stopTune(); status(); return; }
    ensureOn();
    if (!A.paused) A.pause(); clearTimeout(settleTimer); settleTimer = 0; playTune(list[S.idx].mb);
  });

  var bars = [].slice.call(document.querySelectorAll('#vu i')), fake = .4;
  setInterval(function () {
    var lvl = 0;
    if (S.power && Y.playing) { fake += (Math.random() - .5) * .5; fake = Math.max(.25, Math.min(1, fake)); lvl = reduce ? .6 : fake; }
    else if (S.power && analyser) {
      analyser.getByteTimeDomainData(buf);
      var sum = 0;
      for (var i = 0; i < buf.length; i++) { var v = (buf[i] - 128) / 128; sum += v * v; }
      lvl = Math.min(1, Math.sqrt(sum / buf.length) * 7);
    }
    var k = Math.round(lvl * bars.length);
    bars.forEach(function (b, i) { b.classList.toggle('on', i < k); });
  }, 110);

  /* ---------- the song list under the radio ---------- */
  var songRows = [];
  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function tuneTo(i) {
    ensureOn();
    if (!setIndex(i)) clipSync();      // already on that song: just make sure it is playing
  }
  function renderSongs() {
    var box = $('songList');
    if (!box) return;
    $('songsH').textContent = L.listH[S.band];
    $('songsCount').textContent = L.listCount(all.length);
    $('songsHint').textContent = L.listHint;
    box.textContent = ''; songRows = [];
    var wide = window.matchMedia('(min-width: 641px)').matches;
    ORDER[S.band].forEach(function (g) {
      var songs = all.filter(function (s) { return s.g === g; });
      if (!songs.length) return;
      var info = gInfo(g, S.band), sec = mk('details', 'sgroup'), top = mk('summary'), h = mk('h3', 'sgroup__h'), dot = mk('i');
      sec.open = wide || g === 'ours';
      dot.style.background = GENRES[g].c;
      h.appendChild(dot); h.appendChild(document.createTextNode(info[0])); h.appendChild(mk('span', 'sgroup__n', songs.length));
      top.appendChild(h); sec.appendChild(top); sec.appendChild(mk('p', 'sgroup__p', info[1]));
      var ol = mk('ol', 'sgroup__list');
      songs.forEach(function (s) {
        var li = mk('li'), b = mk(s.off ? 'div' : 'button', 'song' + (s.off ? ' song--off' : '')), w = mk('span', 'song__w');
        if (!s.off) { b.type = 'button'; b.addEventListener('click', function () { tuneTo(s.i); }); songRows[s.i] = b; }
        b.appendChild(mk('span', 'song__f', s.off ? '—' : s.f));
        w.appendChild(mk('b', 'song__t', s.t));
        w.appendChild(mk('span', 'song__a', s.a + (s.y && s.y !== '—' ? ' · ' + s.y : '') + (s.off ? ' · ' + L.listOff : '')));
        b.appendChild(w); li.appendChild(b); ol.appendChild(li);
      });
      sec.appendChild(ol);
      if (g === 'ours') {
        var send = mk('button', 'gy-btn songs__send', L.send);
        send.type = 'button'; send.setAttribute('data-send', ''); sec.appendChild(send);
      }
      box.appendChild(sec);
    });
    var more = $('songsMore');
    more.textContent = '';
    function link(txt, href) { var a = mk('a', '', txt + ' →'); a.href = href; more.appendChild(a); }
    link(L.moreLang, 'radio.html?lang=' + (ES ? 'en' : 'es'));
    if (S.band === 'adults') link(L.moreKids, '../radio.html' + (ES ? '?lang=es' : ''));
  }

  /* ---------- starlight: the small moving pieces that make the radio look alive ----------
     Sky stars, the stardust that leaves the antenna star, notes drifting in the screen and
     the pool of light under the radio. Each is positioned once here; radio.css loops them. */
  (function () {
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function add(parent, tag, css, txt) { var e = document.createElement(tag); e.style.cssText = css; if (txt) e.textContent = txt; e.setAttribute("aria-hidden", "true"); parent.appendChild(e); return e; }
    var i, sky = document.querySelector(".sky"), ant = document.querySelector(".radio__antenna"), dial = document.querySelector(".dial");
    if (sky) {
      for (i = 0; i < 130; i++) add(sky, "i", "left:" + rnd(0, 100).toFixed(2) + "%;top:" + rnd(0, 100).toFixed(2) + "%;--s:" + (i % 6 ? rnd(1.4, 3.6) : rnd(8, 14)).toFixed(1) + "px;--d:" + rnd(2.2, 5.6).toFixed(2) + "s;--o:-" + rnd(0, 5).toFixed(2) + "s").className = i % 6 ? "" : "sp";
      add(sky, "b", "");
    }
    if (ant) {
      var dust = document.createElement("div"); dust.className = "dust"; dust.setAttribute("aria-hidden", "true"); ant.appendChild(dust);
      for (i = 0; i < 16; i++) add(dust, "i", "--s:" + rnd(3, 9).toFixed(1) + "px;--dx:" + (-rnd(50, 330)).toFixed(0) + "px;--dy:" + rnd(-60, 34).toFixed(0) + "px;--t:" + rnd(2.2, 4.4).toFixed(2) + "s;--o:-" + rnd(0, 4.4).toFixed(2) + "s");
    }
    if (dial) {
      var fx = document.createElement("div"), glyphs = ["\u2726", "\u266A", "\u2605", "\u266B", "\u2726", "\u2729"];
      fx.className = "dial__fx"; fx.setAttribute("aria-hidden", "true"); dial.insertBefore(fx, dial.firstChild);
      for (i = 0; i < 18; i++) add(fx, "em", "left:" + rnd(1, 99).toFixed(1) + "%;top:" + rnd(4, 96).toFixed(1) + "%;--d:" + rnd(2, 5).toFixed(2) + "s;--o:-" + rnd(0, 5).toFixed(2) + "s");
      for (i = 0; i < 20; i++) add(fx, "i", "left:" + rnd(2, 92).toFixed(1) + "%;top:" + rnd(8, 82).toFixed(1) + "%;font-size:" + rnd(11, 20).toFixed(0) + "px;--dx:" + rnd(-50, 70).toFixed(0) + "px;--t:" + rnd(6, 12).toFixed(1) + "s;--o:-" + rnd(0, 12).toFixed(1) + "s", glyphs[i % glyphs.length]);
    }
    var body = document.createElement("div"); body.className = "radio__stars"; body.setAttribute("aria-hidden", "true");
    radio.insertBefore(body, radio.firstChild);
    for (i = 0; i < 64; i++) add(body, "i", "left:" + rnd(1, 99).toFixed(1) + "%;top:" + rnd(1, 99).toFixed(1) + "%;--s:" + (i % 5 ? rnd(1.4, 3.2) : rnd(7, 13)).toFixed(1) + "px;--d:" + rnd(1.8, 4.6).toFixed(2) + "s;--o:-" + rnd(0, 5).toFixed(2) + "s").className = i % 5 ? "" : "sp";
    var ground = document.createElement("div"); ground.className = "radio__ground"; ground.setAttribute("aria-hidden", "true");
    radio.parentNode.insertBefore(ground, radio.nextSibling);
  })();

  /* ---------- start ---------- */
  all = buildList(S.band);
  list = all.filter(function (s) { return !s.off; });
  list.forEach(function (s, i) { s.i = i; s.f = (88 + 20 * i / (list.length - 1)).toFixed(1); });
  renderSongs();
  renderScale(); update();
  refreshClips();
  setVol(.7);
})();
