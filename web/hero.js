// Original inline artwork from the two approved MemViz designs. No external asset requests.
const illustrations = [
  "<svg aria-hidden=\"true\" width=\"86\" height=\"66\" viewBox=\"0 0 92 72\"><g transform=\"translate(15 46) skewY(-23)\"><rect x=\"0\" y=\"0\" width=\"16\" height=\"21\" rx=\"2\" fill=\"#2055ed\"></rect><rect x=\"19\" y=\"0\" width=\"16\" height=\"21\" rx=\"2\" fill=\"#2055ed\"></rect><rect x=\"38\" y=\"-9\" width=\"16\" height=\"21\" rx=\"2\" fill=\"#ff742e\"></rect><rect x=\"57\" y=\"0\" width=\"16\" height=\"21\" rx=\"2\" fill=\"#2055ed\"></rect></g></svg>",
  "<svg aria-hidden=\"true\" width=\"86\" height=\"66\" viewBox=\"0 0 92 72\"><g transform=\"translate(15 0)\"><path d=\"M0 53l31-14 31 14-31 14z\" fill=\"#bed3ff\" stroke=\"#fff\" stroke-width=\"1.3\"></path><path d=\"M0 37l31-14 31 14-31 14z\" fill=\"#7399ff\" stroke=\"#fff\" stroke-width=\"1.3\"></path><path d=\"M0 21l31-14 31 14-31 14z\" fill=\"#2055ed\" stroke=\"#fff\" stroke-width=\"1.3\"></path></g></svg>",
  "<svg aria-hidden=\"true\" width=\"86\" height=\"66\" viewBox=\"0 0 92 72\"><path d=\"M23 19C54 19 40 36 64 36M23 55C54 55 40 36 64 36\" stroke=\"#2055ed\" stroke-width=\"2.5\" fill=\"none\"></path><rect x=\"10\" y=\"10\" width=\"19\" height=\"19\" rx=\"4\" fill=\"#2055ed\"></rect><rect x=\"10\" y=\"46\" width=\"19\" height=\"19\" rx=\"4\" fill=\"#7ea0ff\"></rect><rect x=\"58\" y=\"23\" width=\"26\" height=\"26\" rx=\"5\" fill=\"#ff742e\"></rect></svg>",
  "<svg aria-hidden=\"true\" width=\"86\" height=\"66\" viewBox=\"0 0 92 72\"><rect x=\"12\" y=\"9\" width=\"51\" height=\"49\" rx=\"10\" fill=\"#b2ccff\" stroke=\"#5483fc\" stroke-width=\"1.4\"></rect><rect x=\"30\" y=\"21\" width=\"51\" height=\"46\" rx=\"10\" fill=\"#2055ed\" fill-opacity=\".9\"></rect><path d=\"M50 32q-4 0-4 5t-5 6q5 0 5 6t4 6M60 32q4 0 4 5t5 6q-5 0-5 6t-4 6\" stroke=\"white\" stroke-width=\"2.3\" fill=\"none\"></path></svg>"
];
const art = {
  lab: `<svg role="img" aria-label="列表 data 的四个元素，橙色方块代表当前读取的值" viewBox="0 -40 700 425" style="width:100%;overflow:visible">
<defs>
<pattern id="grid" width="110" height="50" patternUnits="userSpaceOnUse">
<path d="M0 25L55 0L110 25L55 50Z" stroke="#d7e3fc" stroke-width="1" fill="none">
</path>
</pattern>
<radialGradient id="fade">
<stop offset=".44" stop-color="#fff">
</stop>
<stop offset="1" stop-color="#fff" stop-opacity="0">
</stop>
</radialGradient>
<mask id="mask">
<rect width="700" height="402" fill="url(#fade)">
</rect>
</mask>
<linearGradient id="top" x2=".3" y2="1">
<stop stop-color="#fbfdff">
</stop>
<stop offset="1" stop-color="#c3dcff">
</stop>
</linearGradient>
<linearGradient id="left" x2=".3" y2="1">
<stop stop-color="#93c2ff">
</stop>
<stop offset="1" stop-color="#527dfc">
</stop>
</linearGradient>
<linearGradient id="right" x2=".3" y2="1">
<stop stop-color="#518eff">
</stop>
<stop offset="1" stop-color="#174bec">
</stop>
</linearGradient>
<linearGradient id="otop" x2=".3" y2="1">
<stop stop-color="#ffdca4">
</stop>
<stop offset="1" stop-color="#ff9942">
</stop>
</linearGradient>
<linearGradient id="oleft" x2=".3" y2="1">
<stop stop-color="#ff9747">
</stop>
<stop offset="1" stop-color="#f55512">
</stop>
</linearGradient>
<linearGradient id="oright" x2=".3" y2="1">
<stop stop-color="#ff8b36">
</stop>
<stop offset="1" stop-color="#ed4709">
</stop>
</linearGradient>
<filter id="shadow" x="-40%" y="-70%" width="190%" height="250%">
<feGaussianBlur stdDeviation="11">
</feGaussianBlur>
</filter>
</defs>
<path d="M0 0H700V402H0Z" fill="url(#grid)" mask="url(#mask)">
</path>
<path d="M26 300 625 28M90 399 690 126M80 190l364 166M338 51l326 148" fill="none" stroke="#b6c9f3" stroke-dasharray="4 6">
</path>
<path d="M55 298 496 98 603 148 162 348Z" fill="#3464db" opacity=".34" filter="url(#shadow)" transform="translate(4 11)">
</path>
<path d="M55 287 496 87 603 137 162 337Z" fill="#deebff" stroke="#88aaf7" stroke-width="1.5">
</path>
<g transform="translate(495 180)">
<path d="M0 0v-56M103 -47v-56M-100 -45v-56" stroke="{{c3.line}}" stroke-width="1.6" stroke-dasharray="4 4">
</path>
<path d="M0 0 103 -47 3 -92 -100 -45Z" fill="{{c3.base}}" stroke="{{c3.line}}" stroke-dasharray="4 4">
</path>
<g transform="translate(0 {{c3.lift}})">
<g stroke="{{c3.edge}}" stroke-width="1.2" stroke-linejoin="round">
<path d="m0 0 -100 -45v-79L0 -79z" fill="{{c3.left}}">
</path>
<path d="m0 0 103 -47v-79L0 -79z" fill="{{c3.right}}">
</path>
<path d="m0 -79 -100 -45 103 -47 100 45Z" fill="{{c3.top}}">
</path>
</g>
<path d="M-99 -123 0 -78 102 -125M0 -78V-2" stroke="white" stroke-width="1.5" opacity=".75" fill="none">
</path>
<path d="m-84 -57 0 -12m6 15v-12m6 15v-12m6 15v-12m6 15v-12" stroke="white" stroke-width="2" opacity=".5">
</path>
<text transform="matrix(1 -.456 0 1 51 -51)" font-family="Consolas,monospace" font-weight="bold" font-size="37" text-anchor="middle" fill="white">18</text>
</g>
<text x="67" y="15" text-anchor="middle" font-size="16" font-family="Consolas,monospace" fill="{{c3.label}}">[3]</text>
</g>
<g transform="translate(384 230)">
<path d="M0 0v-56M103 -47v-56M-100 -45v-56" stroke="{{c2.line}}" stroke-width="1.6" stroke-dasharray="4 4">
</path>
<path d="M0 0 103 -47 3 -92 -100 -45Z" fill="{{c2.base}}" stroke="{{c2.line}}" stroke-dasharray="4 4">
</path>
<g transform="translate(0 {{c2.lift}})">
<g stroke="{{c2.edge}}" stroke-width="1.2" stroke-linejoin="round">
<path d="m0 0 -100 -45v-79L0 -79z" fill="{{c2.left}}">
</path>
<path d="m0 0 103 -47v-79L0 -79z" fill="{{c2.right}}">
</path>
<path d="m0 -79 -100 -45 103 -47 100 45Z" fill="{{c2.top}}">
</path>
</g>
<path d="M-99 -123 0 -78 102 -125M0 -78V-2" stroke="white" stroke-width="1.5" opacity=".75" fill="none">
</path>
<path d="m-84 -57 0 -12m6 15v-12m6 15v-12m6 15v-12m6 15v-12" stroke="white" stroke-width="2" opacity=".5">
</path>
<text transform="matrix(1 -.456 0 1 51 -51)" font-family="Consolas,monospace" font-weight="bold" font-size="37" text-anchor="middle" fill="white">30</text>
</g>
<text x="67" y="15" text-anchor="middle" font-size="16" font-family="Consolas,monospace" fill="{{c2.label}}">[2]</text>
</g>
<g transform="translate(273 280)">
<path d="M0 0v-56M103 -47v-56M-100 -45v-56" stroke="{{c1.line}}" stroke-width="1.6" stroke-dasharray="4 4">
</path>
<path d="M0 0 103 -47 3 -92 -100 -45Z" fill="{{c1.base}}" stroke="{{c1.line}}" stroke-dasharray="4 4">
</path>
<g transform="translate(0 {{c1.lift}})">
<g stroke="{{c1.edge}}" stroke-width="1.2" stroke-linejoin="round">
<path d="m0 0 -100 -45v-79L0 -79z" fill="{{c1.left}}">
</path>
<path d="m0 0 103 -47v-79L0 -79z" fill="{{c1.right}}">
</path>
<path d="m0 -79 -100 -45 103 -47 100 45Z" fill="{{c1.top}}">
</path>
</g>
<path d="M-99 -123 0 -78 102 -125M0 -78V-2" stroke="white" stroke-width="1.5" opacity=".75" fill="none">
</path>
<path d="m-84 -57 0 -12m6 15v-12m6 15v-12m6 15v-12m6 15v-12" stroke="white" stroke-width="2" opacity=".5">
</path>
<text transform="matrix(1 -.456 0 1 51 -51)" font-family="Consolas,monospace" font-weight="bold" font-size="37" text-anchor="middle" fill="white">7</text>
</g>
<text x="67" y="15" text-anchor="middle" font-size="16" font-family="Consolas,monospace" fill="{{c1.label}}">[1]</text>
</g>
<g transform="translate(162 330)">
<path d="M0 0v-56M103 -47v-56M-100 -45v-56" stroke="{{c0.line}}" stroke-width="1.6" stroke-dasharray="4 4">
</path>
<path d="M0 0 103 -47 3 -92 -100 -45Z" fill="{{c0.base}}" stroke="{{c0.line}}" stroke-dasharray="4 4">
</path>
<g transform="translate(0 {{c0.lift}})">
<g stroke="{{c0.edge}}" stroke-width="1.2" stroke-linejoin="round">
<path d="m0 0 -100 -45v-79L0 -79z" fill="{{c0.left}}">
</path>
<path d="m0 0 103 -47v-79L0 -79z" fill="{{c0.right}}">
</path>
<path d="m0 -79 -100 -45 103 -47 100 45Z" fill="{{c0.top}}">
</path>
</g>
<path d="M-99 -123 0 -78 102 -125M0 -78V-2" stroke="white" stroke-width="1.5" opacity=".75" fill="none">
</path>
<path d="m-84 -57 0 -12m6 15v-12m6 15v-12m6 15v-12m6 15v-12" stroke="white" stroke-width="2" opacity=".5">
</path>
<text transform="matrix(1 -.456 0 1 51 -51)" font-family="Consolas,monospace" font-weight="bold" font-size="37" text-anchor="middle" fill="white">12</text>
</g>
<text x="67" y="15" text-anchor="middle" font-size="16" font-family="Consolas,monospace" fill="{{c0.label}}">[0]</text>
</g>
<g transform="translate({{cx}} {{cy}})">
<path d="M0 0h-40l-29 -16h-49" stroke="#e25b13" stroke-width="1.8" fill="none">
</path>
<circle r="5" fill="#ff6c22" stroke="white" stroke-width="2">
</circle>
<rect x="-159" y="-36" width="84" height="39" rx="9" fill="#ff7026">
</rect>
<text x="-117" y="-10" fill="#211b1b" font-size="19" font-weight="bold" font-family="Consolas,monospace" text-anchor="middle">i = {{i}}</text>
</g>
<g transform="translate(490 302)">
<path d="M-56 3h28l21 -26h59" stroke="#99afe1" stroke-width="1.5" fill="none">
</path>
<circle cx="-56" cy="3" r="4" fill="#2357ef">
</circle>
<text x="6" y="4" fill="#365aaf" font-size="17" font-family="Consolas,monospace">data · list[4]</text>
</g>
</svg>`,
  hardware: `<svg role="img" aria-label="四个内存芯片依次显示列表数据，橙色表示当前元素" viewBox="0 0 740 415" style="width:100%;overflow:visible">
<defs>
<linearGradient id="finger" x2="0.92" y2="0.33">
<stop offset="0.000" stop-color="#a57927">
</stop>
<stop offset="0.250" stop-color="#fcdf86">
</stop>
<stop offset="0.500" stop-color="#e9b85e">
</stop>
<stop offset="0.750" stop-color="#ffeeae">
</stop>
<stop offset="1.000" stop-color="#bd8c2c">
</stop>
</linearGradient>
<linearGradient id="metal" x2="0.2" y2="1">
<stop offset="0.000" stop-color="#768594">
</stop>
<stop offset="0.250" stop-color="#fdfdfd">
</stop>
<stop offset="0.500" stop-color="#9aabba">
</stop>
<stop offset="0.750" stop-color="#525c67">
</stop>
<stop offset="1.000" stop-color="#ced7dc">
</stop>
</linearGradient>
<linearGradient id="case" x2="0.8" y2="0.82">
<stop offset="0.000" stop-color="#465567">
</stop>
<stop offset="0.250" stop-color="#333d4b">
</stop>
<stop offset="0.500" stop-color="#262d36">
</stop>
<stop offset="0.750" stop-color="#191f28">
</stop>
<stop offset="1.000" stop-color="#0d1117">
</stop>
</linearGradient>
<linearGradient id="pcb" x2="1" y2="0.55">
<stop offset="0.000" stop-color="#1d5550">
</stop>
<stop offset="0.250" stop-color="#123633">
</stop>
<stop offset="0.500" stop-color="#1e4d47">
</stop>
<stop offset="0.750" stop-color="#0a3834">
</stop>
<stop offset="1.000" stop-color="#123a3a">
</stop>
</linearGradient>
<linearGradient id="bevel" x2="0.5" y2="1">
<stop offset="0.000" stop-color="#98a4b1">
</stop>
<stop offset="0.333" stop-color="#303842">
</stop>
<stop offset="0.667" stop-color="#0a0f15">
</stop>
<stop offset="1.000" stop-color="#010305">
</stop>
</linearGradient>
<linearGradient id="picked" x2="0.38" y2="1">
<stop offset="0.000" stop-color="#ffecbf">
</stop>
<stop offset="0.333" stop-color="#fdb455">
</stop>
<stop offset="0.667" stop-color="#e5781a">
</stop>
<stop offset="1.000" stop-color="#b44205">
</stop>
</linearGradient>
<linearGradient id="gloss" x2="0.76" y2="0.4">
<stop offset="0.000" stop-color="#eaf6ff">
</stop>
<stop offset="0.333" stop-color="#c2e0fc">
</stop>
<stop offset="0.667" stop-color="#688bce">
</stop>
<stop offset="1.000" stop-color="#243e65">
</stop>
</linearGradient>
<filter id="shade" x="-50%" y="-50%" width="200%" height="200%">
<feGaussianBlur stdDeviation="13">
</feGaussianBlur>
</filter>
<filter id="light" x="-50%" y="-50%" width="200%" height="200%">
<feGaussianBlur stdDeviation="3">
</feGaussianBlur>
</filter>
<pattern id="via" patternUnits="userSpaceOnUse" width="11" height="10">
<circle cx="4" cy="4" r="1.9" fill="#102321" stroke="#b9a46a" stroke-width=".8">
</circle>
</pattern>
<pattern id="grain" patternUnits="userSpaceOnUse" width="37" height="37">
<circle cx="0.0" cy="0.0" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="17.2" cy="29.3" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="34.4" cy="6.3" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="14.6" cy="4.9" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="31.8" cy="25.1" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="12.0" cy="30.0" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="29.2" cy="19.5" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="9.4" cy="30.7" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="26.6" cy="26.5" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="6.8" cy="6.9" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="24.0" cy="9.0" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="4.2" cy="32.7" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="21.4" cy="4.1" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="1.6" cy="34.1" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="18.8" cy="11.7" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="36.0" cy="11.0" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="16.2" cy="31.9" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="33.4" cy="0.5" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="13.6" cy="27.7" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="30.8" cy="2.5" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="11.0" cy="36.0" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="28.2" cy="17.1" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="8.4" cy="19.9" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="25.6" cy="7.3" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="5.8" cy="16.3" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="23.0" cy="10.0" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="3.2" cy="25.3" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="20.4" cy="25.3" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="0.6" cy="9.9" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="17.8" cy="16.1" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="35.0" cy="7.0" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="15.2" cy="19.5" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="32.4" cy="16.7" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="12.6" cy="35.5" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="29.8" cy="1.9" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="10.0" cy="27.0" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="27.2" cy="36.7" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="7.4" cy="31.1" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="24.6" cy="10.1" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="4.8" cy="10.7" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="22.0" cy="33.0" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="2.2" cy="2.9" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="19.4" cy="31.5" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="36.6" cy="7.7" r="0.5" fill="#fff" opacity=".13">
</circle>
<circle cx="16.8" cy="5.5" r="0.5" fill="#fff" opacity=".13">
</circle>
</pattern>
</defs>
<g transform="matrix(1 -.215 .285 .92 27 164)">
<path transform="translate(1 32)" d="M5 0 H615 Q620 0 620 5 V116 Q608 123 620 130 V218 H356 V201 A6 6 0 0 0 344 201 V218 H0 V130 Q12 123 0 116 V5 Q0 0 5 0Z" fill="#1c3444" opacity=".32" filter="url(#shade)">
</path>
<path transform="translate(1 16)" d="M5 0 H615 Q620 0 620 5 V116 Q608 123 620 130 V218 H356 V201 A6 6 0 0 0 344 201 V218 H0 V130 Q12 123 0 116 V5 Q0 0 5 0Z" fill="#111e24" opacity=".32" filter="url(#shade)">
</path>
<path transform="translate(0 7)" d="M5 0 H615 Q620 0 620 5 V116 Q608 123 620 130 V218 H356 V201 A6 6 0 0 0 344 201 V218 H0 V130 Q12 123 0 116 V5 Q0 0 5 0Z" fill="#080c12">
</path>
<path transform="translate(0 6)" d="M5 0 H615 Q620 0 620 5 V116 Q608 123 620 130 V218 H356 V201 A6 6 0 0 0 344 201 V218 H0 V130 Q12 123 0 116 V5 Q0 0 5 0Z" fill="#0d2824">
</path>
<path transform="translate(0 5)" d="M5 0 H615 Q620 0 620 5 V116 Q608 123 620 130 V218 H356 V201 A6 6 0 0 0 344 201 V218 H0 V130 Q12 123 0 116 V5 Q0 0 5 0Z" fill="#0d2824">
</path>
<path transform="translate(0 4)" d="M5 0 H615 Q620 0 620 5 V116 Q608 123 620 130 V218 H356 V201 A6 6 0 0 0 344 201 V218 H0 V130 Q12 123 0 116 V5 Q0 0 5 0Z" fill="#0d2824">
</path>
<path transform="translate(0 3)" d="M5 0 H615 Q620 0 620 5 V116 Q608 123 620 130 V218 H356 V201 A6 6 0 0 0 344 201 V218 H0 V130 Q12 123 0 116 V5 Q0 0 5 0Z" fill="#837241">
</path>
<path transform="translate(0 2)" d="M5 0 H615 Q620 0 620 5 V116 Q608 123 620 130 V218 H356 V201 A6 6 0 0 0 344 201 V218 H0 V130 Q12 123 0 116 V5 Q0 0 5 0Z" fill="#0d2824">
</path>
<path transform="translate(0 1)" d="M5 0 H615 Q620 0 620 5 V116 Q608 123 620 130 V218 H356 V201 A6 6 0 0 0 344 201 V218 H0 V130 Q12 123 0 116 V5 Q0 0 5 0Z" fill="#0d2824">
</path>
<path d="M5 0 H615 Q620 0 620 5 V116 Q608 123 620 130 V218 H356 V201 A6 6 0 0 0 344 201 V218 H0 V130 Q12 123 0 116 V5 Q0 0 5 0Z" fill="url(#pcb)" stroke="#62918b" stroke-width="1">
</path>
<rect x="10" y="8" width="600" height="175" fill="url(#via)" opacity=".55">
</rect>
<g transform="translate(28 11)">
<path d="M4 185 v-4 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M12 185 v-4.8 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M20 185 v-5.6 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M28 185 v-6.4 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M36 185 v-7.2 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M44 185 v-8 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M52 185 v-8.8 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M60 185 v-9.600000000000001 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M68 185 v-10.4 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M76 185 v-11.2 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M84 185 v-12 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M92 185 v-12.8 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M100 185 v-13.600000000000001 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M108 185 v-14.4 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<rect x="-2" y="23" width="130" height="132" rx="4" fill="#13322f" stroke="#cedcd7" stroke-width="1">
</rect>
</g>
<g transform="translate(172 11)">
<path d="M4 185 v-4 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M12 185 v-4.8 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M20 185 v-5.6 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M28 185 v-6.4 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M36 185 v-7.2 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M44 185 v-8 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M52 185 v-8.8 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M60 185 v-9.600000000000001 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M68 185 v-10.4 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M76 185 v-11.2 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M84 185 v-12 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M92 185 v-12.8 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M100 185 v-13.600000000000001 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M108 185 v-14.4 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<rect x="-2" y="23" width="130" height="132" rx="4" fill="#13322f" stroke="#cedcd7" stroke-width="1">
</rect>
</g>
<g transform="translate(316 11)">
<path d="M4 185 v-4 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M12 185 v-4.8 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M20 185 v-5.6 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M28 185 v-6.4 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M36 185 v-7.2 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M44 185 v-8 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M52 185 v-8.8 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M60 185 v-9.600000000000001 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M68 185 v-10.4 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M76 185 v-11.2 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M84 185 v-12 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M92 185 v-12.8 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M100 185 v-13.600000000000001 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M108 185 v-14.4 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<rect x="-2" y="23" width="130" height="132" rx="4" fill="#13322f" stroke="#cedcd7" stroke-width="1">
</rect>
</g>
<g transform="translate(460 11)">
<path d="M4 185 v-4 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M12 185 v-4.8 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M20 185 v-5.6 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M28 185 v-6.4 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M36 185 v-7.2 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M44 185 v-8 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M52 185 v-8.8 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M60 185 v-9.600000000000001 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M68 185 v-10.4 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M76 185 v-11.2 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M84 185 v-12 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M92 185 v-12.8 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M100 185 v-13.600000000000001 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<path d="M108 185 v-14.4 l18 -22 v-99 l-12 -12V23" fill="none" stroke="#498576" stroke-width="1.45" opacity=".85">
</path>
<rect x="-2" y="23" width="130" height="132" rx="4" fill="#13322f" stroke="#cedcd7" stroke-width="1">
</rect>
</g>
<g transform="translate(10.00 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(17.18 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(24.36 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(31.54 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(38.72 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(45.90 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(53.08 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(60.26 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(67.44 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(74.62 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(81.80 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(88.98 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(96.16 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(103.34 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(110.52 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(117.70 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(124.88 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(132.06 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(139.24 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(146.42 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(153.60 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(160.78 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(167.96 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(175.14 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(182.32 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(189.50 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(196.68 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(203.86 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(211.04 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(218.22 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(225.40 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(232.58 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(239.76 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(246.94 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(254.12 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(261.30 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(268.48 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(275.66 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(282.84 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(290.02 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(297.20 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(304.38 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(311.56 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(318.74 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(325.92 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(333.10 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(361.82 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(369.00 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(376.18 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(383.36 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(390.54 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(397.72 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(404.90 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(412.08 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(419.26 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(426.44 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(433.62 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(440.80 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(447.98 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(455.16 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(462.34 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(469.52 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(476.70 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(483.88 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(491.06 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(498.24 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(505.42 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(512.60 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(519.78 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(526.96 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(534.14 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(541.32 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(548.50 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(555.68 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(562.86 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(570.04 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(577.22 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(584.40 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(591.58 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(598.76 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<g transform="translate(605.94 195)">
<rect width="5" height="22" rx=".8" fill="url(#finger)" stroke="#ac8543" stroke-width=".45">
</rect>
</g>
<path d="M8 191H335M365 191H612" stroke="#bbd0bf" opacity=".8">
</path>
<g transform="translate(15 17)">
<circle r="8" fill="url(#finger)">
</circle>
<circle cy=".6" r="5.3" fill="#0b171b">
</circle>
<circle cy="2.2" r="4" fill="#e3eaee">
</circle>
</g>
<g transform="translate(605 17)">
<circle r="8" fill="url(#finger)">
</circle>
<circle cy=".6" r="5.3" fill="#0b171b">
</circle>
<circle cy="2.2" r="4" fill="#e3eaee">
</circle>
</g>
<rect x="34" y="7" width="551" height="21" rx="2" fill="#133f39">
</rect>
<text x="39" y="21" font-family="Consolas, monospace" font-size="12" letter-spacing="1.5" font-weight="bold" fill="#ecf6ed">MEMVIZ    /    DATA   01</text>
<text x="495" y="21" font-family="Consolas, monospace" font-size="12" fill="#eef6e8">LIST  ×  04</text>
<rect x="308" y="10" width="3" height="14" fill="#ebf2de">
</rect>
<rect x="312" y="10" width="1" height="14" fill="#ebf2de">
</rect>
<rect x="316" y="10" width="1" height="14" fill="#ebf2de">
</rect>
<rect x="320" y="10" width="3" height="14" fill="#ebf2de">
</rect>
<rect x="324" y="10" width="1" height="14" fill="#ebf2de">
</rect>
<rect x="328" y="10" width="1" height="14" fill="#ebf2de">
</rect>
<rect x="332" y="10" width="3" height="14" fill="#ebf2de">
</rect>
<rect x="336" y="10" width="1" height="14" fill="#ebf2de">
</rect>
<rect x="340" y="10" width="1" height="14" fill="#ebf2de">
</rect>
<rect x="344" y="10" width="3" height="14" fill="#ebf2de">
</rect>
<rect x="348" y="10" width="1" height="14" fill="#ebf2de">
</rect>
<rect x="352" y="10" width="1" height="14" fill="#ebf2de">
</rect>
<rect x="356" y="10" width="3" height="14" fill="#ebf2de">
</rect>
<rect x="360" y="10" width="1" height="14" fill="#ebf2de">
</rect>
<rect x="364" y="10" width="1" height="14" fill="#ebf2de">
</rect>
<rect x="368" y="10" width="3" height="14" fill="#ebf2de">
</rect>
<rect x="372" y="10" width="1" height="14" fill="#ebf2de">
</rect>
<rect x="376" y="10" width="1" height="14" fill="#ebf2de">
</rect>
<rect x="380" y="10" width="3" height="14" fill="#ebf2de">
</rect>
<rect x="384" y="10" width="1" height="14" fill="#ebf2de">
</rect>
<rect x="388" y="10" width="1" height="14" fill="#ebf2de">
</rect>
<rect x="392" y="10" width="3" height="14" fill="#ebf2de">
</rect>
<rect x="396" y="10" width="1" height="14" fill="#ebf2de">
</rect>
<rect x="400" y="10" width="1" height="14" fill="#ebf2de">
</rect>
<rect x="404" y="10" width="3" height="14" fill="#ebf2de">
</rect>
<rect x="408" y="10" width="1" height="14" fill="#ebf2de">
</rect>
<rect x="412" y="10" width="1" height="14" fill="#ebf2de">
</rect>
<g transform="translate(26 33)">
<rect x="7" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="14.6" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="22.2" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="29.799999999999997" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="37.4" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="45" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="52.599999999999994" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="60.199999999999996" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="67.8" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="75.39999999999999" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="83" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="90.6" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="98.19999999999999" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="105.8" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="113.39999999999999" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="121" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="-2" y="3" width="134" height="130" rx="5" fill="#03050a" opacity=".85" filter="url(#light)">
</rect>
<rect x="-1" y="2" width="132" height="129" rx="5" fill="#0c1017">
</rect>
<rect x="-1" y="-4" width="132" height="130" rx="5" fill="{{c0.rim}}">
</rect>
<rect x="1" y="-2" width="128" height="125" rx="4" fill="url(#case)">
</rect>
<rect x="2" y="0" width="126" height="121" rx="4" fill="url(#grain)">
</rect>
<circle cx="12" cy="10" r="4" fill="#0e151d" stroke="#657484" stroke-width=".65">
</circle>
<text x="65" y="24" font-family="Consolas,monospace" font-size="13" text-anchor="middle" fill="#b9c4cc" letter-spacing="1.4">MV · 00</text>
<text x="65" y="82" font-family="Consolas,monospace" font-size="54" text-anchor="middle" font-weight="bold" fill="{{c0.glow}}" opacity=".55" filter="url(#light)">12</text>
<text x="65" y="81" font-family="Consolas,monospace" font-size="54" text-anchor="middle" font-weight="bold" fill="{{c0.digit}}">12</text>
<rect x="18" y="101" width="94" height="8" rx="3" fill="#10141b" stroke="#414851" stroke-width=".7">
</rect>
<rect x="20" y="103" width="90" height="4" fill="{{c0.glow}}" rx="2">
</rect>
<rect x="18" y="101" width="94" height="8" fill="{{c0.glow}}" rx="3" opacity=".55" filter="url(#light)">
</rect>
<g transform="translate(4 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#192724">
</rect>
</g>
<g transform="translate(18 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#b8996d">
</rect>
</g>
<g transform="translate(32 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#192724">
</rect>
</g>
<g transform="translate(46 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#b8996d">
</rect>
</g>
<g transform="translate(60 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#192724">
</rect>
</g>
<g transform="translate(74 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#b8996d">
</rect>
</g>
<text x="101" y="151" fill="white" font-size="13" font-family="Consolas,monospace">[0]</text>
</g>
<g transform="translate(170 33)">
<rect x="7" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="14.6" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="22.2" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="29.799999999999997" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="37.4" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="45" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="52.599999999999994" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="60.199999999999996" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="67.8" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="75.39999999999999" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="83" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="90.6" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="98.19999999999999" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="105.8" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="113.39999999999999" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="121" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="-2" y="3" width="134" height="130" rx="5" fill="#03050a" opacity=".85" filter="url(#light)">
</rect>
<rect x="-1" y="2" width="132" height="129" rx="5" fill="#0c1017">
</rect>
<rect x="-1" y="-4" width="132" height="130" rx="5" fill="{{c1.rim}}">
</rect>
<rect x="1" y="-2" width="128" height="125" rx="4" fill="url(#case)">
</rect>
<rect x="2" y="0" width="126" height="121" rx="4" fill="url(#grain)">
</rect>
<circle cx="12" cy="10" r="4" fill="#0e151d" stroke="#657484" stroke-width=".65">
</circle>
<text x="65" y="24" font-family="Consolas,monospace" font-size="13" text-anchor="middle" fill="#b9c4cc" letter-spacing="1.4">MV · 01</text>
<text x="65" y="82" font-family="Consolas,monospace" font-size="54" text-anchor="middle" font-weight="bold" fill="{{c1.glow}}" opacity=".55" filter="url(#light)">7</text>
<text x="65" y="81" font-family="Consolas,monospace" font-size="54" text-anchor="middle" font-weight="bold" fill="{{c1.digit}}">7</text>
<rect x="18" y="101" width="94" height="8" rx="3" fill="#10141b" stroke="#414851" stroke-width=".7">
</rect>
<rect x="20" y="103" width="90" height="4" fill="{{c1.glow}}" rx="2">
</rect>
<rect x="18" y="101" width="94" height="8" fill="{{c1.glow}}" rx="3" opacity=".55" filter="url(#light)">
</rect>
<g transform="translate(4 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#192724">
</rect>
</g>
<g transform="translate(18 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#b8996d">
</rect>
</g>
<g transform="translate(32 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#192724">
</rect>
</g>
<g transform="translate(46 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#b8996d">
</rect>
</g>
<g transform="translate(60 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#192724">
</rect>
</g>
<g transform="translate(74 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#b8996d">
</rect>
</g>
<text x="101" y="151" fill="white" font-size="13" font-family="Consolas,monospace">[1]</text>
</g>
<g transform="translate(314 33)">
<rect x="7" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="14.6" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="22.2" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="29.799999999999997" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="37.4" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="45" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="52.599999999999994" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="60.199999999999996" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="67.8" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="75.39999999999999" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="83" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="90.6" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="98.19999999999999" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="105.8" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="113.39999999999999" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="121" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="-2" y="3" width="134" height="130" rx="5" fill="#03050a" opacity=".85" filter="url(#light)">
</rect>
<rect x="-1" y="2" width="132" height="129" rx="5" fill="#0c1017">
</rect>
<rect x="-1" y="-4" width="132" height="130" rx="5" fill="{{c2.rim}}">
</rect>
<rect x="1" y="-2" width="128" height="125" rx="4" fill="url(#case)">
</rect>
<rect x="2" y="0" width="126" height="121" rx="4" fill="url(#grain)">
</rect>
<circle cx="12" cy="10" r="4" fill="#0e151d" stroke="#657484" stroke-width=".65">
</circle>
<text x="65" y="24" font-family="Consolas,monospace" font-size="13" text-anchor="middle" fill="#b9c4cc" letter-spacing="1.4">MV · 02</text>
<text x="65" y="82" font-family="Consolas,monospace" font-size="54" text-anchor="middle" font-weight="bold" fill="{{c2.glow}}" opacity=".55" filter="url(#light)">30</text>
<text x="65" y="81" font-family="Consolas,monospace" font-size="54" text-anchor="middle" font-weight="bold" fill="{{c2.digit}}">30</text>
<rect x="18" y="101" width="94" height="8" rx="3" fill="#10141b" stroke="#414851" stroke-width=".7">
</rect>
<rect x="20" y="103" width="90" height="4" fill="{{c2.glow}}" rx="2">
</rect>
<rect x="18" y="101" width="94" height="8" fill="{{c2.glow}}" rx="3" opacity=".55" filter="url(#light)">
</rect>
<g transform="translate(4 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#192724">
</rect>
</g>
<g transform="translate(18 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#b8996d">
</rect>
</g>
<g transform="translate(32 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#192724">
</rect>
</g>
<g transform="translate(46 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#b8996d">
</rect>
</g>
<g transform="translate(60 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#192724">
</rect>
</g>
<g transform="translate(74 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#b8996d">
</rect>
</g>
<text x="101" y="151" fill="white" font-size="13" font-family="Consolas,monospace">[2]</text>
</g>
<g transform="translate(458 33)">
<rect x="7" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="14.6" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="22.2" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="29.799999999999997" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="37.4" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="45" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="52.599999999999994" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="60.199999999999996" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="67.8" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="75.39999999999999" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="83" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="90.6" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="98.19999999999999" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="105.8" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="113.39999999999999" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="121" y="-3" width="4.5" height="139" rx="1" fill="url(#metal)">
</rect>
<rect x="-2" y="3" width="134" height="130" rx="5" fill="#03050a" opacity=".85" filter="url(#light)">
</rect>
<rect x="-1" y="2" width="132" height="129" rx="5" fill="#0c1017">
</rect>
<rect x="-1" y="-4" width="132" height="130" rx="5" fill="{{c3.rim}}">
</rect>
<rect x="1" y="-2" width="128" height="125" rx="4" fill="url(#case)">
</rect>
<rect x="2" y="0" width="126" height="121" rx="4" fill="url(#grain)">
</rect>
<circle cx="12" cy="10" r="4" fill="#0e151d" stroke="#657484" stroke-width=".65">
</circle>
<text x="65" y="24" font-family="Consolas,monospace" font-size="13" text-anchor="middle" fill="#b9c4cc" letter-spacing="1.4">MV · 03</text>
<text x="65" y="82" font-family="Consolas,monospace" font-size="54" text-anchor="middle" font-weight="bold" fill="{{c3.glow}}" opacity=".55" filter="url(#light)">18</text>
<text x="65" y="81" font-family="Consolas,monospace" font-size="54" text-anchor="middle" font-weight="bold" fill="{{c3.digit}}">18</text>
<rect x="18" y="101" width="94" height="8" rx="3" fill="#10141b" stroke="#414851" stroke-width=".7">
</rect>
<rect x="20" y="103" width="90" height="4" fill="{{c3.glow}}" rx="2">
</rect>
<rect x="18" y="101" width="94" height="8" fill="{{c3.glow}}" rx="3" opacity=".55" filter="url(#light)">
</rect>
<g transform="translate(4 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#192724">
</rect>
</g>
<g transform="translate(18 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#b8996d">
</rect>
</g>
<g transform="translate(32 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#192724">
</rect>
</g>
<g transform="translate(46 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#b8996d">
</rect>
</g>
<g transform="translate(60 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#192724">
</rect>
</g>
<g transform="translate(74 143)">
<rect width="10" height="6" rx="1" fill="url(#metal)">
</rect>
<rect x="2" width="6" height="6" fill="#b8996d">
</rect>
</g>
<text x="101" y="151" fill="white" font-size="13" font-family="Consolas,monospace">[3]</text>
</g>
<g transform="translate(596 41)">
<rect width="12" height="8" fill="url(#metal)" rx="1">
</rect>
<rect x="3" width="6" height="8" fill="#121922">
</rect>
</g>
<g transform="translate(596 57)">
<rect width="12" height="8" fill="url(#metal)" rx="1">
</rect>
<rect x="3" width="6" height="8" fill="#121922">
</rect>
</g>
<g transform="translate(596 73)">
<rect width="12" height="8" fill="url(#metal)" rx="1">
</rect>
<rect x="3" width="6" height="8" fill="#121922">
</rect>
</g>
<g transform="translate(596 89)">
<rect width="12" height="8" fill="url(#metal)" rx="1">
</rect>
<rect x="3" width="6" height="8" fill="#121922">
</rect>
</g>
<g transform="translate(596 105)">
<rect width="12" height="8" fill="url(#metal)" rx="1">
</rect>
<rect x="3" width="6" height="8" fill="#121922">
</rect>
</g>
<g transform="translate(596 121)">
<rect width="12" height="8" fill="url(#metal)" rx="1">
</rect>
<rect x="3" width="6" height="8" fill="#121922">
</rect>
</g>
<g transform="translate(596 137)">
<rect width="12" height="8" fill="url(#metal)" rx="1">
</rect>
<rect x="3" width="6" height="8" fill="#121922">
</rect>
</g>
<g transform="translate(596 153)">
<rect width="12" height="8" fill="url(#metal)" rx="1">
</rect>
<rect x="3" width="6" height="8" fill="#121922">
</rect>
</g>
</g>
</svg>`
};
