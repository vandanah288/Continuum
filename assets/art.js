/* ============================================================
   CONTINUUM — artwork library
   Three full scene illustrations, built as inline SVG so they
   scale losslessly, animate, and need no network requests.
   Consumed by explore.js and about.js.
   ============================================================ */
(function () {
  "use strict";

  /* ---------------------------------------------------------
     Scene 01 — Bloomgrid: sunrise over the living towers
     --------------------------------------------------------- */
  const BLOOMGRID = (uid) => `
<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="bg-sky-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%"   stop-color="#04121a"/>
      <stop offset="42%"  stop-color="#0a2f2c"/>
      <stop offset="74%"  stop-color="#1c5340"/>
      <stop offset="100%" stop-color="#3d5f31"/>
    </linearGradient>
    <radialGradient id="bg-sun-${uid}" cx="50%" cy="50%">
      <stop offset="0%"   stop-color="#fff3d0"/>
      <stop offset="30%"  stop-color="#ffc96b"/>
      <stop offset="100%" stop-color="#ffc96b" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bg-glass-${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%"   stop-color="#8ffbd0" stop-opacity=".55"/>
      <stop offset="48%"  stop-color="#4de8ff" stop-opacity=".26"/>
      <stop offset="100%" stop-color="#ffc96b" stop-opacity=".34"/>
    </linearGradient>
    <linearGradient id="bg-moss-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%"   stop-color="#43d98f"/>
      <stop offset="55%"  stop-color="#1c7a52"/>
      <stop offset="100%" stop-color="#07301f"/>
    </linearGradient>
    <linearGradient id="bg-fog-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0a2f2c" stop-opacity="0"/>
      <stop offset="100%" stop-color="#0a2f2c" stop-opacity=".95"/>
    </linearGradient>
    <filter id="bg-soft-${uid}" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="7"/>
    </filter>
  </defs>

  <rect width="800" height="600" fill="url(#bg-sky-${uid})"/>

  <!-- sun -->
  <circle cx="622" cy="196" r="150" fill="url(#bg-sun-${uid})" opacity=".55"/>
  <circle cx="622" cy="196" r="42"  fill="#ffe6ab" opacity=".92">
    <animate attributeName="r" values="42;46;42" dur="9s" repeatCount="indefinite"/>
  </circle>

  <!-- distant silhouettes -->
  <g fill="#0d3630" opacity=".75">
    <rect x="20"  y="300" width="46" height="300" rx="4"/>
    <rect x="86"  y="352" width="34" height="248" rx="4"/>
    <rect x="690" y="326" width="44" height="274" rx="4"/>
    <rect x="748" y="368" width="40" height="232" rx="4"/>
    <rect x="392" y="336" width="38" height="264" rx="4"/>
  </g>
  <rect x="0" y="290" width="800" height="200" fill="url(#bg-fog-${uid})" opacity=".7"/>

  <!-- mid towers -->
  <g>
    <!-- tower A -->
    <rect x="122" y="196" width="96" height="404" fill="url(#bg-glass-${uid})" stroke="#5cffab" stroke-opacity=".42"/>
    <rect x="122" y="196" width="27" height="404" fill="url(#bg-moss-${uid})"/>
    <g stroke="#7dffc0" stroke-width="2.4" opacity=".8">
      <line x1="122" y1="256" x2="218" y2="256"/><line x1="122" y1="330" x2="218" y2="330"/>
      <line x1="122" y1="404" x2="218" y2="404"/><line x1="122" y1="478" x2="218" y2="478"/>
    </g>
    <g fill="#ffc96b" opacity=".5">
      <rect x="164" y="270" width="9" height="9"/><rect x="188" y="344" width="9" height="9"/>
      <rect x="164" y="492" width="9" height="9"/>
    </g>

    <!-- tower B (tallest, centre) -->
    <rect x="256" y="112" width="118" height="488" fill="url(#bg-glass-${uid})" stroke="#5cffab" stroke-opacity=".45"/>
    <rect x="256" y="112" width="32" height="488" fill="url(#bg-moss-${uid})"/>
    <g stroke="#7dffc0" stroke-width="2.6" opacity=".85">
      <line x1="256" y1="180" x2="374" y2="180"/><line x1="256" y1="256" x2="374" y2="256"/>
      <line x1="256" y1="332" x2="374" y2="332"/><line x1="256" y1="408" x2="374" y2="408"/>
      <line x1="256" y1="484" x2="374" y2="484"/>
    </g>
    <g fill="#ffc96b" opacity=".55">
      <rect x="312" y="196" width="10" height="10"/><rect x="340" y="272" width="10" height="10"/>
      <rect x="312" y="424" width="10" height="10"/><rect x="344" y="500" width="10" height="10"/>
    </g>
    <!-- crown nursery -->
    <path d="M256 112 L315 74 L374 112 Z" fill="#1c7a52" stroke="#5cffab" stroke-opacity=".5"/>

    <!-- tower C -->
    <rect x="452" y="238" width="88" height="362" fill="url(#bg-glass-${uid})" stroke="#5cffab" stroke-opacity=".4"/>
    <rect x="452" y="238" width="24" height="362" fill="url(#bg-moss-${uid})"/>
    <g stroke="#7dffc0" stroke-width="2.2" opacity=".75">
      <line x1="452" y1="300" x2="540" y2="300"/><line x1="452" y1="376" x2="540" y2="376"/>
      <line x1="452" y1="452" x2="540" y2="452"/>
    </g>

    <!-- tower D -->
    <rect x="580" y="286" width="76" height="314" fill="url(#bg-glass-${uid})" stroke="#5cffab" stroke-opacity=".38"/>
    <rect x="580" y="286" width="21" height="314" fill="url(#bg-moss-${uid})"/>
    <g stroke="#7dffc0" stroke-width="2" opacity=".7">
      <line x1="580" y1="348" x2="656" y2="348"/><line x1="580" y1="424" x2="656" y2="424"/>
      <line x1="580" y1="500" x2="656" y2="500"/>
    </g>
  </g>

  <!-- sky bridges -->
  <g stroke="#4de8ff" stroke-width="3" opacity=".45" fill="none">
    <path d="M218 300 L256 300"/><path d="M374 376 L452 376"/><path d="M540 424 L580 424"/>
  </g>

  <!-- hanging vines -->
  <g stroke="#43d98f" stroke-width="1.8" fill="none" opacity=".8">
    <path d="M218 256 q10 34 -3 62 q-12 28 3 54 q10 18 -2 34"/>
    <path d="M374 180 q12 40 -2 72 q-12 30 4 56"/>
    <path d="M540 300 q10 30 -3 56 q-10 22 2 40"/>
    <path d="M656 348 q9 28 -3 52 q-9 20 2 36"/>
  </g>
  <g fill="#5cffab" opacity=".55">
    <ellipse cx="212" cy="292" rx="7" ry="4" transform="rotate(-24 212 292)"/>
    <ellipse cx="371" cy="228" rx="8" ry="4.5" transform="rotate(-18 371 228)"/>
    <ellipse cx="536" cy="342" rx="6" ry="3.6" transform="rotate(-28 536 342)"/>
  </g>

  <!-- pollen -->
  <g fill="#ffe6ab">
    <circle cx="180" cy="400" r="2.4" opacity=".8">
      <animate attributeName="cy" values="600;60"  dur="14s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;.9;0" dur="14s" repeatCount="indefinite"/></circle>
    <circle cx="420" cy="300" r="2"   opacity=".7">
      <animate attributeName="cy" values="600;90"  dur="18s" begin="-5s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;.85;0" dur="18s" begin="-5s" repeatCount="indefinite"/></circle>
    <circle cx="620" cy="440" r="2.8" opacity=".8">
      <animate attributeName="cy" values="600;120" dur="21s" begin="-11s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;.9;0" dur="21s" begin="-11s" repeatCount="indefinite"/></circle>
    <circle cx="300" cy="500" r="1.8" opacity=".6">
      <animate attributeName="cy" values="600;180" dur="16s" begin="-8s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;.8;0" dur="16s" begin="-8s" repeatCount="indefinite"/></circle>
  </g>

  <!-- birds -->
  <g stroke="#0a2f2c" stroke-width="2.2" fill="none" opacity=".8">
    <path d="M498 150 q8 -7 16 0 q8 -7 16 0"/>
    <path d="M546 176 q6 -5 12 0 q6 -5 12 0"/>
  </g>

  <!-- foreground canopy -->
  <g fill="#04160f" opacity=".92">
    <path d="M0 600 L0 512 q52 -32 108 -6 q56 26 108 -8 q54 -32 112 -2 q56 28 116 -6 q58 -32 118 0 q56 30 116 -4 q60 -34 122 -2 L800 600 Z"/>
  </g>
  <g fill="#0d4a30" opacity=".85" filter="url(#bg-soft-${uid})">
    <ellipse cx="72"  cy="556" rx="66" ry="30"/>
    <ellipse cx="286" cy="572" rx="80" ry="32"/>
    <ellipse cx="560" cy="562" rx="72" ry="30"/>
    <ellipse cx="748" cy="574" rx="64" ry="28"/>
  </g>
</svg>`;

  /* ---------------------------------------------------------
     Scene 02 — Neon Transit: stacked skylanes at night
     --------------------------------------------------------- */
  const TRANSIT = (uid) => `
<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="nt-sky-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%"   stop-color="#020a10"/>
      <stop offset="46%"  stop-color="#062130"/>
      <stop offset="82%"  stop-color="#0a3a4c"/>
      <stop offset="100%" stop-color="#04141d"/>
    </linearGradient>
    <linearGradient id="nt-lane-${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%"   stop-color="#4de8ff" stop-opacity="0"/>
      <stop offset="26%"  stop-color="#4de8ff" stop-opacity=".85"/>
      <stop offset="74%"  stop-color="#4de8ff" stop-opacity=".85"/>
      <stop offset="100%" stop-color="#4de8ff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="nt-lane2-${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%"   stop-color="#5cffab" stop-opacity="0"/>
      <stop offset="30%"  stop-color="#5cffab" stop-opacity=".8"/>
      <stop offset="70%"  stop-color="#5cffab" stop-opacity=".8"/>
      <stop offset="100%" stop-color="#5cffab" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="nt-lane3-${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%"   stop-color="#ffc96b" stop-opacity="0"/>
      <stop offset="32%"  stop-color="#ffc96b" stop-opacity=".75"/>
      <stop offset="68%"  stop-color="#ffc96b" stop-opacity=".75"/>
      <stop offset="100%" stop-color="#ffc96b" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="nt-haze-${uid}" cx="50%" cy="50%">
      <stop offset="0%"   stop-color="#4de8ff" stop-opacity=".3"/>
      <stop offset="100%" stop-color="#4de8ff" stop-opacity="0"/>
    </radialGradient>
    <filter id="nt-glow-${uid}" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="5"/>
    </filter>
  </defs>

  <rect width="800" height="600" fill="url(#nt-sky-${uid})"/>

  <!-- stars -->
  <g fill="#cfeaff">
    <circle cx="80"  cy="52"  r="1.3" opacity=".7"><animate attributeName="opacity" values=".2;.9;.2" dur="4s" repeatCount="indefinite"/></circle>
    <circle cx="220" cy="90"  r="1"   opacity=".5"/>
    <circle cx="410" cy="42"  r="1.4" opacity=".8"><animate attributeName="opacity" values=".3;1;.3" dur="5.5s" repeatCount="indefinite"/></circle>
    <circle cx="600" cy="76"  r="1.1" opacity=".6"/>
    <circle cx="726" cy="38"  r="1.3" opacity=".7"><animate attributeName="opacity" values=".2;.85;.2" dur="6.5s" repeatCount="indefinite"/></circle>
    <circle cx="318" cy="122" r="1"   opacity=".45"/>
    <circle cx="520" cy="106" r="1.2" opacity=".55"/>
  </g>

  <!-- atmospheric haze -->
  <ellipse cx="400" cy="340" rx="420" ry="200" fill="url(#nt-haze-${uid})"/>

  <!-- far skyline -->
  <g fill="#04161f">
    <rect x="0"   y="330" width="58" height="270"/><rect x="66"  y="380" width="44" height="220"/>
    <rect x="128" y="300" width="52" height="300"/><rect x="196" y="356" width="40" height="244"/>
    <rect x="256" y="270" width="64" height="330"/><rect x="338" y="344" width="46" height="256"/>
    <rect x="400" y="308" width="56" height="292"/><rect x="472" y="362" width="42" height="238"/>
    <rect x="530" y="286" width="60" height="314"/><rect x="606" y="348" width="46" height="252"/>
    <rect x="666" y="316" width="54" height="284"/><rect x="736" y="372" width="64" height="228"/>
  </g>

  <!-- lit windows -->
  <g fill="#5cffab" opacity=".55">
    <rect x="14" y="352" width="7" height="7"/><rect x="34" y="392" width="7" height="7"/>
    <rect x="140" y="322" width="7" height="7"/><rect x="162" y="368" width="7" height="7"/>
    <rect x="272" y="292" width="7" height="7"/><rect x="296" y="340" width="7" height="7"/>
    <rect x="272" y="420" width="7" height="7"/><rect x="416" y="330" width="7" height="7"/>
    <rect x="436" y="386" width="7" height="7"/><rect x="546" y="308" width="7" height="7"/>
    <rect x="568" y="360" width="7" height="7"/><rect x="682" y="338" width="7" height="7"/>
    <rect x="700" y="396" width="7" height="7"/><rect x="352" y="372" width="7" height="7"/>
  </g>
  <g fill="#ffc96b" opacity=".5">
    <rect x="80"  y="404" width="7" height="7"/><rect x="212" y="380" width="7" height="7"/>
    <rect x="488" y="392" width="7" height="7"/><rect x="622" y="372" width="7" height="7"/>
    <rect x="758" y="398" width="7" height="7"/><rect x="296" y="470" width="7" height="7"/>
  </g>

  <!-- terrace decks fused into towers -->
  <g fill="#0a3a4c" stroke="#4de8ff" stroke-opacity=".5">
    <rect x="246" y="258" width="84" height="8" rx="4"/>
    <rect x="520" y="274" width="80" height="8" rx="4"/>
    <rect x="118" y="288" width="72" height="8" rx="4"/>
  </g>

  <!-- skylanes -->
  <g fill="none" stroke-linecap="round">
    <path id="nt-p1-${uid}" d="M-40 178 Q220 118 400 168 T840 148" stroke="url(#nt-lane-${uid})"  stroke-width="2.6"/>
    <path id="nt-p2-${uid}" d="M-40 258 Q240 208 420 254 T840 232" stroke="url(#nt-lane2-${uid})" stroke-width="2.4"/>
    <path id="nt-p3-${uid}" d="M-40 344 Q200 300 440 340 T840 318" stroke="url(#nt-lane3-${uid})" stroke-width="2.2"/>
    <path id="nt-p4-${uid}" d="M-40 434 Q260 396 460 428 T840 408" stroke="url(#nt-lane-${uid})"  stroke-width="1.8" opacity=".6"/>
  </g>

  <!-- lane tick marks -->
  <g stroke="#4de8ff" stroke-opacity=".35" stroke-width="1" stroke-dasharray="2 14">
    <path d="M-40 178 Q220 118 400 168 T840 148" fill="none"/>
    <path d="M-40 344 Q200 300 440 340 T840 318" fill="none"/>
  </g>

  <!-- pods -->
  <g filter="url(#nt-glow-${uid})">
    <g>
      <ellipse rx="26" ry="5" fill="#4de8ff" opacity=".22"/>
      <animateMotion dur="8s" repeatCount="indefinite"><mpath href="#nt-p1-${uid}"/></animateMotion>
    </g>
    <g>
      <ellipse rx="22" ry="4" fill="#5cffab" opacity=".2"/>
      <animateMotion dur="11s" begin="-4s" repeatCount="indefinite"><mpath href="#nt-p2-${uid}"/></animateMotion>
    </g>
  </g>
  <g>
    <g>
      <ellipse rx="13" ry="5.4" fill="#e9fdff"/>
      <ellipse rx="13" ry="5.4" fill="none" stroke="#4de8ff" stroke-width="1.4"/>
      <ellipse cx="-4" cy="-1" rx="4" ry="1.8" fill="#4de8ff" opacity=".8"/>
      <animateMotion dur="8s" repeatCount="indefinite"><mpath href="#nt-p1-${uid}"/></animateMotion>
    </g>
    <g>
      <ellipse rx="11" ry="4.6" fill="#d8ffee"/>
      <ellipse rx="11" ry="4.6" fill="none" stroke="#5cffab" stroke-width="1.3"/>
      <animateMotion dur="11s" begin="-4s" repeatCount="indefinite"><mpath href="#nt-p2-${uid}"/></animateMotion>
    </g>
    <g>
      <ellipse rx="9" ry="4" fill="#fff0d2"/>
      <ellipse rx="9" ry="4" fill="none" stroke="#ffc96b" stroke-width="1.2"/>
      <animateMotion dur="14s" begin="-7s" repeatCount="indefinite"><mpath href="#nt-p3-${uid}"/></animateMotion>
    </g>
    <g>
      <ellipse rx="8" ry="3.4" fill="#cdf4ff" opacity=".85"/>
      <animateMotion dur="17s" begin="-3s" repeatCount="indefinite"><mpath href="#nt-p4-${uid}"/></animateMotion>
    </g>
    <g>
      <ellipse rx="10" ry="4.2" fill="#d8ffee" opacity=".9"/>
      <animateMotion dur="13s" begin="-9s" repeatCount="indefinite"><mpath href="#nt-p2-${uid}"/></animateMotion>
    </g>
  </g>

  <!-- ground glow -->
  <rect x="0" y="520" width="800" height="80" fill="#04141d"/>
  <ellipse cx="400" cy="530" rx="380" ry="42" fill="#4de8ff" opacity=".1"/>
</svg>`;

  /* ---------------------------------------------------------
     Scene 03 — SynapseLink: the lace in profile
     --------------------------------------------------------- */
  const SYNAPSE = (uid) => `
<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <radialGradient id="sl-bg-${uid}" cx="52%" cy="42%">
      <stop offset="0%"   stop-color="#123043"/>
      <stop offset="58%"  stop-color="#071a24"/>
      <stop offset="100%" stop-color="#030b10"/>
    </radialGradient>
    <radialGradient id="sl-core-${uid}">
      <stop offset="0%"   stop-color="#ffffff"/>
      <stop offset="26%"  stop-color="#ffe6ab"/>
      <stop offset="62%"  stop-color="#ffc96b"/>
      <stop offset="100%" stop-color="#ffc96b" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sl-head-${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%"   stop-color="#0d4436" stop-opacity=".85"/>
      <stop offset="55%"  stop-color="#0a2b3a" stop-opacity=".8"/>
      <stop offset="100%" stop-color="#071a24" stop-opacity=".9"/>
    </linearGradient>
    <clipPath id="sl-clip-${uid}">
      <path d="M232 600 L232 348 C232 222 330 140 452 140 C560 140 634 208 642 300
               C644 322 662 348 670 362 C675 371 672 379 662 381 L642 385
               C634 387 632 393 634 401 C636 411 630 417 620 419 L602 422
               C594 424 592 431 594 441 C596 461 582 475 560 479 L432 501
               C402 507 392 525 392 560 L392 600 Z"/>
    </clipPath>
    <filter id="sl-blur-${uid}" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="9"/>
    </filter>
  </defs>

  <rect width="800" height="600" fill="url(#sl-bg-${uid})"/>

  <!-- HUD rings -->
  <g fill="none" stroke="#4de8ff" stroke-opacity=".16">
    <circle cx="430" cy="320" r="228"/>
    <circle cx="430" cy="320" r="272" stroke-dasharray="2 12"/>
    <circle cx="430" cy="320" r="188" stroke-dasharray="34 10" stroke-opacity=".24">
      <animateTransform attributeName="transform" type="rotate" from="0 430 320" to="360 430 320" dur="46s" repeatCount="indefinite"/>
    </circle>
  </g>
  <g stroke="#5cffab" stroke-opacity=".2" stroke-width="1">
    <line x1="60"  y1="320" x2="150" y2="320"/><line x1="710" y1="320" x2="780" y2="320"/>
    <line x1="430" y1="52"  x2="430" y2="96"/>
  </g>

  <!-- head silhouette -->
  <path d="M232 600 L232 348 C232 222 330 140 452 140 C560 140 634 208 642 300
           C644 322 662 348 670 362 C675 371 672 379 662 381 L642 385
           C634 387 632 393 634 401 C636 411 630 417 620 419 L602 422
           C594 424 592 431 594 441 C596 461 582 475 560 479 L432 501
           C402 507 392 525 392 560 L392 600 Z"
        fill="url(#sl-head-${uid})" stroke="#5cffab" stroke-opacity=".55" stroke-width="1.6"/>

  <!-- neural lace, clipped to the skull -->
  <g clip-path="url(#sl-clip-${uid})">
    <g stroke="#5cffab" stroke-width="1.1" fill="none" opacity=".62">
      <path d="M430 300 C376 258 336 226 282 208"/>
      <path d="M430 300 C384 344 344 380 292 402"/>
      <path d="M430 300 C486 262 528 232 578 218"/>
      <path d="M430 300 C482 342 522 372 570 388"/>
      <path d="M430 300 C424 240 428 200 434 164"/>
      <path d="M430 300 C436 360 432 404 426 442"/>
      <path d="M430 300 C368 298 322 302 268 300"/>
      <path d="M430 300 C492 298 540 302 596 300"/>
      <path d="M282 208 C328 240 366 268 430 300"/>
      <path d="M578 218 C532 250 486 274 434 164"/>
      <path d="M292 402 C348 382 392 358 426 442"/>
      <path d="M268 300 C300 350 340 380 292 402"/>
      <path d="M596 300 C560 348 520 372 570 388"/>
    </g>
    <g stroke="#4de8ff" stroke-width=".8" fill="none" opacity=".34">
      <path d="M330 190 C380 230 420 250 470 200"/>
      <path d="M310 380 C360 350 400 330 460 380"/>
      <path d="M350 250 C400 290 450 290 510 250"/>
    </g>

    <!-- synapse nodes -->
    <g fill="#5cffab">
      <circle cx="282" cy="208" r="5.4"><animate attributeName="r" values="5.4;7.6;5.4" dur="3.6s" repeatCount="indefinite"/></circle>
      <circle cx="578" cy="218" r="5"><animate attributeName="r" values="5;7;5" dur="4.4s" begin="-1s" repeatCount="indefinite"/></circle>
      <circle cx="292" cy="402" r="4.8"><animate attributeName="r" values="4.8;6.8;4.8" dur="4s" begin="-2s" repeatCount="indefinite"/></circle>
      <circle cx="570" cy="388" r="5.2"><animate attributeName="r" values="5.2;7.2;5.2" dur="4.8s" begin="-3s" repeatCount="indefinite"/></circle>
      <circle cx="434" cy="164" r="4.2" fill="#4de8ff"/>
      <circle cx="426" cy="442" r="4.2" fill="#4de8ff"/>
      <circle cx="268" cy="300" r="3.8" fill="#4de8ff"/>
      <circle cx="596" cy="300" r="3.8" fill="#4de8ff"/>
    </g>

    <!-- travelling impulses -->
    <g fill="#ffe6ab">
      <circle r="3.2"><animateMotion dur="2.8s" repeatCount="indefinite" path="M430 300 C376 258 336 226 282 208"/></circle>
      <circle r="3.2"><animateMotion dur="3.4s" begin="-1s" repeatCount="indefinite" path="M430 300 C486 262 528 232 578 218"/></circle>
      <circle r="3.2"><animateMotion dur="3.9s" begin="-2s" repeatCount="indefinite" path="M430 300 C436 360 432 404 426 442"/></circle>
      <circle r="3.2"><animateMotion dur="3.1s" begin="-1.6s" repeatCount="indefinite" path="M430 300 C384 344 344 380 292 402"/></circle>
      <circle r="3.2"><animateMotion dur="4.3s" begin="-2.4s" repeatCount="indefinite" path="M430 300 C492 298 540 302 596 300"/></circle>
    </g>
  </g>

  <!-- glowing core -->
  <circle cx="430" cy="300" r="70" fill="url(#sl-core-${uid})" opacity=".55" filter="url(#sl-blur-${uid})"/>
  <circle cx="430" cy="300" r="24" fill="url(#sl-core-${uid})">
    <animate attributeName="r" values="24;28;24" dur="3.4s" repeatCount="indefinite"/>
  </circle>
  <circle cx="430" cy="300" r="46" fill="none" stroke="#ffc96b" stroke-opacity=".5" stroke-dasharray="4 8">
    <animateTransform attributeName="transform" type="rotate" from="0 430 300" to="360 430 300" dur="22s" repeatCount="indefinite"/>
  </circle>

  <!-- telemetry trace -->
  <g stroke="#5cffab" stroke-width="1.6" fill="none" opacity=".7">
    <path d="M60 520 L120 520 L136 486 L152 552 L170 508 L186 520 L250 520
             L266 496 L282 544 L298 520 L740 520">
      <animate attributeName="opacity" values=".35;.9;.35" dur="3s" repeatCount="indefinite"/>
    </path>
  </g>
  <g fill="#6f8a88" font-family="JetBrains Mono, monospace" font-size="11" letter-spacing="2">
    <text x="60" y="556">CORTICAL TRACE · 90 s</text>
    <text x="620" y="556">LINK 99.4%</text>
  </g>
</svg>`;

  /* ---------------------------------------------------------
     Scene 04 — Flying cars in the neon canyon
     Cyberpunk street canyon: rain, holograms, and Neon Transit
     pods threading between the towers at four depths.
     --------------------------------------------------------- */
  const FLYINGCARS = (uid) => `
<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="fc-sky-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%"   stop-color="#050912"/>
      <stop offset="34%"  stop-color="#0a1c33"/>
      <stop offset="66%"  stop-color="#123047"/>
      <stop offset="100%" stop-color="#1d4550"/>
    </linearGradient>
    <linearGradient id="fc-wallL-${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%"   stop-color="#020509"/>
      <stop offset="100%" stop-color="#0a1a26"/>
    </linearGradient>
    <linearGradient id="fc-wallR-${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%"   stop-color="#0a1a26"/>
      <stop offset="100%" stop-color="#020509"/>
    </linearGradient>
    <linearGradient id="fc-beam-${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%"   stop-color="#ffe6ab" stop-opacity=".85"/>
      <stop offset="100%" stop-color="#ffe6ab" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="fc-tail-${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%"   stop-color="#ff7a9c" stop-opacity="0"/>
      <stop offset="100%" stop-color="#ff7a9c" stop-opacity=".8"/>
    </linearGradient>
    <linearGradient id="fc-holo-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%"   stop-color="#4de8ff" stop-opacity=".55"/>
      <stop offset="100%" stop-color="#4de8ff" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="fc-glow-${uid}">
      <stop offset="0%"   stop-color="#4de8ff" stop-opacity=".5"/>
      <stop offset="100%" stop-color="#4de8ff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="fc-floor-${uid}">
      <stop offset="0%"   stop-color="#5cffab" stop-opacity=".35"/>
      <stop offset="100%" stop-color="#5cffab" stop-opacity="0"/>
    </radialGradient>
    <filter id="fc-bloom-${uid}" x="-70%" y="-70%" width="240%" height="240%">
      <feGaussianBlur stdDeviation="6"/>
    </filter>
    <filter id="fc-soft-${uid}" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="14"/>
    </filter>
  </defs>

  <rect width="800" height="600" fill="url(#fc-sky-${uid})"/>

  <!-- distant haze + moon -->
  <circle cx="404" cy="190" r="150" fill="url(#fc-glow-${uid})" opacity=".55"/>
  <circle cx="404" cy="176" r="34" fill="#dff6ff" opacity=".22"/>

  <!-- far background towers, receding into the canyon -->
  <g fill="#071523" opacity=".92">
    <rect x="300" y="252" width="42" height="348"/><rect x="352" y="286" width="36" height="314"/>
    <rect x="420" y="270" width="40" height="330"/><rect x="466" y="300" width="34" height="300"/>
    <rect x="256" y="300" width="34" height="300"/>
  </g>
  <g fill="#4de8ff" opacity=".3">
    <rect x="310" y="272" width="5" height="5"/><rect x="326" y="300" width="5" height="5"/>
    <rect x="362" y="308" width="5" height="5"/><rect x="430" y="292" width="5" height="5"/>
    <rect x="446" y="330" width="5" height="5"/><rect x="476" y="322" width="5" height="5"/>
    <rect x="266" y="330" width="5" height="5"/><rect x="310" y="360" width="5" height="5"/>
  </g>
  <rect x="230" y="240" width="340" height="360" fill="#0a1c33" opacity=".55" filter="url(#fc-soft-${uid})"/>

  <!-- LEFT canyon wall -->
  <path d="M0 0 L214 96 L214 600 L0 600 Z" fill="url(#fc-wallL-${uid})"/>
  <g fill="#4de8ff" opacity=".45">
    <rect x="24"  y="150" width="12" height="8"/><rect x="52" y="188" width="12" height="8"/>
    <rect x="24"  y="238" width="12" height="8"/><rect x="86" y="228" width="12" height="8"/>
    <rect x="52"  y="300" width="12" height="8"/><rect x="120" y="272" width="12" height="8"/>
    <rect x="24"  y="352" width="12" height="8"/><rect x="86" y="358" width="12" height="8"/>
    <rect x="150" y="330" width="12" height="8"/><rect x="52" y="428" width="12" height="8"/>
    <rect x="120" y="410" width="12" height="8"/><rect x="176" y="392" width="12" height="8"/>
    <rect x="24"  y="486" width="12" height="8"/><rect x="86" y="490" width="12" height="8"/>
    <rect x="150" y="470" width="12" height="8"/><rect x="120" y="540" width="12" height="8"/>
  </g>
  <g fill="#ffc96b" opacity=".5">
    <rect x="86" y="164" width="12" height="8"/><rect x="150" y="248" width="12" height="8"/>
    <rect x="52" y="356" width="12" height="8"/><rect x="176" y="500" width="12" height="8"/>
  </g>

  <!-- left neon signage -->
  <g filter="url(#fc-bloom-${uid})">
    <rect x="140" y="140" width="9" height="150" fill="#ff7a9c" opacity=".85">
      <animate attributeName="opacity" values=".85;.35;.85" dur="5s" repeatCount="indefinite"/>
    </rect>
    <rect x="168" y="330" width="7" height="112" fill="#5cffab" opacity=".8"/>
    <rect x="112" y="452" width="7" height="96"  fill="#4de8ff" opacity=".75">
      <animate attributeName="opacity" values=".75;.28;.75" dur="3.2s" repeatCount="indefinite"/>
    </rect>
  </g>
  <g fill="#ffc96b" opacity=".9" filter="url(#fc-bloom-${uid})">
    <circle cx="196" cy="216" r="5"/><circle cx="196" cy="234" r="5"/><circle cx="196" cy="252" r="5"/>
  </g>

  <!-- RIGHT canyon wall -->
  <path d="M800 0 L586 96 L586 600 L800 600 Z" fill="url(#fc-wallR-${uid})"/>
  <g fill="#5cffab" opacity=".42">
    <rect x="764" y="160" width="12" height="8"/><rect x="712" y="196" width="12" height="8"/>
    <rect x="764" y="248" width="12" height="8"/><rect x="676" y="238" width="12" height="8"/>
    <rect x="712" y="310" width="12" height="8"/><rect x="628" y="282" width="12" height="8"/>
    <rect x="764" y="362" width="12" height="8"/><rect x="676" y="368" width="12" height="8"/>
    <rect x="612" y="340" width="12" height="8"/><rect x="712" y="438" width="12" height="8"/>
    <rect x="640" y="420" width="12" height="8"/><rect x="600" y="402" width="12" height="8"/>
    <rect x="764" y="496" width="12" height="8"/><rect x="676" y="500" width="12" height="8"/>
    <rect x="628" y="480" width="12" height="8"/><rect x="712" y="548" width="12" height="8"/>
  </g>
  <g fill="#4de8ff" opacity=".45">
    <rect x="676" y="174" width="12" height="8"/><rect x="628" y="258" width="12" height="8"/>
    <rect x="740" y="410" width="12" height="8"/><rect x="600" y="510" width="12" height="8"/>
  </g>

  <!-- right neon signage + holographic billboard -->
  <g filter="url(#fc-bloom-${uid})">
    <rect x="648" y="150" width="9" height="168" fill="#4de8ff" opacity=".85">
      <animate attributeName="opacity" values=".85;.4;.85" dur="4.2s" repeatCount="indefinite"/>
    </rect>
    <rect x="620" y="352" width="7" height="126" fill="#ffc96b" opacity=".8"/>
  </g>
  <g>
    <rect x="676" y="210" width="104" height="132" fill="url(#fc-holo-${uid})" opacity=".7"/>
    <g stroke="#4de8ff" stroke-width="1.4" opacity=".65" fill="none">
      <rect x="676" y="210" width="104" height="132"/>
      <path d="M694 300 q34 -60 68 -18"/>
      <circle cx="728" cy="256" r="20"/>
    </g>
    <g stroke="#dff6ff" stroke-width="1" opacity=".35">
      <line x1="676" y1="238" x2="780" y2="238"><animate attributeName="y1" values="210;342;210" dur="4s" repeatCount="indefinite"/><animate attributeName="y2" values="210;342;210" dur="4s" repeatCount="indefinite"/></line>
    </g>
  </g>

  <!-- searchlight beams -->
  <g opacity=".16">
    <path d="M214 96 L392 -40 L470 -40 Z" fill="#4de8ff">
      <animateTransform attributeName="transform" type="rotate" values="-6 214 96; 8 214 96; -6 214 96" dur="17s" repeatCount="indefinite"/>
    </path>
    <path d="M586 96 L410 -40 L336 -40 Z" fill="#5cffab">
      <animateTransform attributeName="transform" type="rotate" values="7 586 96; -7 586 96; 7 586 96" dur="21s" repeatCount="indefinite"/>
    </path>
  </g>

  <!-- flight paths (invisible rails for the cars) -->
  <g fill="none" stroke="none">
    <path id="fc-r1-${uid}" d="M-90 208 C160 196 520 214 890 196"/>
    <path id="fc-r2-${uid}" d="M890 288 C600 306 220 282 -90 300"/>
    <path id="fc-r3-${uid}" d="M-90 392 C220 374 560 400 890 380"/>
    <path id="fc-r4-${uid}" d="M890 470 C580 490 240 462 -90 486"/>
    <path id="fc-r5-${uid}" d="M-90 152 C240 142 560 160 890 146"/>
  </g>

  <!-- lane light guides -->
  <g fill="none" stroke="#4de8ff" stroke-opacity=".2" stroke-width="1" stroke-dasharray="3 22">
    <path d="M-90 208 C160 196 520 214 890 196"/>
    <path d="M-90 392 C220 374 560 400 890 380"/>
  </g>

  <!-- ===== FLYING CARS ===== -->
  <!-- far lane, small, slow -->
  <g opacity=".72">
    <g>
      <path d="M-11 0 L-6 -4 L6 -4 L11 0 L6 3 L-6 3 Z" fill="#0d2432" stroke="#4de8ff" stroke-width=".9"/>
      <path d="M-3 -4 L4 -4 L3 -7 L-2 -7 Z" fill="#9fe9ff" opacity=".7"/>
      <ellipse cx="-5" cy="4" rx="2.6" ry="1.2" fill="#5cffab" opacity=".85"/>
      <ellipse cx="5"  cy="4" rx="2.6" ry="1.2" fill="#5cffab" opacity=".85"/>
      <path d="M11 0 L44 -2 L44 2 Z" fill="url(#fc-beam-${uid})" opacity=".5"/>
      <animateMotion dur="21s" repeatCount="indefinite"><mpath href="#fc-r5-${uid}"/></animateMotion>
    </g>
  </g>

  <!-- lane 1, eastbound -->
  <g>
    <g>
      <path d="M-52 0 L-14 -2 L-14 2 Z" fill="url(#fc-tail-${uid})" opacity=".55"/>
      <path d="M-16 0 L-9 -6 L9 -6 L16 0 L9 5 L-9 5 Z" fill="#0d2432" stroke="#4de8ff" stroke-width="1.2"/>
      <path d="M-5 -6 L6 -6 L4 -11 L-3 -11 Z" fill="#9fe9ff" opacity=".8"/>
      <rect x="-14" y="-1" width="28" height="1.6" fill="#4de8ff" opacity=".85"/>
      <ellipse cx="-8" cy="6"  rx="3.6" ry="1.7" fill="#5cffab"/>
      <ellipse cx="8"  cy="6"  rx="3.6" ry="1.7" fill="#5cffab"/>
      <ellipse cx="-8" cy="8"  rx="6"   ry="3"   fill="#5cffab" opacity=".28" filter="url(#fc-bloom-${uid})"/>
      <ellipse cx="8"  cy="8"  rx="6"   ry="3"   fill="#5cffab" opacity=".28" filter="url(#fc-bloom-${uid})"/>
      <path d="M16 0 L72 -4 L72 4 Z" fill="url(#fc-beam-${uid})"/>
      <animateMotion dur="13s" repeatCount="indefinite"><mpath href="#fc-r1-${uid}"/></animateMotion>
    </g>
  </g>

  <!-- lane 2, westbound (mirrored) -->
  <g>
    <g>
      <g transform="scale(-1,1)">
        <path d="M-56 0 L-15 -2 L-15 2 Z" fill="url(#fc-tail-${uid})" opacity=".5"/>
        <path d="M-18 0 L-10 -7 L10 -7 L18 0 L10 6 L-10 6 Z" fill="#101c2e" stroke="#ff7a9c" stroke-width="1.2"/>
        <path d="M-6 -7 L7 -7 L5 -12 L-4 -12 Z" fill="#ffd2de" opacity=".75"/>
        <rect x="-15" y="-1" width="30" height="1.6" fill="#ff7a9c" opacity=".8"/>
        <ellipse cx="-9" cy="7" rx="4" ry="1.8" fill="#ffc96b"/>
        <ellipse cx="9"  cy="7" rx="4" ry="1.8" fill="#ffc96b"/>
        <ellipse cx="-9" cy="9" rx="7" ry="3.4" fill="#ffc96b" opacity=".26" filter="url(#fc-bloom-${uid})"/>
        <ellipse cx="9"  cy="9" rx="7" ry="3.4" fill="#ffc96b" opacity=".26" filter="url(#fc-bloom-${uid})"/>
        <path d="M18 0 L78 -5 L78 5 Z" fill="url(#fc-beam-${uid})"/>
      </g>
      <animateMotion dur="16s" begin="-5s" repeatCount="indefinite"><mpath href="#fc-r2-${uid}"/></animateMotion>
    </g>
  </g>

  <!-- lane 3, foreground pod (Neon Transit livery) -->
  <g>
    <g>
      <path d="M-66 0 L-19 -3 L-19 3 Z" fill="url(#fc-tail-${uid})" opacity=".45"/>
      <ellipse cx="0" cy="0" rx="22" ry="8.5" fill="#0b2a34" stroke="#5cffab" stroke-width="1.4"/>
      <path d="M-12 -5 L10 -5 L6 -12 L-8 -12 Z" fill="#c8fff0" opacity=".85"/>
      <rect x="-18" y="-1.4" width="36" height="2.2" fill="#5cffab" opacity=".9"/>
      <ellipse cx="-12" cy="9"  rx="5" ry="2.2" fill="#4de8ff"/>
      <ellipse cx="12"  cy="9"  rx="5" ry="2.2" fill="#4de8ff"/>
      <ellipse cx="-12" cy="13" rx="9" ry="4.6" fill="#4de8ff" opacity=".3" filter="url(#fc-bloom-${uid})"/>
      <ellipse cx="12"  cy="13" rx="9" ry="4.6" fill="#4de8ff" opacity=".3" filter="url(#fc-bloom-${uid})"/>
      <path d="M22 0 L96 -6 L96 6 Z" fill="url(#fc-beam-${uid})"/>
      <animateMotion dur="11s" begin="-2s" repeatCount="indefinite"><mpath href="#fc-r3-${uid}"/></animateMotion>
    </g>
  </g>

  <!-- lane 4, closest, largest, fastest -->
  <g>
    <g>
      <g transform="scale(-1,1)">
        <path d="M-84 0 L-24 -4 L-24 4 Z" fill="url(#fc-tail-${uid})" opacity=".55"/>
        <path d="M-27 0 L-15 -11 L15 -11 L27 0 L15 9 L-15 9 Z" fill="#0c1b2b" stroke="#4de8ff" stroke-width="1.6"/>
        <path d="M-9 -11 L11 -11 L7 -19 L-6 -19 Z" fill="#a8ecff" opacity=".85"/>
        <rect x="-23" y="-2" width="46" height="2.6" fill="#4de8ff" opacity=".9"/>
        <ellipse cx="-14" cy="11" rx="6"  ry="2.8" fill="#5cffab"/>
        <ellipse cx="14"  cy="11" rx="6"  ry="2.8" fill="#5cffab"/>
        <ellipse cx="-14" cy="16" rx="11" ry="5.5" fill="#5cffab" opacity=".3" filter="url(#fc-bloom-${uid})"/>
        <ellipse cx="14"  cy="16" rx="11" ry="5.5" fill="#5cffab" opacity=".3" filter="url(#fc-bloom-${uid})"/>
        <path d="M27 0 L118 -8 L118 8 Z" fill="url(#fc-beam-${uid})"/>
      </g>
      <animateMotion dur="9s" begin="-3s" repeatCount="indefinite"><mpath href="#fc-r4-${uid}"/></animateMotion>
    </g>
  </g>

  <!-- rain -->
  <g stroke="#9fe9ff" stroke-width="1" opacity=".3">
    <line x1="70"  y1="-30" x2="60"  y2="30"><animateTransform attributeName="transform" type="translate" values="0 0; 40 640" dur="1.5s" repeatCount="indefinite"/></line>
    <line x1="210" y1="-60" x2="200" y2="0"><animateTransform attributeName="transform" type="translate" values="0 0; 40 640" dur="1.2s" repeatCount="indefinite"/></line>
    <line x1="350" y1="-20" x2="340" y2="40"><animateTransform attributeName="transform" type="translate" values="0 0; 40 640" dur="1.7s" repeatCount="indefinite"/></line>
    <line x1="480" y1="-80" x2="470" y2="-20"><animateTransform attributeName="transform" type="translate" values="0 0; 40 640" dur="1.35s" repeatCount="indefinite"/></line>
    <line x1="620" y1="-40" x2="610" y2="20"><animateTransform attributeName="transform" type="translate" values="0 0; 40 640" dur="1.55s" repeatCount="indefinite"/></line>
    <line x1="740" y1="-10" x2="730" y2="50"><animateTransform attributeName="transform" type="translate" values="0 0; 40 640" dur="1.25s" repeatCount="indefinite"/></line>
    <line x1="140" y1="-100" x2="130" y2="-40"><animateTransform attributeName="transform" type="translate" values="0 0; 40 640" dur="1.45s" repeatCount="indefinite"/></line>
    <line x1="540" y1="-140" x2="530" y2="-80"><animateTransform attributeName="transform" type="translate" values="0 0; 40 640" dur="1.6s" repeatCount="indefinite"/></line>
  </g>

  <!-- wet street floor + reflections -->
  <ellipse cx="400" cy="596" rx="360" ry="70" fill="url(#fc-floor-${uid})"/>
  <g opacity=".22" filter="url(#fc-bloom-${uid})">
    <rect x="356" y="520" width="10" height="80" fill="#ff7a9c"/>
    <rect x="420" y="530" width="8"  height="70" fill="#4de8ff"/>
    <rect x="470" y="540" width="7"  height="60" fill="#5cffab"/>
    <rect x="316" y="546" width="7"  height="54" fill="#ffc96b"/>
  </g>
  <rect x="0" y="576" width="800" height="24" fill="#050912" opacity=".8"/>
</svg>`;

  window.ContinuumArt = {
    bloomgrid: BLOOMGRID,
    transit: TRANSIT,
    synapse: SYNAPSE,
    flyingcars: FLYINGCARS,
    /** Render a named scene with a unique id suffix so gradient ids never collide. */
    render(name, uid) {
      const fn = window.ContinuumArt[name];
      return typeof fn === "function" ? fn(uid) : "";
    },
  };
})();
