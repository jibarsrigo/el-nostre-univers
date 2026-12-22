'use strict';
// QUADERN02B-R2: original ordered SVG centerline drawings (800 x 480).
const QuadernModels=Object.freeze([
  {
    "id": "conill",
    "name": "CONILL",
    "group": "ANIMALS",
    "strokes": [
      [
        "M318 182 C277 123 280 45 306 34 C341 20 360 94 360 156",
        "UNA ORELLA LLARGA."
      ],
      [
        "M388 151 C396 70 447 18 468 46 Q486 84 431 177",
        "I L’ALTRA ORELLA."
      ],
      [
        "M360 156 Q374 147 388 151 C437 156 477 195 469 241 C459 291 370 303 323 269 C283 242 287 203 318 182",
        "FES EL CAP AMB LES GALTES."
      ],
      [
        "M432 283 C498 274 563 328 547 390 Q535 428 442 426 L361 426 Q322 419 337 388 Q344 365 366 361 Q338 329 352 286",
        "DIBUIXA EL COS ASSEGUT."
      ],
      [
        "M547 370 C595 339 624 387 589 409 Q573 423 546 407",
        "UNA COETA DE COTÓ."
      ],
      [
        "M463 354 Q419 336 406 374 Q398 402 450 414",
        "UNA POTA DOBLEGADA."
      ],
      [
        "M365 361 Q384 372 375 401",
        "UNA POTETA DAVANT."
      ],
      [
        "M320 209 Q330 195 340 209",
        "UN ULL CONTENT."
      ],
      [
        "M409 209 Q419 195 429 209",
        "I L’ALTRE ULL."
      ],
      [
        "M367 229 Q384 222 396 229 L382 242 Z",
        "UN NASET."
      ],
      [
        "M382 242 Q380 261 358 251",
        "LA BOQUETA."
      ],
      [
        "M382 242 Q388 261 406 251",
        "ACABA EL SOMRIURE."
      ]
    ]
  },
  {
    "id": "moix",
    "name": "MOIX",
    "group": "ANIMALS",
    "strokes": [
      [
        "M300 183 L287 76 Q290 65 303 74 L370 130 Q401 118 433 130 L501 74 Q513 67 514 80 L498 184 C542 243 490 285 402 285 C317 285 265 243 300 183",
        "FES EL CAP I LES ORELLES."
      ],
      [
        "M355 280 C302 336 323 427 400 427 H479 Q511 425 507 399 Q503 373 472 368 C473 326 449 295 432 283",
        "EL COS ASSEGUT."
      ],
      [
        "M475 400 C605 423 625 294 562 291 C536 290 526 317 551 323 Q584 340 531 380",
        "UNA COA QUE FA CORBES."
      ],
      [
        "M380 292 Q361 350 375 407",
        "UNA POTA DAVANT."
      ],
      [
        "M420 292 Q440 350 426 407",
        "I L’ALTRA POTA."
      ],
      [
        "M326 203 Q340 182 358 201",
        "UN ULL."
      ],
      [
        "M442 201 Q460 182 475 203",
        "I L’ALTRE."
      ],
      [
        "M386 221 Q400 213 414 221 L400 234 Z",
        "EL NAS."
      ],
      [
        "M400 234 Q391 253 375 242",
        "MITJA BOCA."
      ],
      [
        "M400 234 Q409 253 425 242",
        "I L’ALTRA MEITAT."
      ],
      [
        "M310 225 L260 211",
        "UN BIGOT."
      ],
      [
        "M311 240 L260 252",
        "UN ALTRE BIGOT."
      ],
      [
        "M490 225 L540 211",
        "BIGOTS A L’ALTRE COSTAT."
      ],
      [
        "M489 240 L540 252",
        "JA TENS EL MOIX!"
      ]
    ]
  },
  {
    "id": "mussol",
    "name": "MUSSOL",
    "group": "ANIMALS",
    "strokes": [
      [
        "M264 174 L254 70 L338 123 Q400 94 462 123 L546 70 L536 174 C584 240 569 350 507 392 Q400 454 293 392 C231 350 216 240 264 174",
        "FES LA SILUETA DEL MUSSOL."
      ],
      [
        "M398 211 C398 136 277 129 277 219 C277 300 386 302 400 235",
        "LA CARA D’UN COSTAT."
      ],
      [
        "M402 211 C402 136 523 129 523 219 C523 300 414 302 400 235",
        "I L’ALTRA PART."
      ],
      [
        "M338 186 a30 30 0 1 1 0 60 a30 30 0 1 1 0 -60",
        "UN ULL GROS."
      ],
      [
        "M462 186 a30 30 0 1 1 0 60 a30 30 0 1 1 0 -60",
        "I L’ALTRE ULL."
      ],
      [
        "M379 260 L421 260 L400 298 Z",
        "EL BEC."
      ],
      [
        "M254 250 Q344 291 308 380",
        "UNA ALA PLEGADA."
      ],
      [
        "M546 250 Q456 291 492 380",
        "I L’ALTRA ALA."
      ],
      [
        "M344 332 Q360 352 376 332 Q400 352 424 332 Q440 352 456 332",
        "PLOMES DE LA PANXA."
      ],
      [
        "M335 405 L335 431 L349 420 L363 431 L377 405",
        "UNA POTA."
      ],
      [
        "M423 405 L437 431 L451 420 L465 431 L465 405",
        "I L’ALTRA POTA."
      ],
      [
        "M219 442 H581",
        "UNA BRANCA PER DESCANSAR."
      ]
    ]
  },
  {
    "id": "guineu",
    "name": "GUINEU",
    "group": "ANIMALS",
    "strokes": [
      [
        "M265 150 L255 46 L360 112 Q408 93 458 112 L544 46 L531 152 Q548 208 400 280 Q252 208 265 150",
        "UN CAP AMB ORELLES PUNXEGUDES."
      ],
      [
        "M280 171 Q346 153 400 263 Q454 153 520 171",
        "LES GALTES CLARES."
      ],
      [
        "M340 170 Q352 156 367 170",
        "UN ULL."
      ],
      [
        "M433 170 Q448 156 460 170",
        "I L’ALTRE."
      ],
      [
        "M383 245 Q400 234 417 245 L400 260 Z",
        "EL NASET."
      ],
      [
        "M335 247 C278 309 307 411 400 423 Q484 420 482 371 Q474 327 446 255",
        "EL COS."
      ],
      [
        "M478 383 C609 427 686 309 603 248 Q624 326 544 324 Q497 330 478 383",
        "UNA COA BEN ESPONJOSA."
      ],
      [
        "M583 335 Q610 352 630 348",
        "LA PUNTA DE LA COA."
      ],
      [
        "M360 277 Q379 323 400 345 Q422 321 437 278",
        "EL PELATGE DEL PIT."
      ],
      [
        "M382 343 Q366 382 377 419",
        "UNA POTA."
      ],
      [
        "M419 343 Q436 382 424 419",
        "I L’ALTRA."
      ]
    ]
  },
  {
    "id": "eriço",
    "name": "ERIÇÓ",
    "group": "ANIMALS",
    "strokes": [
      [
        "M224 342 L169 302 L205 283 L167 236 L222 230 L200 176 L260 189 L268 128 L317 163 L353 106 L391 152 L447 105 L458 167 L520 143 L514 203 L575 204 L545 250",
        "LES PUES DE L’ERIÇÓ."
      ],
      [
        "M545 250 Q601 254 645 318 L686 333 Q696 349 672 361 L552 402 Q396 432 224 342",
        "EL COS I EL MORRO."
      ],
      [
        "M545 250 Q484 298 552 402",
        "LA CARA."
      ],
      [
        "M588 308 a11 11 0 1 1 0 22 a11 11 0 1 1 0 -22",
        "UN ULL."
      ],
      [
        "M675 327 Q697 332 686 347 L665 344 Z",
        "EL NAS."
      ],
      [
        "M510 283 Q485 251 464 280 Q454 304 491 316",
        "UNA ORELLETA."
      ],
      [
        "M338 399 Q320 433 365 433 H390",
        "UNA POTA."
      ],
      [
        "M465 413 Q447 440 500 437",
        "I UNA ALTRA."
      ],
      [
        "M263 255 L289 284 L312 252",
        "ALGUNES PUES A DINS."
      ],
      [
        "M354 215 L380 244 L404 211",
        "I UNES QUANTES MÉS."
      ],
      [
        "M408 303 L434 332 L458 299",
        "ACABA EL PELATGE."
      ]
    ]
  },
  {
    "id": "tortuga",
    "name": "TORTUGA",
    "group": "ANIMALS",
    "strokes": [
      [
        "M208 294 C190 133 336 64 467 108 C569 141 600 216 578 294 Z",
        "UNA CLOSCA GROSSA."
      ],
      [
        "M579 250 C624 202 703 226 702 274 C701 314 631 326 578 290",
        "FES EL CAP."
      ],
      [
        "M653 250 a10 10 0 1 1 0 20 a10 10 0 1 1 0 -20",
        "UN ULL."
      ],
      [
        "M673 284 Q684 293 693 280",
        "UN SOMRIURE."
      ],
      [
        "M232 294 Q192 341 218 388 Q255 408 286 359 L303 294",
        "UNA POTA."
      ],
      [
        "M476 294 Q467 368 508 391 Q557 391 553 335 L542 294",
        "L’ALTRA POTA."
      ],
      [
        "M208 273 L147 315 Q179 319 211 303",
        "UNA COETA."
      ],
      [
        "M337 114 L300 191 L365 246 L447 232 L482 158 L467 108",
        "EL DIBUIX DE LA CLOSCA."
      ],
      [
        "M300 191 L223 207",
        "UNA RETXA DE LA CLOSCA."
      ],
      [
        "M365 246 L346 294",
        "UNA RETXA CAP AVALL."
      ],
      [
        "M447 232 L495 294",
        "UNA ALTRA RETXA."
      ],
      [
        "M482 158 L555 178",
        "ACABA LA CLOSCA."
      ]
    ]
  },
  {
    "id": "peix",
    "name": "PEIX TROPICAL",
    "group": "ANIMALS",
    "strokes": [
      [
        "M155 247 C239 129 413 120 542 243 C430 365 245 375 155 247 Z",
        "FES EL COS DEL PEIX."
      ],
      [
        "M542 243 Q628 125 696 133 Q664 242 696 353 Q616 349 542 243",
        "UNA COA COM UN VENTALL."
      ],
      [
        "M302 153 Q368 66 460 89 L483 196",
        "L’ALETA DE DALT."
      ],
      [
        "M322 339 Q383 422 454 395 L482 287",
        "L’ALETA DE BAIX."
      ],
      [
        "M227 206 a18 18 0 1 1 0 36 a18 18 0 1 1 0 -36",
        "UN ULL."
      ],
      [
        "M160 258 Q184 277 207 260",
        "LA BOCA."
      ],
      [
        "M286 162 Q245 250 286 331",
        "LES BRÀNQUIES."
      ],
      [
        "M349 216 Q436 231 372 291 Q343 275 349 216",
        "UNA ALETETA."
      ],
      [
        "M414 149 Q375 189 415 214",
        "UNA RETXA DE COLOR."
      ],
      [
        "M483 193 Q437 243 483 293",
        "UNA ALTRA RETXA."
      ],
      [
        "M625 205 L665 170",
        "UN DETALL A LA COA."
      ],
      [
        "M625 281 L665 319",
        "I UN ALTRE DETALL."
      ]
    ]
  },
  {
    "id": "papallona",
    "name": "PAPALLONA",
    "group": "ANIMALS",
    "strokes": [
      [
        "M400 119 C376 117 377 350 400 361 C423 350 424 117 400 119",
        "FES EL COS."
      ],
      [
        "M387 169 C335 115 236 35 160 76 C111 110 133 210 216 242 Q311 278 385 226",
        "UNA ALA GROSSA."
      ],
      [
        "M413 169 C465 115 564 35 640 76 C689 110 667 210 584 242 Q489 278 415 226",
        "I L’ALTRA ALA."
      ],
      [
        "M385 226 C280 240 164 267 189 353 C219 436 329 391 385 292",
        "UNA ALA DE BAIX."
      ],
      [
        "M415 226 C520 240 636 267 611 353 C581 436 471 391 415 292",
        "I L’ALTRA."
      ],
      [
        "M392 120 Q367 66 332 53",
        "UNA ANTENA."
      ],
      [
        "M408 120 Q433 66 468 53",
        "I UNA ALTRA."
      ],
      [
        "M190 105 Q285 112 344 197 Q249 209 190 105 Z",
        "UN DIBUIX DINS L’ALA."
      ],
      [
        "M610 105 Q515 112 456 197 Q551 209 610 105 Z",
        "FES EL MATEIX A L’ALTRE COSTAT."
      ],
      [
        "M248 309 a31 31 0 1 1 0 62 a31 31 0 1 1 0 -62",
        "UN CERCLE DECORATIU."
      ],
      [
        "M552 309 a31 31 0 1 1 0 62 a31 31 0 1 1 0 -62",
        "I UN ALTRE."
      ]
    ]
  },
  {
    "id": "flor",
    "name": "FLOR",
    "group": "NATURA",
    "strokes": [
      [
        "M400 165 a42 42 0 1 1 0 84 a42 42 0 1 1 0 -84",
        "FES EL CENTRE DE LA FLOR."
      ],
      [
        "M364 186 C254 106 352 54 400 165",
        "UN PÈTAL."
      ],
      [
        "M400 165 C448 54 546 106 436 186",
        "UN ALTRE PÈTAL."
      ],
      [
        "M436 186 C568 139 568 275 436 228",
        "UN PÈTAL A LA DRETA."
      ],
      [
        "M436 228 C546 308 448 360 400 249",
        "UN PÈTAL A BAIX."
      ],
      [
        "M400 249 C352 360 254 308 364 228",
        "UN ALTRE PÈTAL."
      ],
      [
        "M364 228 C232 275 232 139 364 186",
        "ACABA LA FLOR."
      ],
      [
        "M400 249 Q409 338 393 433",
        "FES LA TIJA."
      ],
      [
        "M407 346 Q322 291 266 316 Q293 374 405 369",
        "UNA FULLA."
      ],
      [
        "M407 371 Q487 310 538 338 Q501 393 398 402",
        "I UNA ALTRA FULLA."
      ],
      [
        "M297 330 L383 356",
        "EL NERVI D’UNA FULLA."
      ],
      [
        "M507 350 L426 380",
        "I EL DE L’ALTRA."
      ]
    ]
  },
  {
    "id": "arbre",
    "name": "ARBRE",
    "group": "NATURA",
    "strokes": [
      [
        "M332 419 Q365 327 348 248 L297 198",
        "EL TRONC I UNA BRANCA."
      ],
      [
        "M348 248 Q391 282 400 196",
        "UNA BRANCA QUE PUJA."
      ],
      [
        "M400 272 Q423 227 476 190",
        "UNA BRANCA A L’ALTRE COSTAT."
      ],
      [
        "M400 272 Q440 331 468 419 H332",
        "ACABA EL TRONC."
      ],
      [
        "M297 198 C220 240 155 183 206 130 C193 70 268 40 310 79 C346 20 419 23 451 79 C519 35 588 81 570 133 C637 170 591 238 523 220 Q499 243 476 190",
        "UNA CAPÇADA PLENA DE FULLES."
      ],
      [
        "M365 412 Q387 365 381 318",
        "UNA RETXA DE L’ESCORÇA."
      ],
      [
        "M267 145 Q287 125 309 145",
        "FULLES A DALT."
      ],
      [
        "M449 126 Q469 106 491 126",
        "I MÉS FULLES."
      ],
      [
        "M235 425 Q270 410 306 425",
        "HERBA AL VOLTANT."
      ],
      [
        "M493 425 Q534 407 570 425",
        "ACABA EL PAISATGE."
      ]
    ]
  },
  {
    "id": "bolet",
    "name": "BOLET",
    "group": "NATURA",
    "strokes": [
      [
        "M200 238 C213 137 298 60 400 60 C502 60 587 137 600 238 Q400 302 200 238 Z",
        "UNA CAPELLINA DE BOLET."
      ],
      [
        "M200 238 Q400 211 600 238",
        "LA PART DE BAIX DEL CAPELL."
      ],
      [
        "M358 265 Q362 334 325 417 Q400 446 475 417 Q438 334 442 265",
        "EL PEU DEL BOLET."
      ],
      [
        "M284 163 C248 120 321 95 344 131 Q353 167 284 163 Z",
        "UNA TACA GROSSA."
      ],
      [
        "M411 99 C454 77 487 123 457 149 Q410 153 411 99 Z",
        "UNA ALTRA TACA."
      ],
      [
        "M500 183 C527 153 565 189 545 214 Q500 224 500 183 Z",
        "I UNA TACA PETITA."
      ],
      [
        "M350 271 L338 248",
        "UN DETALL DE DAVALL."
      ],
      [
        "M400 275 V239",
        "UN ALTRE DETALL."
      ],
      [
        "M450 271 L462 248",
        "ACABA LES RETXES."
      ],
      [
        "M285 428 L264 390 L301 419 L315 381 L332 428",
        "HERBETA DEVORA EL BOLET."
      ],
      [
        "M480 428 L497 389 L513 419 L547 390 L534 428",
        "MÉS HERBA."
      ]
    ]
  },
  {
    "id": "caragol",
    "name": "CARAGOL",
    "group": "NATURA",
    "strokes": [
      [
        "M164 340 Q126 369 160 393 Q387 434 610 397 Q668 390 677 343 Q684 300 640 284 Q599 272 575 322 Q546 347 520 340 H164",
        "FES EL COS DEL CARAGOL."
      ],
      [
        "M215 340 C135 212 235 65 385 71 C525 76 596 227 520 340",
        "UNA CLOSCA GROSSA."
      ],
      [
        "M520 340 C593 216 492 103 375 119 C257 133 246 261 337 291 C413 317 478 243 425 193 C381 151 326 189 346 229 Q364 254 390 228",
        "UNA ESPIRAL DINS LA CLOSCA."
      ],
      [
        "M614 288 L591 225",
        "UNA BANYETA."
      ],
      [
        "M651 286 L674 225",
        "L’ALTRA BANYETA."
      ],
      [
        "M591 211 a14 14 0 1 1 0 28 a14 14 0 1 1 0 -28",
        "UN ULL."
      ],
      [
        "M674 211 a14 14 0 1 1 0 28 a14 14 0 1 1 0 -28",
        "I L’ALTRE."
      ],
      [
        "M625 335 Q643 354 660 335",
        "UN SOMRIURE."
      ],
      [
        "M130 420 Q270 447 398 425",
        "EL CAMINET QUE HA DEIXAT."
      ]
    ]
  },
  {
    "id": "sol",
    "name": "SOL I NÚVOLS",
    "group": "NATURA",
    "strokes": [
      [
        "M221 224 C172 75 356 27 419 125 Q471 202 415 269",
        "FES EL SOL QUE SURT."
      ],
      [
        "M329 54 V23",
        "UN RAIG."
      ],
      [
        "M422 87 L454 51",
        "UN ALTRE RAIG."
      ],
      [
        "M475 174 H519",
        "UN RAIG LLARG."
      ],
      [
        "M442 263 L476 293",
        "UN RAIG A BAIX."
      ],
      [
        "M236 87 L207 53",
        "UN RAIG A L’ALTRE COSTAT."
      ],
      [
        "M185 174 H145",
        "I UN ALTRE."
      ],
      [
        "M177 350 C101 350 110 259 178 254 C168 187 268 175 296 229 C361 179 430 226 415 281 Q473 350 405 350 Z",
        "UN NÚVOL DAVANT EL SOL."
      ],
      [
        "M489 370 C450 367 456 308 500 308 C505 258 569 254 592 290 C650 260 702 308 677 346 Q706 370 663 378 H500 Z",
        "UN ALTRE NÚVOL."
      ],
      [
        "M287 143 Q299 129 311 143",
        "UN ULL DEL SOL."
      ],
      [
        "M347 143 Q359 129 371 143",
        "L’ALTRE ULL."
      ],
      [
        "M313 176 Q329 190 345 176",
        "UN SOMRIURE AL SOL."
      ]
    ]
  },
  {
    "id": "nuvol",
    "name": "NÚVOL I PLUJA",
    "group": "NATURA",
    "strokes": [
      [
        "M181 269 C112 267 112 187 181 174 C163 101 253 56 322 116 C367 23 510 38 546 131 C641 108 695 188 642 246 Q629 279 569 279 H193 Z",
        "UN NÚVOL BEN GROS."
      ],
      [
        "M264 327 Q225 373 264 384 Q303 373 264 327 Z",
        "UNA GOTA D’AIGUA."
      ],
      [
        "M400 304 Q361 350 400 361 Q439 350 400 304 Z",
        "UNA ALTRA GOTA."
      ],
      [
        "M536 327 Q497 373 536 384 Q575 373 536 327 Z",
        "I UNA ALTRA."
      ],
      [
        "M333 383 Q305 418 333 426 Q361 418 333 383 Z",
        "UNA GOTA PETITA."
      ],
      [
        "M467 383 Q439 418 467 426 Q495 418 467 383 Z",
        "UNA ALTRA GOTA."
      ]
    ]
  },
  {
    "id": "muntanyes",
    "name": "MUNTANYES",
    "group": "NATURA",
    "strokes": [
      [
        "M80 357 L271 96 L377 235",
        "UNA MUNTANYA."
      ],
      [
        "M294 357 L503 51 L720 357",
        "UNA MUNTANYA MÉS ALTA."
      ],
      [
        "M207 184 L243 204 L271 176 L301 203 L331 184",
        "NEU A LA PRIMERA MUNTANYA."
      ],
      [
        "M430 159 L464 181 L503 144 L542 181 L576 159",
        "NEU A LA SEGONA."
      ],
      [
        "M80 357 Q220 333 370 368 T720 357",
        "EL TERRA."
      ],
      [
        "M90 417 Q242 384 385 415 T710 414",
        "UN CAMINET."
      ],
      [
        "M143 100 Q166 75 189 100 Q212 75 235 100",
        "UN OCELL QUE VOLA."
      ],
      [
        "M594 83 Q617 58 640 83 Q663 58 686 83",
        "UN ALTRE OCELL."
      ]
    ]
  },
  {
    "id": "mar",
    "name": "VELA A LA MAR",
    "group": "NATURA",
    "strokes": [
      [
        "M160 298 Q400 330 640 298 L570 391 Q400 421 230 391 Z",
        "EL CASC DEL VAIXELL."
      ],
      [
        "M400 303 V47",
        "EL PAL."
      ],
      [
        "M400 60 Q278 149 212 286 L400 286",
        "UNA VELA GROSSA."
      ],
      [
        "M420 82 Q540 154 588 286 H420 Z",
        "L’ALTRA VELA."
      ],
      [
        "M400 48 Q445 26 476 56 Q441 81 400 68",
        "UNA BANDERETA."
      ],
      [
        "M260 347 H540",
        "UN DETALL DEL CASC."
      ],
      [
        "M81 409 Q133 381 185 409 T289 409 T393 409 T497 409 T601 409 T705 409",
        "LES ONES DE LA MAR."
      ],
      [
        "M106 450 Q158 422 210 450 T314 450 T418 450 T522 450 T626 450",
        "MÉS ONES."
      ]
    ]
  },
  {
    "id": "castell",
    "name": "CASTELL",
    "group": "AVENTURES",
    "strokes": [
      [
        "M123 421 V169 H145 V130 H175 V169 H205 V130 H235 V169 H258 V421",
        "UNA TORRE AMB MERLETS."
      ],
      [
        "M542 421 V169 H565 V130 H595 V169 H625 V130 H655 V169 H677 V421",
        "L’ALTRA TORRE."
      ],
      [
        "M258 421 V241 H542 V421",
        "LA MURADA DEL CASTELL."
      ],
      [
        "M329 421 V346 Q400 261 471 346 V421",
        "UNA PORTA GROSSA."
      ],
      [
        "M400 310 V421",
        "DUES FULLES DE LA PORTA."
      ],
      [
        "M172 260 V218 Q190 190 208 218 V260 Z",
        "UNA FINESTRETA."
      ],
      [
        "M592 260 V218 Q610 190 628 218 V260 Z",
        "I UNA ALTRA."
      ],
      [
        "M330 241 V153 H470 V241",
        "LA TORRE DEL MIG."
      ],
      [
        "M310 153 L400 59 L490 153 Z",
        "LA TEULADA."
      ],
      [
        "M400 59 V24 L470 40 L400 55",
        "UNA BANDERA."
      ],
      [
        "M379 209 V184 Q400 164 421 184 V209 Z",
        "UNA FINESTRA ALTA."
      ],
      [
        "M101 421 H699",
        "EL TERRA."
      ]
    ]
  },
  {
    "id": "coet",
    "name": "COET",
    "group": "AVENTURES",
    "strokes": [
      [
        "M400 40 C305 128 298 251 332 337 H468 C502 251 495 128 400 40 Z",
        "FES LA SILUETA DEL COET."
      ],
      [
        "M350 108 Q400 132 450 108",
        "LA PUNTA DEL COET."
      ],
      [
        "M400 163 a44 44 0 1 1 0 88 a44 44 0 1 1 0 -88",
        "UNA FINESTRA REDONA."
      ],
      [
        "M323 234 Q251 266 230 372 L339 337",
        "UNA ALA."
      ],
      [
        "M477 234 Q549 266 570 372 L461 337",
        "I L’ALTRA ALA."
      ],
      [
        "M348 337 L330 371 H470 L452 337",
        "EL MOTOR."
      ],
      [
        "M350 371 Q327 410 380 453 Q370 424 400 405 Q430 424 420 453 Q473 410 450 371",
        "FOC PER ENLAIRAR-SE."
      ],
      [
        "M230 112 L242 79 L254 112 L287 124 L254 136 L242 169 L230 136 L197 124 Z",
        "UNA ESTRELLA."
      ],
      [
        "M581 176 L591 147 L601 176 L630 186 L601 196 L591 225 L581 196 L552 186 Z",
        "UNA ALTRA ESTRELLA."
      ]
    ]
  },
  {
    "id": "drac",
    "name": "DRAC",
    "group": "AVENTURES",
    "strokes": [
      [
        "M340 216 Q290 210 257 185 Q231 160 248 115 Q279 70 343 103 L370 75 L390 129 Q433 145 417 196",
        "UN CAP DE DRAC."
      ],
      [
        "M340 216 C283 249 278 352 351 396 Q431 445 494 365 Q559 414 636 337 Q583 363 548 309 Q506 252 437 282 L417 196",
        "EL COS I LA COA."
      ],
      [
        "M386 280 Q360 165 483 151 L469 204 L526 192 L505 262 L437 282",
        "UNA ALA DE DRAC."
      ],
      [
        "M398 393 Q366 428 320 423 Q302 416 320 401 L351 396",
        "UNA POTA."
      ],
      [
        "M450 407 Q442 440 487 429 L511 405",
        "L’ALTRA POTA."
      ],
      [
        "M286 137 a12 12 0 1 1 0 24 a12 12 0 1 1 0 -24",
        "UN ULL."
      ],
      [
        "M245 163 Q280 183 312 170",
        "UN SOMRIURE."
      ],
      [
        "M426 239 L450 222 L459 253 L480 245 L489 267",
        "LES PUNTES DE L’ESQUENA."
      ],
      [
        "M355 265 Q391 294 355 326 Q391 348 376 392",
        "LA PANXA DEL DRAC."
      ],
      [
        "M287 287 Q251 300 273 335 L308 327",
        "UNA POTETA DAVANT."
      ],
      [
        "M188 178 Q145 145 168 106 Q180 136 211 134 Q230 170 188 178",
        "UNA FLAMETA MÀGICA."
      ]
    ]
  },
  {
    "id": "tresor",
    "name": "COFRE DEL TRESOR",
    "group": "AVENTURES",
    "strokes": [
      [
        "M160 251 L510 251 L640 190 L640 343 L510 420 L160 420 Z",
        "EL COS DEL COFRE."
      ],
      [
        "M510 251 V420",
        "EL CANTÓ DEL COFRE."
      ],
      [
        "M160 251 Q152 85 310 80 H490 Q620 76 640 190",
        "LA TAPA CORBADA."
      ],
      [
        "M310 80 Q448 88 510 251",
        "LA FORMA DE LA TAPA."
      ],
      [
        "M206 251 V420",
        "UNA CINTA DE METALL."
      ],
      [
        "M462 251 V420",
        "L’ALTRA CINTA."
      ],
      [
        "M302 267 H368 V341 H302 Z",
        "EL PANY."
      ],
      [
        "M335 283 a10 10 0 1 1 0 20 L346 324 H324 L335 303",
        "EL FORAT DE LA CLAU."
      ],
      [
        "M160 385 H510 L640 311",
        "UNA RETXA DE LA FUSTA."
      ],
      [
        "M530 301 L620 257",
        "UN DETALL A UN COSTAT."
      ],
      [
        "M682 90 L692 58 L702 90 L734 100 L702 110 L692 142 L682 110 L650 100 Z",
        "UNA ESPURNA DE TRESOR."
      ]
    ]
  },
  {
    "id": "clau",
    "name": "CLAU MÀGICA",
    "group": "AVENTURES",
    "strokes": [
      [
        "M290 176 C257 84 141 72 97 153 C49 238 103 329 193 329 Q263 329 290 249 H467 V288 H506 V249 H548 V288 H587 V249 H626 V176 Z",
        "FES LA SILUETA DE LA CLAU."
      ],
      [
        "M190 145 C119 145 119 269 190 269 C261 269 261 145 190 145 Z",
        "EL FORAT DE LA CLAU."
      ],
      [
        "M316 212 H446",
        "UN DETALL DEL MÀNEC."
      ],
      [
        "M420 105 L434 66 L448 105 L487 119 L448 133 L434 172 L420 133 L381 119 Z",
        "UNA ESPURNA DE MÀGIA."
      ],
      [
        "M571 348 L585 309 L599 348 L638 362 L599 376 L585 415 L571 376 L532 362 Z",
        "UNA ALTRA ESPURNA."
      ]
    ]
  },
  {
    "id": "far",
    "name": "FAR",
    "group": "AVENTURES",
    "strokes": [
      [
        "M330 394 L355 171 H445 L470 394 Z",
        "LA TORRE DEL FAR."
      ],
      [
        "M335 171 V110 H465 V171 Z",
        "LA SALA DE LA LLUM."
      ],
      [
        "M312 110 L400 44 L488 110 Z",
        "LA TEULADA."
      ],
      [
        "M400 111 V171",
        "EL VIDRE DEL MIG."
      ],
      [
        "M368 111 V171",
        "UN ALTRE VIDRE."
      ],
      [
        "M432 111 V171",
        "I L’ALTRE."
      ],
      [
        "M347 238 L454 217",
        "UNA FRANJA DEL FAR."
      ],
      [
        "M340 300 L461 276",
        "UNA ALTRA FRANJA."
      ],
      [
        "M380 394 V345 Q400 321 420 345 V394",
        "LA PORTA."
      ],
      [
        "M319 133 L188 95",
        "UN RAIG DE LLUM."
      ],
      [
        "M481 133 L612 95",
        "L’ALTRE RAIG."
      ],
      [
        "M115 413 Q170 391 225 413 T335 413 T445 413 T555 413 T665 413",
        "LA MAR."
      ]
    ]
  },
  {
    "id": "globus",
    "name": "GLOBUS AEROSTÀTIC",
    "group": "AVENTURES",
    "strokes": [
      [
        "M400 43 C240 43 202 203 317 307 Q400 351 483 307 C598 203 560 43 400 43 Z",
        "UN GLOBUS BEN GROS."
      ],
      [
        "M400 43 C325 86 315 230 370 326",
        "UNA RETXA DEL GLOBUS."
      ],
      [
        "M400 43 C475 86 485 230 430 326",
        "L’ALTRA RETXA."
      ],
      [
        "M317 307 L357 385",
        "UNA CORDA."
      ],
      [
        "M483 307 L443 385",
        "L’ALTRA CORDA."
      ],
      [
        "M350 385 H450 L438 438 H362 Z",
        "LA CISTELLA."
      ],
      [
        "M353 401 H447",
        "UNA RETXA DE LA CISTELLA."
      ],
      [
        "M75 191 C52 151 115 132 141 163 Q183 113 222 160 Q242 191 203 202 H90 Z",
        "UN NÚVOL."
      ],
      [
        "M581 293 Q555 255 605 251 Q641 210 676 252 Q733 257 709 293 Z",
        "UN ALTRE NÚVOL."
      ]
    ]
  },
  {
    "id": "planeta",
    "name": "PLANETA AMB ANELLS",
    "group": "AVENTURES",
    "strokes": [
      [
        "M251 225 C257 55 490 36 543 195",
        "FES EL PLANETA."
      ],
      [
        "M251 225 C84 251 88 372 294 346 Q520 330 684 203 C754 148 658 125 531 155",
        "UN ANELL GROS."
      ],
      [
        "M250 252 C153 277 155 333 289 305 Q502 288 643 184 Q681 156 540 175",
        "L’ALTRE COSTAT DE L’ANELL."
      ],
      [
        "M278 350 C344 431 523 400 547 270",
        "ACABA EL PLANETA PER DAVALL L’ANELL."
      ],
      [
        "M294 137 Q382 185 476 126",
        "UNA FRANJA DEL PLANETA."
      ],
      [
        "M259 207 Q358 247 531 184",
        "UNA ALTRA FRANJA."
      ],
      [
        "M352 352 Q428 378 480 340",
        "UN DETALL A BAIX."
      ],
      [
        "M132 97 L143 65 L154 97 L186 108 L154 119 L143 151 L132 119 L100 108 Z",
        "UNA ESTRELLA."
      ],
      [
        "M641 365 L652 333 L663 365 L695 376 L663 387 L652 419 L641 387 L609 376 Z",
        "I UNA ALTRA."
      ]
    ]
  },
  {
    "id": "casa",
    "name": "CASA DE CONTE",
    "group": "COSES",
    "strokes": [
      [
        "M246 217 L246 420 H554 V217",
        "LES PARETS DE LA CASETA."
      ],
      [
        "M195 217 Q281 146 400 50 Q519 146 605 217 Z",
        "UNA TEULADA DE CONTE."
      ],
      [
        "M471 107 V60 H512 V144",
        "UNA XEMENEIA."
      ],
      [
        "M355 420 V321 Q400 264 445 321 V420",
        "UNA PORTA ARRODONIDA."
      ],
      [
        "M422 365 a7 7 0 1 1 0 14 a7 7 0 1 1 0 -14",
        "EL POM DE LA PORTA."
      ],
      [
        "M276 258 H332 V322 H276 Z",
        "UNA FINESTRA."
      ],
      [
        "M304 258 V322",
        "EL VIDRE."
      ],
      [
        "M276 290 H332",
        "UNA RETXA."
      ],
      [
        "M468 258 H524 V322 H468 Z",
        "L’ALTRA FINESTRA."
      ],
      [
        "M496 258 V322",
        "EL VIDRE."
      ],
      [
        "M468 290 H524",
        "UNA RETXA."
      ],
      [
        "M400 126 a24 24 0 1 1 0 48 a24 24 0 1 1 0 -48",
        "UNA FINESTRETA REDONA."
      ],
      [
        "M355 420 L308 452 H492 L445 420",
        "UN CAMINET FINS A LA PORTA."
      ]
    ]
  },
  {
    "id": "gelat",
    "name": "GELAT",
    "group": "COSES",
    "strokes": [
      [
        "M270 248 Q220 227 240 169 Q246 115 297 108 Q284 45 355 38 Q407 27 429 82 Q489 48 523 106 Q573 122 564 183 Q590 240 530 248 Q501 267 470 246 Q440 270 400 247 Q360 270 330 246 Q299 266 270 248 Z",
        "UN GELAT DE TRES BOLLES."
      ],
      [
        "M280 252 L400 441 L520 252",
        "EL CON DE GALETA."
      ],
      [
        "M311 301 L472 326",
        "UNA RETXA DE LA GALETA."
      ],
      [
        "M346 356 L439 377",
        "UNA ALTRA RETXA."
      ],
      [
        "M326 326 L388 265",
        "UNA RETXA CREUADA."
      ],
      [
        "M365 385 L488 262",
        "I UNA ALTRA."
      ],
      [
        "M332 119 L347 104",
        "UN DETALL DE XOCOLATA."
      ],
      [
        "M457 151 L477 166",
        "UN ALTRE DETALL."
      ],
      [
        "M380 198 L397 185",
        "DECORA EL GELAT."
      ]
    ]
  },
  {
    "id": "paraigua",
    "name": "PARAIGUA",
    "group": "COSES",
    "strokes": [
      [
        "M138 252 Q188 55 400 55 Q612 55 662 252 Q619 211 575 252 Q530 211 486 252 Q443 211 400 252 Q357 211 314 252 Q270 211 225 252 Q181 211 138 252 Z",
        "LA TELA DEL PARAIGUA."
      ],
      [
        "M400 55 Q280 128 225 252",
        "UNA BARNILLA."
      ],
      [
        "M400 55 Q351 128 314 252",
        "UNA ALTRA."
      ],
      [
        "M400 55 Q449 128 486 252",
        "UNA A L’ALTRE COSTAT."
      ],
      [
        "M400 55 Q520 128 575 252",
        "ACABA LES BARNILLES."
      ],
      [
        "M400 252 V385 Q400 435 445 435 Q480 435 480 400",
        "EL MÀNEC CORBAT."
      ],
      [
        "M400 55 V26",
        "LA PUNTA."
      ],
      [
        "M172 311 L151 353",
        "UNA RETXA DE PLUJA."
      ],
      [
        "M251 342 L230 384",
        "MÉS PLUJA."
      ],
      [
        "M589 311 L568 353",
        "I MÉS PLUJA."
      ]
    ]
  },
  {
    "id": "vaixell-paper",
    "name": "BARQUETA DE PAPER",
    "group": "COSES",
    "strokes": [
      [
        "M147 277 L653 277 L568 384 H232 Z",
        "EL CASC DE LA BARQUETA."
      ],
      [
        "M147 277 L400 66 L653 277",
        "LA PUNTA DE PAPER."
      ],
      [
        "M147 277 L400 336 L653 277",
        "EL PLEC DE DAVANT."
      ],
      [
        "M400 66 L400 336",
        "EL PLEC DEL MIG."
      ],
      [
        "M232 384 L400 336 L568 384",
        "EL PLEC DE BAIX."
      ],
      [
        "M83 420 Q136 395 189 420 T295 420 T401 420 T507 420 T613 420 T719 420",
        "UNA ONA DE LA MAR."
      ]
    ]
  },
  {
    "id": "camera",
    "name": "CÀMERA DE FOTOS",
    "group": "COSES",
    "strokes": [
      [
        "M181 158 H301 L331 105 H469 L499 158 H619 Q652 158 652 191 V370 Q652 403 619 403 H181 Q148 403 148 370 V191 Q148 158 181 158 Z",
        "LA CAPSA DE LA CÀMERA."
      ],
      [
        "M400 190 a96 96 0 1 1 0 192 a96 96 0 1 1 0 -192",
        "UN OBJECTIU GROS."
      ],
      [
        "M400 220 a66 66 0 1 1 0 132 a66 66 0 1 1 0 -132",
        "EL VIDRE DE L’OBJECTIU."
      ],
      [
        "M370 249 Q390 230 409 241",
        "UN REFLEX DE LLUM."
      ],
      [
        "M188 190 H264 V242 H188 Z",
        "EL FLAIX."
      ],
      [
        "M539 190 H613 V231 H539 Z",
        "UN DETALL."
      ],
      [
        "M198 158 V133 H264 V158",
        "EL BOTÓ DE FER FOTOS."
      ],
      [
        "M148 265 H284",
        "UNA FRANJA."
      ],
      [
        "M516 265 H652",
        "ACABA LA FRANJA."
      ]
    ]
  },
  {
    "id": "bicicleta",
    "name": "BICICLETA",
    "group": "COSES",
    "strokes": [
      [
        "M218 220 a105 105 0 1 1 0 210 a105 105 0 1 1 0 -210",
        "UNA RODA."
      ],
      [
        "M582 220 a105 105 0 1 1 0 210 a105 105 0 1 1 0 -210",
        "L’ALTRA RODA."
      ],
      [
        "M218 325 L350 181 L445 325 Z",
        "PART DEL QUADRE."
      ],
      [
        "M350 181 H513 L445 325",
        "ACABA EL QUADRE."
      ],
      [
        "M582 325 L490 133 L529 96",
        "EL MANILLAR."
      ],
      [
        "M529 96 H590",
        "EL MÀNEC."
      ],
      [
        "M350 181 L330 129",
        "EL PAL DEL SEIENT."
      ],
      [
        "M296 129 H370",
        "EL SEIENT."
      ],
      [
        "M445 305 a20 20 0 1 1 0 40 a20 20 0 1 1 0 -40",
        "EL PEDAL."
      ],
      [
        "M445 325 L471 367 H503",
        "UN PEDAL PER FER FORÇA."
      ]
    ]
  },
  {
    "id": "tassa",
    "name": "TASSA DE XOCOLATA",
    "group": "COSES",
    "strokes": [
      [
        "M225 167 C225 115 555 115 555 167 C555 219 225 219 225 167 Z",
        "LA BOCA DE LA TASSA."
      ],
      [
        "M225 167 Q222 362 307 389 Q390 419 473 389 Q558 362 555 167",
        "EL COS DE LA TASSA."
      ],
      [
        "M553 213 C674 172 701 332 536 343",
        "UNA ANSA."
      ],
      [
        "M549 244 C614 211 627 296 546 310",
        "EL FORAT DE L’ANSA."
      ],
      [
        "M333 161 Q390 141 447 161",
        "LA XOCOLATA."
      ],
      [
        "M346 96 C303 60 384 47 350 17",
        "VAPOR QUE PUJA."
      ],
      [
        "M442 96 C399 60 480 47 446 17",
        "MÉS VAPOR."
      ],
      [
        "M390 275 C335 215 295 283 390 345 C485 283 445 215 390 275 Z",
        "UN COR PER DECORAR."
      ]
    ]
  },
  {
    "id": "estel",
    "name": "ESTEL",
    "group": "COSES",
    "strokes": [
      [
        "M400 40 L590 200 L400 364 L210 200 Z",
        "FES UN ESTEL."
      ],
      [
        "M400 40 V364",
        "UNA RETXA DEL MIG."
      ],
      [
        "M210 200 H590",
        "UNA RETXA TRAVESSERA."
      ],
      [
        "M400 364 Q455 373 420 402 Q390 429 455 453",
        "LA COA QUE VOLA."
      ],
      [
        "M427 389 L377 372 L393 414 Z",
        "UN LLAÇ."
      ],
      [
        "M427 389 L477 372 L461 414 Z",
        "L’ALTRA PART DEL LLAÇ."
      ],
      [
        "M129 125 Q171 100 213 125",
        "EL VENT."
      ],
      [
        "M570 90 Q620 65 670 90",
        "MÉS VENT."
      ]
    ]
  },
  {
    "id": "horitzontal",
    "name": "RETXA HORITZONTAL",
    "group": "TRAÇOS",
    "strokes": [
      [
        "M100 240 L700 240",
        "VES CAP A LA DRETA."
      ]
    ]
  },
  {
    "id": "vertical",
    "name": "RETXA VERTICAL",
    "group": "TRAÇOS",
    "strokes": [
      [
        "M400 75 L400 405",
        "BAIXA A POC A POC."
      ]
    ]
  },
  {
    "id": "diagonal",
    "name": "RETXA DIAGONAL",
    "group": "TRAÇOS",
    "strokes": [
      [
        "M160 80 L640 400",
        "BAIXA EN DIAGONAL."
      ]
    ]
  },
  {
    "id": "corba",
    "name": "CORBA",
    "group": "TRAÇOS",
    "strokes": [
      [
        "M160 370 Q400 -160 640 370",
        "PUJA I TORNA A BAIXAR."
      ]
    ]
  },
  {
    "id": "ona",
    "name": "ONA",
    "group": "TRAÇOS",
    "strokes": [
      [
        "M100 240 C200 60 300 60 400 240 S600 420 700 240",
        "FES UNA ONA SUAU."
      ]
    ]
  },
  {
    "id": "espiral",
    "name": "ESPIRAL",
    "group": "TRAÇOS",
    "strokes": [
      [
        "M400 240 C435 198 477 246 442 290 C378 365 265 277 317 182 C390 49 591 121 590 266 C587 423 339 464 210 330",
        "GIRA I FES VOLTES MÉS GROSSES."
      ]
    ]
  },
  {
    "id": "zigzag",
    "name": "ZIG-ZAG",
    "group": "TRAÇOS",
    "strokes": [
      [
        "M100 340 L200 140 L300 340 L400 140 L500 340 L600 140 L700 340",
        "PUJA I BAIXA FENT PUNTES."
      ]
    ]
  },
  {
    "id": "llaços",
    "name": "LLAÇOS",
    "group": "TRAÇOS",
    "strokes": [
      [
        "M100 280 C170 280 250 65 320 145 C390 225 240 350 230 260 C220 180 395 70 460 145 C530 225 380 350 370 260 C360 180 535 70 600 145 C665 225 520 350 510 260 Q550 200 700 280",
        "FES VOLTES SENSE ATURAR-TE."
      ]
    ]
  },
  {
    "id": "cercle",
    "name": "CERCLE",
    "group": "FORMES",
    "strokes": [
      [
        "M400 76 A164 164 0 1 1 400 404 A164 164 0 1 1 400 76",
        "FES TOTA LA VOLTA."
      ]
    ]
  },
  {
    "id": "oval",
    "name": "OVAL",
    "group": "FORMES",
    "strokes": [
      [
        "M400 95 A220 145 0 1 1 400 385 A220 145 0 1 1 400 95",
        "FES UNA VOLTA ALLARGADA."
      ]
    ]
  },
  {
    "id": "quadrat",
    "name": "QUADRAT",
    "group": "FORMES",
    "strokes": [
      [
        "M240 80 H560 V400 H240 Z",
        "FES QUATRE COSTATS IGUALS."
      ]
    ]
  },
  {
    "id": "rectangle",
    "name": "RECTANGLE",
    "group": "FORMES",
    "strokes": [
      [
        "M150 115 H650 V365 H150 Z",
        "FES DOS COSTATS LLARGS I DOS CURTS."
      ]
    ]
  },
  {
    "id": "triangle",
    "name": "TRIANGLE",
    "group": "FORMES",
    "strokes": [
      [
        "M400 72 L210 400 L590 400 Z",
        "BAIXA, FES LA BASE I TORNA A PUJAR."
      ]
    ]
  },
  {
    "id": "rombe",
    "name": "ROMBE",
    "group": "FORMES",
    "strokes": [
      [
        "M400 55 L610 240 L400 425 L190 240 Z",
        "UNEIX LES QUATRE PUNTES."
      ]
    ]
  },
  {
    "id": "estrella",
    "name": "ESTRELLA",
    "group": "FORMES",
    "strokes": [
      [
        "M400 50 L449 180 L587 185 L480 270 L518 405 L400 325 L282 405 L320 270 L213 185 L351 180 Z",
        "UNEIX LES CINC PUNTES."
      ]
    ]
  },
  {
    "id": "cor",
    "name": "COR",
    "group": "FORMES",
    "strokes": [
      [
        "M400 135 C280 20 160 160 245 275 Q315 358 400 422 Q485 358 555 275 C640 160 520 20 400 135 Z",
        "FES DUES CORBES I UNA PUNTA."
      ]
    ]
  },
  {
    "id": "n2-moix",
    "name": "MOIX A LA FINESTRA",
    "group": "ANIMALS",
    "level": 2,
    "strokes": [
      [
        "M251 204 L244 99 Q280 107 310 148 Q351 132 389 148 L451 99 L447 202 C475 249 435 291 350 291 C269 291 226 250 251 204 Z",
        "FES EL CAP AMB LES ORELLES."
      ],
      [
        "M263 139 L269 181 L295 155",
        "DINS UNA ORELLA."
      ],
      [
        "M404 155 L431 180 L435 139",
        "I DINS L’ALTRA."
      ],
      [
        "M277 215 Q294 196 311 215",
        "UN ULL MIG TANCAT."
      ],
      [
        "M387 215 Q404 196 421 215",
        "I L’ALTRE ULL."
      ],
      [
        "M333 232 L366 232 Q350 251 333 232 Z",
        "EL NASET."
      ],
      [
        "M350 248 Q331 270 313 253",
        "UN SOMRIURE."
      ],
      [
        "M350 248 Q369 270 387 253",
        "I L’ALTRA MEITAT."
      ],
      [
        "M275 240 L217 225",
        "UN BIGOTI."
      ],
      [
        "M424 240 L482 225",
        "I UN ALTRE."
      ],
      [
        "M303 288 Q260 331 282 389 L435 389 Q462 333 401 287",
        "EL COS ASSEGUT."
      ],
      [
        "M434 383 C535 408 580 330 526 305 Q500 292 495 317 Q549 343 481 365 L444 365",
        "UNA CUA BEN LLARGA."
      ],
      [
        "M336 321 L331 388",
        "UNA POTA."
      ],
      [
        "M390 321 L395 388",
        "I L’ALTRA POTA."
      ],
      [
        "M190 389 L609 389 L609 414 L190 414 Z",
        "LA FINESTRA ON DESCANSA."
      ]
    ]
  },
  {
    "id": "n2-conill",
    "name": "CONILL I PASTANAGA",
    "group": "ANIMALS",
    "level": 2,
    "strokes": [
      [
        "M269 175 C223 105 232 34 258 32 Q295 29 316 147",
        "UNA ORELLA LLARGA."
      ],
      [
        "M342 145 C344 56 391 27 408 55 Q421 90 382 164",
        "L’ALTRA ORELLA."
      ],
      [
        "M269 175 Q285 150 316 147 Q329 140 342 145 Q368 148 382 164 C432 189 427 253 391 274 Q326 306 266 271 C226 245 226 199 269 175 Z",
        "EL CAP RODONET."
      ],
      [
        "M258 59 Q248 103 285 148",
        "DINS UNA ORELLA."
      ],
      [
        "M388 62 Q394 102 365 146",
        "DINS L’ALTRA."
      ],
      [
        "M282 197 a9 15 0 1 1 0 30 a9 15 0 1 1 0 -30",
        "UN ULL."
      ],
      [
        "M367 197 a9 15 0 1 1 0 30 a9 15 0 1 1 0 -30",
        "I L’ALTRE."
      ],
      [
        "M311 237 L338 237 L325 250 Z",
        "EL NASET."
      ],
      [
        "M325 250 Q304 270 292 254",
        "UNA GALTA CONTENTA."
      ],
      [
        "M325 250 Q346 270 358 254",
        "I L’ALTRA."
      ],
      [
        "M280 282 Q237 327 262 397 Q328 434 403 400 Q437 356 383 280",
        "EL COS."
      ],
      [
        "M278 395 Q238 383 219 405 Q212 424 274 424 L313 424",
        "UNA POTA."
      ],
      [
        "M375 399 Q417 382 438 406 Q443 424 384 424 L349 424",
        "L’ALTRA POTA."
      ],
      [
        "M302 323 Q357 306 378 341 L448 362 Q425 390 363 363 Q324 361 302 323 Z",
        "UNA PASTANAGA."
      ],
      [
        "M446 362 Q475 319 492 337 Q495 354 456 368 Q499 361 508 380 Q487 393 448 372",
        "LES FULLES DE LA PASTANAGA."
      ]
    ]
  },
  {
    "id": "n2-guineu",
    "name": "GUINEU ADORMIDA",
    "group": "ANIMALS",
    "level": 2,
    "strokes": [
      [
        "M230 215 Q208 154 229 108 L302 163 Q352 142 395 166 L461 109 Q474 176 449 221 L403 278 Q330 323 258 269 Z",
        "EL CAP AMB DUES PUNTES."
      ],
      [
        "M240 143 L278 176 L247 197 Z",
        "DINS UNA ORELLA."
      ],
      [
        "M439 143 L417 194 L395 177 Z",
        "DINS L’ALTRA."
      ],
      [
        "M250 232 Q282 230 307 269 Q330 291 355 269 Q386 230 433 232",
        "LES GALTES CLARES."
      ],
      [
        "M271 226 Q289 239 307 226",
        "UN ULL TANCAT."
      ],
      [
        "M364 226 Q382 239 400 226",
        "I L’ALTRE."
      ],
      [
        "M317 272 Q332 263 347 272 Q332 290 317 272 Z",
        "EL NAS."
      ],
      [
        "M414 269 C486 239 528 264 545 292 Q531 307 550 321 Q493 376 273 372 Q241 358 231 345 Q229 306 259 277",
        "EL COS ARROMANGAT."
      ],
      [
        "M273 372 C321 433 522 438 603 353 C660 293 613 245 560 281 Q535 305 550 321 C495 376 376 355 273 372 Z",
        "UNA CUA GROSSA COM UN COIXÍ."
      ],
      [
        "M548 325 Q572 334 572 369",
        "LA PUNTA DE LA CUA."
      ],
      [
        "M290 327 Q309 309 344 321 Q354 340 333 350 L292 350",
        "UNA POTA DAVANT."
      ],
      [
        "M385 102 Q399 89 413 102 Q399 115 385 128 L413 128",
        "UNA Z PETITA: DORM!"
      ],
      [
        "M459 65 L493 65 L459 99 L493 99",
        "UNA Z MÉS GROSSA."
      ]
    ]
  },
  {
    "id": "n2-tortuga",
    "name": "TORTUGA MARINA",
    "group": "ANIMALS",
    "level": 2,
    "strokes": [
      [
        "M380 107 a180 132 0 1 1 0 264 a180 132 0 1 1 0 -264",
        "COMENÇA AMB UN OVAL."
      ],
      [
        "M548 191 C611 138 669 165 663 216 Q650 262 551 258",
        "EL CAP."
      ],
      [
        "M613 189 a7 7 0 1 1 0 14 a7 7 0 1 1 0 -14",
        "UN ULL."
      ],
      [
        "M628 231 Q647 234 654 221",
        "UN SOMRIURE."
      ],
      [
        "M266 131 Q215 65 156 78 Q168 139 222 190",
        "UNA ALETA DAVANT."
      ],
      [
        "M263 345 Q212 417 164 404 Q171 351 220 296",
        "UNA ALETA DARRERE."
      ],
      [
        "M472 127 Q513 57 562 78 Q552 133 521 160",
        "L’ALTRA ALETA."
      ],
      [
        "M472 352 Q516 419 570 397 Q551 342 525 312",
        "I LA DARRERA."
      ],
      [
        "M201 226 L161 239 L201 252",
        "UNA CUA PETITA."
      ],
      [
        "M380 152 L461 197 L461 278 L380 326 L299 278 L299 197 Z",
        "UN HEXÀGON AL MIG."
      ],
      [
        "M380 152 L380 107",
        "UNA RATXA CAP AMUNT."
      ],
      [
        "M461 197 L539 178",
        "UNA RATXA CAP EL COSTAT."
      ],
      [
        "M461 278 L525 316",
        "UNA RATXA CAP AVALL."
      ],
      [
        "M299 278 L234 316",
        "UNA RATXA A L’ALTRE COSTAT."
      ],
      [
        "M299 197 L221 178",
        "LA DARRERA RATXA."
      ]
    ],
    "seed": "OVAL"
  },
  {
    "id": "n2-ocell",
    "name": "OCELL A UNA BRANCA",
    "group": "ANIMALS",
    "level": 2,
    "strokes": [
      [
        "M265 174 C260 104 328 64 390 88 Q447 106 451 164",
        "COMENÇA AMB EL CAP RODONET."
      ],
      [
        "M451 164 C505 169 548 211 552 257 Q576 258 635 226 Q618 291 556 316 C464 378 341 344 298 288 Q268 250 279 209",
        "EL COS I LA COA, TOT SEGUIT."
      ],
      [
        "M265 174 L210 198 L279 209",
        "FES UN BEC PETIT."
      ],
      [
        "M329 156 C329 143 350 143 350 156 C350 169 329 169 329 156",
        "UN ULL BEN DESPERT."
      ],
      [
        "M340 156 L342 156",
        "LA PUPIL·LA."
      ],
      [
        "M384 194 C423 179 473 198 510 244 Q464 298 411 269 Q369 249 384 194 Z",
        "UNA ALA EN FORMA DE FULLA."
      ],
      [
        "M412 218 Q445 227 464 250",
        "UNA PLOMA."
      ],
      [
        "M407 282 Q395 294 383 298",
        "UNA ALTRA PLOMA."
      ],
      [
        "M371 336 L366 366 Q348 366 345 377 Q366 383 387 374",
        "UNA POTETA."
      ],
      [
        "M456 343 L453 366 Q436 367 434 378 Q454 385 475 374",
        "I L’ALTRA POTETA."
      ],
      [
        "M136 386 Q285 371 345 377",
        "COMENÇA LA BRANCA."
      ],
      [
        "M387 374 Q410 373 434 378",
        "CONTINUA LA BRANCA."
      ],
      [
        "M475 374 Q575 376 676 353 Q630 393 508 401 Q292 411 136 386 Z",
        "ACABA LA BRANCA."
      ],
      [
        "M586 373 Q602 333 650 328 Q639 362 586 373 Z",
        "UNA FULLA A LA BRANCA."
      ],
      [
        "M240 393 Q201 437 170 424 Q182 392 240 393 Z",
        "UNA FULLA MÉS."
      ]
    ]
  },
  {
    "id": "n2-cavallet",
    "name": "CAVALLET DE MAR",
    "group": "ANIMALS",
    "level": 2,
    "strokes": [
      [
        "M337 91 C369 39 468 48 488 118 C509 179 452 221 462 268 C469 306 536 336 513 387 C489 436 410 416 417 370 Q421 341 449 352 Q468 362 453 378",
        "UNA CORBA LLARGA QUE ACABA EN ESPIRAL."
      ],
      [
        "M337 91 Q310 94 299 125 L242 142 Q219 156 238 174 L309 177 Q323 191 346 197",
        "EL MORRO LLARG DEL CAVALLET."
      ],
      [
        "M346 197 Q354 221 324 256 C287 316 311 373 363 402 Q431 445 492 407",
        "EL PIT I LA PANXA."
      ],
      [
        "M488 118 Q513 150 490 178",
        "UNA CRESTA DAMUNT EL COLL."
      ],
      [
        "M491 215 Q565 191 551 246 Q539 282 462 268",
        "UNA ALETETA DARRERE."
      ],
      [
        "M488 225 Q525 220 534 229",
        "UNA RETXA DE L’ALETA."
      ],
      [
        "M493 244 L534 242",
        "UNA ALTRA RETXA."
      ],
      [
        "M375 119 C375 101 399 101 399 119 C399 137 375 137 375 119",
        "UN ULL GROS."
      ],
      [
        "M387 119 L389 119",
        "LA PUPIL·LA."
      ],
      [
        "M243 160 Q257 166 271 160",
        "UNA BOQUETA."
      ],
      [
        "M332 254 Q365 272 415 254",
        "LA PRIMERA RETXA DE LA PANXA."
      ],
      [
        "M318 283 Q362 305 421 283",
        "UNA RETXA MÉS."
      ],
      [
        "M318 316 Q357 339 426 315",
        "UNA ALTRA RETXA."
      ],
      [
        "M332 350 Q371 366 409 349",
        "LA DARRERA RETXA."
      ],
      [
        "M613 127 C613 99 649 99 649 127 C649 155 613 155 613 127",
        "UNA BIMBOLLA."
      ],
      [
        "M579 84 C579 70 597 70 597 84 C597 98 579 98 579 84",
        "UNA BIMBOLLETA."
      ]
    ]
  },
  {
    "id": "n2-drac-petit",
    "name": "DRAC PETIT",
    "group": "ANIMALS",
    "level": 2,
    "strokes": [
      [
        "M294 166 C260 108 304 61 372 77 Q422 83 439 127 L496 141 Q524 154 505 181 Q482 202 427 198 Q402 235 354 222 Q313 211 294 166 Z",
        "EL CAP I EL MORRO RODONET."
      ],
      [
        "M310 88 Q287 39 327 63 L350 76",
        "UNA BANYETA."
      ],
      [
        "M382 79 Q406 30 426 66 L421 105",
        "L’ALTRA BANYETA."
      ],
      [
        "M343 222 C295 268 306 351 365 389 Q420 421 483 388",
        "EL COS ASSEGUT."
      ],
      [
        "M427 198 Q482 242 487 296",
        "EL COLL I L’ESQUENA."
      ],
      [
        "M487 296 Q574 314 615 246 Q648 344 552 372 L483 388",
        "UNA COA MOLT LLARGA."
      ],
      [
        "M484 282 Q517 205 584 194 Q565 235 565 274 Q531 251 512 298",
        "UNA ALA PETITA."
      ],
      [
        "M512 298 Q548 237 584 194",
        "EL PLEC DE L’ALA."
      ],
      [
        "M348 290 Q375 270 404 294 L382 330 Q364 345 350 328",
        "UNA POTETA DAVANT."
      ],
      [
        "M447 329 C418 315 397 349 416 377 L450 392 Q474 394 483 388",
        "UNA POTA DOBLEGADA."
      ],
      [
        "M357 388 Q331 400 346 420 L413 420 Q421 408 415 400",
        "UN PEU."
      ],
      [
        "M477 390 Q504 403 487 420 L430 420",
        "L’ALTRE PEU."
      ],
      [
        "M372 138 C372 120 398 120 398 138 C398 156 372 156 372 138",
        "UN ULL CONTENT."
      ],
      [
        "M385 138 L387 138",
        "LA PUPIL·LA."
      ],
      [
        "M492 156 L487 156",
        "EL FORADET DEL NAS."
      ],
      [
        "M433 180 Q464 189 492 177",
        "UN SOMRIURE."
      ],
      [
        "M454 230 Q446 261 451 280",
        "LA PANXETA."
      ]
    ]
  },
  {
    "id": "n2-erico",
    "name": "ERIÇÓ AMB POMA",
    "group": "ANIMALS",
    "level": 2,
    "strokes": [
      [
        "M198 293 L178 253 L219 250 L200 207 L248 211 L243 162 L288 185 L306 131 L345 168 L379 116 L408 169 L452 136 L470 188 L521 167 L530 215 Q576 240 566 300 Q560 361 426 384 Q276 405 198 293 Z",
        "UNA ESQUENA PLENA DE PUNTES."
      ],
      [
        "M530 215 Q584 224 599 268 L642 286 Q614 326 565 329",
        "EL MORRO."
      ],
      [
        "M639 274 a10 12 0 1 1 0 24 a10 12 0 1 1 0 -24",
        "EL NASET."
      ],
      [
        "M568 246 a8 11 0 1 1 0 22 a8 11 0 1 1 0 -22",
        "UN ULL."
      ],
      [
        "M581 303 Q604 315 621 300",
        "UN SOMRIURE."
      ],
      [
        "M517 269 Q491 231 472 262 Q461 292 498 300",
        "UNA ORELLA."
      ],
      [
        "M269 371 Q243 406 284 408 L324 408 L336 382",
        "UNA POTA."
      ],
      [
        "M445 381 L459 409 Q501 414 518 386",
        "L’ALTRA POTA."
      ],
      [
        "M253 251 L275 276 L296 239",
        "UN GRUP DE PUNXES."
      ],
      [
        "M326 221 L347 256 L369 217",
        "MÉS PUNXES."
      ],
      [
        "M391 284 L420 316 L444 277",
        "I MÉS PUNXES."
      ],
      [
        "M284 85 C240 48 202 85 224 128 Q252 161 284 132 Q316 161 344 128 C366 85 328 48 284 85 Z",
        "UNA POMA DAMUNT L’ESQUENA."
      ],
      [
        "M284 85 Q279 51 296 33",
        "EL CAPOLL."
      ],
      [
        "M290 59 Q321 25 353 48 Q322 76 290 59 Z",
        "UNA FULLA DE LA POMA."
      ]
    ]
  },
  {
    "id": "n2-pomera",
    "name": "POMERA",
    "group": "NATURA",
    "level": 2,
    "strokes": [
      [
        "M342 402 L355 272 L300 220 L315 205 L381 253 L389 178 L408 178 L414 253 L479 205 L495 220 L437 278 L449 402 Z",
        "EL TRONC I LES BRANQUES."
      ],
      [
        "M300 220 C210 237 188 158 235 123 Q221 67 292 57 Q325 12 383 48 Q437 21 478 60 Q552 43 568 111 C638 132 610 223 495 220",
        "LA COPA DE LA POMERA."
      ],
      [
        "M265 137 C233 117 211 148 231 175 Q249 192 265 177 Q284 193 300 174 C320 148 297 117 265 137 Z",
        "UNA POMA."
      ],
      [
        "M265 137 L271 118",
        "EL CAPOLL."
      ],
      [
        "M405 102 C374 82 353 113 372 139 Q390 157 405 141 Q423 157 442 139 C460 113 437 82 405 102 Z",
        "UNA ALTRA POMA."
      ],
      [
        "M405 102 Q411 91 424 85",
        "EL CAPOLL."
      ],
      [
        "M515 159 C484 139 462 170 482 197 Q499 214 515 199 Q533 215 550 197 C569 170 546 139 515 159 Z",
        "LA TERCERA POMA."
      ],
      [
        "M515 159 L521 139",
        "EL CAPOLL."
      ],
      [
        "M355 325 Q365 342 360 365",
        "UNA RETXA DE L'ESCORÇA."
      ],
      [
        "M417 302 Q404 324 418 345",
        "I UNA ALTRA."
      ],
      [
        "M160 406 Q240 392 342 402",
        "UN POC D'HERBA."
      ],
      [
        "M449 402 Q551 392 641 406",
        "MÉS HERBA DAVALL LA POMERA."
      ],
      [
        "M183 402 L172 380 L190 393 L203 374 L209 402",
        "HERBETA."
      ]
    ]
  },
  {
    "id": "n2-ram",
    "name": "RAM DE FLORS",
    "group": "NATURA",
    "level": 2,
    "strokes": [
      [
        "M300 299 L500 299 L469 423 L331 423 Z",
        "COMENÇA AMB UN TRAPEZI."
      ],
      [
        "M290 278 L510 278 L510 303 L290 303 Z",
        "EL CANTELL DEL COSSIOLET."
      ],
      [
        "M400 277 L400 152",
        "EL BROT DE LA FLOR CENTRAL."
      ],
      [
        "M400 94 C367 45 337 84 365 115 C309 115 320 163 375 150 C350 194 400 211 414 160 C451 199 485 165 440 142 C496 122 465 76 427 109 Q430 62 400 94 Z",
        "LES FULLES DE LA FLOR."
      ],
      [
        "M400 113 a19 19 0 1 1 0 38 a19 19 0 1 1 0 -38",
        "EL COR DE LA FLOR."
      ],
      [
        "M356 278 Q330 234 295 182",
        "UN BROT A L'ESQUERRA."
      ],
      [
        "M295 182 C249 188 235 145 259 122 Q285 105 307 143 Q327 103 351 130 C372 167 332 196 295 182 Z",
        "UNA FLOR EN FORMA DE TULIPA."
      ],
      [
        "M445 277 Q470 227 510 181",
        "UN BROT A LA DRETA."
      ],
      [
        "M510 181 C470 189 445 147 470 123 Q496 104 520 143 Q543 101 567 130 C590 168 548 196 510 181 Z",
        "L'ALTRA TULIPA."
      ],
      [
        "M372 265 Q298 254 310 210 Q359 216 372 265 Z",
        "UNA FULLA."
      ],
      [
        "M426 260 Q492 219 500 255 Q469 280 426 260 Z",
        "UNA ALTRA FULLA."
      ],
      [
        "M343 353 Q400 383 457 353",
        "DECORA EL COSSIOLET."
      ],
      [
        "M344 383 Q400 413 456 383",
        "UNA ALTRA CORBA."
      ]
    ],
    "seed": "TRAPEZI"
  },
  {
    "id": "n2-bolets",
    "name": "BOSQUET DE BOLETS",
    "group": "NATURA",
    "level": 2,
    "strokes": [
      [
        "M184 227 Q205 104 331 102 Q456 104 478 227 Z",
        "EL CAPELL DEL BOLET GROS."
      ],
      [
        "M292 227 Q299 300 261 372 Q330 409 401 372 Q364 300 373 227",
        "EL PEU."
      ],
      [
        "M221 210 Q331 237 441 210",
        "UNA CORBA DAVALL EL CAPELL."
      ],
      [
        "M260 146 a17 17 0 1 1 0 34 a17 17 0 1 1 0 -34",
        "UNA TACA RODONA."
      ],
      [
        "M343 117 a23 23 0 1 1 0 46 a23 23 0 1 1 0 -46",
        "UNA TACA MÉS GROSSA."
      ],
      [
        "M411 163 a15 15 0 1 1 0 30 a15 15 0 1 1 0 -30",
        "I UNA DE PETITA."
      ],
      [
        "M478 299 Q494 220 568 220 Q644 220 660 299 Z",
        "EL CAPELL DEL BOLET PETIT."
      ],
      [
        "M542 299 Q547 338 527 378 Q568 398 608 378 Q588 338 594 299",
        "EL PEU PETIT."
      ],
      [
        "M535 252 a11 11 0 1 1 0 22 a11 11 0 1 1 0 -22",
        "UNA TACA PETITA."
      ],
      [
        "M589 239 a13 13 0 1 1 0 26 a13 13 0 1 1 0 -26",
        "UNA ALTRA TACA."
      ],
      [
        "M165 400 Q320 381 460 400 Q550 392 665 405",
        "EL TERRA DEL BOSC."
      ],
      [
        "M185 397 L172 371 L192 385 L203 365 L211 395",
        "UN POC D'HERBA."
      ],
      [
        "M467 398 L452 369 L476 388 L491 372 L493 398",
        "I MÉS HERBA."
      ]
    ]
  },
  {
    "id": "n2-arc",
    "name": "ARC DE SANT MARTÍ",
    "group": "NATURA",
    "level": 2,
    "strokes": [
      [
        "M156 331 C156 12 644 12 644 331",
        "UNA CORBA MOLT GROSSA."
      ],
      [
        "M187 331 C187 54 613 54 613 331",
        "UNA SEGONA CORBA."
      ],
      [
        "M218 331 C218 95 582 95 582 331",
        "UNA TERCERA CORBA."
      ],
      [
        "M249 331 C249 137 551 137 551 331",
        "UNA ALTRA CORBA."
      ],
      [
        "M280 331 C280 178 520 178 520 331",
        "I LA DARRERA CORBA."
      ],
      [
        "M124 384 Q95 347 140 337 Q151 316 184 331 Q220 319 251 331 Q294 320 301 366 Q317 395 279 412 L145 412 Q119 409 124 384 Z",
        "UN NÚVOL A L'ESQUERRA."
      ],
      [
        "M499 366 Q506 320 549 331 Q580 319 616 331 Q652 316 660 337 Q705 347 676 384 Q681 409 655 412 L521 412 Q483 395 499 366 Z",
        "UN NÚVOL A LA DRETA."
      ],
      [
        "M365 334 L365 312",
        "UNA GOTETA DE PLUJA."
      ],
      [
        "M435 362 L435 340",
        "I UNA ALTRA GOTETA."
      ],
      [
        "M351 415 Q375 400 400 415 Q425 430 449 415",
        "UN PETIT REFLEX."
      ]
    ]
  },
  {
    "id": "n2-llac",
    "name": "MUNTANYES I LLAC",
    "group": "NATURA",
    "level": 2,
    "strokes": [
      [
        "M83 291 L281 58 L479 291 Z",
        "UN TRIANGLE COM UNA MUNTANYA."
      ],
      [
        "M358 150 L508 45 L719 291 L479 291",
        "UNA ALTRA MUNTANYA DARRERE."
      ],
      [
        "M218 132 L255 162 L282 131 L313 161 L344 132",
        "LA NEU DE LA PRIMERA MUNTANYA."
      ],
      [
        "M453 84 L478 119 L508 93 L538 119 L562 108",
        "LA NEU DE L'ALTRA."
      ],
      [
        "M139 164 C80 164 80 82 139 82 C198 82 198 164 139 164 Z",
        "EL SOL DAMUNT LA MUNTANYA."
      ],
      [
        "M99 81 L78 61",
        "UN RAIG DE SOL."
      ],
      [
        "M139 68 L139 41",
        "UN ALTRE RAIG."
      ],
      [
        "M70 322 Q250 300 400 322 Q560 344 730 322",
        "LA VORA DEL LLAC."
      ],
      [
        "M145 354 Q226 344 307 354",
        "UNA ONETA D'AIGUA."
      ],
      [
        "M396 370 Q484 359 572 370",
        "UNA ALTRA ONETA."
      ],
      [
        "M248 409 Q400 398 552 409",
        "EL REFLEX DE LES MUNTANYES."
      ],
      [
        "M664 366 L690 305 L716 366 Z",
        "UN PI A LA VORA."
      ],
      [
        "M690 366 L690 390",
        "EL TRONC DEL PI."
      ]
    ],
    "seed": "TRIANGLE"
  },
  {
    "id": "n2-lluna",
    "name": "LLUNA I ESTRELLES",
    "group": "NATURA",
    "level": 2,
    "strokes": [
      [
        "M438 69 C206 34 162 382 394 408 C463 414 519 376 552 331 C368 380 278 162 438 69 Z",
        "UNA LLUNA COM UNA MITJA CORBA."
      ],
      [
        "M283 224 Q304 207 325 224",
        "UN ULL TANCAT."
      ],
      [
        "M307 264 Q329 280 344 264",
        "UN SOMRIURE."
      ],
      [
        "M282 260 a10 10 0 1 1 0 20 a10 10 0 1 1 0 -20",
        "UNA GALTA."
      ],
      [
        "M537 69 L552 101 L588 105 L561 128 L568 163 L537 145 L506 163 L513 128 L486 105 L522 101 Z",
        "UNA ESTRELLA GROSSA."
      ],
      [
        "M635 205 L646 229 L673 232 L653 250 L658 277 L635 263 L612 277 L617 250 L597 232 L624 229 Z",
        "UNA ALTRA ESTRELLA."
      ],
      [
        "M166 104 L175 124 L197 128 L181 142 L185 165 L166 153 L147 165 L151 142 L135 128 L157 124 Z",
        "UNA ESTRELLETA."
      ],
      [
        "M551 266 L551 295",
        "UNA LLUMETA."
      ],
      [
        "M536 280 L566 280",
        "UNA RETXA QUE BRILLA."
      ],
      [
        "M625 345 L625 369",
        "UNA ALTRA LLUMETA."
      ],
      [
        "M613 357 L637 357",
        "I LA DARRERA RETXA."
      ],
      [
        "M119 354 Q147 323 181 354 Q216 326 248 361 Q230 386 119 380 Z",
        "UN NÚVOL DE NIT."
      ]
    ]
  },
  {
    "id": "n2-cactus",
    "name": "CACTUS AMB FLORS",
    "group": "NATURA",
    "level": 2,
    "strokes": [
      [
        "M333 332 L333 107 C333 50 417 50 417 107 L417 332",
        "UNA FORMA LLARGA I RODONA."
      ],
      [
        "M333 248 Q237 248 237 151 Q237 121 263 121 Q289 121 289 151 Q289 207 333 207",
        "UN BRAÇ DEL CACTUS."
      ],
      [
        "M417 202 Q489 202 489 138 Q489 108 515 108 Q541 108 541 138 Q541 250 417 250",
        "L'ALTRE BRAÇ."
      ],
      [
        "M293 332 L457 332 L435 426 L315 426 Z",
        "EL COSSIOLET."
      ],
      [
        "M280 310 L470 310 L470 335 L280 335 Z",
        "EL CANTELL."
      ],
      [
        "M376 115 L376 298",
        "UNA RETXA LLARGA."
      ],
      [
        "M344 157 L356 144",
        "UNA PUNXETA."
      ],
      [
        "M397 192 L410 179",
        "UNA ALTRA PUNXETA."
      ],
      [
        "M347 263 L358 250",
        "MÉS PUNXES."
      ],
      [
        "M257 177 L270 165",
        "UNA PUNXA DEL BRAÇ."
      ],
      [
        "M509 161 L521 149",
        "I UNA ALTRA."
      ],
      [
        "M366 68 Q327 23 366 25 Q375 22 387 25 Q425 22 397 68 Z",
        "UNA FLOR DAMUNT EL CACTUS."
      ],
      [
        "M495 115 Q464 77 493 78 Q510 50 528 78 Q559 78 531 115 Z",
        "UNA ALTRA FLOR."
      ]
    ]
  },
  {
    "id": "n2-neu",
    "name": "NINOT DE NEU",
    "group": "NATURA",
    "level": 2,
    "strokes": [
      [
        "M400 74 C299 74 298 202 400 202 C518 202 550 414 400 414 C250 414 282 202 400 202 C502 202 501 74 400 74 Z",
        "COMENÇA AMB UN 8 BEN GROS."
      ],
      [
        "M342 74 L342 35 L458 35 L458 74",
        "EL CAPELL."
      ],
      [
        "M307 74 L493 74",
        "L'ALA DEL CAPELL."
      ],
      [
        "M342 128 a9 9 0 1 1 0 18 a9 9 0 1 1 0 -18",
        "UN ULL."
      ],
      [
        "M446 128 a9 9 0 1 1 0 18 a9 9 0 1 1 0 -18",
        "L'ALTRE ULL."
      ],
      [
        "M400 146 L476 161 L400 170 Z",
        "EL NAS DE PASTANAGA."
      ],
      [
        "M360 173 Q400 193 433 178",
        "UN SOMRIURE."
      ],
      [
        "M344 205 Q400 220 456 205 L464 230 Q401 249 336 230 Z",
        "UNA BUFANDA."
      ],
      [
        "M430 240 L468 305 L503 287 L458 229",
        "LA PUNTA DE LA BUFANDA."
      ],
      [
        "M400 270 a10 10 0 1 1 0 20 a10 10 0 1 1 0 -20",
        "UN BOTÓ."
      ],
      [
        "M400 332 a10 10 0 1 1 0 20 a10 10 0 1 1 0 -20",
        "UN ALTRE BOTÓ."
      ],
      [
        "M297 274 L202 216 L169 222",
        "UN BRAÇ DE BRANCA."
      ],
      [
        "M202 216 L193 180",
        "UN DIT DE FUSTA."
      ],
      [
        "M503 274 L593 211 L629 215",
        "L'ALTRE BRAÇ."
      ],
      [
        "M593 211 L609 178",
        "UN ALTRE DIT."
      ]
    ],
    "seed": "8"
  },
  {
    "id": "n2-castell",
    "name": "CASTELL DE LES TORRES",
    "group": "AVENTURES",
    "level": 2,
    "strokes": [
      [
        "M305 405 L305 221 L335 221 L335 246 L371 246 L371 221 L429 221 L429 246 L465 246 L465 221 L495 221 L495 405 Z",
        "LA MURADA CENTRAL."
      ],
      [
        "M172 405 L172 160 L198 160 L198 187 L231 187 L231 160 L257 160 L257 405 Z",
        "UNA TORRE."
      ],
      [
        "M543 405 L543 160 L569 160 L569 187 L602 187 L602 160 L628 160 L628 405 Z",
        "L'ALTRA TORRE."
      ],
      [
        "M158 160 L215 56 L271 160 Z",
        "UNA TEULADA PUNXEGUDA."
      ],
      [
        "M529 160 L585 56 L642 160 Z",
        "L'ALTRA TEULADA."
      ],
      [
        "M257 405 L305 405",
        "UNEIX LA MURADA."
      ],
      [
        "M495 405 L543 405",
        "I AQUEST COSTAT."
      ],
      [
        "M365 405 L365 350 Q400 293 435 350 L435 405",
        "UNA PORTA AMB ARC."
      ],
      [
        "M400 325 L400 405",
        "LA RETXA DE LA PORTA."
      ],
      [
        "M197 267 L197 237 Q215 211 233 237 L233 267 Z",
        "UNA FINESTRETA."
      ],
      [
        "M567 267 L567 237 Q585 211 603 237 L603 267 Z",
        "L'ALTRA FINESTRETA."
      ],
      [
        "M383 290 L383 265 Q400 239 417 265 L417 290 Z",
        "UNA FINESTRA CENTRAL."
      ],
      [
        "M215 56 L215 26 L271 38 L215 50",
        "UNA BANDERA."
      ],
      [
        "M585 56 L585 26 L641 38 L585 50",
        "I UNA ALTRA BANDERA."
      ],
      [
        "M100 405 L700 405",
        "EL TERRA DEL CASTELL."
      ]
    ]
  },
  {
    "id": "n2-coet",
    "name": "COET CAP A LA LLUNA",
    "group": "AVENTURES",
    "level": 2,
    "strokes": [
      [
        "M319 307 L400 69 L481 307 Z",
        "COMENÇA AMB UN TRIANGLE."
      ],
      [
        "M400 69 Q458 119 481 203 L481 307",
        "ARRODONEIX UN COSTAT."
      ],
      [
        "M400 69 Q342 119 319 203 L319 307",
        "I L'ALTRE COSTAT."
      ],
      [
        "M353 160 L447 160",
        "LA PUNTA DEL COET."
      ],
      [
        "M400 186 a38 38 0 1 1 0 76 a38 38 0 1 1 0 -76",
        "UNA FINESTRA RODONA."
      ],
      [
        "M400 197 a27 27 0 1 1 0 54 a27 27 0 1 1 0 -54",
        "EL VIDRE DE LA FINESTRA."
      ],
      [
        "M319 254 L267 348 L319 323 L319 307",
        "UNA ALETA."
      ],
      [
        "M481 254 L533 348 L481 323 L481 307",
        "L'ALTRA ALETA."
      ],
      [
        "M349 308 L338 342 L462 342 L451 308",
        "EL MOTOR."
      ],
      [
        "M359 342 Q344 389 400 450 Q456 389 441 342",
        "UNA FLAMARADA."
      ],
      [
        "M385 342 Q377 370 400 406 Q423 370 415 342",
        "LA FLAMA PETITA."
      ],
      [
        "M599 57 a55 55 0 1 1 0 110 a55 55 0 1 1 0 -110",
        "LA LLUNA."
      ],
      [
        "M581 79 a9 9 0 1 1 0 18 a9 9 0 1 1 0 -18",
        "UN CRÀTER."
      ],
      [
        "M625 117 a13 13 0 1 1 0 26 a13 13 0 1 1 0 -26",
        "UN ALTRE CRÀTER."
      ],
      [
        "M183 118 L183 158",
        "UNA LLUMETA."
      ],
      [
        "M163 138 L203 138",
        "UNA ESTRELLA."
      ]
    ],
    "seed": "TRIANGLE"
  },
  {
    "id": "n2-pirata",
    "name": "VAIXELL PIRATA",
    "group": "AVENTURES",
    "level": 2,
    "strokes": [
      [
        "M143 330 Q400 350 657 330 L591 402 L222 402 Z",
        "EL CASC DEL VAIXELL."
      ],
      [
        "M400 335 L400 58",
        "EL PAL CENTRAL."
      ],
      [
        "M400 58 L492 76 L400 97 Z",
        "LA BANDERA PIRATA."
      ],
      [
        "M382 117 Q270 154 302 263 L382 274 Z",
        "UNA VELA CORBADA."
      ],
      [
        "M418 117 Q550 160 516 263 L418 274 Z",
        "L'ALTRA VELA."
      ],
      [
        "M382 287 L263 287 L263 336",
        "LA CABINA."
      ],
      [
        "M263 308 L302 308 L302 336",
        "UNA FINESTRETA."
      ],
      [
        "M229 357 a12 12 0 1 1 0 24 a12 12 0 1 1 0 -24",
        "UN ULL DE BOU."
      ],
      [
        "M318 359 a12 12 0 1 1 0 24 a12 12 0 1 1 0 -24",
        "UN ALTRE ULL DE BOU."
      ],
      [
        "M407 359 a12 12 0 1 1 0 24 a12 12 0 1 1 0 -24",
        "I UN MÉS."
      ],
      [
        "M496 357 a12 12 0 1 1 0 24 a12 12 0 1 1 0 -24",
        "LA DARRERA FINESTRA."
      ],
      [
        "M542 309 L591 287 L657 330",
        "LA PROA."
      ],
      [
        "M105 417 Q148 398 191 417 Q234 436 277 417 Q320 398 363 417 Q406 436 449 417 Q492 398 535 417 Q578 436 621 417 Q664 398 707 417",
        "ONES DAVALL EL VAIXELL."
      ],
      [
        "M164 447 Q207 429 250 447 Q293 465 336 447 Q379 429 422 447 Q465 465 508 447 Q551 429 594 447",
        "MÉS ONES."
      ]
    ]
  },
  {
    "id": "n2-planeta",
    "name": "PLANETA I LES LLUNES",
    "group": "AVENTURES",
    "level": 2,
    "strokes": [
      [
        "M400 75 a143 143 0 1 1 0 286 a143 143 0 1 1 0 -286",
        "UN CERCLE MOLT GROS."
      ],
      [
        "M262 182 C116 210 96 266 217 287 C377 317 638 241 679 183 C704 147 608 141 538 155",
        "UN ANELL QUE ENVOLTA EL PLANETA."
      ],
      [
        "M258 204 C160 227 144 255 227 263 C377 283 619 221 648 185 Q657 172 544 175",
        "L'INTERIOR DE L'ANELL."
      ],
      [
        "M290 132 Q401 93 505 143",
        "UNA BANDA DEL PLANETA."
      ],
      [
        "M262 166 Q395 130 533 171",
        "UNA ALTRA BANDA."
      ],
      [
        "M293 318 Q401 343 510 309",
        "UNA BANDA A LA PART BAIXA."
      ],
      [
        "M148 70 a29 29 0 1 1 0 58 a29 29 0 1 1 0 -58",
        "UNA LLUNA."
      ],
      [
        "M138 85 a5 5 0 1 1 0 10 a5 5 0 1 1 0 -10",
        "UN CRÀTER PETIT."
      ],
      [
        "M657 312 a40 40 0 1 1 0 80 a40 40 0 1 1 0 -80",
        "UNA SEGONA LLUNA."
      ],
      [
        "M642 330 a8 8 0 1 1 0 16 a8 8 0 1 1 0 -16",
        "UN CRÀTER GROS."
      ],
      [
        "M671 352 a5 5 0 1 1 0 10 a5 5 0 1 1 0 -10",
        "UN ALTRE CRÀTER."
      ],
      [
        "M220 366 L220 402",
        "UNA ESTRELLA."
      ],
      [
        "M202 384 L238 384",
        "LA LLUM DE L'ESTRELLA."
      ],
      [
        "M570 63 L570 93",
        "UNA ALTRA ESTRELLA."
      ],
      [
        "M555 78 L585 78",
        "LA SEVA LLUM."
      ]
    ],
    "seed": "CERCLE"
  },
  {
    "id": "n2-corona",
    "name": "CORONA DE JOIES",
    "group": "AVENTURES",
    "level": 2,
    "strokes": [
      [
        "M213 348 L166 155 L284 231 L400 87 L516 231 L634 155 L587 348 Z",
        "LES PUNTES DE LA CORONA."
      ],
      [
        "M213 348 L213 389 Q400 430 587 389 L587 348",
        "LA BASE ARRODONIDA."
      ],
      [
        "M226 373 Q400 410 574 373",
        "UNA VORA DECORADA."
      ],
      [
        "M400 223 L446 280 L400 337 L354 280 Z",
        "UN DIAMANT AL MIG."
      ],
      [
        "M400 223 L400 337",
        "UNA CARA DEL DIAMANT."
      ],
      [
        "M354 280 L446 280",
        "L'ALTRA CARA."
      ],
      [
        "M282 270 L307 296 L282 322 L257 296 Z",
        "UNA JOIA A L'ESQUERRA."
      ],
      [
        "M518 270 L543 296 L518 322 L493 296 Z",
        "UNA JOIA A LA DRETA."
      ],
      [
        "M166 122 a16 16 0 1 1 0 32 a16 16 0 1 1 0 -32",
        "UNA PERLA DAMUNT LA PUNTA."
      ],
      [
        "M400 54 a16 16 0 1 1 0 32 a16 16 0 1 1 0 -32",
        "LA PERLA CENTRAL."
      ],
      [
        "M634 122 a16 16 0 1 1 0 32 a16 16 0 1 1 0 -32",
        "LA DARRERA PERLA."
      ],
      [
        "M324 357 a7 7 0 1 1 0 14 a7 7 0 1 1 0 -14",
        "UNA PEDRETA PRECIOSA."
      ],
      [
        "M476 357 a7 7 0 1 1 0 14 a7 7 0 1 1 0 -14",
        "I UNA ALTRA."
      ]
    ]
  },
  {
    "id": "n2-pocio",
    "name": "POCIÓ DE LES ESTRELLES",
    "group": "AVENTURES",
    "level": 2,
    "strokes": [
      [
        "M340 132 L340 190 C229 257 216 397 400 423 C584 397 571 257 460 190 L460 132",
        "UNA BOTELLA PANXUDA."
      ],
      [
        "M326 109 L474 109 L474 133 L326 133 Z",
        "EL COLL DE LA BOTELLA."
      ],
      [
        "M350 109 L340 55 Q400 38 460 55 L450 109",
        "EL TAP DE SURO."
      ],
      [
        "M352 71 Q400 59 448 71",
        "UNA RETXA DEL SURO."
      ],
      [
        "M260 294 Q305 275 355 285",
        "LA POCIÓ DINS LA BOTELLA."
      ],
      [
        "M355 227 L445 227 L445 344 L355 344 Z",
        "UNA ETIQUETA."
      ],
      [
        "M400 244 L412 269 L439 273 L419 291 L424 318 L400 305 L376 318 L381 291 L361 273 L388 269 Z",
        "UNA ESTRELLA MÀGICA."
      ],
      [
        "M445 300 Q491 315 540 294",
        "LA POCIÓ A L’ALTRE COSTAT."
      ],
      [
        "M488 343 a17 17 0 1 1 0 34 a17 17 0 1 1 0 -34",
        "UNA BIMBOLLA MÉS GROSSA."
      ],
      [
        "M552 180 L552 212",
        "UNA ESPURNA."
      ],
      [
        "M536 196 L568 196",
        "LA LLUM DE L'ESPURNA."
      ],
      [
        "M603 153 L603 207",
        "UNA ESPURNA MÉS ENFORA."
      ],
      [
        "M576 180 L630 180",
        "BRILLA MOLT!"
      ],
      [
        "M205 102 L205 134",
        "UNA ALTRA ESPURNA."
      ],
      [
        "M189 118 L221 118",
        "I LA SEVA LLUM."
      ]
    ]
  },
  {
    "id": "n2-drac",
    "name": "DRAC VOLANT",
    "group": "AVENTURES",
    "level": 2,
    "strokes": [
      [
        "M480 128 C490 79 545 65 579 105 L620 113 Q644 127 626 152 Q599 171 568 157 Q544 186 510 171 Z",
        "EL CAP DEL DRAC QUE VOLA."
      ],
      [
        "M495 96 L476 52 Q509 56 524 81",
        "UNA BANYA."
      ],
      [
        "M547 83 L576 44 L579 105",
        "L’ALTRA BANYA."
      ],
      [
        "M510 171 C464 208 413 225 342 213 Q278 207 231 250 Q187 281 104 252 C143 328 258 320 318 285",
        "EL COS I LA COA EN MOVIMENT."
      ],
      [
        "M568 157 C567 226 505 282 443 294 Q362 319 318 285",
        "EL PIT I LA PANXA."
      ],
      [
        "M443 294 Q455 337 425 354 L391 341 L410 319",
        "UNA POTA DARRERE."
      ],
      [
        "M522 244 Q548 283 526 300 L491 290 L500 270",
        "UNA POTA DAVANT."
      ],
      [
        "M342 213 Q301 103 179 49 Q203 107 181 146 Q240 130 260 188 Q299 166 342 213",
        "UNA ALA GEGANT."
      ],
      [
        "M342 213 Q279 113 179 49",
        "EL PLEC PRINCIPAL DE L’ALA."
      ],
      [
        "M279 141 L181 146",
        "UN PLEC MÉS."
      ],
      [
        "M314 184 L260 188",
        "UN ALTRE PLEC."
      ],
      [
        "M430 210 Q407 123 347 72 Q404 78 450 122 Q472 109 486 158",
        "L’ALTRA ALA DARRERE."
      ],
      [
        "M546 122 C546 108 566 108 566 122 C566 136 546 136 546 122",
        "UN ULL DESPERT."
      ],
      [
        "M556 122 L558 122",
        "LA PUPIL·LA."
      ],
      [
        "M618 130 L614 130",
        "EL NAS."
      ],
      [
        "M574 148 Q599 158 621 145",
        "EL SOMRIURE."
      ],
      [
        "M487 199 Q509 215 515 230",
        "UNA RETXA DE LA PANXA."
      ],
      [
        "M461 216 Q481 242 484 257",
        "UNA ALTRA RETXA."
      ],
      [
        "M94 181 Q140 167 164 181",
        "UNA RETXA DE VENT."
      ],
      [
        "M92 356 Q159 342 202 355",
        "EL VENT DEVORA LA COA."
      ]
    ]
  },
  {
    "id": "n2-mapa",
    "name": "MAPA DEL TRESOR",
    "group": "AVENTURES",
    "level": 2,
    "strokes": [
      [
        "M160 75 Q203 51 238 76 L562 76 Q604 51 640 75 L618 148 L640 215 L616 290 L640 400 Q599 422 562 398 L238 398 Q199 422 160 400 L181 321 L160 245 L184 159 Z",
        "UN PAPER VELL I ARRUGAT."
      ],
      [
        "M238 181 Q285 112 353 149 Q404 107 477 171 Q557 182 544 253 Q518 309 437 291 Q384 354 317 298 Q232 311 221 244 Q201 215 238 181 Z",
        "UNA ILLA SECRETA."
      ],
      [
        "M289 226 L331 166 L373 226 Z",
        "UNA MUNTANYA."
      ],
      [
        "M315 189 L331 199 L346 189",
        "LA PUNTA DE LA MUNTANYA."
      ],
      [
        "M428 201 L428 256",
        "EL TRONC D'UNA PALMERA."
      ],
      [
        "M428 201 Q400 169 373 187 Q410 184 428 201 Q459 165 486 188 Q450 184 428 201",
        "LES FULLES DE LA PALMERA."
      ],
      [
        "M476 243 L512 279",
        "UNA CREU DEL TRESOR."
      ],
      [
        "M512 243 L476 279",
        "L'ALTRA RETXA DE LA CREU."
      ],
      [
        "M241 267 Q252 255 263 267",
        "COMENÇA EL CAMINET."
      ],
      [
        "M276 275 L295 282",
        "UNA PISTA."
      ],
      [
        "M313 286 L334 281",
        "UNA ALTRA PISTA."
      ],
      [
        "M351 271 Q364 254 378 265",
        "SEGUEIX EL CAMINET."
      ],
      [
        "M394 279 L413 291",
        "UNA PISTA MÉS."
      ],
      [
        "M430 290 L449 280",
        "JA HI SOM!"
      ],
      [
        "M582 113 L582 163",
        "UNA BRÚIXOLA."
      ],
      [
        "M557 138 L607 138",
        "ELS QUATRE PUNTS."
      ]
    ]
  },
  {
    "id": "n2-regal",
    "name": "REGAL AMB UN LLAÇ",
    "group": "COSES",
    "level": 2,
    "strokes": [
      [
        "M251 216 L549 216 L549 419 L251 419 Z",
        "UN RECTANGLE COM A CAPSA."
      ],
      [
        "M230 179 L570 179 L570 216 L230 216 Z",
        "LA TAPADORA."
      ],
      [
        "M372 216 L372 419",
        "UNA CINTA."
      ],
      [
        "M428 216 L428 419",
        "L'ALTRE COSTAT DE LA CINTA."
      ],
      [
        "M372 179 C275 185 265 90 324 89 Q372 92 400 179",
        "UNA BAGA DEL LLAÇ."
      ],
      [
        "M428 179 C525 185 535 90 476 89 Q428 92 400 179",
        "L'ALTRA BAGA."
      ],
      [
        "M382 156 Q400 143 418 156 L428 179 L372 179 Z",
        "EL NUS DEL LLAÇ."
      ],
      [
        "M400 179 Q349 231 307 275 L332 278 L332 305 Q387 272 408 219",
        "UNA CUA DE LA CINTA."
      ],
      [
        "M418 179 Q470 228 493 275 L468 278 L468 305 Q422 269 407 219",
        "L'ALTRA CUA."
      ],
      [
        "M280 338 L313 338",
        "UNA RETXA DE DECORACIÓ."
      ],
      [
        "M296 321 L296 355",
        "UNA ESTRELLETA."
      ],
      [
        "M476 350 L516 350",
        "UNA ALTRA ESTRELLETA."
      ],
      [
        "M496 330 L496 370",
        "LA LLUM DE L'ESTRELLA."
      ]
    ],
    "seed": "RECTANGLE"
  },
  {
    "id": "n2-gelat",
    "name": "GELAT DE TRES BOLLES",
    "group": "COSES",
    "level": 2,
    "strokes": [
      [
        "M300 268 L500 268 L400 450 Z",
        "UN TRIANGLE CAP AVALL."
      ],
      [
        "M300 268 C258 262 259 200 287 185 Q274 125 341 115 Q332 54 400 45 Q468 54 459 115 Q526 125 513 185 C541 200 542 262 500 268 Z",
        "TRES BOLLES DE GELAT."
      ],
      [
        "M341 115 Q362 142 400 132 Q437 142 459 115",
        "LA PRIMERA BOLLA."
      ],
      [
        "M287 185 Q343 211 400 185 Q458 211 513 185",
        "LA SEGONA BOLLA."
      ],
      [
        "M377 45 Q377 21 410 24",
        "EL CAPOLL D'UNA CIRERETA."
      ],
      [
        "M388 59 a14 14 0 1 1 0 28 a14 14 0 1 1 0 -28",
        "LA CIRERETA."
      ],
      [
        "M329 298 L452 354",
        "UNA RATXA DE LA GALETA."
      ],
      [
        "M352 345 L430 395",
        "UNA ALTRA RATXA."
      ],
      [
        "M470 296 L347 354",
        "ARA UNA RATXA CREUADA."
      ],
      [
        "M447 345 L370 396",
        "I UNA ALTRA."
      ],
      [
        "M365 158 L378 166",
        "UN BOCINET DE XOCOLATA."
      ],
      [
        "M436 159 L449 151",
        "UN ALTRE BOCINET."
      ],
      [
        "M321 237 L338 227",
        "I UN MÉS."
      ]
    ],
    "seed": "TRIANGLE"
  },
  {
    "id": "n2-casa",
    "name": "CASA AMB JARDÍ",
    "group": "COSES",
    "level": 2,
    "strokes": [
      [
        "M242 199 L558 199 L558 403 L242 403 Z",
        "UN RECTANGLE COM A CASA."
      ],
      [
        "M218 199 L400 62 L582 199 Z",
        "LA TEULADA."
      ],
      [
        "M453 102 L453 51 L498 51 L498 136",
        "UNA XEMENEIA."
      ],
      [
        "M365 403 L365 286 Q400 258 435 286 L435 403",
        "UNA PORTA ARRODONIDA."
      ],
      [
        "M418 346 a5 5 0 1 1 0 10 a5 5 0 1 1 0 -10",
        "EL POM DE LA PORTA."
      ],
      [
        "M273 231 L338 231 L338 300 L273 300 Z",
        "UNA FINESTRA."
      ],
      [
        "M305 231 L305 300",
        "EL MARC VERTICAL."
      ],
      [
        "M273 265 L338 265",
        "EL MARC HORITZONTAL."
      ],
      [
        "M462 231 L527 231 L527 300 L462 300 Z",
        "L'ALTRA FINESTRA."
      ],
      [
        "M494 231 L494 300",
        "EL SEU MARC."
      ],
      [
        "M462 265 L527 265",
        "I L'ALTRA RETXA."
      ],
      [
        "M400 111 a18 18 0 1 1 0 36 a18 18 0 1 1 0 -36",
        "UNA FINESTRA A LA TEULADA."
      ],
      [
        "M128 403 L128 353 L147 337 L166 353 L166 403 L185 403 L185 353 L204 337 L223 353 L223 403",
        "UNA TANCA PETITA."
      ],
      [
        "M577 403 L577 353 L596 337 L615 353 L615 403 L634 403 L634 353 L653 337 L672 353 L672 403",
        "L'ALTRA TANCA."
      ],
      [
        "M365 403 L332 449",
        "UN CAMINET."
      ],
      [
        "M435 403 L468 449",
        "I L'ALTRE COSTAT DEL CAMÍ."
      ]
    ],
    "seed": "RECTANGLE"
  },
  {
    "id": "n2-robot",
    "name": "ROBOT EXPLORADOR",
    "group": "COSES",
    "level": 2,
    "strokes": [
      [
        "M290 64 L510 64 Q527 64 527 81 L527 201 Q527 218 510 218 L290 218 Q273 218 273 201 L273 81 Q273 64 290 64 Z",
        "UN QUADRAT AMB LES PUNTES RODONES."
      ],
      [
        "M400 64 L400 35",
        "L'ANTENA."
      ],
      [
        "M400 17 a9 9 0 1 1 0 18 a9 9 0 1 1 0 -18",
        "UNA BIMBOLLETA A L'ANTENA."
      ],
      [
        "M330 109 a22 22 0 1 1 0 44 a22 22 0 1 1 0 -44",
        "UN ULL RODÓ."
      ],
      [
        "M470 109 a22 22 0 1 1 0 44 a22 22 0 1 1 0 -44",
        "L'ALTRE ULL."
      ],
      [
        "M343 174 L457 174 L457 193 L343 193 Z",
        "UNA BOCA QUADRADA."
      ],
      [
        "M365 218 L365 244 L435 244 L435 218",
        "EL COLL."
      ],
      [
        "M319 244 L481 244 L481 373 L319 373 Z",
        "EL COS."
      ],
      [
        "M338 266 L462 266 L462 310 L338 310 Z",
        "UNA PANTALLA."
      ],
      [
        "M352 289 L370 289 L382 277 L397 301 L413 282 L432 289 L448 289",
        "UN SENYAL A LA PANTALLA."
      ],
      [
        "M319 269 L250 269 L229 328 L267 341 L288 305 L319 305",
        "UN BRAÇ."
      ],
      [
        "M481 269 L550 269 L571 328 L533 341 L512 305 L481 305",
        "L'ALTRE BRAÇ."
      ],
      [
        "M229 328 Q205 353 229 365 L248 345 L267 341",
        "UNA PINÇA."
      ],
      [
        "M571 328 Q595 353 571 365 L552 345 L533 341",
        "L'ALTRA PINÇA."
      ],
      [
        "M341 373 L341 419 L294 438 L385 438 L385 373",
        "UNA CAMA I UN PEU."
      ],
      [
        "M415 373 L415 438 L506 438 L459 419 L459 373",
        "L'ALTRA CAMA."
      ]
    ],
    "seed": "QUADRAT"
  },
  {
    "id": "n2-globus",
    "name": "RAM DE GLOBUS",
    "group": "COSES",
    "level": 2,
    "strokes": [
      [
        "M400 123 C315 39 250 116 296 192 Q344 260 400 292 Q456 260 504 192 C550 116 485 39 400 123 Z",
        "UN COR GROS."
      ],
      [
        "M400 292 L388 310 L412 310 Z",
        "EL NUS DEL GLOBUS."
      ],
      [
        "M400 310 Q373 354 405 420",
        "LA CORDA."
      ],
      [
        "M292 160 C226 90 144 128 157 211 Q166 279 232 287 Q280 283 310 216",
        "UN GLOBUS A L'ESQUERRA."
      ],
      [
        "M232 287 L220 306 L244 306 Z",
        "EL NUS."
      ],
      [
        "M232 306 Q259 361 405 420",
        "LA CORDA D'AQUEST GLOBUS."
      ],
      [
        "M508 160 C574 90 656 128 643 211 Q634 279 568 287 Q520 283 490 216",
        "UN GLOBUS A LA DRETA."
      ],
      [
        "M568 287 L556 306 L580 306 Z",
        "EL SEU NUS."
      ],
      [
        "M568 306 Q541 361 405 420",
        "I LA SEVA CORDA."
      ],
      [
        "M302 142 Q292 175 320 198",
        "UNA RETXA DE LLUM."
      ],
      [
        "M185 176 Q175 204 192 226",
        "UNA ALTRA RETXA."
      ],
      [
        "M607 170 Q623 195 608 220",
        "I UNA MÉS."
      ],
      [
        "M405 420 Q375 385 355 414 Q371 439 405 420 Q435 385 455 414 Q439 439 405 420",
        "UN LLAÇ QUE UNEIX LES CORDES."
      ]
    ],
    "seed": "COR"
  },
  {
    "id": "n2-paraigua",
    "name": "PARAIGUA DE COLORS",
    "group": "COSES",
    "level": 2,
    "strokes": [
      [
        "M142 244 Q183 67 400 67 Q617 67 658 244",
        "UNA CORBA GROSSA COM UN ARC."
      ],
      [
        "M142 244 Q206 192 271 244 Q335 192 400 244 Q465 192 529 244 Q594 192 658 244",
        "LA VORA DEL PARAIGUA."
      ],
      [
        "M400 67 Q272 107 271 244",
        "UN COSTAT DE LA TELA."
      ],
      [
        "M400 67 Q528 107 529 244",
        "L'ALTRE COSTAT."
      ],
      [
        "M400 67 L400 244",
        "LA RETXA CENTRAL."
      ],
      [
        "M400 67 L400 39",
        "LA PUNTETA."
      ],
      [
        "M400 244 L400 384 Q400 433 442 433 Q479 433 479 397 Q479 380 465 380 Q451 380 451 397 Q451 407 442 407 Q426 407 426 384 L426 230",
        "EL MÀNEC EN FORMA DE J."
      ],
      [
        "M136 88 L120 118",
        "UNA GOTA DE PLUJA."
      ],
      [
        "M660 88 L644 118",
        "UNA ALTRA GOTA."
      ],
      [
        "M100 273 L84 303",
        "MÉS PLUJA."
      ],
      [
        "M701 251 L685 281",
        "UNA ALTRA GOTETA."
      ],
      [
        "M580 313 L564 343",
        "I UNA MÉS."
      ],
      [
        "M249 311 L233 341",
        "PLUJA DAVALL EL PARAIGUA."
      ]
    ]
  },
  {
    "id": "n2-tassa",
    "name": "TASSA AMB GALETES",
    "group": "COSES",
    "level": 2,
    "strokes": [
      [
        "M255 161 Q400 127 545 161 Q400 195 255 161 Z",
        "UN OVAL ESTRET."
      ],
      [
        "M255 161 L268 302 Q278 355 400 355 Q522 355 532 302 L545 161",
        "EL COS DE LA TASSA."
      ],
      [
        "M541 198 C667 154 688 292 532 299",
        "EL MÀNEC."
      ],
      [
        "M540 220 C634 189 648 268 535 276",
        "DINS EL MÀNEC."
      ],
      [
        "M275 332 C151 347 166 402 400 414 C634 402 649 347 525 332",
        "EL PLATET."
      ],
      [
        "M231 374 Q400 411 569 374",
        "LA VORA DEL PLATET."
      ],
      [
        "M400 233 C365 199 329 242 365 276 L400 309 L435 276 C471 242 435 199 400 233 Z",
        "UN COR A LA TASSA."
      ],
      [
        "M341 128 C307 103 368 82 336 53",
        "EL VAPOR CALENT."
      ],
      [
        "M400 116 C366 91 427 70 395 41",
        "MÉS VAPOR."
      ],
      [
        "M459 128 C425 103 486 82 454 53",
        "I UNA ALTRA CORBA."
      ],
      [
        "M156 312 a39 39 0 1 1 0 78 a39 39 0 1 1 0 -78",
        "UNA GALETA."
      ],
      [
        "M141 333 a5 5 0 1 1 0 10 a5 5 0 1 1 0 -10",
        "XOCOLATA A LA GALETA."
      ],
      [
        "M171 353 a5 5 0 1 1 0 10 a5 5 0 1 1 0 -10",
        "I UN ALTRE BOCINET."
      ]
    ],
    "seed": "OVAL"
  },
  {
    "id": "n2-llantia",
    "name": "LLÀNTIA MÀGICA",
    "group": "COSES",
    "level": 2,
    "strokes": [
      [
        "M218 278 Q301 214 400 249 Q490 259 530 219 L653 136 Q637 226 547 300 Q488 369 400 369 Q279 369 218 278 Z",
        "EL COS I EL BROC DE LA LLÀNTIA."
      ],
      [
        "M261 253 Q215 160 148 218 Q100 268 156 315 Q183 335 244 322",
        "EL MÀNEC RODÓ."
      ],
      [
        "M244 257 Q204 193 169 228 Q142 267 180 290 Q206 300 227 289",
        "DINS EL MÀNEC."
      ],
      [
        "M311 245 Q313 199 400 199 Q487 199 489 247",
        "LA TAPADORA."
      ],
      [
        "M377 198 Q359 174 400 163 Q441 174 423 198",
        "EL POM."
      ],
      [
        "M372 369 L352 407 Q400 420 448 407 L428 369",
        "EL PEU DE LA LLÀNTIA."
      ],
      [
        "M282 289 Q400 332 523 282",
        "UNA VORA DECORADA."
      ],
      [
        "M308 315 Q400 349 496 315",
        "UNA ALTRA VORA."
      ],
      [
        "M400 262 L418 281 L400 301 L382 281 Z",
        "UNA JOIA AL MIG."
      ],
      [
        "M647 136 C588 101 697 83 655 42",
        "FUM MÀGIC QUE SURT DEL BROC."
      ],
      [
        "M591 73 L591 105",
        "UNA ESPURNA."
      ],
      [
        "M575 89 L607 89",
        "LA LLUM DE L'ESPURNA."
      ],
      [
        "M707 111 L707 143",
        "UNA ALTRA ESPURNA."
      ],
      [
        "M691 127 L723 127",
        "BRILLA!"
      ]
    ]
  },
  {
    "id": "n3-mussol",
    "name": "MUSSOL DE LA NIT",
    "group": "ANIMALS",
    "level": 3,
    "strokes": [
      [
        "M292 160 L263 87 Q312 86 354 114 Q400 97 446 114 Q488 86 537 87 L508 160 Q551 243 512 303 Q400 370 288 303 Q249 243 292 160 Z",
        "DIBUIXA EL CAP I LES PUNTES DE LES ORELLES."
      ],
      [
        "M350 135 a59 59 0 1 1 0 118 a59 59 0 1 1 0 -118",
        "UNA ROTLANA PER A UN ULL."
      ],
      [
        "M450 135 a59 59 0 1 1 0 118 a59 59 0 1 1 0 -118",
        "I L’ALTRA ROTLANA."
      ],
      [
        "M350 160 a31 34 0 1 1 0 68 a31 34 0 1 1 0 -68",
        "EL PRIMER ULL."
      ],
      [
        "M450 160 a31 34 0 1 1 0 68 a31 34 0 1 1 0 -68",
        "EL SEGON ULL."
      ],
      [
        "M359 178 a9 10 0 1 1 0 20 a9 10 0 1 1 0 -20",
        "UN BRILLET."
      ],
      [
        "M459 178 a9 10 0 1 1 0 20 a9 10 0 1 1 0 -20",
        "I UN ALTRE BRILLET."
      ],
      [
        "M385 251 L415 251 L400 276 Z",
        "EL BEC."
      ],
      [
        "M297 305 Q273 342 302 377 Q400 424 498 377 Q527 342 503 305",
        "EL COS."
      ],
      [
        "M296 311 Q331 326 343 371 Q317 368 302 353",
        "UNA ALA."
      ],
      [
        "M504 311 Q469 326 457 371 Q483 368 498 353",
        "L’ALTRA ALA."
      ],
      [
        "M362 326 Q376 341 390 326",
        "UNA PLOMA."
      ],
      [
        "M410 326 Q424 341 438 326",
        "UNA ALTRA PLOMA."
      ],
      [
        "M388 352 Q400 367 412 352",
        "UNA PLOMA AL MIG."
      ],
      [
        "M360 380 L360 407 Q370 390 380 407 L380 384",
        "UNA POTA AMB DITS."
      ],
      [
        "M420 384 L420 407 Q430 390 440 407 L440 380",
        "L’ALTRA POTA."
      ],
      [
        "M155 408 Q400 397 645 408 L625 430 Q400 421 175 430 Z",
        "UNA BRANCA PER DESCANSAR."
      ],
      [
        "M565 402 Q565 354 624 350 Q621 391 565 402 Z",
        "UNA FULLA."
      ],
      [
        "M215 404 Q177 359 135 373 Q165 405 215 404 Z",
        "I UNA ALTRA FULLA."
      ],
      [
        "M640 71 C564 58 547 159 620 174 Q655 179 677 150 C615 154 598 98 640 71 Z",
        "LA LLUNA."
      ],
      [
        "M169.0 99.0 L173.7 111.5 L187.1 112.1 L176.6 120.5 L180.2 133.4 L169.0 126.0 L157.8 133.4 L161.4 120.5 L150.9 112.1 L164.3 111.5 Z",
        "UNA ESTRELLA."
      ],
      [
        "M205.0 181.0 L208.2 189.6 L217.4 190.0 L210.2 195.7 L212.6 204.5 L205.0 199.5 L197.4 204.5 L199.8 195.7 L192.6 190.0 L201.8 189.6 Z",
        "UNA ESTRELLA PETITA."
      ]
    ]
  },
  {
    "id": "n3-elefant",
    "name": "ELEFANT I BIMBOLLES",
    "group": "ANIMALS",
    "level": 3,
    "strokes": [
      [
        "M243 285 C169 261 158 170 211 116 Q267 65 344 105 Q419 57 480 120 Q551 78 599 150 Q632 218 563 259 Q541 300 478 297",
        "COMENÇA PEL CAP I LES ORELLES GROSSES."
      ],
      [
        "M243 285 C207 340 226 402 274 414 L312 414 L322 364 Q363 382 405 372 L415 414 L460 414 Q497 365 478 297",
        "EL COS I LES POTES."
      ],
      [
        "M344 105 Q304 126 296 179 Q286 242 331 270",
        "DIBUIXA UNA ORELLA."
      ],
      [
        "M480 120 Q513 157 504 215 Q499 245 465 267",
        "L’ALTRA ORELLA."
      ],
      [
        "M331 270 Q340 312 378 333 Q423 355 445 316 Q457 293 437 286 Q422 305 397 300 Q374 293 384 256",
        "UNA TROMPA ENRODILLADA."
      ],
      [
        "M365 320 Q376 312 381 301",
        "UNA RETXA DE LA TROMPA."
      ],
      [
        "M390 333 Q405 323 407 305",
        "UNA ALTRA RETXA."
      ],
      [
        "M352 176 a15 23 0 1 1 0 46 a15 23 0 1 1 0 -46",
        "UN ULL."
      ],
      [
        "M440 176 a15 23 0 1 1 0 46 a15 23 0 1 1 0 -46",
        "L’ALTRE ULL."
      ],
      [
        "M357 187 a5 7 0 1 1 0 14 a5 7 0 1 1 0 -14",
        "UN BRILLET."
      ],
      [
        "M445 187 a5 7 0 1 1 0 14 a5 7 0 1 1 0 -14",
        "I UN ALTRE."
      ],
      [
        "M337 166 Q352 153 367 164",
        "UNA CELLA."
      ],
      [
        "M424 164 Q441 151 457 166",
        "L’ALTRA CELLA."
      ],
      [
        "M406 239 Q421 255 440 239",
        "UN SOMRIURE."
      ],
      [
        "M241 317 Q187 330 198 372 Q184 390 173 368",
        "LA CUA."
      ],
      [
        "M266 414 Q266 399 276 399 Q286 399 286 414",
        "UN UNGLOT."
      ],
      [
        "M286 414 Q286 399 296 399 Q306 399 306 414",
        "UN ALTRE UNGLOT."
      ],
      [
        "M425 414 Q425 399 435 399 Q445 399 445 414",
        "UN UNGLOT DARRERE."
      ],
      [
        "M445 414 Q445 399 455 399 Q465 399 465 414",
        "I EL DARRER."
      ],
      [
        "M544 49 a21 21 0 1 1 0 42 a21 21 0 1 1 0 -42",
        "UNA BIMBOLLA."
      ],
      [
        "M623 68 a32 32 0 1 1 0 64 a32 32 0 1 1 0 -64",
        "UNA BIMBOLLA MÉS GROSSA."
      ],
      [
        "M608 92 Q616 78 629 83",
        "EL REFLEX DE LA LLUM."
      ],
      [
        "M682 161 a15 15 0 1 1 0 30 a15 15 0 1 1 0 -30",
        "UNA BIMBOLLA PETITA."
      ],
      [
        "M153 436 Q400 424 642 436",
        "EL TERRA."
      ]
    ]
  },
  {
    "id": "n3-esquirol",
    "name": "ESQUIROL I AGLÀ",
    "group": "ANIMALS",
    "level": 3,
    "strokes": [
      [
        "M454 350 C635 397 704 231 635 111 C593 36 495 51 480 134 C462 191 524 214 556 173 C568 260 516 275 454 280",
        "UNA CUA GROSSA AMB UNA ESPIRAL."
      ],
      [
        "M293 160 L277 88 Q312 98 340 139 Q371 130 399 144 L432 91 L441 169 C477 204 459 254 415 276 Q360 306 305 273 Q261 246 276 200 Z",
        "EL CAP I LES ORELLES."
      ],
      [
        "M291 118 L305 163 L326 148",
        "DINS UNA ORELLA."
      ],
      [
        "M421 118 L410 151 L428 165",
        "DINS L’ALTRA."
      ],
      [
        "M323 189 a10 16 0 1 1 0 32 a10 16 0 1 1 0 -32",
        "UN ULL."
      ],
      [
        "M409 189 a10 16 0 1 1 0 32 a10 16 0 1 1 0 -32",
        "I L’ALTRE ULL."
      ],
      [
        "M350 229 L380 229 L365 244 Z",
        "EL NAS."
      ],
      [
        "M365 244 Q344 263 330 250",
        "UNA GALTA."
      ],
      [
        "M365 244 Q386 263 400 250",
        "L’ALTRA GALTA."
      ],
      [
        "M319 279 C266 309 270 382 304 412 Q377 439 449 405 Q485 344 414 278",
        "EL COS."
      ],
      [
        "M307 326 Q343 309 360 337",
        "UNA POTA DAVANT."
      ],
      [
        "M423 326 Q389 309 370 337",
        "L’ALTRA POTA DAVANT."
      ],
      [
        "M339 355 Q365 337 391 355 Q396 392 365 405 Q334 392 339 355 Z",
        "UN AGLÀ."
      ],
      [
        "M332 350 Q365 326 398 350 L391 362 L339 362 Z",
        "EL CAPELL DE L’AGLÀ."
      ],
      [
        "M365 335 L370 321",
        "EL CAPOLL."
      ],
      [
        "M350 344 L357 355",
        "UNA RATXETA."
      ],
      [
        "M373 342 L380 354",
        "UNA ALTRA RATXETA."
      ],
      [
        "M309 400 Q274 396 264 420 Q293 432 337 424",
        "UNA POTA."
      ],
      [
        "M419 411 Q462 395 476 420 Q446 432 403 425",
        "L’ALTRA POTA."
      ],
      [
        "M526 111 Q581 111 602 181 Q621 266 553 308",
        "UNA CORBA DINS LA CUA."
      ],
      [
        "M172 436 Q400 425 663 436",
        "UNA BRANCA BAIX LES POTES."
      ],
      [
        "M208 432 Q166 396 132 410 Q158 438 208 432 Z",
        "UNA FULLA."
      ]
    ]
  },
  {
    "id": "n3-cigne",
    "name": "CIGNE DAMUNT L’AIGUA",
    "group": "ANIMALS",
    "level": 3,
    "strokes": [
      [
        "M230 114 C227 62 302 48 329 98 C358 156 276 214 282 263 Q292 288 342 288",
        "COMENÇA AMB UN 2 DE CORBES SUAUS."
      ],
      [
        "M230 114 Q243 131 253 137 C255 179 215 214 212 261 Q210 302 249 331",
        "DIBUIXA L’ALTRE COSTAT DEL COLL."
      ],
      [
        "M230 114 L181 135 L253 137",
        "UN BEC ESTRET."
      ],
      [
        "M199 128 L214 136",
        "EL CANTELL DEL BEC."
      ],
      [
        "M269 103 C269 96 279 96 279 103 C279 110 269 110 269 103",
        "UN ULL PETIT."
      ],
      [
        "M269 121 Q259 119 253 137",
        "EL DETALL DEL CAP."
      ],
      [
        "M342 288 Q427 250 507 275 Q576 280 636 225 Q616 285 671 270 Q636 328 587 351 C511 391 341 390 249 331",
        "EL COS I LA COA ELEGANT."
      ],
      [
        "M318 322 C361 278 447 288 507 308 Q550 312 586 295 Q552 350 468 358 Q374 363 318 322 Z",
        "UNA ALA LLARGA."
      ],
      [
        "M370 319 Q425 340 477 335",
        "UNA PLOMA SUAU."
      ],
      [
        "M429 308 Q489 324 531 316",
        "UNA ALTRA PLOMA."
      ],
      [
        "M493 348 Q532 340 553 326",
        "LA DARRERA PLOMA."
      ],
      [
        "M585 351 Q619 333 634 310",
        "UN DETALL DE LA COA."
      ],
      [
        "M122 364 Q163 355 201 364",
        "UNA ONETA DARRERE EL CIGNE."
      ],
      [
        "M151 390 Q194 382 239 390",
        "UNA ONETA MÉS."
      ],
      [
        "M280 404 Q342 395 398 404",
        "L’AIGUA ES MOU."
      ],
      [
        "M444 414 Q502 403 559 412",
        "UNA ALTRA ONETA."
      ],
      [
        "M595 384 Q648 372 706 383",
        "L’AIGUA DEVORA LA COA."
      ],
      [
        "M137 309 Q116 273 120 235",
        "UNA CANYETA."
      ],
      [
        "M120 235 Q94 225 100 200 Q123 185 128 213 L120 235",
        "LA PUNTA DE LA CANYA."
      ],
      [
        "M122 285 Q151 248 166 253 Q160 282 122 285",
        "UNA FULLA."
      ],
      [
        "M715 356 Q737 324 734 291",
        "UNA CANYETA A L’ALTRE COSTAT."
      ],
      [
        "M734 291 Q718 260 738 250 Q760 256 751 279 L734 291",
        "LA PUNTA DE L’ALTRA CANYA."
      ],
      [
        "M732 320 Q702 291 689 303 Q703 326 732 320",
        "UNA FULLA PETITA."
      ]
    ],
    "seed": "2"
  },
  {
    "id": "n3-cervol",
    "name": "CÉRVOL DEL BOSC",
    "group": "ANIMALS",
    "level": 3,
    "strokes": [
      [
        "M287 160 Q272 111 226 110 Q228 160 273 182 Q250 223 280 258 Q330 307 390 250 Q420 215 398 181 Q442 157 444 110 Q397 109 383 160 Q336 138 287 160 Z",
        "EL CAP I LES DUES ORELLES."
      ],
      [
        "M287 160 L265 82 L233 51",
        "UNA BANYA."
      ],
      [
        "M265 82 L282 40",
        "UNA BRANCA DE LA BANYA."
      ],
      [
        "M383 160 L405 82 L438 51",
        "L’ALTRA BANYA."
      ],
      [
        "M405 82 L389 40",
        "UNA ALTRA BRANCA."
      ],
      [
        "M243 130 Q265 134 276 156",
        "DINS UNA ORELLA."
      ],
      [
        "M427 130 Q405 134 394 156",
        "DINS L’ALTRA."
      ],
      [
        "M295 193 a10 15 0 1 1 0 30 a10 15 0 1 1 0 -30",
        "UN ULL."
      ],
      [
        "M375 193 a10 15 0 1 1 0 30 a10 15 0 1 1 0 -30",
        "L’ALTRE ULL."
      ],
      [
        "M318 247 Q335 231 352 247 Q335 264 318 247 Z",
        "EL NAS."
      ],
      [
        "M335 262 Q320 277 308 266",
        "UN SOMRIURE."
      ],
      [
        "M335 262 Q350 277 362 266",
        "L’ALTRA GALTA."
      ],
      [
        "M286 267 Q258 302 285 355 L280 425 L305 425 L326 364 Q404 382 491 346 L509 425 L534 425 L535 330 Q576 298 531 260 Q479 233 391 265",
        "EL COS I LES POTES."
      ],
      [
        "M342 368 L350 425 L374 425 L381 373",
        "UNA POTA DARRERE."
      ],
      [
        "M464 358 L468 425 L492 425 L492 350",
        "L’ALTRA POTA."
      ],
      [
        "M538 270 Q579 233 606 250 Q595 291 550 299",
        "LA CUA."
      ],
      [
        "M280 416 L306 416",
        "UN UNGLOT."
      ],
      [
        "M509 416 L534 416",
        "UN ALTRE UNGLOT."
      ],
      [
        "M427 284 a12 8 0 1 1 0 16 a12 8 0 1 1 0 -16",
        "UNA TAQUETA."
      ],
      [
        "M467 297 a12 8 0 1 1 0 16 a12 8 0 1 1 0 -16",
        "UNA ALTRA TAQUETA."
      ],
      [
        "M498 273 a11 8 0 1 1 0 16 a11 8 0 1 1 0 -16",
        "I UNA MÉS."
      ],
      [
        "M169 427 L155 403 L181 418 L192 391 L207 427",
        "HERBETA DEL BOSC."
      ],
      [
        "M587 427 L577 398 L605 417 L622 389 L635 427",
        "MÉS HERBA."
      ],
      [
        "M125 442 Q390 432 675 442",
        "EL CAMÍ DEL BOSC."
      ]
    ]
  },
  {
    "id": "n3-pingui",
    "name": "PINGÜÍ I PEIXET",
    "group": "ANIMALS",
    "level": 3,
    "strokes": [
      [
        "M399 58 C306 58 286 158 399 208 C528 260 550 413 399 413 C248 413 270 260 399 208 C512 158 492 58 399 58 Z",
        "COMENÇA AMB UN 8 BEN GROS."
      ],
      [
        "M399 208 Q347 163 310 198 Q273 263 296 333",
        "UNA ALA A L’ESQUERRA."
      ],
      [
        "M399 208 Q451 163 488 198 Q525 263 502 333",
        "L’ALTRA ALA."
      ],
      [
        "M399 110 C362 84 328 118 338 158 Q348 187 399 191 Q450 187 460 158 C470 118 436 84 399 110 Z",
        "LA CARA CLARA."
      ],
      [
        "M370 133 a10 14 0 1 1 0 28 a10 14 0 1 1 0 -28",
        "UN ULL."
      ],
      [
        "M428 133 a10 14 0 1 1 0 28 a10 14 0 1 1 0 -28",
        "I L’ALTRE."
      ],
      [
        "M379 175 L419 175 L399 199 Z",
        "EL BEC."
      ],
      [
        "M399 220 a67 86 0 1 1 0 172 a67 86 0 1 1 0 -172",
        "LA PANXA BLANCA."
      ],
      [
        "M351 396 Q294 391 284 422 Q318 440 369 421",
        "UNA POTA."
      ],
      [
        "M447 396 Q504 391 514 422 Q480 440 429 421",
        "L’ALTRA POTA."
      ],
      [
        "M312 421 L331 409",
        "UN DIT."
      ],
      [
        "M467 409 L486 421",
        "UN ALTRE DIT."
      ],
      [
        "M555 331 Q605 286 655 331 Q605 376 555 331 Z",
        "EL PEIXET."
      ],
      [
        "M655 331 L696 307 L696 355 Z",
        "LA CUA DEL PEIXET."
      ],
      [
        "M574 319 a6 7 0 1 1 0 14 a6 7 0 1 1 0 -14",
        "UN ULL DEL PEIXET."
      ],
      [
        "M608 314 Q623 331 608 348",
        "UNA ALETA."
      ],
      [
        "M137 434 L235 421 L279 432",
        "UN TROS DE GEL."
      ],
      [
        "M515 433 L589 414 L661 429 L718 418",
        "UN ALTRE TROS DE GEL."
      ],
      [
        "M188.0 93.0 L192.9 106.2 L207.0 106.8 L196.0 115.6 L199.8 129.2 L188.0 121.4 L176.2 129.2 L180.0 115.6 L169.0 106.8 L183.1 106.2 Z",
        "UNA ESTRELLA DE NEU."
      ],
      [
        "M615.0 91.0 L620.9 106.8 L637.8 107.6 L624.6 118.1 L629.1 134.4 L615.0 125.1 L600.9 134.4 L605.4 118.1 L592.2 107.6 L609.1 106.8 Z",
        "UNA ALTRA ESTRELLA DE NEU."
      ],
      [
        "M570 174 a8 8 0 1 1 0 16 a8 8 0 1 1 0 -16",
        "UN FLOQUET."
      ],
      [
        "M220 208 a8 8 0 1 1 0 16 a8 8 0 1 1 0 -16",
        "UN ALTRE FLOQUET."
      ]
    ],
    "seed": "8"
  },
  {
    "id": "n3-pop",
    "name": "POP ENTRE CORALLS",
    "group": "ANIMALS",
    "level": 3,
    "strokes": [
      [
        "M296 230 C240 132 303 61 400 61 C497 61 560 132 504 230",
        "EL CAP REDÓ DEL POP."
      ],
      [
        "M296 230 C265 241 213 250 210 203 Q202 174 180 190 C143 233 190 303 266 290",
        "UN BRAÇ CAP A L’ESQUERRA."
      ],
      [
        "M266 290 C223 337 166 321 146 356 Q142 383 169 380 Q246 363 297 318",
        "UN SEGON BRAÇ."
      ],
      [
        "M297 318 C259 405 285 437 331 407 Q348 392 333 376",
        "UN TERCER BRAÇ."
      ],
      [
        "M333 376 Q348 332 368 308",
        "TANCA EL TERCER BRAÇ."
      ],
      [
        "M368 308 C348 389 384 436 421 407 Q437 391 413 370",
        "UN QUART BRAÇ."
      ],
      [
        "M413 370 L405 312",
        "TANCA EL QUART BRAÇ."
      ],
      [
        "M405 312 C443 344 426 424 482 414 Q512 408 495 380 Q470 350 469 308",
        "UN CINQUÈ BRAÇ."
      ],
      [
        "M469 308 C527 375 596 406 637 366 Q647 345 622 339 Q562 360 515 284",
        "UN SISÈ BRAÇ."
      ],
      [
        "M515 284 C593 308 657 282 648 231 Q643 206 624 217 Q598 273 538 248",
        "UN SETÈ BRAÇ."
      ],
      [
        "M538 248 C588 225 592 173 569 164 Q545 151 544 184 Q534 207 504 230",
        "EL VUITÈ BRAÇ."
      ],
      [
        "M353 143 a20 25 0 1 1 0 50 a20 25 0 1 1 0 -50",
        "UN ULL."
      ],
      [
        "M447 143 a20 25 0 1 1 0 50 a20 25 0 1 1 0 -50",
        "L’ALTRE ULL."
      ],
      [
        "M359 153 a7 9 0 1 1 0 18 a7 9 0 1 1 0 -18",
        "UN BRILLET."
      ],
      [
        "M453 153 a7 9 0 1 1 0 18 a7 9 0 1 1 0 -18",
        "I UN ALTRE."
      ],
      [
        "M373 219 Q400 247 427 219",
        "UN SOMRIURE."
      ],
      [
        "M220 258 a8 8 0 1 1 0 16 a8 8 0 1 1 0 -16",
        "UNA VENTOSA."
      ],
      [
        "M284 351 a8 8 0 1 1 0 16 a8 8 0 1 1 0 -16",
        "UNA ALTRA VENTOSA."
      ],
      [
        "M389 365 a8 8 0 1 1 0 16 a8 8 0 1 1 0 -16",
        "UNA VENTOSA AL MIG."
      ],
      [
        "M477 366 a8 8 0 1 1 0 16 a8 8 0 1 1 0 -16",
        "I UNA MÉS."
      ],
      [
        "M563 337 a8 8 0 1 1 0 16 a8 8 0 1 1 0 -16",
        "UNA VENTOSA A LA DRETA."
      ],
      [
        "M104 429 L104 359 Q67 346 75 318 Q105 320 112 347 Q112 301 135 290 Q158 322 130 352 L130 429",
        "UN CORALL."
      ],
      [
        "M675 429 L675 366 Q650 343 665 323 Q690 329 693 352 Q704 315 727 312 Q740 340 707 366 L707 429",
        "UN ALTRE CORALL."
      ],
      [
        "M615 94 a22 22 0 1 1 0 44 a22 22 0 1 1 0 -44",
        "UNA BIMBOLLA."
      ],
      [
        "M663 55 a13 13 0 1 1 0 26 a13 13 0 1 1 0 -26",
        "UNA BIMBOLLA PETITA."
      ]
    ]
  },
  {
    "id": "n3-cavall",
    "name": "CAVALL AMB LA CRINERA",
    "group": "ANIMALS",
    "level": 3,
    "strokes": [
      [
        "M327 134 Q298 81 315 50 Q350 66 367 113",
        "UNA ORELLA LLARGA."
      ],
      [
        "M380 111 Q407 51 438 58 Q441 103 421 135",
        "L’ALTRA ORELLA."
      ],
      [
        "M367 113 Q373 105 380 111",
        "EL FRONT."
      ],
      [
        "M327 134 C295 155 278 200 264 235 Q246 270 222 292 C210 323 230 351 266 350 Q296 353 316 330 L383 272 C412 247 430 214 421 135",
        "EL PERFIL DEL CAP I EL MORRO."
      ],
      [
        "M421 135 C445 151 457 170 467 193",
        "EL COLL I L’ESQUENA."
      ],
      [
        "M383 272 Q382 339 327 401",
        "EL PIT DEL CAVALL."
      ],
      [
        "M327 401 Q437 432 576 401",
        "ACABA EL COS."
      ],
      [
        "M333 80 L350 119",
        "DINS LA PRIMERA ORELLA."
      ],
      [
        "M421 80 L400 118",
        "DINS L’ALTRA ORELLA."
      ],
      [
        "M346 137 Q362 112 391 137 Q404 157 385 183 Q389 144 346 137",
        "UN BLE DE LA CRINERA DAMUNT EL FRONT."
      ],
      [
        "M435 150 Q491 149 515 210 Q528 239 565 241 Q533 260 500 235",
        "LA CRINERA VOLA AMB EL VENT."
      ],
      [
        "M500 235 Q540 254 565 278 Q579 291 613 291 Q583 316 542 288",
        "UN BLE LLARG."
      ],
      [
        "M542 288 Q580 328 630 332 Q602 365 557 340",
        "UN ALTRE BLE."
      ],
      [
        "M557 340 Q580 377 620 390 Q591 408 576 401",
        "LA DARRERA PART DE LA CRINERA."
      ],
      [
        "M444 165 Q475 178 487 205",
        "UNA RETXA DE LA CRINERA."
      ],
      [
        "M473 240 Q500 266 520 280",
        "UNA ALTRA RETXA."
      ],
      [
        "M517 320 Q539 355 566 375",
        "EL MOVIMENT DELS PÈLS."
      ],
      [
        "M320 190 Q344 166 368 190",
        "LA CELLA."
      ],
      [
        "M328 195 C328 178 351 178 351 195 C351 212 328 212 328 195",
        "UN ULL AMABLE."
      ],
      [
        "M339 195 L341 195",
        "LA PUPIL·LA."
      ],
      [
        "M263 280 Q285 286 279 303 Q264 314 255 302 Q252 290 263 280 Z",
        "EL NAS."
      ],
      [
        "M233 329 Q263 336 291 320",
        "LA BOCA."
      ],
      [
        "M254 350 Q279 350 299 342",
        "EL DETALL DEL MORRO."
      ],
      [
        "M389 300 Q397 333 384 360",
        "UNA CORBA DEL COLL."
      ],
      [
        "M212 409 Q267 419 311 410",
        "UNA RETXA DE TERRA."
      ]
    ]
  },
  {
    "id": "n3-cascada",
    "name": "LA CASCADA AMAGADA",
    "group": "NATURA",
    "level": 3,
    "strokes": [
      [
        "M86 328 L86 174 L143 144 L172 93 L258 67 L295 115 L330 130 L330 328",
        "LES ROQUES DE L’ESQUERRA."
      ],
      [
        "M470 328 L470 130 L521 109 L553 62 L637 87 L676 152 L717 176 L717 328",
        "LES ROQUES DE LA DRETA."
      ],
      [
        "M330 130 Q400 112 470 130",
        "L’AIGUA COMENÇA A DALT."
      ],
      [
        "M345 145 Q328 221 357 270 Q382 309 345 341",
        "UN CAMÍ D’AIGUA."
      ],
      [
        "M386 140 Q365 218 395 266 Q412 301 386 337",
        "UN ALTRE CAMÍ D’AIGUA."
      ],
      [
        "M432 144 Q451 222 423 280 Q412 310 445 341",
        "L’AIGUA QUE CAU."
      ],
      [
        "M165 145 L220 170 L258 67",
        "UNA ESCLETXA DE LA ROCA."
      ],
      [
        "M86 237 L150 215 L216 244 L330 212",
        "UNA RETXA DE PEDRA."
      ],
      [
        "M150 215 L143 144",
        "UNA ALTRA ESCLETXA."
      ],
      [
        "M216 244 L190 328",
        "UNA PEDRA GROSSA."
      ],
      [
        "M521 109 L578 162 L637 87",
        "UNA ESCLETXA A LA DRETA."
      ],
      [
        "M470 212 L562 239 L640 212 L717 237",
        "LES PEDRES DE LA DRETA."
      ],
      [
        "M562 239 L591 328",
        "UNA PEDRA VERTICAL."
      ],
      [
        "M100 357 C189 320 284 331 330 345 Q400 377 470 345 C546 331 643 320 718 357 Q660 430 400 433 Q145 430 100 357 Z",
        "LA BASSA."
      ],
      [
        "M200 370 Q246 382 290 370",
        "UNA ONA."
      ],
      [
        "M325 397 Q400 412 475 397",
        "UNA ONA GROSSA."
      ],
      [
        "M508 370 Q553 382 600 370",
        "UNA ALTRA ONA."
      ],
      [
        "M330 328 Q302 303 293 316",
        "UN ESQUITX."
      ],
      [
        "M470 328 Q498 303 507 316",
        "UN ALTRE ESQUITX."
      ],
      [
        "M119 174 L119 99 Q85 70 102 46 Q143 51 142 88 Q180 59 188 85 Q163 106 140 107 L140 145",
        "UNA PLANTA ENTRE LES PEDRES."
      ],
      [
        "M671 160 L671 102 Q631 86 641 55 Q675 59 682 90 Q709 61 735 82 Q715 107 691 110 L691 160",
        "UNA ALTRA PLANTA."
      ],
      [
        "M99 423 Q70 390 47 406 Q59 434 99 423 Z",
        "UNA FULLA A PROP."
      ],
      [
        "M705 423 Q734 390 757 406 Q745 434 705 423 Z",
        "I UNA ALTRA FULLA."
      ]
    ]
  },
  {
    "id": "n3-girasol",
    "name": "GIRA-SOL I PAPALLONA",
    "group": "NATURA",
    "level": 3,
    "strokes": [
      [
        "M351 124 a56 56 0 1 1 0 112 a56 56 0 1 1 0 -112",
        "COMENÇA AMB UN CERCLE."
      ],
      [
        "M320 135 Q291 65 323 48 Q358 51 351 124",
        "UN PÈTAL."
      ],
      [
        "M351 124 Q380 45 414 66 Q435 94 390 138",
        "UN PÈTAL A DALT."
      ],
      [
        "M390 138 Q468 96 483 134 Q486 170 407 180",
        "UN PÈTAL A LA DRETA."
      ],
      [
        "M407 180 Q492 188 479 224 Q456 255 392 220",
        "UN ALTRE PÈTAL."
      ],
      [
        "M392 220 Q430 295 392 306 Q355 301 351 236",
        "UN PÈTAL A BAIX."
      ],
      [
        "M351 236 Q335 312 299 295 Q277 267 311 221",
        "I UN ALTRE PÈTAL."
      ],
      [
        "M311 221 Q236 260 219 223 Q210 188 295 180",
        "UN PÈTAL A L’ESQUERRA."
      ],
      [
        "M295 180 Q216 160 235 124 Q258 96 320 135",
        "EL DARRER PÈTAL."
      ],
      [
        "M351 306 Q336 360 351 430",
        "EL BROT DE LA FLOR."
      ],
      [
        "M351 391 Q270 334 243 373 Q276 425 351 407 Z",
        "UNA FULLA GROSSA."
      ],
      [
        "M345 364 Q418 313 456 346 Q429 398 345 382 Z",
        "UNA ALTRA FULLA."
      ],
      [
        "M263 377 L340 401",
        "LA NERVADURA DE LA FULLA."
      ],
      [
        "M434 351 L358 375",
        "LA NERVADURA DE L’ALTRA."
      ],
      [
        "M321 164 L339 182 L321 200",
        "LES LLAVORS."
      ],
      [
        "M351 149 L366 165 L351 181 L336 165 Z",
        "MÉS LLAVORS."
      ],
      [
        "M351 181 L366 197 L351 213 L336 197 Z",
        "UN ALTRE GRUP."
      ],
      [
        "M381 164 L366 182 L381 200",
        "I LES DARRERES."
      ],
      [
        "M605 93 a9 44 0 1 1 0 88 a9 44 0 1 1 0 -88",
        "EL COS D’UNA PAPALLONA."
      ],
      [
        "M597 115 C520 48 510 139 597 145 C529 184 566 211 597 162",
        "LES ALES DE L’ESQUERRA."
      ],
      [
        "M613 115 C690 48 700 139 613 145 C681 184 644 211 613 162",
        "LES ALES DE LA DRETA."
      ],
      [
        "M602 95 Q576 62 563 77",
        "UNA ANTENA."
      ],
      [
        "M608 95 Q634 62 647 77",
        "L’ALTRA ANTENA."
      ],
      [
        "M560 110 a11 15 0 1 1 0 30 a11 15 0 1 1 0 -30",
        "UNA TAQUETA."
      ],
      [
        "M650 110 a11 15 0 1 1 0 30 a11 15 0 1 1 0 -30",
        "L’ALTRA TAQUETA."
      ],
      [
        "M180 439 Q400 427 660 439",
        "EL TERRA DEL JARDÍ."
      ]
    ],
    "seed": "CERCLE"
  },
  {
    "id": "n3-platja",
    "name": "HORABAIXA A LA PLATJA",
    "group": "NATURA",
    "level": 3,
    "strokes": [
      [
        "M65 261 L190 261",
        "LA RETXA DE L’HORITZÓ."
      ],
      [
        "M228 261 L735 261",
        "L’HORITZÓ A L’ALTRE COSTAT."
      ],
      [
        "M290 261 A110 110 0 0 1 510 261",
        "MIG CERCLE PER FER EL SOL."
      ],
      [
        "M400 135 L400 95",
        "UN RAIG DE SOL."
      ],
      [
        "M319 158 L288 126",
        "UN ALTRE RAIG."
      ],
      [
        "M481 158 L512 126",
        "I UN RAIG A LA DRETA."
      ],
      [
        "M262 210 L222 198",
        "UN RAIG MÉS."
      ],
      [
        "M538 210 L578 198",
        "EL DARRER RAIG."
      ],
      [
        "M155 420 Q205 294 194 155 L214 155 Q239 294 190 420 Z",
        "EL TRONC D’UNA PALMERA."
      ],
      [
        "M204 155 Q146 79 87 132 Q145 117 204 155 Z",
        "UNA FULLA LLARGA."
      ],
      [
        "M204 155 Q199 67 246 49 Q237 110 204 155 Z",
        "UNA FULLA CAP AMUNT."
      ],
      [
        "M204 155 Q282 73 330 116 Q259 112 204 155 Z",
        "UNA FULLA CAP A LA DRETA."
      ],
      [
        "M204 155 Q279 153 300 216 Q248 178 204 155 Z",
        "UNA FULLA QUE PENJA."
      ],
      [
        "M204 155 Q116 165 103 220 Q158 183 204 155 Z",
        "LA DARRERA FULLA."
      ],
      [
        "M192 209 L220 209",
        "UNA RETXA DEL TRONC."
      ],
      [
        "M191 251 L226 251",
        "UNA ALTRA RETXA."
      ],
      [
        "M183 295 L225 295",
        "UNA RETXA MÉS."
      ],
      [
        "M169 342 L215 342",
        "I LA DARRERA."
      ],
      [
        "M65 338 Q120 332 173 330",
        "LA VORERA DE LA MAR."
      ],
      [
        "M218 332 Q285 331 363 343 Q519 364 735 332",
        "LA VORERA A L’ALTRE COSTAT."
      ],
      [
        "M292 284 Q335 295 378 284",
        "UNA ONA PETITA."
      ],
      [
        "M456 300 Q514 312 572 300",
        "UNA ALTRA ONA."
      ],
      [
        "M605 278 Q650 290 695 278",
        "UNA ONA ENFORA."
      ],
      [
        "M526 407 Q563 357 600 407 L526 407 Z",
        "UNA COPINYA."
      ],
      [
        "M563 370 L563 406",
        "UNA RETXA DE LA COPINYA."
      ],
      [
        "M546 383 L555 406",
        "UNA ALTRA RETXA."
      ],
      [
        "M580 383 L571 406",
        "I UNA MÉS."
      ],
      [
        "M485 431 Q544 442 641 430",
        "ARENA DE LA PLATJA."
      ]
    ]
  },
  {
    "id": "n3-tardor",
    "name": "EL BOSC DE TARDOR",
    "group": "NATURA",
    "level": 3,
    "strokes": [
      [
        "M332 420 Q359 321 343 207 L457 207 Q441 321 468 420 Z",
        "EL TRONC GROS."
      ],
      [
        "M343 207 C271 234 217 172 250 116 Q254 61 324 64 Q370 19 415 55 Q490 25 521 90 Q587 91 580 159 Q590 221 457 207",
        "LA CAPÇADA DE L’ARBRE."
      ],
      [
        "M373 315 L321 231",
        "UNA BRANCA A L’ESQUERRA."
      ],
      [
        "M411 300 L476 225",
        "L’ALTRA BRANCA."
      ],
      [
        "M394 420 Q387 375 393 343",
        "UNA RETXA DE L’ESCORÇA."
      ],
      [
        "M421 420 Q432 382 426 355",
        "UNA ALTRA RETXA."
      ],
      [
        "M303 125 Q286 100 312 89 Q332 107 303 125 Z",
        "UNA FULLA A LA CAPÇADA."
      ],
      [
        "M390 103 Q373 78 399 67 Q419 85 390 103 Z",
        "UNA FULLA A DALT."
      ],
      [
        "M496 132 Q479 107 505 96 Q525 114 496 132 Z",
        "UNA FULLA A LA DRETA."
      ],
      [
        "M265 291 Q226 244 206 273 Q229 306 265 291 Z",
        "UNA FULLA QUE CAU."
      ],
      [
        "M265 291 L218 272",
        "LA NERVADURA."
      ],
      [
        "M529 284 Q549 228 580 250 Q579 281 529 284 Z",
        "UNA ALTRA FULLA QUE CAU."
      ],
      [
        "M529 284 L569 253",
        "LA NERVADURA."
      ],
      [
        "M166 347 Q198 323 229 351 Q193 371 166 347 Z",
        "UNA FULLA A TERRA."
      ],
      [
        "M166 347 L229 351",
        "UNA RETXA DE LA FULLA."
      ],
      [
        "M579 385 Q611 361 642 389 Q606 409 579 385 Z",
        "UNA ALTRA FULLA A TERRA."
      ],
      [
        "M579 385 L642 389",
        "UNA RETXA DE LA FULLA."
      ],
      [
        "M139 408 Q160 360 192 408 Z",
        "EL CAPELL D’UN BOLET."
      ],
      [
        "M153 408 L147 433 Q165 441 184 433 L177 408",
        "EL PEU DEL BOLET."
      ],
      [
        "M613 422 Q639 375 665 422 Z",
        "UN ALTRE BOLET."
      ],
      [
        "M627 422 L623 442 L655 442 L651 422",
        "EL SEU PEU."
      ],
      [
        "M165 388 a6 6 0 1 1 0 12 a6 6 0 1 1 0 -12",
        "UNA TAQUETA."
      ],
      [
        "M639 403 a6 6 0 1 1 0 12 a6 6 0 1 1 0 -12",
        "UNA ALTRA TAQUETA."
      ],
      [
        "M97 446 Q390 425 703 446",
        "EL CAMÍ PLE DE FULLES."
      ]
    ]
  },
  {
    "id": "n3-estany",
    "name": "GRANOTA I NENÚFAR",
    "group": "NATURA",
    "level": 3,
    "strokes": [
      [
        "M161 290 Q124 228 214 205 C206 156 277 146 293 204 Q346 194 367 243 Q383 291 317 314 Q235 348 161 290 Z",
        "EL CAP D’UNA GRANOTA."
      ],
      [
        "M235 178 a20 24 0 1 1 0 48 a20 24 0 1 1 0 -48",
        "UN ULL GROS."
      ],
      [
        "M299 201 a20 24 0 1 1 0 48 a20 24 0 1 1 0 -48",
        "L’ALTRE ULL."
      ],
      [
        "M240 188 a7 9 0 1 1 0 18 a7 9 0 1 1 0 -18",
        "LA PUPIL·LA."
      ],
      [
        "M304 211 a7 9 0 1 1 0 18 a7 9 0 1 1 0 -18",
        "L’ALTRA PUPIL·LA."
      ],
      [
        "M201 277 Q263 312 326 276",
        "UN SOMRIURE GROS."
      ],
      [
        "M203 314 Q172 356 229 377 Q285 396 329 359 L315 316",
        "EL COS."
      ],
      [
        "M221 357 Q159 342 145 381 L185 393 L229 377",
        "UNA POTA."
      ],
      [
        "M293 377 Q335 350 367 381 L332 393 L302 385",
        "L’ALTRA POTA."
      ],
      [
        "M123 390 C75 365 138 333 178 340 L155 357 C239 420 394 401 405 366 Q432 412 350 429 Q186 449 123 390 Z",
        "UNA FULLA DE NENÚFAR."
      ],
      [
        "M155 357 L124 381",
        "UNA RETXA DE LA FULLA."
      ],
      [
        "M448 351 Q512 326 572 354 L533 370 C579 405 697 367 699 335 Q725 395 609 421 Q490 437 448 351 Z",
        "UN ALTRE NENÚFAR."
      ],
      [
        "M533 370 L581 391",
        "UNA RETXA DE LA FULLA."
      ],
      [
        "M576 344 Q511 296 550 249 Q575 276 593 318",
        "UN PÈTAL DE LA FLOR."
      ],
      [
        "M593 318 Q562 231 602 209 Q637 258 618 319",
        "UN PÈTAL CENTRAL."
      ],
      [
        "M618 319 Q653 246 684 272 Q683 324 635 344",
        "UN ALTRE PÈTAL."
      ],
      [
        "M576 344 Q603 360 635 344",
        "LA BASE DE LA FLOR."
      ],
      [
        "M600 352 L600 370",
        "EL BROT."
      ],
      [
        "M85 313 Q119 322 143 313",
        "UNA ONA."
      ],
      [
        "M393 282 Q439 294 478 281",
        "UNA ALTRA ONA."
      ],
      [
        "M439 440 Q501 452 560 440",
        "UNA ONA AL DAVANT."
      ],
      [
        "M498 86 a9 24 0 1 1 0 48 a9 24 0 1 1 0 -48",
        "EL COS D’UNA LIBÈL·LULA."
      ],
      [
        "M492 101 C418 42 400 119 492 115",
        "UNA ALA."
      ],
      [
        "M504 101 C578 42 596 119 504 115",
        "L’ALTRA ALA."
      ]
    ]
  },
  {
    "id": "n3-bolets",
    "name": "EL POBLET DE BOLETS",
    "group": "NATURA",
    "level": 3,
    "strokes": [
      [
        "M107 239 Q128 97 282 97 Q436 97 457 239 Z",
        "EL CAPELL DEL BOLET GROS."
      ],
      [
        "M214 239 Q218 306 185 405 Q282 433 379 405 Q346 306 350 239",
        "EL PEU DEL BOLET."
      ],
      [
        "M242 414 L242 350 Q282 296 322 350 L322 414",
        "UNA PORTETA RODONA."
      ],
      [
        "M306 364 a5 5 0 1 1 0 10 a5 5 0 1 1 0 -10",
        "EL POM DE LA PORTA."
      ],
      [
        "M282 256 a20 23 0 1 1 0 46 a20 23 0 1 1 0 -46",
        "UNA FINESTRETA."
      ],
      [
        "M262 279 L302 279",
        "UNA RETXA DE LA FINESTRA."
      ],
      [
        "M282 256 L282 302",
        "L’ALTRA RETXA."
      ],
      [
        "M217 146 a24 20 0 1 1 0 40 a24 20 0 1 1 0 -40",
        "UNA TACA DEL CAPELL."
      ],
      [
        "M325 126 a27 19 0 1 1 0 38 a27 19 0 1 1 0 -38",
        "UNA ALTRA TACA."
      ],
      [
        "M372 185 a21 17 0 1 1 0 34 a21 17 0 1 1 0 -34",
        "I UNA MÉS."
      ],
      [
        "M462 282 Q478 185 584 185 Q690 185 706 282 Z",
        "EL CAPELL DEL BOLET PETIT."
      ],
      [
        "M537 282 Q540 342 516 412 Q584 431 652 412 Q628 342 631 282",
        "EL SEU PEU."
      ],
      [
        "M556 421 L556 366 Q584 330 612 366 L612 421",
        "UNA PORTA PETITA."
      ],
      [
        "M600 381 a4 4 0 1 1 0 8 a4 4 0 1 1 0 -8",
        "EL POM."
      ],
      [
        "M584 297 a16 17 0 1 1 0 34 a16 17 0 1 1 0 -34",
        "UNA FINESTRETA."
      ],
      [
        "M568 314 L600 314",
        "UNA RETXA."
      ],
      [
        "M584 297 L584 331",
        "L’ALTRA RETXA."
      ],
      [
        "M545 221 a17 15 0 1 1 0 30 a17 15 0 1 1 0 -30",
        "UNA TAQUETA."
      ],
      [
        "M626 222 a17 15 0 1 1 0 30 a17 15 0 1 1 0 -30",
        "UNA ALTRA TAQUETA."
      ],
      [
        "M278 426 Q386 435 432 453",
        "UN CAMINET."
      ],
      [
        "M584 430 Q520 439 500 453",
        "UN ALTRE CAMINET."
      ],
      [
        "M130 420 L117 393 L140 410 L153 384 L163 420",
        "HERBA AL COSTAT."
      ],
      [
        "M427 418 L417 389 L442 406 L460 381 L470 418",
        "UNA ALTRA HERBETA."
      ],
      [
        "M683 425 L673 399 L694 411 L712 389 L722 425",
        "MÉS HERBA."
      ],
      [
        "M479.0 78.0 L483.2 89.2 L495.2 89.7 L485.8 97.2 L489.0 108.8 L479.0 102.1 L469.0 108.8 L472.2 97.2 L462.8 89.7 L474.8 89.2 Z",
        "UNA ESTRELLA MÀGICA."
      ],
      [
        "M648.0 106.0 L651.2 114.6 L660.4 115.0 L653.2 120.7 L655.6 129.5 L648.0 124.5 L640.4 129.5 L642.8 120.7 L635.6 115.0 L644.8 114.6 Z",
        "UNA ALTRA ESTRELLA."
      ]
    ]
  },
  {
    "id": "n3-hivern",
    "name": "CABANA ENTRE AVETS",
    "group": "NATURA",
    "level": 3,
    "strokes": [
      [
        "M242 272 L400 145 L558 272 Z",
        "UN TRIANGLE PER FER LA TEULADA."
      ],
      [
        "M260 272 L260 416 L540 416 L540 272",
        "LES PARETS DE LA CABANA."
      ],
      [
        "M225 267 L400 126 L575 267 L558 282 L400 157 L242 282 Z",
        "UNA TEULADA COBERTA DE NEU."
      ],
      [
        "M466 179 L466 108 L504 108 L504 210",
        "UNA XEMENEIA."
      ],
      [
        "M459 108 L511 108 L511 94 L459 94 Z",
        "EL CAPELL DE LA XEMENEIA."
      ],
      [
        "M369 416 L369 342 Q400 304 431 342 L431 416",
        "LA PORTA."
      ],
      [
        "M418 367 a5 5 0 1 1 0 10 a5 5 0 1 1 0 -10",
        "EL POM DE LA PORTA."
      ],
      [
        "M282 304 L342 304 L342 364 L282 364 Z",
        "UNA FINESTRA."
      ],
      [
        "M312 304 L312 364",
        "UNA RETXA DE LA FINESTRA."
      ],
      [
        "M282 334 L342 334",
        "L’ALTRA RETXA."
      ],
      [
        "M458 304 L518 304 L518 364 L458 364 Z",
        "UNA ALTRA FINESTRA."
      ],
      [
        "M488 304 L488 364",
        "UNA RETXA."
      ],
      [
        "M458 334 L518 334",
        "L’ALTRA RETXA."
      ],
      [
        "M260 388 L369 388",
        "UNA FUSTA DE LA PARET."
      ],
      [
        "M431 388 L540 388",
        "UNA ALTRA FUSTA."
      ],
      [
        "M260 284 L540 284",
        "LA FUSTA DE DALT."
      ],
      [
        "M158 120 L94 231 L128 231 L73 321 L115 321 L56 404 L260 404 L201 321 L243 321 L188 231 L222 231 Z",
        "UN AVET GROS."
      ],
      [
        "M146 404 L146 432 L170 432 L170 404",
        "EL TRONC DE L’AVET."
      ],
      [
        "M646 163 L597 250 L620 250 L567 327 L602 327 L557 404 L735 404 L690 327 L725 327 L672 250 L695 250 Z",
        "UN ALTRE AVET."
      ],
      [
        "M634 404 L634 432 L658 432 L658 404",
        "EL SEU TRONC."
      ],
      [
        "M478 79 Q455 59 485 45 Q519 32 500 23",
        "EL FUM DE LA XEMENEIA."
      ],
      [
        "M50 444 Q400 423 750 444",
        "EL CAMÍ DE NEU."
      ],
      [
        "M221.0 47.0 L224.9 57.6 L236.2 58.1 L227.4 65.1 L230.4 75.9 L221.0 69.7 L211.6 75.9 L214.6 65.1 L205.8 58.1 L217.1 57.6 Z",
        "UN FLOQUET DE NEU."
      ],
      [
        "M608.0 62.0 L613.2 75.9 L628.0 76.5 L616.4 85.7 L620.3 100.0 L608.0 91.8 L595.7 100.0 L599.6 85.7 L588.0 76.5 L602.8 75.9 Z",
        "UN ALTRE FLOQUET."
      ],
      [
        "M345 54 a7 7 0 1 1 0 14 a7 7 0 1 1 0 -14",
        "UN FLOQUET PETIT."
      ]
    ],
    "seed": "TRIANGLE"
  },
  {
    "id": "n3-volca",
    "name": "VOLCÀ I DINOSAURE",
    "group": "NATURA",
    "level": 3,
    "strokes": [
      [
        "M65 304 L205 118 L258 118 L355 252",
        "LA MUNTANYA DEL VOLCÀ."
      ],
      [
        "M205 118 Q230 138 258 118",
        "EL CRÀTER."
      ],
      [
        "M214 126 Q198 162 226 185 Q242 198 222 224 Q206 251 234 273",
        "UN CAMÍ DE LAVA."
      ],
      [
        "M240 126 Q262 159 242 181 Q267 213 250 235",
        "UN ALTRE CAMÍ DE LAVA."
      ],
      [
        "M196 102 Q158 87 181 62 Q203 43 219 68 Q229 30 264 51 Q288 71 260 100",
        "UN NÚVOL DE FUM."
      ],
      [
        "M278 79 L296 57",
        "UNA ESPIRA."
      ],
      [
        "M173 35 L164 22",
        "UNA ALTRA ESPIRA."
      ],
      [
        "M450 285 Q414 232 447 192 Q480 159 530 188 L570 207 Q591 224 573 245 Q551 262 516 254 Q494 279 482 304",
        "EL CAP I EL COLL DEL DINOSAURE."
      ],
      [
        "M450 285 C387 264 329 275 286 307 Q217 321 146 290 Q196 366 303 354 Q331 392 385 399",
        "EL COS I LA COA LLARGA."
      ],
      [
        "M482 304 Q514 351 474 394",
        "LA PANXA."
      ],
      [
        "M385 399 L375 426 Q374 438 393 438 L433 438 Q441 426 425 415 L428 382",
        "UNA POTA FORTA."
      ],
      [
        "M474 394 L490 426 Q501 438 479 438 L448 438 Q442 426 454 410",
        "L’ALTRA POTA."
      ],
      [
        "M479 310 L507 329 Q523 334 518 347 Q508 354 493 347 L480 338",
        "UNA POTA DAVANT."
      ],
      [
        "M461 323 L476 351 Q482 364 469 367 L455 356",
        "L’ALTRA POTA DAVANT."
      ],
      [
        "M493 211 C493 197 514 197 514 211 C514 225 493 225 493 211",
        "UN ULL BEN RODÓ."
      ],
      [
        "M503 211 L505 211",
        "LA PUPIL·LA."
      ],
      [
        "M567 222 L562 222",
        "EL NASET."
      ],
      [
        "M533 239 Q552 246 571 237",
        "UN SOMRIURE."
      ],
      [
        "M433 283 L411 258 L399 279",
        "UNA CRESTA A L’ESQUENA."
      ],
      [
        "M394 279 L370 251 L357 284",
        "UNA ALTRA CRESTA."
      ],
      [
        "M348 287 L327 263 L313 295",
        "UNA CRESTA PETITA."
      ],
      [
        "M314 317 Q328 345 350 349",
        "UNA TACA DEL COS."
      ],
      [
        "M365 314 Q378 337 394 336",
        "UNA ALTRA TACA."
      ],
      [
        "M63 438 L345 438",
        "EL TERRA DAVANT EL VOLCÀ."
      ],
      [
        "M509 438 L736 438",
        "EL TERRA DARRERE EL DINOSAURE."
      ],
      [
        "M646 438 Q628 408 615 398 Q651 396 660 421 Q675 387 692 389 Q691 417 676 438",
        "UNA PLANTA PREHISTÒRICA."
      ],
      [
        "M110 394 Q128 381 143 395 L154 409 L98 409 Z",
        "UNA PEDRA."
      ]
    ]
  },
  {
    "id": "n3-illa",
    "name": "ILLA DEL TRESOR",
    "group": "AVENTURES",
    "level": 3,
    "strokes": [
      [
        "M101 376 C144 315 282 315 398 330 Q598 304 699 376 Q638 438 400 438 Q162 438 101 376 Z",
        "UNA ILLA D’ARENA."
      ],
      [
        "M206 330 Q248 250 231 153 L251 153 Q283 252 239 328",
        "EL TRONC D’UNA PALMERA."
      ],
      [
        "M241 153 Q155 76 111 140 Q184 116 241 153 Z",
        "UNA FULLA CAP A L’ESQUERRA."
      ],
      [
        "M241 153 Q208 65 259 40 Q270 96 241 153 Z",
        "UNA FULLA CAP AMUNT."
      ],
      [
        "M241 153 Q310 71 366 126 Q297 114 241 153 Z",
        "UNA FULLA CAP A LA DRETA."
      ],
      [
        "M241 153 Q326 158 333 215 Q286 173 241 153 Z",
        "UNA FULLA QUE PENJA."
      ],
      [
        "M241 153 Q170 173 158 226 Q197 188 241 153 Z",
        "LA DARRERA FULLA."
      ],
      [
        "M236 203 L263 203",
        "UNA RETXA DEL TRONC."
      ],
      [
        "M236 247 L267 247",
        "UNA ALTRA RETXA."
      ],
      [
        "M221 292 L253 292",
        "UNA RETXA MÉS."
      ],
      [
        "M439 294 L592 294 L592 368 L439 368 Z",
        "LA BASE DEL COFRE."
      ],
      [
        "M439 294 Q439 238 476 229 L555 229 Q592 238 592 294",
        "LA TAPA ARRODONIDA."
      ],
      [
        "M439 310 L592 310",
        "EL CANTELL DEL COFRE."
      ],
      [
        "M466 233 L466 368",
        "UNA BANDA DE METALL."
      ],
      [
        "M480 229 L480 368",
        "L’ALTRA VORERA."
      ],
      [
        "M551 229 L551 368",
        "UNA ALTRA BANDA."
      ],
      [
        "M565 233 L565 368",
        "LA SEVA VORERA."
      ],
      [
        "M505 299 L526 299 L526 330 L505 330 Z",
        "EL PANY."
      ],
      [
        "M515 308 a4 5 0 1 1 0 10 a4 5 0 1 1 0 -10",
        "EL FORADET DE LA CLAU."
      ],
      [
        "M327 372 L365 406",
        "UNA RETXA DE LA XIS."
      ],
      [
        "M365 372 L327 406",
        "LA XIS DEL TRESOR!"
      ],
      [
        "M56 293 Q103 305 150 293",
        "UNA ONA DE LA MAR."
      ],
      [
        "M618 274 Q676 286 734 274",
        "UNA ALTRA ONA."
      ],
      [
        "M68 448 Q115 460 162 448",
        "UNA ONA AL DAVANT."
      ],
      [
        "M650.0 173.0 L655.7 188.2 L671.9 188.9 L659.2 199.0 L663.5 214.6 L650.0 205.7 L636.5 214.6 L640.8 199.0 L628.1 188.9 L644.3 188.2 Z",
        "UN DESTELL MÀGIC."
      ],
      [
        "M397.0 226.0 L400.9 236.6 L412.2 237.1 L403.4 244.1 L406.4 254.9 L397.0 248.7 L387.6 254.9 L390.6 244.1 L381.8 237.1 L393.1 236.6 Z",
        "UN ALTRE DESTELL."
      ]
    ]
  },
  {
    "id": "n3-astronauta",
    "name": "ASTRONAUTA A LA LLUNA",
    "group": "AVENTURES",
    "level": 3,
    "strokes": [
      [
        "M400 55 a107 99 0 1 1 0 198 a107 99 0 1 1 0 -198",
        "COMENÇA AMB UN OVAL PER FER EL CASC."
      ],
      [
        "M329 103 Q400 66 471 103 Q496 154 460 201 Q400 221 340 201 Q304 154 329 103 Z",
        "EL VIDRE DEL CASC."
      ],
      [
        "M339 112 Q325 131 332 152",
        "EL REFLEX DEL VIDRE."
      ],
      [
        "M346 108 Q361 99 372 98",
        "UN ALTRE REFLEX."
      ],
      [
        "M345 240 L345 269 L455 269 L455 240",
        "EL COLL DEL VESTIT."
      ],
      [
        "M345 269 Q302 297 315 365 L485 365 Q498 297 455 269",
        "EL COS DEL VESTIT."
      ],
      [
        "M315 292 L276 308 L247 266 Q225 245 206 264 Q186 284 205 306 L249 354 Q277 374 315 345",
        "UN BRAÇ QUE SALUDA."
      ],
      [
        "M206 264 L205 239 Q214 226 222 243 L232 259",
        "EL GUANT."
      ],
      [
        "M485 292 L529 316 L558 291 Q583 280 594 301 Q608 324 583 338 L544 363 L485 345",
        "L’ALTRE BRAÇ."
      ],
      [
        "M315 365 L302 420 L374 420 L384 365",
        "UNA CAMA."
      ],
      [
        "M416 365 L426 420 L498 420 L485 365",
        "L’ALTRA CAMA."
      ],
      [
        "M302 408 L376 408",
        "UNA BOTA."
      ],
      [
        "M424 408 L498 408",
        "L’ALTRA BOTA."
      ],
      [
        "M365 287 L435 287 L435 337 L365 337 Z",
        "EL QUADRE DE COMANDAMENT."
      ],
      [
        "M384 305 a7 7 0 1 1 0 14 a7 7 0 1 1 0 -14",
        "UN BOTÓ."
      ],
      [
        "M415 305 a7 7 0 1 1 0 14 a7 7 0 1 1 0 -14",
        "UN ALTRE BOTÓ."
      ],
      [
        "M293 268 L270 268 L270 290",
        "UNA PART DE LA MOTXILLA."
      ],
      [
        "M508 268 L530 268 L530 301",
        "L’ALTRA PART."
      ],
      [
        "M71 443 Q400 423 729 443",
        "LA SUPERFÍCIE DE LA LLUNA."
      ],
      [
        "M152 392 a35 12 0 1 1 0 24 a35 12 0 1 1 0 -24",
        "UN CRÀTER."
      ],
      [
        "M655 375 a46 14 0 1 1 0 28 a46 14 0 1 1 0 -28",
        "UN ALTRE CRÀTER."
      ],
      [
        "M664 66 a43 43 0 1 1 0 86 a43 43 0 1 1 0 -86",
        "UN PLANETA LLUNYÀ."
      ],
      [
        "M619 106 Q664 85 704 113",
        "UN ANELL DEL PLANETA."
      ],
      [
        "M170.0 81.0 L174.7 93.5 L188.1 94.1 L177.6 102.5 L181.2 115.4 L170.0 108.0 L158.8 115.4 L162.4 102.5 L151.9 94.1 L165.3 93.5 Z",
        "UNA ESTRELLA."
      ],
      [
        "M548.0 57.0 L551.5 66.2 L561.3 66.7 L553.6 72.8 L556.2 82.3 L548.0 76.9 L539.8 82.3 L542.4 72.8 L534.7 66.7 L544.5 66.2 Z",
        "UNA ESTRELLA PETITA."
      ]
    ],
    "seed": "OVAL"
  },
  {
    "id": "n3-submari",
    "name": "SUBMARÍ EXPLORADOR",
    "group": "AVENTURES",
    "level": 3,
    "strokes": [
      [
        "M171 251 C171 171 247 139 400 139 C553 139 629 171 629 251 C629 331 553 363 400 363 C247 363 171 331 171 251 Z",
        "UN OVAL LLARG PER FER EL SUBMARÍ."
      ],
      [
        "M353 139 L353 96 L447 96 L447 139",
        "LA TORRETA."
      ],
      [
        "M385 96 L385 49 Q385 32 404 32 L438 32 L438 52 L405 52 L405 96",
        "EL PERISCOPI."
      ],
      [
        "M352 113 L448 113",
        "UNA RETXA DE LA TORRETA."
      ],
      [
        "M284 197 a54 54 0 1 1 0 108 a54 54 0 1 1 0 -108",
        "UNA FINESTRA RODONA."
      ],
      [
        "M284 212 a39 39 0 1 1 0 78 a39 39 0 1 1 0 -78",
        "EL VIDRE."
      ],
      [
        "M265 232 Q275 218 290 222",
        "UN REFLEX."
      ],
      [
        "M400 197 a54 54 0 1 1 0 108 a54 54 0 1 1 0 -108",
        "UNA ALTRA FINESTRA."
      ],
      [
        "M400 212 a39 39 0 1 1 0 78 a39 39 0 1 1 0 -78",
        "EL VIDRE."
      ],
      [
        "M381 232 Q391 218 406 222",
        "UN REFLEX."
      ],
      [
        "M516 197 a54 54 0 1 1 0 108 a54 54 0 1 1 0 -108",
        "LA DARRERA FINESTRA."
      ],
      [
        "M516 212 a39 39 0 1 1 0 78 a39 39 0 1 1 0 -78",
        "EL SEU VIDRE."
      ],
      [
        "M497 232 Q507 218 522 222",
        "UN REFLEX."
      ],
      [
        "M171 232 L133 232 L133 270 L171 270",
        "L’EIX DE L’HÈLIX."
      ],
      [
        "M133 250 C95 207 72 211 81 239 Q92 255 133 250 Z",
        "UNA PALA DE L’HÈLIX."
      ],
      [
        "M133 250 C95 293 72 289 81 261 Q92 245 133 250 Z",
        "L’ALTRA PALA."
      ],
      [
        "M355 363 L326 399 L474 399 L445 363",
        "UNA ALETA A BAIX."
      ],
      [
        "M350 384 L450 384",
        "UNA RETXA DE L’ALETA."
      ],
      [
        "M193 192 Q219 173 249 164",
        "UN DETALL DE LA CARCASSA."
      ],
      [
        "M551 164 Q581 173 607 192",
        "UN ALTRE DETALL."
      ],
      [
        "M667 136 a16 16 0 1 1 0 32 a16 16 0 1 1 0 -32",
        "UNA BIMBOLLA."
      ],
      [
        "M709 84 a24 24 0 1 1 0 48 a24 24 0 1 1 0 -48",
        "UNA BIMBOLLA GROSSA."
      ],
      [
        "M82 435 L82 392 Q59 371 70 347 Q97 355 98 390 Q126 359 142 376 Q143 401 113 412 L113 435",
        "UNA PLANTA MARINA."
      ],
      [
        "M655 432 L655 395 Q632 369 642 345 Q671 352 671 389 Q700 357 715 376 Q716 403 685 415 L685 432",
        "UNA ALTRA PLANTA MARINA."
      ],
      [
        "M151 449 Q400 434 649 449",
        "EL FONS DE LA MAR."
      ]
    ],
    "seed": "OVAL"
  },
  {
    "id": "n3-ou-drac",
    "name": "EL DRAC SURT DE L’OU",
    "group": "AVENTURES",
    "level": 3,
    "strokes": [
      [
        "M266 269 C266 130 327 50 400 50 C473 50 534 130 534 269",
        "UNA FORMA D’OU OBERTA."
      ],
      [
        "M266 269 L302 245 L331 278 L367 250 L400 283 L433 250 L469 278 L498 245 L534 269",
        "UNA ESCLETXA EN ZIG-ZAG."
      ],
      [
        "M266 269 Q251 374 311 409 Q400 451 489 409 Q549 374 534 269",
        "LA CLOSCA DE BAIX."
      ],
      [
        "M303 247 Q292 197 325 159 Q360 126 391 166 L435 150 Q469 156 467 188 Q467 215 435 221 L399 221 Q375 248 348 245",
        "EL CAP DEL DRAC."
      ],
      [
        "M326 159 L313 117 L359 143",
        "UNA BANYA."
      ],
      [
        "M381 155 L409 113 L422 153",
        "L’ALTRA BANYA."
      ],
      [
        "M378 166 a11 15 0 1 1 0 30 a11 15 0 1 1 0 -30",
        "UN ULL."
      ],
      [
        "M381 172 a4 5 0 1 1 0 10 a4 5 0 1 1 0 -10",
        "UN BRILLET."
      ],
      [
        "M453 172 a5 5 0 1 1 0 10 a5 5 0 1 1 0 -10",
        "EL NASET."
      ],
      [
        "M420 204 Q445 217 461 202",
        "UN SOMRIURE."
      ],
      [
        "M349 245 Q328 272 341 297",
        "EL COLL."
      ],
      [
        "M399 221 Q430 245 429 298",
        "LA PANXA."
      ],
      [
        "M344 269 L310 224 Q279 233 294 269 L335 299",
        "UNA ALETA PETITA."
      ],
      [
        "M302 254 L330 280",
        "UNA RETXA DE L’ALETA."
      ],
      [
        "M424 275 L477 223 Q489 260 453 292 L429 298",
        "L’ALTRA ALETA."
      ],
      [
        "M475 248 L446 280",
        "UNA RETXA."
      ],
      [
        "M322 330 Q400 354 478 330",
        "UNA RATXA DE LA CLOSCA."
      ],
      [
        "M326 358 a18 13 0 1 1 0 26 a18 13 0 1 1 0 -26",
        "UNA TACA DE L’OU."
      ],
      [
        "M400 375 a20 15 0 1 1 0 30 a20 15 0 1 1 0 -30",
        "UNA ALTRA TACA."
      ],
      [
        "M474 358 a18 13 0 1 1 0 26 a18 13 0 1 1 0 -26",
        "I UNA MÉS."
      ],
      [
        "M199.0 135.0 L205.2 151.5 L222.8 152.3 L209.0 163.2 L213.7 180.2 L199.0 170.5 L184.3 180.2 L189.0 163.2 L175.2 152.3 L192.8 151.5 Z",
        "UNA ESTRELLA DE SORPRESA."
      ],
      [
        "M602.0 115.0 L608.9 133.5 L628.6 134.3 L613.2 146.6 L618.5 165.7 L602.0 154.8 L585.5 165.7 L590.8 146.6 L575.4 134.3 L595.1 133.5 Z",
        "UNA ALTRA ESTRELLA."
      ],
      [
        "M580.0 243.0 L583.7 252.9 L594.3 253.4 L586.0 259.9 L588.8 270.1 L580.0 264.3 L571.2 270.1 L574.0 259.9 L565.7 253.4 L576.3 252.9 Z",
        "UNA ESTRELLA PETITA."
      ],
      [
        "M224 419 L195 400 L177 422",
        "UN TROS DE CLOSCA."
      ],
      [
        "M573 419 L603 400 L623 422",
        "UN ALTRE TROS DE CLOSCA."
      ]
    ]
  },
  {
    "id": "n3-torre",
    "name": "LA TORRE DEL MAG",
    "group": "AVENTURES",
    "level": 3,
    "strokes": [
      [
        "M295 191 L400 43 L505 191 Z",
        "UN TRIANGLE MÀGIC."
      ],
      [
        "M316 191 L316 414 L484 414 L484 191",
        "LA TORRE ALTA."
      ],
      [
        "M278 191 L522 191 L508 211 L292 211 Z",
        "EL CANTELL DE LA TEULADA."
      ],
      [
        "M400 43 L400 23",
        "EL PAL DE LA BANDERA."
      ],
      [
        "M400 23 Q438 15 468 41 Q430 56 400 39",
        "UNA BANDERA."
      ],
      [
        "M333 143 Q400 127 467 143",
        "UNA RETXA DE LA TEULADA."
      ],
      [
        "M357 107 Q400 96 443 107",
        "UNA ALTRA RETXA."
      ],
      [
        "M400 218 a38 38 0 1 1 0 76 a38 38 0 1 1 0 -76",
        "UNA FINESTRA RODONA."
      ],
      [
        "M400 230 a26 26 0 1 1 0 52 a26 26 0 1 1 0 -52",
        "EL VIDRE DE LA FINESTRA."
      ],
      [
        "M400 230 L400 282",
        "UNA RETXA DE LA FINESTRA."
      ],
      [
        "M374 256 L426 256",
        "L’ALTRA RETXA."
      ],
      [
        "M367 414 L367 353 Q400 317 433 353 L433 414",
        "UNA PORTA ALTA."
      ],
      [
        "M400 338 L400 414",
        "UNA FUSTA DE LA PORTA."
      ],
      [
        "M416 375 a5 5 0 1 1 0 10 a5 5 0 1 1 0 -10",
        "EL POM."
      ],
      [
        "M316 307 L353 307 L353 321 L316 321",
        "UNA PEDRA DE LA TORRE."
      ],
      [
        "M448 294 L484 294 L484 308 L448 308 Z",
        "UNA ALTRA PEDRA."
      ],
      [
        "M316 372 L344 372 L344 386 L316 386",
        "UNA PEDRA MÉS."
      ],
      [
        "M433 373 L484 373",
        "UNA RETXA DE PEDRA."
      ],
      [
        "M367 422 L433 422 L450 440 L350 440 Z",
        "EL PRIMER ESCALÓ."
      ],
      [
        "M350 440 L450 440 L465 454 L335 454 Z",
        "EL SEGON ESCALÓ."
      ],
      [
        "M148 421 L148 318 L174 318 L174 421",
        "UNA COLUMNA DE PEDRA A PROP."
      ],
      [
        "M148 318 Q161 281 174 318",
        "LA PART DE DALT."
      ],
      [
        "M115 422 Q224 398 316 414",
        "EL CAMINET."
      ],
      [
        "M210.0 112.0 L216.2 128.5 L233.8 129.3 L220.0 140.2 L224.7 157.2 L210.0 147.5 L195.3 157.2 L200.0 140.2 L186.2 129.3 L203.8 128.5 Z",
        "UNA ESTRELLA MÀGICA."
      ],
      [
        "M595.0 62.0 L602.2 81.1 L622.6 82.0 L606.6 94.8 L612.0 114.5 L595.0 103.2 L578.0 114.5 L583.4 94.8 L567.4 82.0 L587.8 81.1 Z",
        "UNA ALTRA ESTRELLA."
      ],
      [
        "M651.0 198.0 L654.9 208.6 L666.2 209.1 L657.4 216.1 L660.4 226.9 L651.0 220.7 L641.6 226.9 L644.6 216.1 L635.8 209.1 L647.1 208.6 Z",
        "I UNA ESTRELLA PETITA."
      ],
      [
        "M484 414 Q598 398 702 422",
        "EL TURÓ."
      ]
    ],
    "seed": "TRIANGLE"
  },
  {
    "id": "n3-vaixell-cel",
    "name": "VAIXELL QUE VOLA",
    "group": "AVENTURES",
    "level": 3,
    "strokes": [
      [
        "M150 304 L654 304 Q606 395 400 395 Q194 395 150 304 Z",
        "EL CASC DEL VAIXELL."
      ],
      [
        "M171 330 Q400 347 629 330",
        "UNA RETXA DEL CASC."
      ],
      [
        "M200 354 Q400 374 600 354",
        "UNA ALTRA RETXA."
      ],
      [
        "M400 304 L400 68",
        "EL PAL GROS."
      ],
      [
        "M400 68 Q470 49 522 85 Q467 104 400 86",
        "LA BANDERA."
      ],
      [
        "M400 103 L400 281 L566 281 Q500 162 400 103 Z",
        "UNA VELA A LA DRETA."
      ],
      [
        "M392 127 L392 281 L244 281 Q301 192 392 127 Z",
        "UNA VELA A L’ESQUERRA."
      ],
      [
        "M400 160 Q463 176 482 238",
        "UNA CORBA DE LA VELA."
      ],
      [
        "M392 181 Q340 202 315 245",
        "UNA CORBA DE L’ALTRA VELA."
      ],
      [
        "M289 337 a17 17 0 1 1 0 34 a17 17 0 1 1 0 -34",
        "UNA FINESTRETA."
      ],
      [
        "M400 349 a17 17 0 1 1 0 34 a17 17 0 1 1 0 -34",
        "UNA ALTRA FINESTRETA."
      ],
      [
        "M511 337 a17 17 0 1 1 0 34 a17 17 0 1 1 0 -34",
        "LA DARRERA FINESTRETA."
      ],
      [
        "M151 304 L105 263 L159 270 L180 304",
        "UNA ALA A LA PROA."
      ],
      [
        "M654 304 L701 263 L647 270 L624 304",
        "L’ALTRA ALA."
      ],
      [
        "M271 395 L261 428 L310 428 L324 397",
        "UN MOTOR A BAIX."
      ],
      [
        "M476 397 L490 428 L539 428 L529 395",
        "UN ALTRE MOTOR."
      ],
      [
        "M273 435 L265 455",
        "UNA RETXA DE LLUM."
      ],
      [
        "M299 435 L299 455",
        "UNA ALTRA RETXA."
      ],
      [
        "M501 435 L501 455",
        "UNA RETXA DE LLUM A LA DRETA."
      ],
      [
        "M527 435 L535 455",
        "I UNA MÉS."
      ],
      [
        "M45 191 Q33 156 70 153 Q77 118 112 139 Q139 123 161 153 Q192 158 184 191 Z",
        "UN NÚVOL."
      ],
      [
        "M612 175 Q600 146 631 139 Q649 108 679 135 Q708 117 725 145 Q752 146 755 175 Z",
        "UN ALTRE NÚVOL."
      ],
      [
        "M197.0 65.0 L202.2 78.9 L217.0 79.5 L205.4 88.7 L209.3 103.0 L197.0 94.8 L184.7 103.0 L188.6 88.7 L177.0 79.5 L191.8 78.9 Z",
        "UNA ESTRELLA."
      ],
      [
        "M590.0 54.0 L594.2 65.2 L606.2 65.7 L596.8 73.2 L600.0 84.8 L590.0 78.1 L580.0 84.8 L583.2 73.2 L573.8 65.7 L585.8 65.2 Z",
        "UNA ESTRELLA PETITA."
      ]
    ]
  },
  {
    "id": "n3-llibre",
    "name": "EL LLIBRE DELS ENCANTERIS",
    "group": "AVENTURES",
    "level": 3,
    "strokes": [
      [
        "M400 149 Q264 87 111 132 L111 374 Q263 336 400 401 Q537 336 689 374 L689 132 Q536 87 400 149 Z",
        "UN LLIBRE OBERT."
      ],
      [
        "M400 149 L400 401",
        "EL PLEC DEL LLIBRE."
      ],
      [
        "M111 374 L94 390 Q263 358 400 419 Q537 358 706 390 L689 374",
        "LES PÀGINES DE BAIX."
      ],
      [
        "M94 390 L94 405 Q264 373 400 435 Q536 373 706 405 L706 390",
        "LES TAPES DEL LLIBRE."
      ],
      [
        "M150 169 Q259 150 350 188",
        "UNA RETXA DE LA PÀGINA."
      ],
      [
        "M150 194 Q259 175 350 213",
        "UNA ALTRA RETXA."
      ],
      [
        "M150 219 Q210 205 264 220",
        "UNA RETXA MÉS CURTA."
      ],
      [
        "M150 329 Q263 310 350 348",
        "UNA RETXA A BAIX."
      ],
      [
        "M450 188 Q541 150 650 169",
        "UNA RETXA DE L’ALTRA PÀGINA."
      ],
      [
        "M450 213 Q541 175 650 194",
        "UNA ALTRA RETXA."
      ],
      [
        "M450 348 Q537 310 650 329",
        "UNA RETXA A BAIX."
      ],
      [
        "M245.0 243.0 L253.6 266.1 L278.3 267.2 L259.0 282.5 L265.6 306.3 L245.0 292.7 L224.4 306.3 L231.0 282.5 L211.7 267.2 L236.4 266.1 Z",
        "UNA ESTRELLA DIBUIXADA."
      ],
      [
        "M558 246 C516 235 500 292 547 309 Q568 313 586 294 C547 301 536 259 558 246 Z",
        "UNA LLUNA DIBUIXADA."
      ],
      [
        "M387 105 L460 38 L475 53 L402 120 Z",
        "UNA VARETA MÀGICA."
      ],
      [
        "M485.0 18.0 L489.7 30.5 L503.1 31.1 L492.6 39.5 L496.2 52.4 L485.0 45.0 L473.8 52.4 L477.4 39.5 L466.9 31.1 L480.3 30.5 Z",
        "LA PUNTA DE LA VARETA."
      ],
      [
        "M329.0 34.0 L335.4 51.2 L353.7 52.0 L339.4 63.4 L344.3 81.0 L329.0 70.9 L313.7 81.0 L318.6 63.4 L304.3 52.0 L322.6 51.2 Z",
        "UNA ESTRELLA QUE SURT DEL LLIBRE."
      ],
      [
        "M551.0 56.0 L556.4 70.5 L571.9 71.2 L559.8 80.9 L563.9 95.8 L551.0 87.2 L538.1 95.8 L542.2 80.9 L530.1 71.2 L545.6 70.5 Z",
        "UNA ALTRA ESTRELLA."
      ],
      [
        "M226.0 57.0 L229.7 66.9 L240.3 67.4 L232.0 73.9 L234.8 84.1 L226.0 78.3 L217.2 84.1 L220.0 73.9 L211.7 67.4 L222.3 66.9 Z",
        "UNA ESTRELLA PETITA."
      ],
      [
        "M376 58 Q390 31 416 27",
        "UNA CORBA DE MÀGIA."
      ],
      [
        "M491 99 Q522 114 548 104",
        "UNA ALTRA CORBA DE MÀGIA."
      ],
      [
        "M303 101 a5 5 0 1 1 0 10 a5 5 0 1 1 0 -10",
        "UN PUNTET DE LLUM."
      ],
      [
        "M584 110 a6 6 0 1 1 0 12 a6 6 0 1 1 0 -12",
        "UN ALTRE PUNTET."
      ],
      [
        "M127 431 Q260 415 350 442",
        "UNA OMBRA BAIX EL LLIBRE."
      ],
      [
        "M450 442 Q540 415 673 431",
        "L’ALTRA OMBRA."
      ]
    ]
  },
  {
    "id": "n3-portal",
    "name": "LA PORTA SECRETA",
    "group": "AVENTURES",
    "level": 3,
    "strokes": [
      [
        "M229 397 L229 211 Q229 64 400 64 Q571 64 571 211 L571 397 Z",
        "UNA PORTA EN FORMA D’ARC."
      ],
      [
        "M256 397 L256 211 Q256 94 400 94 Q544 94 544 211 L544 397",
        "EL MARC DE LA PORTA."
      ],
      [
        "M283 397 L283 211 Q283 122 400 122 Q517 122 517 211 L517 397",
        "L’ARC INTERIOR."
      ],
      [
        "M400 122 L400 397",
        "LA FUSTA CENTRAL."
      ],
      [
        "M340 145 L340 397",
        "UNA FUSTA."
      ],
      [
        "M460 145 L460 397",
        "UNA ALTRA FUSTA."
      ],
      [
        "M424 257 a15 15 0 1 1 0 30 a15 15 0 1 1 0 -30",
        "EL POM DAURAT."
      ],
      [
        "M424 288 L424 307",
        "EL FORADET DE LA CLAU."
      ],
      [
        "M229 397 L571 397 L598 423 L202 423 Z",
        "EL PRIMER ESCALÓ."
      ],
      [
        "M202 423 L598 423 L620 449 L180 449 Z",
        "EL SEGON ESCALÓ."
      ],
      [
        "M229 258 L256 258",
        "UNA RATXA DE PEDRA."
      ],
      [
        "M229 326 L256 326",
        "UNA ALTRA RATXA."
      ],
      [
        "M544 258 L571 258",
        "UNA RATXA A LA DRETA."
      ],
      [
        "M544 326 L571 326",
        "UNA ALTRA RATXA."
      ],
      [
        "M262 126 L287 144",
        "UNA PEDRA DE L’ARC."
      ],
      [
        "M538 126 L513 144",
        "L’ALTRA PEDRA."
      ],
      [
        "M400.0 77.0 L403.7 86.9 L414.3 87.4 L406.0 93.9 L408.8 104.1 L400.0 98.3 L391.2 104.1 L394.0 93.9 L385.7 87.4 L396.3 86.9 Z",
        "UNA ESTRELLA EN EL MARC."
      ],
      [
        "M167 397 Q125 310 151 234 Q183 184 158 131",
        "UNA HEURA QUE S’ENFILA."
      ],
      [
        "M149 302 Q103 286 111 250 Q150 258 149 302 Z",
        "UNA FULLA."
      ],
      [
        "M151 234 Q194 209 204 245 Q173 265 151 234 Z",
        "UNA ALTRA FULLA."
      ],
      [
        "M159 157 Q110 142 122 111 Q161 119 159 157 Z",
        "UNA FULLA A DALT."
      ],
      [
        "M633 397 Q675 310 649 234 Q617 184 642 131",
        "L’ALTRA HEURA."
      ],
      [
        "M651 302 Q697 286 689 250 Q650 258 651 302 Z",
        "UNA FULLA A LA DRETA."
      ],
      [
        "M649 234 Q606 209 596 245 Q627 265 649 234 Z",
        "UNA ALTRA FULLA."
      ],
      [
        "M641 157 Q690 142 678 111 Q639 119 641 157 Z",
        "UNA FULLA A DALT."
      ],
      [
        "M104.0 64.0 L108.2 75.2 L120.2 75.7 L110.8 83.2 L114.0 94.8 L104.0 88.1 L94.0 94.8 L97.2 83.2 L87.8 75.7 L99.8 75.2 Z",
        "UN DESTELL MÀGIC."
      ],
      [
        "M695.0 58.0 L700.4 72.5 L715.9 73.2 L703.8 82.9 L707.9 97.8 L695.0 89.2 L682.1 97.8 L686.2 82.9 L674.1 73.2 L689.6 72.5 Z",
        "UN ALTRE DESTELL."
      ]
    ]
  },
  {
    "id": "n3-tetera",
    "name": "TETERA I TASSETA",
    "group": "COSES",
    "level": 3,
    "strokes": [
      [
        "M234 195 C165 230 179 349 253 373 Q347 413 436 373 Q510 349 474 195 Z",
        "EL COS REDÓ DE LA TETERA."
      ],
      [
        "M234 195 Q266 141 354 141 Q442 141 474 195",
        "LA TAPA DE LA TETERA."
      ],
      [
        "M333 141 Q321 109 354 104 Q387 109 375 141",
        "EL POM DE LA TAPA."
      ],
      [
        "M203 235 Q133 208 107 141 L76 150 Q106 283 190 299",
        "EL BROC DE LA TETERA."
      ],
      [
        "M76 150 L107 141",
        "LA BOCA DEL BROC."
      ],
      [
        "M477 220 C587 175 611 328 486 339",
        "LA NANSA DE LA TETERA."
      ],
      [
        "M490 242 C550 218 563 306 497 316",
        "DINS LA NANSA."
      ],
      [
        "M230 347 Q354 386 457 347",
        "UNA RETXA DE DECORACIÓ."
      ],
      [
        "M238 359 Q354 398 451 359",
        "UNA ALTRA RETXA."
      ],
      [
        "M354 261 a19 19 0 1 1 0 38 a19 19 0 1 1 0 -38",
        "EL COR D’UNA FLOR."
      ],
      [
        "M354 261 C303 212 284 268 335 280 C284 292 303 348 354 299 C405 348 424 292 373 280 C424 268 405 212 354 261 Z",
        "ELS PÈTALS DE LA FLOR."
      ],
      [
        "M534 361 Q607 342 680 361 L663 420 Q607 447 551 420 Z",
        "UNA TASSETA."
      ],
      [
        "M534 361 Q607 382 680 361",
        "LA BOCA DE LA TASSETA."
      ],
      [
        "M680 376 Q730 354 738 389 Q740 417 665 414",
        "LA NANSA DE LA TASSETA."
      ],
      [
        "M541 432 Q607 456 673 432",
        "UN PLATET."
      ],
      [
        "M607 347 C579 314 632 300 607 269",
        "VAPOR QUE PUJA."
      ],
      [
        "M640 343 C612 310 665 296 640 265",
        "UNA ALTRA RETXA DE VAPOR."
      ],
      [
        "M281 102 C250 75 285 49 308 65",
        "EL VAPOR DE LA TETERA."
      ],
      [
        "M327 90 C309 60 344 37 366 57",
        "MÉS VAPOR."
      ],
      [
        "M125 442 Q302 428 479 442",
        "LA TAULA."
      ]
    ]
  },
  {
    "id": "n3-tren",
    "name": "TREN DE VAPOR",
    "group": "COSES",
    "level": 3,
    "strokes": [
      [
        "M112 278 L499 278 L499 391 L457 391 A57 57 0 0 0 343 391 L260 391 A57 57 0 0 0 146 391 L112 391 Z",
        "LA LOCOMOTORA AMB ESPAI PER LES RODES."
      ],
      [
        "M155 278 L155 181 Q155 148 193 148 L344 148 L344 278",
        "LA CABINA."
      ],
      [
        "M136 148 L136 125 L363 125 L363 148 Z",
        "LA TEULADA."
      ],
      [
        "M183 181 L258 181 L258 253 L183 253 Z",
        "UNA FINESTRA."
      ],
      [
        "M220 181 L220 253",
        "UNA RETXA DE LA FINESTRA."
      ],
      [
        "M183 217 L258 217",
        "L’ALTRA RETXA."
      ],
      [
        "M344 226 L499 226 Q539 251 499 278",
        "LA CALDERA."
      ],
      [
        "M427 226 L427 158 L466 158 L466 226",
        "LA XEMENEIA."
      ],
      [
        "M416 158 L477 158 L477 138 L416 138 Z",
        "EL CAPELL DE LA XEMENEIA."
      ],
      [
        "M499 353 L548 391 L499 391 Z",
        "EL LLEVAPEDRES."
      ],
      [
        "M203 343 a46 46 0 1 1 0 92 a46 46 0 1 1 0 -92",
        "UNA RODA GROSSA."
      ],
      [
        "M203 362 a27 27 0 1 1 0 54 a27 27 0 1 1 0 -54",
        "DINS LA RODA."
      ],
      [
        "M400 343 a46 46 0 1 1 0 92 a46 46 0 1 1 0 -92",
        "UNA ALTRA RODA GROSSA."
      ],
      [
        "M400 362 a27 27 0 1 1 0 54 a27 27 0 1 1 0 -54",
        "DINS L’ALTRA RODA."
      ],
      [
        "M203 389 L400 389",
        "UNA BARRA ENTRE LES RODES."
      ],
      [
        "M573 290 L731 290 L731 391 L573 391 Z",
        "UN VAGÓ."
      ],
      [
        "M499 373 L573 373",
        "L’ENLLAÇ DEL VAGÓ."
      ],
      [
        "M590 306 L714 306",
        "UNA RETXA DEL VAGÓ."
      ],
      [
        "M610 393 a22 22 0 1 1 0 44 a22 22 0 1 1 0 -44",
        "UNA RODA DEL VAGÓ."
      ],
      [
        "M694 393 a22 22 0 1 1 0 44 a22 22 0 1 1 0 -44",
        "L’ALTRA RODA."
      ],
      [
        "M78 441 L751 441",
        "LES VIES DEL TREN."
      ],
      [
        "M439 122 C409 102 437 74 467 89 Q479 53 515 69 Q535 43 568 67 Q598 60 601 92 Q575 119 536 109 Q500 136 470 115 Z",
        "UN NÚVOL DE FUM."
      ],
      [
        "M386 74 a13 13 0 1 1 0 26 a13 13 0 1 1 0 -26",
        "UN FUMET PETIT."
      ],
      [
        "M302 322 L440 322",
        "UNA RETXA DE LA LOCOMOTORA."
      ]
    ]
  },
  {
    "id": "n3-cotxe",
    "name": "COTXE DE VIATGE",
    "group": "COSES",
    "level": 3,
    "strokes": [
      [
        "M112 301 Q121 257 211 247 L277 147 Q304 120 400 120 L494 120 Q538 125 595 247 Q675 250 691 298 L691 363 L642 363 A72 72 0 0 0 498 363 L302 363 A72 72 0 0 0 158 363 L112 363 Z",
        "LA SILUETA DEL COTXE."
      ],
      [
        "M285 153 L385 153 L385 239 L232 239 Z",
        "UNA FINESTRA DAVANT."
      ],
      [
        "M410 153 L487 153 Q521 160 566 239 L410 239 Z",
        "UNA FINESTRA DARRERE."
      ],
      [
        "M399 121 L399 362",
        "LA RETXA DE LES PORTES."
      ],
      [
        "M212 247 L595 247",
        "LA RETXA DE LES FINESTRES."
      ],
      [
        "M309 274 L345 274",
        "UN POM DE LA PORTA."
      ],
      [
        "M481 274 L517 274",
        "L’ALTRE POM."
      ],
      [
        "M230 301 a62 62 0 1 1 0 124 a62 62 0 1 1 0 -124",
        "UNA RODA."
      ],
      [
        "M230 329 a34 34 0 1 1 0 68 a34 34 0 1 1 0 -68",
        "EL CENTRE DE LA RODA."
      ],
      [
        "M230 354 a9 9 0 1 1 0 18 a9 9 0 1 1 0 -18",
        "EL CENTRE PETIT."
      ],
      [
        "M570 301 a62 62 0 1 1 0 124 a62 62 0 1 1 0 -124",
        "L’ALTRA RODA."
      ],
      [
        "M570 329 a34 34 0 1 1 0 68 a34 34 0 1 1 0 -68",
        "EL CENTRE DE L’ALTRA RODA."
      ],
      [
        "M570 354 a9 9 0 1 1 0 18 a9 9 0 1 1 0 -18",
        "EL CENTRE PETIT."
      ],
      [
        "M112 304 L158 304 L158 331 L112 331",
        "UN FAR."
      ],
      [
        "M646 304 L691 304 L691 331 L646 331 Z",
        "UN ALTRE LLUM."
      ],
      [
        "M112 348 L168 348",
        "EL PARA-XOCS."
      ],
      [
        "M632 348 L691 348",
        "EL PARA-XOCS DARRERE."
      ],
      [
        "M301 120 L301 90 L501 90 L501 120",
        "UN PORTAEQUIPATGES."
      ],
      [
        "M327 90 L327 55 L429 55 L429 90",
        "UNA MALETA."
      ],
      [
        "M355 55 L355 40 L400 40 L400 55",
        "LA NANSA DE LA MALETA."
      ],
      [
        "M344 55 L344 90",
        "UNA CINTA."
      ],
      [
        "M412 55 L412 90",
        "L’ALTRA CINTA."
      ],
      [
        "M448 90 L448 66 L483 66 L483 90",
        "UNA MALETA PETITA."
      ],
      [
        "M70 440 L730 440",
        "LA CARRETERA."
      ]
    ]
  },
  {
    "id": "n3-osset",
    "name": "OSSET AMB UN COR",
    "group": "COSES",
    "level": 3,
    "strokes": [
      [
        "M400 71 a114 101 0 1 1 0 202 a114 101 0 1 1 0 -202",
        "UN OVAL PER FER EL CAP DE L’OSSET."
      ],
      [
        "M307 110 C237 44 221 150 286 158",
        "UNA ORELLA."
      ],
      [
        "M493 110 C563 44 579 150 514 158",
        "L’ALTRA ORELLA."
      ],
      [
        "M291 113 Q263 91 257 124 Q261 139 284 140",
        "DINS UNA ORELLA."
      ],
      [
        "M509 113 Q537 91 543 124 Q539 139 516 140",
        "DINS L’ALTRA."
      ],
      [
        "M354 149 a12 17 0 1 1 0 34 a12 17 0 1 1 0 -34",
        "UN ULL."
      ],
      [
        "M446 149 a12 17 0 1 1 0 34 a12 17 0 1 1 0 -34",
        "L’ALTRE ULL."
      ],
      [
        "M400 177 a59 42 0 1 1 0 84 a59 42 0 1 1 0 -84",
        "EL MORRO."
      ],
      [
        "M384 205 Q400 193 416 205 L400 219 Z",
        "EL NAS."
      ],
      [
        "M400 219 Q382 241 367 226",
        "UN SOMRIURE."
      ],
      [
        "M400 219 Q418 241 433 226",
        "L’ALTRA MEITAT."
      ],
      [
        "M334 257 Q287 295 316 386 Q400 438 484 386 Q513 295 466 257",
        "EL COS."
      ],
      [
        "M316 293 Q267 268 246 312 Q241 353 322 363",
        "UN BRAÇ."
      ],
      [
        "M484 293 Q533 268 554 312 Q559 353 478 363",
        "L’ALTRE BRAÇ."
      ],
      [
        "M400 307 C337 253 316 329 359 365 L400 398 L441 365 C484 329 463 253 400 307 Z",
        "UN COR GROS ENTRE LES POTES."
      ],
      [
        "M328 381 Q271 364 267 411 Q292 450 356 424",
        "UNA POTA."
      ],
      [
        "M472 381 Q529 364 533 411 Q508 450 444 424",
        "L’ALTRA POTA."
      ],
      [
        "M309 401 a19 13 0 1 1 0 26 a19 13 0 1 1 0 -26",
        "EL COIXINET DE LA POTA."
      ],
      [
        "M491 401 a19 13 0 1 1 0 26 a19 13 0 1 1 0 -26",
        "L’ALTRE COIXINET."
      ],
      [
        "M284 405 L290 414",
        "UN DETALL COSIT."
      ],
      [
        "M516 405 L510 414",
        "UN ALTRE DETALL."
      ],
      [
        "M182.0 170.0 L187.4 184.5 L202.9 185.2 L190.8 194.9 L194.9 209.8 L182.0 201.2 L169.1 209.8 L173.2 194.9 L161.1 185.2 L176.6 184.5 Z",
        "UNA ESTRELLA."
      ],
      [
        "M618.0 170.0 L623.4 184.5 L638.9 185.2 L626.8 194.9 L630.9 209.8 L618.0 201.2 L605.1 209.8 L609.2 194.9 L597.1 185.2 L612.6 184.5 Z",
        "UNA ALTRA ESTRELLA."
      ]
    ],
    "seed": "OVAL"
  },
  {
    "id": "n3-pastis",
    "name": "PASTÍS DE FESTA",
    "group": "COSES",
    "level": 3,
    "strokes": [
      [
        "M237 187 Q400 155 563 187 L563 267 Q400 304 237 267 Z",
        "EL PIS DE DALT DEL PASTÍS."
      ],
      [
        "M237 187 Q400 223 563 187",
        "LA PART DE DALT."
      ],
      [
        "M237 230 Q258 249 278 230 Q298 211 319 230 Q339 249 359 230 Q380 211 400 230 Q420 249 441 230 Q461 211 481 230 Q502 249 522 230 Q542 211 563 230",
        "UNA ONADA DE CREMA."
      ],
      [
        "M181 278 Q210 262 237 267",
        "L’ESGLAÓ DEL PIS DE BAIX."
      ],
      [
        "M563 267 Q590 262 619 278",
        "L’ALTRE COSTAT."
      ],
      [
        "M181 278 L181 374 Q400 421 619 374 L619 278",
        "EL PIS DE BAIX."
      ],
      [
        "M181 278 Q400 329 619 278",
        "LA PART DE DALT DEL SEGON PIS."
      ],
      [
        "M181 328 Q215 356 249 328 Q283 300 317 328 Q351 356 385 328 Q419 300 453 328 Q487 356 521 328 Q555 300 589 328 L619 328",
        "UNA ONADA DE CREMA A BAIX."
      ],
      [
        "M154 382 Q400 444 646 382 L646 401 Q400 459 154 401 Z",
        "UN PLAT GROS."
      ],
      [
        "M306 195 L306 103 L326 103 L326 197",
        "UNA ESPELMA."
      ],
      [
        "M306 123 L326 113",
        "UNA RETXA DE L’ESPELMA."
      ],
      [
        "M316 103 Q290 77 316 42 Q342 77 316 103 Z",
        "LA FLAMA."
      ],
      [
        "M390 199 L390 90 L410 90 L410 199",
        "UNA ESPELMA CENTRAL."
      ],
      [
        "M390 123 L410 113",
        "UNA RETXA DE L’ESPELMA."
      ],
      [
        "M400 90 Q374 64 400 29 Q426 64 400 90 Z",
        "LA FLAMA CENTRAL."
      ],
      [
        "M474 197 L474 103 L494 103 L494 195",
        "UNA ALTRA ESPELMA."
      ],
      [
        "M474 123 L494 113",
        "UNA RETXA."
      ],
      [
        "M484 103 Q458 77 484 42 Q510 77 484 103 Z",
        "LA FLAMA."
      ],
      [
        "M280 248 a8 8 0 1 1 0 16 a8 8 0 1 1 0 -16",
        "UNA BOLLETA DE SUCRE."
      ],
      [
        "M400 259 a8 8 0 1 1 0 16 a8 8 0 1 1 0 -16",
        "UNA ALTRA BOLLETA."
      ],
      [
        "M520 248 a8 8 0 1 1 0 16 a8 8 0 1 1 0 -16",
        "UNA BOLLETA MÉS."
      ],
      [
        "M122.0 106.0 L128.2 122.5 L145.8 123.3 L132.0 134.2 L136.7 151.2 L122.0 141.5 L107.3 151.2 L112.0 134.2 L98.2 123.3 L115.8 122.5 Z",
        "UNA ESTRELLA DE FESTA."
      ],
      [
        "M677.0 93.0 L683.2 109.5 L700.8 110.3 L687.0 121.2 L691.7 138.2 L677.0 128.5 L662.3 138.2 L667.0 121.2 L653.2 110.3 L670.8 109.5 Z",
        "UNA ALTRA ESTRELLA."
      ]
    ]
  },
  {
    "id": "n3-violi",
    "name": "VIOLÍ I ARQUET",
    "group": "COSES",
    "level": 3,
    "strokes": [
      [
        "M354 174 C281 126 237 206 272 248 Q300 267 273 302 C215 374 305 431 400 412 C495 431 585 374 527 302 Q500 267 528 248 C563 206 519 126 446 174",
        "EL COS DEL VIOLÍ."
      ],
      [
        "M354 174 L381 70 L419 70 L446 174",
        "EL MÀNEC DEL VIOLÍ."
      ],
      [
        "M381 70 Q369 34 400 28 Q431 34 419 70",
        "EL CAP DEL VIOLÍ."
      ],
      [
        "M371 91 L353 91",
        "UNA CLAU PER AFINAR."
      ],
      [
        "M429 91 L447 91",
        "UNA ALTRA CLAU."
      ],
      [
        "M365 118 L347 118",
        "UNA CLAU MÉS."
      ],
      [
        "M435 118 L453 118",
        "LA DARRERA CLAU."
      ],
      [
        "M383 75 L367 280 L433 280 L417 75",
        "LA PART ON VAN ELS DITS."
      ],
      [
        "M369 300 Q400 279 431 300 L425 312 L375 312 Z",
        "EL PONT DE LES CORDES."
      ],
      [
        "M379 387 L364 333 L436 333 L421 387 Z",
        "LA PEÇA DE BAIX."
      ],
      [
        "M391 75 L382 351",
        "UNA CORDA."
      ],
      [
        "M397 75 L394 351",
        "UNA ALTRA CORDA."
      ],
      [
        "M403 75 L406 351",
        "UNA CORDA MÉS."
      ],
      [
        "M409 75 L418 351",
        "LA DARRERA CORDA."
      ],
      [
        "M328 236 Q311 222 305 241 Q326 267 307 288 Q299 300 315 312",
        "UN FORAT DE SO."
      ],
      [
        "M472 236 Q489 222 495 241 Q474 267 493 288 Q501 300 485 312",
        "L’ALTRE FORAT DE SO."
      ],
      [
        "M288 352 Q307 387 354 390",
        "UNA CORBA DEL CONTORN."
      ],
      [
        "M512 352 Q493 387 446 390",
        "L’ALTRA CORBA."
      ],
      [
        "M595 423 L677 62 L688 64 L606 426 Z",
        "L’ARQUET DEL VIOLÍ."
      ],
      [
        "M606 426 L695 67",
        "LES CERRES DE L’ARQUET."
      ],
      [
        "M595 423 L606 426 L615 390 L603 387 Z",
        "EL MÀNEC DE L’ARQUET."
      ],
      [
        "M151 162 a14 10 0 1 1 0 20 a14 10 0 1 1 0 -20",
        "UNA NOTA MUSICAL."
      ],
      [
        "M165 172 L165 114 L193 126",
        "LA CUA DE LA NOTA."
      ],
      [
        "M155 276 a14 10 0 1 1 0 20 a14 10 0 1 1 0 -20",
        "UNA ALTRA NOTA."
      ],
      [
        "M169 286 L169 227 L200 239",
        "LA CUA DE L’ALTRA NOTA."
      ]
    ]
  },
  {
    "id": "n3-botes",
    "name": "BOTES PER SALTAR BASSIOTS",
    "group": "COSES",
    "level": 3,
    "strokes": [
      [
        "M238 75 L393 75 L393 283 Q399 310 440 319 Q479 337 457 382 L237 382 Q214 363 227 332 Z",
        "UNA BOTA D’AIGUA."
      ],
      [
        "M238 75 L393 75 L393 100 L236 100 Z",
        "EL CANTELL DE LA BOTA."
      ],
      [
        "M237 382 L457 382 L457 403 L237 403 Z",
        "LA SOLA."
      ],
      [
        "M252 315 Q293 312 316 344",
        "UNA CORBA DE LA BOTA."
      ],
      [
        "M274 403 L274 391",
        "UNA RETXA DE LA SOLA."
      ],
      [
        "M312 403 L312 391",
        "UNA ALTRA RETXA."
      ],
      [
        "M350 403 L350 391",
        "UNA RETXA MÉS."
      ],
      [
        "M388 403 L388 391",
        "I UNA ALTRA."
      ],
      [
        "M426 403 L426 391",
        "LA DARRERA RETXA."
      ],
      [
        "M309 164 C267 132 253 184 282 208 L309 233 L336 208 C365 184 351 132 309 164 Z",
        "UN COR DE DECORACIÓ."
      ],
      [
        "M443 123 L579 123 L579 291 Q584 313 625 321 Q660 343 639 382 L465 382",
        "L’ALTRA BOTA."
      ],
      [
        "M443 123 L579 123 L579 146 L443 146 Z",
        "EL CANTELL DE L’ALTRA BOTA."
      ],
      [
        "M465 382 L639 382 L639 403 L465 403",
        "LA SOLA DE L’ALTRA BOTA."
      ],
      [
        "M495 403 L495 391",
        "UNA RETXA."
      ],
      [
        "M530 403 L530 391",
        "UNA ALTRA RETXA."
      ],
      [
        "M565 403 L565 391",
        "UNA RETXA MÉS."
      ],
      [
        "M600 403 L600 391",
        "LA DARRERA RETXA."
      ],
      [
        "M512.0 170.0 L520.4 192.4 L544.3 193.5 L525.6 208.4 L532.0 231.5 L512.0 218.3 L492.0 231.5 L498.4 208.4 L479.7 193.5 L503.6 192.4 Z",
        "UNA ESTRELLA PER DECORAR."
      ],
      [
        "M192 415 Q116 427 170 443 Q400 460 689 438 Q724 423 654 413",
        "UN BASSIOT D’AIGUA."
      ],
      [
        "M154 341 Q121 298 106 321 Q110 349 154 341 Z",
        "UN ESQUITX."
      ],
      [
        "M677 300 Q718 263 733 287 Q721 316 677 300 Z",
        "UN ALTRE ESQUITX."
      ],
      [
        "M160 230 a10 18 0 1 1 0 36 a10 18 0 1 1 0 -36",
        "UNA GOTA."
      ],
      [
        "M654 185 a10 18 0 1 1 0 36 a10 18 0 1 1 0 -36",
        "UNA ALTRA GOTA."
      ]
    ]
  },
  {
    "id": "n3-caseta-nines",
    "name": "CASETA DE JUGUETES",
    "group": "COSES",
    "level": 3,
    "strokes": [
      [
        "M214 189 L400 47 L586 189 Z",
        "UNA TEULADA EN TRIANGLE."
      ],
      [
        "M240 189 L240 415 L560 415 L560 189 Z",
        "LA CASETA."
      ],
      [
        "M198 189 L400 32 L602 189 L586 207 L400 63 L214 207 Z",
        "EL CANTELL DE LA TEULADA."
      ],
      [
        "M400 63 L400 189",
        "UNA FUSTA A DALT."
      ],
      [
        "M240 294 L560 294",
        "EL PIS DE DALT."
      ],
      [
        "M400 207 L400 294",
        "UNA PARET AL MIG."
      ],
      [
        "M400 294 L400 415",
        "L’ALTRA PARET."
      ],
      [
        "M267 253 L267 227 L337 227 L337 253 Z",
        "UN LLIT."
      ],
      [
        "M267 253 L267 282",
        "UNA POTA DEL LLIT."
      ],
      [
        "M337 253 L337 282",
        "L’ALTRA POTA DEL LLIT."
      ],
      [
        "M272 229 Q286 214 299 229",
        "UN COIXÍ."
      ],
      [
        "M301 229 L301 253",
        "LA FLASSADA."
      ],
      [
        "M454 237 L515 237 L515 285 L454 285 Z",
        "UN ARMARI."
      ],
      [
        "M484 237 L484 285",
        "LES PORTES DE L’ARMARI."
      ],
      [
        "M475 258 a4 4 0 1 1 0 8 a4 4 0 1 1 0 -8",
        "UN POM."
      ],
      [
        "M493 258 a4 4 0 1 1 0 8 a4 4 0 1 1 0 -8",
        "L’ALTRE POM."
      ],
      [
        "M267 357 L337 357 L337 397 L267 397 Z",
        "UN SOFÀ."
      ],
      [
        "M267 357 Q267 330 302 330 Q337 330 337 357",
        "EL RESPATLLER."
      ],
      [
        "M282 397 L282 409",
        "UNA POTA DEL SOFÀ."
      ],
      [
        "M322 397 L322 409",
        "L’ALTRA POTA."
      ],
      [
        "M453 348 L517 348 L517 361 L453 361 Z",
        "UNA TAULA."
      ],
      [
        "M463 361 L463 405",
        "UNA POTA DE LA TAULA."
      ],
      [
        "M507 361 L507 405",
        "L’ALTRA POTA."
      ],
      [
        "M477 348 L477 327 Q485 315 493 327 L493 348",
        "UN GERRET DAMUNT LA TAULA."
      ],
      [
        "M485 324 L485 309",
        "EL BROT D’UNA FLOR."
      ],
      [
        "M485 297 a7 7 0 1 1 0 14 a7 7 0 1 1 0 -14",
        "LA FLORETA."
      ],
      [
        "M210 424 L590 424 L590 443 L210 443 Z",
        "LA BASE DE LA CASETA."
      ],
      [
        "M400.0 89.0 L404.7 101.5 L418.1 102.1 L407.6 110.5 L411.2 123.4 L400.0 116.0 L388.8 123.4 L392.4 110.5 L381.9 102.1 L395.3 101.5 Z",
        "UNA ESTRELLA A LA TEULADA."
      ]
    ],
    "seed": "TRIANGLE"
  }
].map(m=>Object.freeze({...m,strokes:Object.freeze(m.strokes.map(s=>Object.freeze(s)))})));
