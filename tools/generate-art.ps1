# Grill Theory — deterministic SVG art generator.
# Produces the local food and atmosphere artwork used by the site.

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $root 'assets\images'
New-Item -ItemType Directory -Force -Path $out | Out-Null

function Write-Svg {
  param([string]$Name, [string]$Content)
  $path = Join-Path $out $Name
  [IO.File]::WriteAllText($path, $Content, (New-Object Text.UTF8Encoding($false)))
  Write-Output "wrote $Name"
}

function Get-Defs {
  return @'
<defs>
  <radialGradient id="bg" cx="50%" cy="42%" r="74%">
    <stop offset="0" stop-color="#32251c"/>
    <stop offset="0.42" stop-color="#1b1511"/>
    <stop offset="0.78" stop-color="#100d0b"/>
    <stop offset="1" stop-color="#080706"/>
  </radialGradient>
  <radialGradient id="glow" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="#ff6a2a" stop-opacity="0.42"/>
    <stop offset="0.55" stop-color="#c53e12" stop-opacity="0.16"/>
    <stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="vignette" cx="50%" cy="44%" r="72%">
    <stop offset="0.52" stop-color="#000000" stop-opacity="0"/>
    <stop offset="0.82" stop-color="#000000" stop-opacity="0.34"/>
    <stop offset="1" stop-color="#000000" stop-opacity="0.82"/>
  </radialGradient>
  <radialGradient id="sun" cx="50%" cy="48%" r="52%">
    <stop offset="0" stop-color="#ff7a32" stop-opacity="0.55"/>
    <stop offset="0.55" stop-color="#c84613" stop-opacity="0.28"/>
    <stop offset="1" stop-color="#7d2609" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="bunTop" x1="0.15" y1="0" x2="0.75" y2="1">
    <stop offset="0" stop-color="#efb765"/>
    <stop offset="0.28" stop-color="#d68d3b"/>
    <stop offset="0.62" stop-color="#b3631d"/>
    <stop offset="0.86" stop-color="#89400f"/>
    <stop offset="1" stop-color="#692c08"/>
  </linearGradient>
  <linearGradient id="bunBottom" x1="0" y1="0" x2="0.2" y2="1">
    <stop offset="0" stop-color="#b96a20"/>
    <stop offset="0.45" stop-color="#914b13"/>
    <stop offset="1" stop-color="#5e2808"/>
  </linearGradient>
  <linearGradient id="patty" x1="0.1" y1="0" x2="0.5" y2="1">
    <stop offset="0" stop-color="#713a24"/>
    <stop offset="0.35" stop-color="#4d2417"/>
    <stop offset="0.75" stop-color="#2d120b"/>
    <stop offset="1" stop-color="#1d0a06"/>
  </linearGradient>
  <linearGradient id="pattyChar" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#9a5a35"/>
    <stop offset="1" stop-color="#4b2113"/>
  </linearGradient>
  <linearGradient id="cheese" x1="0" y1="0" x2="0.3" y2="1">
    <stop offset="0" stop-color="#ffd05c"/>
    <stop offset="0.4" stop-color="#f5ad25"/>
    <stop offset="0.78" stop-color="#d97f0d"/>
    <stop offset="1" stop-color="#b45f05"/>
  </linearGradient>
  <linearGradient id="cheesePale" x1="0" y1="0" x2="0.3" y2="1">
    <stop offset="0" stop-color="#fff0b8"/>
    <stop offset="0.5" stop-color="#f2cf72"/>
    <stop offset="1" stop-color="#c89832"/>
  </linearGradient>
  <linearGradient id="cheesePepper" x1="0" y1="0" x2="0.3" y2="1">
    <stop offset="0" stop-color="#ffd27a"/>
    <stop offset="0.45" stop-color="#f39a35"/>
    <stop offset="1" stop-color="#c45012"/>
  </linearGradient>
  <linearGradient id="crispy" x1="0" y1="0" x2="0.25" y2="1">
    <stop offset="0" stop-color="#f6c36d"/>
    <stop offset="0.45" stop-color="#d98c35"/>
    <stop offset="0.8" stop-color="#a85a18"/>
    <stop offset="1" stop-color="#7e3b0d"/>
  </linearGradient>
  <linearGradient id="veggie" x1="0" y1="0" x2="0.3" y2="1">
    <stop offset="0" stop-color="#7e3b36"/>
    <stop offset="0.4" stop-color="#54231f"/>
    <stop offset="0.78" stop-color="#371310"/>
    <stop offset="1" stop-color="#210a08"/>
  </linearGradient>
  <linearGradient id="bacon" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#e58a5e"/>
    <stop offset="0.35" stop-color="#b6472b"/>
    <stop offset="0.72" stop-color="#7d2418"/>
    <stop offset="1" stop-color="#4b100b"/>
  </linearGradient>
  <linearGradient id="tomato" x1="0" y1="0" x2="0.2" y2="1">
    <stop offset="0" stop-color="#ee7058"/>
    <stop offset="0.4" stop-color="#cb3f2d"/>
    <stop offset="1" stop-color="#8f1d15"/>
  </linearGradient>
  <linearGradient id="lettuce" x1="0" y1="0" x2="0.2" y2="1">
    <stop offset="0" stop-color="#9cc35c"/>
    <stop offset="0.4" stop-color="#6d9f3a"/>
    <stop offset="1" stop-color="#3d6420"/>
  </linearGradient>
  <linearGradient id="metal" x1="0" y1="0" x2="0.4" y2="1">
    <stop offset="0" stop-color="#3c3a37"/>
    <stop offset="0.35" stop-color="#201e1c"/>
    <stop offset="0.7" stop-color="#141312"/>
    <stop offset="1" stop-color="#090909"/>
  </linearGradient>
  <linearGradient id="wood" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#6e4a2c"/>
    <stop offset="0.5" stop-color="#c89a68"/>
    <stop offset="1" stop-color="#5d3b22"/>
  </linearGradient>
  <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
    <feGaussianBlur stdDeviation="28"/>
  </filter>
  <filter id="softSmall" x="-40%" y="-40%" width="180%" height="180%">
    <feGaussianBlur stdDeviation="9"/>
  </filter>
  <filter id="steam" x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur stdDeviation="16"/>
  </filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="11" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/>
    <feComponentTransfer><feFuncA type="linear" slope="0.08"/></feComponentTransfer>
  </filter>
  <filter id="bunBump" x="-15%" y="-15%" width="130%" height="130%">
    <feTurbulence type="fractalNoise" baseFrequency="0.03 0.05" numOctaves="4" seed="9" result="noise"/>
    <feDiffuseLighting in="noise" lighting-color="#ffd8a0" surfaceScale="2.4" result="light">
      <feDistantLight azimuth="235" elevation="58"/>
    </feDiffuseLighting>
    <feComposite in="light" in2="SourceGraphic" operator="in" result="lightIn"/>
    <feBlend in="SourceGraphic" in2="lightIn" mode="soft-light"/>
  </filter>
  <filter id="pattyBump" x="-15%" y="-15%" width="130%" height="130%">
    <feTurbulence type="fractalNoise" baseFrequency="0.06 0.11" numOctaves="4" seed="23" result="noise"/>
    <feDiffuseLighting in="noise" lighting-color="#ffae78" surfaceScale="3.6" result="light">
      <feDistantLight azimuth="225" elevation="44"/>
    </feDiffuseLighting>
    <feComposite in="light" in2="SourceGraphic" operator="in" result="lightIn"/>
    <feBlend in="SourceGraphic" in2="lightIn" mode="soft-light"/>
  </filter>
  <filter id="rough" x="-15%" y="-15%" width="130%" height="130%">
    <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="5" result="noise"/>
    <feDisplacementMap in="SourceGraphic" in2="noise" scale="9" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="softShade" x="-40%" y="-40%" width="180%" height="180%">
    <feGaussianBlur stdDeviation="7"/>
  </filter>
  <filter id="foodGrade" x="-10%" y="-10%" width="120%" height="120%">
    <feColorMatrix type="saturate" values="0.82"/>
    <feComponentTransfer>
      <feFuncR type="linear" slope="0.94" intercept="0.02"/>
      <feFuncG type="linear" slope="0.91" intercept="0.015"/>
      <feFuncB type="linear" slope="0.86" intercept="0.01"/>
    </feComponentTransfer>
  </filter>
  <pattern id="halftone" width="6" height="6" patternUnits="userSpaceOnUse">
    <circle cx="1.5" cy="1.5" r="0.9" fill="#000000" opacity="0.55"/>
  </pattern>
</defs>
'@
}

function Get-Particles {
  $items = @(
    @(290, 300, 5, 0.7), @(915, 250, 4, 0.55), @(1010, 620, 6, 0.5),
    @(185, 670, 3, 0.6), @(975, 900, 4, 0.35), @(330, 1150, 3, 0.28),
    @(860, 1200, 5, 0.22), @(115, 880, 2, 0.3), @(1070, 430, 3, 0.35)
  )
  $svg = '<g fill="#ff8a4d">'
  foreach ($item in $items) {
    $svg += "<circle cx='$($item[0])' cy='$($item[1])' r='$($item[2])' opacity='$($item[3])'/>"
  }
  $svg += '</g>'
  return $svg
}

function Get-Smoke {
  return @'
<g fill="none" stroke="#f5d8b8" stroke-linecap="round" filter="url(#steam)">
  <path d="M410 500 C350 400 440 330 390 240 C350 165 420 120 400 60" stroke-width="16" opacity="0.10"/>
  <path d="M620 460 C570 355 660 300 620 205 C590 130 660 95 640 30" stroke-width="12" opacity="0.08"/>
  <path d="M790 520 C860 420 780 350 830 270 C870 205 820 150 850 95" stroke-width="18" opacity="0.07"/>
</g>
'@
}

function Get-TopBun {
  param([int]$Y, [string]$Seed = 'classic')
  $seeds = @(
    @(365, 465, -22), @(438, 410, 16), @(515, 380, -8), @(592, 368, 18),
    @(668, 380, -18), @(742, 412, 12), @(812, 466, 24), @(392, 528, -16),
    @(560, 440, 8), @(690, 448, -12), @(860, 528, -26), @(490, 490, 28),
    @(630, 420, -30), @(760, 500, 6)
  )
  $seedSvg = ''
  foreach ($seed in $seeds) {
    $seedSvg += "<ellipse cx='$($seed[0] + 2)' cy='$($seed[1] + 4)' rx='15' ry='8' transform='rotate($($seed[2]) $($seed[0]) $($seed[1]))' fill='#6b2c09' opacity='0.55'/><ellipse cx='$($seed[0])' cy='$($seed[1])' rx='14' ry='7' transform='rotate($($seed[2]) $($seed[0]) $($seed[1]))' fill='#fff0cf' opacity='0.92'/><ellipse cx='$($seed[0] - 4)' cy='$($seed[1] - 2)' rx='5' ry='2' fill='#ffffff' opacity='0.65'/>"
  }
  return @"
<g>
  <ellipse cx="600" cy="$($Y + 342)" rx="338" ry="34" fill="#000000" opacity="0.52" filter="url(#softShade)"/>
  <clipPath id="bunClip">
    <path d="M250 $($Y + 270) C250 $($Y + 135) 360 $Y 600 $Y C840 $Y 950 $($Y + 135) 950 $($Y + 270) C950 $($Y + 304) 900 $($Y + 322) 828 $($Y + 324) L372 $($Y + 324) C300 $($Y + 322) 250 $($Y + 304) 250 $($Y + 270) Z"/>
  </clipPath>
  <g filter="url(#bunBump)">
    <path d="M250 $($Y + 270) C250 $($Y + 135) 360 $Y 600 $Y C840 $Y 950 $($Y + 135) 950 $($Y + 270) C950 $($Y + 304) 900 $($Y + 322) 828 $($Y + 324) L372 $($Y + 324) C300 $($Y + 322) 250 $($Y + 304) 250 $($Y + 270) Z" fill="url(#bunTop)"/>
  </g>
  <g clip-path="url(#bunClip)">
    <ellipse cx="372" cy="$($Y + 430)" rx="180" ry="90" fill="#f4b564" opacity="0.18" filter="url(#softShade)"/>
    <ellipse cx="860" cy="$($Y + 470)" rx="170" ry="76" fill="#7d3609" opacity="0.28" filter="url(#softShade)"/>
    <ellipse cx="640" cy="$($Y + 340)" rx="240" ry="76" fill="#ffcf88" opacity="0.14" filter="url(#softShade)"/>
    <path d="M292 $($Y + 168) C350 $($Y + 76) 452 $($Y + 42) 556 $($Y + 44)" fill="none" stroke="#ffe3b7" stroke-width="18" stroke-linecap="round" opacity="0.26" filter="url(#softShade)"/>
  </g>
  <path d="M250 $($Y + 256) C255 $($Y + 298) 310 $($Y + 318) 372 $($Y + 322) L828 $($Y + 322) C890 $($Y + 318) 945 $($Y + 298) 950 $($Y + 256) C890 $($Y + 292) 790 $($Y + 304) 600 $($Y + 304) C410 $($Y + 304) 310 $($Y + 292) 250 $($Y + 256) Z" fill="#8f400d" opacity="0.85"/>
  <path d="M250 $($Y + 256) C255 $($Y + 298) 310 $($Y + 318) 372 $($Y + 322) L828 $($Y + 322) C890 $($Y + 318) 945 $($Y + 298) 950 $($Y + 256)" fill="none" stroke="#ffb45c" stroke-width="4" opacity="0.45"/>
  <path d="M262 $($Y + 238) C320 $($Y + 100) 420 $($Y + 58) 520 $($Y + 54)" fill="none" stroke="#ffe1b0" stroke-width="6" stroke-linecap="round" opacity="0.42"/>
  <path d="M770 $($Y + 58) C840 $($Y + 105) 890 $($Y + 165) 910 $($Y + 220)" fill="none" stroke="#ffdca6" stroke-width="5" stroke-linecap="round" opacity="0.2"/>
  $seedSvg
</g>
"@
}

function Get-Cheese {
  param([int]$Y, [string]$Fill = 'url(#cheese)', [string]$Highlight = '#ffe28a')
  return @"
<g>
  <path d="M254 $($Y + 14) Q600 $($Y + 40) 946 $($Y + 14) L946 $($Y + 34) C930 $($Y + 48) 926 $($Y + 70) 910 $($Y + 72) C892 $($Y + 74) 888 $($Y + 44) 870 $($Y + 40) C852 $($Y + 36) 848 $($Y + 68) 830 $($Y + 72) C812 $($Y + 76) 808 $($Y + 44) 790 $($Y + 40) C772 $($Y + 36) 768 $($Y + 68) 750 $($Y + 72) C732 $($Y + 76) 728 $($Y + 44) 710 $($Y + 40) C692 $($Y + 36) 688 $($Y + 68) 670 $($Y + 72) C652 $($Y + 76) 648 $($Y + 44) 630 $($Y + 40) C612 $($Y + 36) 608 $($Y + 68) 590 $($Y + 72) C572 $($Y + 76) 568 $($Y + 44) 550 $($Y + 40) C532 $($Y + 36) 528 $($Y + 68) 510 $($Y + 72) C492 $($Y + 76) 488 $($Y + 44) 470 $($Y + 40) C452 $($Y + 36) 448 $($Y + 68) 430 $($Y + 72) C412 $($Y + 76) 408 $($Y + 44) 390 $($Y + 40) C372 $($Y + 36) 368 $($Y + 68) 350 $($Y + 72) C332 $($Y + 76) 328 $($Y + 44) 310 $($Y + 40) C292 $($Y + 36) 288 $($Y + 68) 270 $($Y + 70) C258 $($Y + 72) 256 $($Y + 52) 254 $($Y + 34) Z" fill="#4a1604" opacity="0.55" filter="url(#softShade)"/>
  <path d="M254 $Y Q600 $($Y + 32) 946 $Y L946 $($Y + 34) C930 $($Y + 48) 926 $($Y + 70) 910 $($Y + 72) C892 $($Y + 74) 888 $($Y + 44) 870 $($Y + 40) C852 $($Y + 36) 848 $($Y + 68) 830 $($Y + 72) C812 $($Y + 76) 808 $($Y + 44) 790 $($Y + 40) C772 $($Y + 36) 768 $($Y + 68) 750 $($Y + 72) C732 $($Y + 76) 728 $($Y + 44) 710 $($Y + 40) C692 $($Y + 36) 688 $($Y + 68) 670 $($Y + 72) C652 $($Y + 76) 648 $($Y + 44) 630 $($Y + 40) C612 $($Y + 36) 608 $($Y + 68) 590 $($Y + 72) C572 $($Y + 76) 568 $($Y + 44) 550 $($Y + 40) C532 $($Y + 36) 528 $($Y + 68) 510 $($Y + 72) C492 $($Y + 76) 488 $($Y + 44) 470 $($Y + 40) C452 $($Y + 36) 448 $($Y + 68) 430 $($Y + 72) C412 $($Y + 76) 408 $($Y + 44) 390 $($Y + 40) C372 $($Y + 36) 368 $($Y + 68) 350 $($Y + 72) C332 $($Y + 76) 328 $($Y + 44) 310 $($Y + 40) C292 $($Y + 36) 288 $($Y + 68) 270 $($Y + 70) C258 $($Y + 72) 256 $($Y + 52) 254 $($Y + 34) Z" fill="$Fill"/>
  <path d="M282 $($Y + 16) Q600 $($Y + 46) 918 $($Y + 14)" fill="none" stroke="$Highlight" stroke-width="10" stroke-linecap="round" opacity="0.55"/>
  <path d="M288 $($Y + 30) Q600 $($Y + 60) 910 $($Y + 30)" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.2"/>
  <path d="M330 $($Y + 50) C326 $($Y + 90) 338 $($Y + 108) 348 $($Y + 100)" fill="none" stroke="#8e4104" stroke-width="5" stroke-linecap="round" opacity="0.3"/>
  <path d="M610 $($Y + 62) C604 $($Y + 104) 618 $($Y + 124) 628 $($Y + 114)" fill="none" stroke="#8e4104" stroke-width="5" stroke-linecap="round" opacity="0.28"/>
  <path d="M600 $($Y + 52) C596 $($Y + 86) 604 $($Y + 108) 614 $($Y + 102)" fill="none" stroke="#fff0b0" stroke-width="3" stroke-linecap="round" opacity="0.35"/>
</g>
"@
}

function Get-SauceDrips {
  param([int]$Y, [string]$Color = '#b85a0b')
  return @"
<g>
  <g fill="$Color">
    <path d="M300 $($Y + 4) C288 $($Y + 26) 288 $($Y + 58) 300 $($Y + 60) C314 $($Y + 62) 316 $($Y + 28) 310 $($Y + 4) Z"/>
    <path d="M468 $($Y + 2) C454 $($Y + 20) 452 $($Y + 48) 466 $($Y + 52) C482 $($Y + 56) 486 $($Y + 24) 478 $($Y + 2) Z"/>
    <path d="M628 $($Y + 8) C616 $($Y + 32) 616 $($Y + 68) 632 $($Y + 70) C648 $($Y + 72) 650 $($Y + 34) 642 $($Y + 8) Z"/>
    <path d="M806 $($Y + 2) C794 $($Y + 24) 794 $($Y + 54) 808 $($Y + 56) C822 $($Y + 58) 824 $($Y + 26) 818 $($Y + 2) Z"/>
    <path d="M920 $($Y + 10) C908 $($Y + 30) 908 $($Y + 56) 920 $($Y + 58) C934 $($Y + 60) 936 $($Y + 32) 930 $($Y + 10) Z"/>
  </g>
  <g fill="#ffbd6a" opacity="0.35">
    <ellipse cx="303" cy="$($Y + 26)" rx="3" ry="10"/>
    <ellipse cx="470" cy="$($Y + 22)" rx="3" ry="8"/>
    <ellipse cx="631" cy="$($Y + 28)" rx="3" ry="12"/>
    <ellipse cx="809" cy="$($Y + 24)" rx="3" ry="9"/>
    <ellipse cx="923" cy="$($Y + 28)" rx="3" ry="8"/>
  </g>
</g>
"@
}

function Get-Patty {
  param([int]$Y, [string]$Fill = 'url(#patty)', [int]$Seed = 3)
  $rand = [System.Random]::new($Seed)
  $texture = ''
  for ($i = 0; $i -lt 26; $i++) {
    $x = $rand.Next(292, 910)
    $y = $Y + $rand.Next(18, 100)
    $rx = $rand.Next(3, 12)
    $ry = $rand.Next(2, 5)
    $opacity = 0.12 + $rand.NextDouble() * 0.28
    $texture += "<ellipse cx='$x' cy='$y' rx='$rx' ry='$ry' fill='#120503' opacity='$([math]::Round($opacity, 2))'/>"
  }
  $glow = ''
  for ($i = 0; $i -lt 8; $i++) {
    $x = $rand.Next(320, 880)
    $y = $Y + $rand.Next(14, 60)
    $glow += "<ellipse cx='$x' cy='$y' rx='$($rand.Next(8,22))' ry='$($rand.Next(3,6))' fill='#c47a4a' opacity='$([math]::Round(0.08 + $rand.NextDouble() * 0.12, 2))'/>"
  }
  return @"
<g>
  <ellipse cx="600" cy="$($Y + 138)" rx="366" ry="36" fill="#000000" opacity="0.52" filter="url(#softShade)"/>
  <g filter="url(#pattyBump)">
    <path d="M238 $($Y + 46) C296 $($Y + 8) 354 $($Y + 52) 414 $($Y + 28) C474 $($Y + 4) 534 $($Y + 52) 594 $($Y + 28) C654 $($Y + 4) 714 $($Y + 52) 774 $($Y + 28) C834 $($Y + 4) 896 $($Y + 48) 962 $($Y + 32) L976 $($Y + 74) C960 $($Y + 112) 918 $($Y + 128) 868 $($Y + 122) C818 $($Y + 116) 778 $($Y + 130) 728 $($Y + 126) C678 $($Y + 122) 638 $($Y + 132) 588 $($Y + 126) C538 $($Y + 120) 498 $($Y + 130) 448 $($Y + 124) C398 $($Y + 118) 358 $($Y + 128) 312 $($Y + 120) C266 $($Y + 112) 230 $($Y + 92) 226 $($Y + 70) C226 $($Y + 58) 230 $($Y + 52) 238 $($Y + 46) Z" fill="$Fill"/>
  </g>
  <path d="M250 $($Y + 40) C310 $($Y + 56) 370 $($Y + 18) 430 $($Y + 34) C500 $($Y + 52) 560 $($Y + 16) 620 $($Y + 34) C690 $($Y + 54) 760 $($Y + 18) 830 $($Y + 34) C880 $($Y + 46) 920 $($Y + 32) 958 $($Y + 40)" fill="none" stroke="#e0996a" stroke-width="5" stroke-linecap="round" opacity="0.3"/>
  <path d="M252 $($Y + 62) C320 $($Y + 80) 380 $($Y + 48) 450 $($Y + 62) C520 $($Y + 76) 580 $($Y + 46) 650 $($Y + 60) C720 $($Y + 74) 790 $($Y + 48) 900 $($Y + 62)" fill="none" stroke="#1a0703" stroke-width="9" stroke-linecap="round" opacity="0.28"/>
  <g fill="#ffb37a" opacity="0.18">
    <ellipse cx="360" cy="$($Y + 46)" rx="54" ry="6"/>
    <ellipse cx="670" cy="$($Y + 50)" rx="64" ry="6"/>
    <ellipse cx="840" cy="$($Y + 44)" rx="36" ry="4"/>
  </g>
  $glow
  $texture
</g>
"@
}

function Get-ChickenPatty {
  param([int]$Y)
  $rand = [System.Random]::new(21)
  $crumbs = ''
  for ($i = 0; $i -lt 46; $i++) {
    $x = $rand.Next(270, 930)
    $y = $Y + $rand.Next(16, 108)
    $r = $rand.Next(2, 7)
    $color = @('#f8d18a', '#c57c2c', '#8e4c16', '#ffdfa4')[$rand.Next(0, 4)]
    $crumbs += "<circle cx='$x' cy='$y' r='$r' fill='$color' opacity='$([math]::Round(0.22 + $rand.NextDouble() * 0.5, 2))'/>"
  }
  $bumps = ''
  for ($i = 0; $i -lt 11; $i++) {
    $x = 300 + $i * 60
    $bumps += "<path d='M$x $($Y + 30) q 18 -20 36 0' fill='none' stroke='#5f2b0a' stroke-width='3' opacity='0.25'/>"
  }
  return @"
<g>
  <ellipse cx="600" cy="$($Y + 140)" rx="366" ry="36" fill="#000000" opacity="0.5" filter="url(#softShade)"/>
  <g filter="url(#pattyBump)">
    <path d="M238 $($Y + 44) L268 $($Y + 16) L314 $($Y + 34) L354 $($Y + 2) L402 $($Y + 28) L452 $($Y + 6) L498 $($Y + 32) L548 $($Y + 4) L598 $($Y + 30) L648 $($Y + 2) L700 $($Y + 30) L750 $($Y + 4) L800 $($Y + 30) L850 $($Y + 8) L900 $($Y + 34) L958 $($Y + 24) L974 $($Y + 76) C956 $($Y + 114) 912 $($Y + 126) 862 $($Y + 120) C812 $($Y + 114) 772 $($Y + 130) 722 $($Y + 124) C672 $($Y + 118) 632 $($Y + 132) 582 $($Y + 126) C532 $($Y + 120) 492 $($Y + 132) 442 $($Y + 124) C392 $($Y + 116) 352 $($Y + 128) 306 $($Y + 118) C260 $($Y + 108) 230 $($Y + 86) 228 $($Y + 66) Z" fill="url(#crispy)"/>
  </g>
  <path d="M250 $($Y + 42) C330 $($Y + 62) 390 $($Y + 18) 460 $($Y + 38) C530 $($Y + 58) 600 $($Y + 14) 670 $($Y + 34) C740 $($Y + 54) 820 $($Y + 18) 950 $($Y + 42)" fill="none" stroke="#ffe0a0" stroke-width="7" stroke-linecap="round" opacity="0.4"/>
  <path d="M238 $($Y + 44) L268 $($Y + 16) L314 $($Y + 34) L354 $($Y + 2) L402 $($Y + 28) L452 $($Y + 6) L498 $($Y + 32) L548 $($Y + 4) L598 $($Y + 30) L648 $($Y + 2) L700 $($Y + 30) L750 $($Y + 4) L800 $($Y + 30) L850 $($Y + 8) L900 $($Y + 34) L958 $($Y + 24)" fill="none" stroke="#ffd18a" stroke-width="4" opacity="0.35"/>
  $bumps
  $crumbs
</g>
"@
}

function Get-VeggiePatty {
  param([int]$Y)
  $rand = [System.Random]::new(33)
  $flecks = ''
  for ($i = 0; $i -lt 42; $i++) {
    $x = $rand.Next(280, 930)
    $y = $Y + $rand.Next(18, 100)
    $r = $rand.Next(2, 7)
    $color = @('#c88275', '#7e3b3b', '#e0a080', '#4b1918', '#a94b4b')[$rand.Next(0, 5)]
    $flecks += "<circle cx='$x' cy='$y' r='$r' fill='$color' opacity='$([math]::Round(0.2 + $rand.NextDouble() * 0.45, 2))'/>"
  }
  return @"
<g>
  <ellipse cx="600" cy="$($Y + 138)" rx="366" ry="36" fill="#000000" opacity="0.5" filter="url(#softShade)"/>
  <g filter="url(#pattyBump)">
    <path d="M238 $($Y + 44) C296 $($Y + 6) 354 $($Y + 52) 414 $($Y + 26) C474 $($Y + 2) 534 $($Y + 52) 594 $($Y + 26) C654 $($Y + 2) 714 $($Y + 52) 774 $($Y + 26) C834 $($Y + 2) 896 $($Y + 48) 962 $($Y + 30) L976 $($Y + 76) C960 $($Y + 114) 918 $($Y + 130) 868 $($Y + 122) C818 $($Y + 114) 778 $($Y + 132) 728 $($Y + 126) C678 $($Y + 120) 638 $($Y + 132) 588 $($Y + 126) C538 $($Y + 120) 498 $($Y + 132) 448 $($Y + 124) C398 $($Y + 116) 358 $($Y + 128) 312 $($Y + 120) C266 $($Y + 112) 230 $($Y + 92) 226 $($Y + 70) C226 $($Y + 58) 230 $($Y + 52) 238 $($Y + 44) Z" fill="url(#veggie)"/>
  </g>
  <path d="M270 $($Y + 32) C340 $($Y + 54) 400 $($Y + 12) 470 $($Y + 30) C540 $($Y + 48) 600 $($Y + 8) 670 $($Y + 28) C740 $($Y + 48) 810 $($Y + 14) 936 $($Y + 34)" fill="none" stroke="#c98a7c" stroke-width="5" stroke-linecap="round" opacity="0.3"/>
  <path d="M238 $($Y + 44) C296 $($Y + 6) 354 $($Y + 52) 414 $($Y + 26) C474 $($Y + 2) 534 $($Y + 52) 594 $($Y + 26) C654 $($Y + 2) 714 $($Y + 52) 774 $($Y + 26) C834 $($Y + 2) 896 $($Y + 48) 962 $($Y + 30)" fill="none" stroke="#d9a08f" stroke-width="3" opacity="0.28"/>
  $flecks
</g>
"@
}

function Get-Lettuce {
  param([int]$Y)
  return @"
<g>
  <path d="M240 $($Y + 28) C280 $($Y - 12) 322 $($Y + 24) 360 $($Y - 8) C400 $($Y - 44) 440 $($Y + 18) 482 $($Y - 12) C524 $($Y - 44) 564 $($Y + 22) 606 $($Y - 6) C650 $($Y - 38) 692 $($Y + 20) 736 $($Y - 10) C778 $($Y - 42) 820 $($Y + 18) 862 $($Y - 6) C902 $($Y - 30) 940 $($Y + 16) 966 $($Y + 14) L970 $($Y + 64) C930 $($Y + 90) 890 $($Y + 58) 848 $($Y + 84) C806 $($Y + 108) 764 $($Y + 64) 722 $($Y + 88) C680 $($Y + 110) 638 $($Y + 64) 596 $($Y + 88) C554 $($Y + 110) 512 $($Y + 64) 470 $($Y + 88) C428 $($Y + 110) 386 $($Y + 66) 344 $($Y + 90) C302 $($Y + 112) 264 $($Y + 72) 230 $($Y + 82) Z" fill="#1a2a0c" opacity="0.5" filter="url(#softShade)"/>
  <g filter="url(#rough)">
    <path d="M238 $($Y + 22) C270 $($Y - 18) 312 $($Y + 18) 348 $($Y - 14) C386 $($Y - 48) 428 $($Y + 12) 468 $($Y - 18) C510 $($Y - 48) 548 $($Y + 16) 590 $($Y - 12) C634 $($Y - 42) 674 $($Y + 14) 718 $($Y - 16) C760 $($Y - 46) 804 $($Y + 10) 846 $($Y - 14) C888 $($Y - 38) 926 $($Y + 12) 962 $($Y + 8) L966 $($Y + 54) C930 $($Y + 78) 892 $($Y + 50) 850 $($Y + 74) C808 $($Y + 98) 770 $($Y + 54) 728 $($Y + 78) C686 $($Y + 100) 646 $($Y + 54) 604 $($Y + 78) C562 $($Y + 100) 522 $($Y + 54) 480 $($Y + 78) C438 $($Y + 100) 398 $($Y + 56) 356 $($Y + 80) C314 $($Y + 102) 276 $($Y + 62) 238 $($Y + 72) Z" fill="url(#lettuce)"/>
  </g>
  <path d="M262 $($Y + 16) C300 $($Y - 8) 342 $($Y + 26) 382 $($Y - 2) C422 $($Y - 30) 462 $($Y + 20) 504 $($Y - 6) C548 $($Y - 32) 588 $($Y + 24) 632 $($Y - 4) C676 $($Y - 32) 720 $($Y + 22) 764 $($Y - 4) C808 $($Y - 30) 852 $($Y + 20) 900 $($Y - 2) C926 $($Y + 8) 946 $($Y + 4) 952 $($Y + 12)" fill="none" stroke="#c6e38e" stroke-width="7" stroke-linecap="round" opacity="0.4"/>
  <g fill="none" stroke="#2f5017" stroke-width="4" stroke-linecap="round" opacity="0.32">
    <path d="M320 $($Y + 40) C360 $($Y + 62) 398 $($Y + 34) 440 $($Y + 54)"/>
    <path d="M550 $($Y + 24) C590 $($Y + 50) 630 $($Y + 22) 670 $($Y + 42)"/>
    <path d="M760 $($Y + 30) C798 $($Y + 54) 830 $($Y + 30) 872 $($Y + 46)"/>
  </g>
</g>
"@
}

function Get-Tomato {
  param([int]$Y)
  return @"
<g>
  <ellipse cx="368" cy="$($Y + 18)" rx="150" ry="30" fill="#3b0906" opacity="0.5" filter="url(#softShade)"/>
  <ellipse cx="368" cy="$($Y + 8)" rx="148" ry="30" fill="#7d150f"/>
  <ellipse cx="368" cy="$($Y + 1)" rx="132" ry="24" fill="url(#tomato)"/>
  <ellipse cx="368" cy="$($Y - 4)" rx="104" ry="15" fill="none" stroke="#f58a72" stroke-width="3" opacity="0.55"/>
  <ellipse cx="368" cy="$($Y - 4)" rx="70" ry="9" fill="none" stroke="#7d150f" stroke-width="2" opacity="0.45"/>
  <g fill="#ffd1a8" opacity="0.55">
    <ellipse cx="330" cy="$($Y + 2)" rx="4" ry="2"/><ellipse cx="346" cy="$($Y + 8)" rx="4" ry="2"/>
    <ellipse cx="398" cy="$($Y + 2)" rx="4" ry="2"/><ellipse cx="412" cy="$($Y + 8)" rx="4" ry="2"/>
  </g>
  <ellipse cx="700" cy="$($Y + 22)" rx="156" ry="30" fill="#3b0906" opacity="0.5" filter="url(#softShade)"/>
  <ellipse cx="700" cy="$($Y + 14)" rx="154" ry="30" fill="#7d150f"/>
  <ellipse cx="700" cy="$($Y + 7)" rx="136" ry="24" fill="url(#tomato)"/>
  <ellipse cx="700" cy="$($Y + 2)" rx="106" ry="14" fill="none" stroke="#f58a72" stroke-width="3" opacity="0.45"/>
  <ellipse cx="700" cy="$($Y + 2)" rx="66" ry="8" fill="none" stroke="#7d150f" stroke-width="2" opacity="0.4"/>
</g>
"@
}

function Get-Onion {
  param([int]$Y)
  return @"
<g fill="none" stroke-linecap="round">
  <path d="M300 $($Y + 8) C350 $($Y - 16) 410 $($Y + 18) 470 $($Y - 4) C530 $($Y - 26) 586 $($Y + 12) 646 $($Y - 6)" stroke="#8a5478" stroke-width="17" opacity="0.82"/>
  <path d="M300 $($Y + 8) C350 $($Y - 16) 410 $($Y + 18) 470 $($Y - 4) C530 $($Y - 26) 586 $($Y + 12) 646 $($Y - 6)" stroke="#c493b1" stroke-width="8" opacity="0.65"/>
  <path d="M670 $($Y + 12) C730 $($Y - 12) 790 $($Y + 18) 850 $($Y - 4) C890 $($Y - 18) 930 $($Y + 4) 962 $($Y + 4)" stroke="#8a5478" stroke-width="15" opacity="0.7"/>
  <path d="M670 $($Y + 12) C730 $($Y - 12) 790 $($Y + 18) 850 $($Y - 4) C890 $($Y - 18) 930 $($Y + 4) 962 $($Y + 4)" stroke="#d3a6c0" stroke-width="6" opacity="0.55"/>
</g>
"@
}

function Get-Pickles {
  param([int]$Y)
  return @"
<g>
  <path d="M338 $($Y + 8) C390 $($Y - 12) 446 $($Y + 12) 500 $($Y + 2)" fill="none" stroke="#4e7625" stroke-width="24" stroke-linecap="round"/>
  <path d="M344 $($Y + 8) C390 $($Y - 6) 442 $($Y + 12) 494 $($Y + 4)" fill="none" stroke="#7ba33d" stroke-width="12" stroke-linecap="round"/>
  <path d="M714 $($Y + 14) C764 $($Y - 6) 822 $($Y + 16) 876 $($Y + 4)" fill="none" stroke="#4e7625" stroke-width="22" stroke-linecap="round"/>
  <path d="M720 $($Y + 14) C764 $($Y) 818 $($Y + 16) 870 $($Y + 6)" fill="none" stroke="#86ad47" stroke-width="10" stroke-linecap="round"/>
  <g fill="#b4cf72" opacity="0.55">
    <circle cx="380" cy="$($Y + 2)" r="3"/><circle cx="418" cy="$($Y + 8)" r="3"/><circle cx="458" cy="$($Y + 2)" r="3"/>
    <circle cx="760" cy="$($Y + 8)" r="3"/><circle cx="806" cy="$($Y + 12)" r="3"/><circle cx="846" cy="$($Y + 6)" r="3"/>
  </g>
</g>
"@
}

function Get-Bacon {
  param([int]$Y)
  return @"
<g fill="none" stroke-linecap="round">
  <path d="M280 $($Y + 6) C340 $($Y - 22) 400 $($Y + 22) 460 $($Y - 4) C520 $($Y - 30) 580 $($Y + 16) 640 $($Y - 8) C700 $($Y - 32) 760 $($Y + 16) 820 $($Y - 6) C870 $($Y - 24) 914 $($Y + 4) 946 $($Y - 2)" stroke="#5b160e" stroke-width="34"/>
  <path d="M280 $($Y + 6) C340 $($Y - 22) 400 $($Y + 22) 460 $($Y - 4) C520 $($Y - 30) 580 $($Y + 16) 640 $($Y - 8) C700 $($Y - 32) 760 $($Y + 16) 820 $($Y - 6) C870 $($Y - 24) 914 $($Y + 4) 946 $($Y - 2)" stroke="url(#bacon)" stroke-width="24"/>
  <path d="M280 $($Y + 6) C340 $($Y - 22) 400 $($Y + 22) 460 $($Y - 4) C520 $($Y - 30) 580 $($Y + 16) 640 $($Y - 8) C700 $($Y - 32) 760 $($Y + 16) 820 $($Y - 6) C870 $($Y - 24) 914 $($Y + 4) 946 $($Y - 2)" stroke="#f2ad83" stroke-width="4" opacity="0.55"/>
</g>
"@
}

function Get-Mushrooms {
  param([int]$Y)
  return @"
<g>
  <g fill="#6f4526" opacity="0.95">
    <path d="M300 $($Y + 6) C300 $($Y - 18) 340 $($Y - 26) 356 $($Y - 8) L356 $($Y + 16) L322 $($Y + 16) Z"/>
    <path d="M420 $($Y + 2) C420 $($Y - 22) 462 $($Y - 30) 478 $($Y - 10) L478 $($Y + 14) L440 $($Y + 14) Z"/>
    <path d="M550 $($Y + 8) C550 $($Y - 16) 592 $($Y - 24) 608 $($Y - 4) L608 $($Y + 18) L570 $($Y + 18) Z"/>
    <path d="M680 $($Y + 2) C680 $($Y - 22) 722 $($Y - 30) 738 $($Y - 10) L738 $($Y + 14) L700 $($Y + 14) Z"/>
    <path d="M800 $($Y + 8) C800 $($Y - 16) 842 $($Y - 24) 858 $($Y - 4) L858 $($Y + 18) L820 $($Y + 18) Z"/>
  </g>
  <g fill="#b58355" opacity="0.7">
    <ellipse cx="328" cy="$($Y - 8)" rx="24" ry="8"/>
    <ellipse cx="448" cy="$($Y - 12)" rx="26" ry="8"/>
    <ellipse cx="578" cy="$($Y - 6)" rx="24" ry="8"/>
    <ellipse cx="708" cy="$($Y - 12)" rx="26" ry="8"/>
    <ellipse cx="828" cy="$($Y - 6)" rx="24" ry="8"/>
  </g>
</g>
"@
}

function Get-Jalapeno {
  param([int]$Y)
  return @"
<g>
  <g fill="none" stroke="#4f7b22" stroke-width="12">
    <ellipse cx="376" cy="$($Y + 4)" rx="38" ry="19" transform="rotate(-12 376 $($Y + 4))"/>
    <ellipse cx="486" cy="$($Y + 12)" rx="34" ry="17" transform="rotate(9 486 $($Y + 12))"/>
    <ellipse cx="742" cy="$($Y + 4)" rx="36" ry="18" transform="rotate(14 742 $($Y + 4))"/>
    <ellipse cx="850" cy="$($Y + 10)" rx="32" ry="16" transform="rotate(-8 850 $($Y + 10))"/>
  </g>
  <g fill="none" stroke="#8fbd4c" stroke-width="5">
    <ellipse cx="376" cy="$($Y + 4)" rx="30" ry="13" transform="rotate(-12 376 $($Y + 4))"/>
    <ellipse cx="486" cy="$($Y + 12)" rx="26" ry="12" transform="rotate(9 486 $($Y + 12))"/>
    <ellipse cx="742" cy="$($Y + 4)" rx="28" ry="13" transform="rotate(14 742 $($Y + 4))"/>
    <ellipse cx="850" cy="$($Y + 10)" rx="25" ry="11" transform="rotate(-8 850 $($Y + 10))"/>
  </g>
  <g fill="#f5e7b0" opacity="0.8">
    <circle cx="368" cy="$($Y + 4)" r="3"/><circle cx="386" cy="$($Y + 2)" r="3"/>
    <circle cx="736" cy="$($Y + 4)" r="3"/><circle cx="752" cy="$($Y + 6)" r="3"/>
  </g>
</g>
"@
}

function Get-Avocado {
  param([int]$Y)
  return @"
<g>
  <g fill="#5f8c37">
    <path d="M320 $($Y + 10) C350 $($Y - 24) 406 $($Y - 24) 430 $($Y + 12) C400 $($Y + 2) 350 $($Y + 2) 320 $($Y + 10) Z"/>
    <path d="M470 $($Y + 4) C500 $($Y - 30) 556 $($Y - 30) 580 $($Y + 6) C550 $($Y - 4) 500 $($Y - 4) 470 $($Y + 4) Z"/>
    <path d="M690 $($Y + 12) C720 $($Y - 22) 776 $($Y - 22) 800 $($Y + 14) C770 $($Y + 4) 720 $($Y + 4) 690 $($Y + 12) Z"/>
  </g>
  <g fill="#a8c76a" opacity="0.7">
    <ellipse cx="374" cy="$($Y - 4)" rx="32" ry="11"/>
    <ellipse cx="524" cy="$($Y - 8)" rx="32" ry="11"/>
    <ellipse cx="744" cy="$($Y - 2)" rx="32" ry="11"/>
  </g>
</g>
"@
}

function Get-Halloumi {
  param([int]$Y)
  return @"
<g>
  <rect x="292" y="$($Y - 12)" width="250" height="42" rx="16" fill="#f2e0b0" transform="rotate(-4 417 $($Y + 8))"/>
  <rect x="640" y="$($Y - 4)" width="250" height="42" rx="16" fill="#f2e0b0" transform="rotate(5 765 $($Y + 16))"/>
  <g stroke="#b98b42" stroke-width="4" opacity="0.55">
    <path d="M330 $($Y - 2) L430 $($Y - 8)"/><path d="M350 $($Y + 12) L470 $($Y + 6)"/>
    <path d="M680 $($Y + 8) L800 $($Y + 2)"/><path d="M700 $($Y + 22) L840 $($Y + 16)"/>
  </g>
</g>
"@
}

function Get-CrispyOnion {
  param([int]$Y)
  $rand = [System.Random]::new(45)
  $rings = ''
  for ($i = 0; $i -lt 14; $i++) {
    $x = $rand.Next(300, 900)
    $y = $Y + $rand.Next(-6, 24)
    $r = $rand.Next(16, 38)
    $rings += "<circle cx='$x' cy='$y' r='$r' fill='none' stroke='#d99a43' stroke-width='$($rand.Next(4,8))' opacity='$([math]::Round(0.45 + $rand.NextDouble() * 0.4, 2))'/>"
  }
  return "<g>$rings</g>"
}

function Get-Parmesan {
  param([int]$Y)
  return @"
<g fill="#fff1c9" opacity="0.8">
  <path d="M340 $($Y - 4) q 22 -16 54 -8 q -12 12 -54 8 Z"/>
  <path d="M492 $($Y + 8) q 26 -14 62 -4 q -16 12 -62 4 Z"/>
  <path d="M684 $($Y - 2) q 18 -14 48 -6 q -12 10 -48 6 Z"/>
  <path d="M798 $($Y + 12) q 22 -12 56 -2 q -14 10 -56 2 Z"/>
</g>
"@
}

function Get-Arugula {
  param([int]$Y)
  return @"
<g fill="#3e6a25">
  <path d="M310 $($Y + 4) C318 $($Y - 28) 350 $($Y - 30) 356 $($Y - 2) C346 $($Y + 16) 324 $($Y + 18) 310 $($Y + 4) Z"/>
  <path d="M460 $($Y - 4) C470 $($Y - 36) 502 $($Y - 38) 508 $($Y - 10) C498 $($Y + 8) 476 $($Y + 10) 460 $($Y - 4) Z"/>
  <path d="M770 $($Y + 6) C780 $($Y - 26) 812 $($Y - 28) 818 $($Y + 0) C808 $($Y + 18) 786 $($Y + 20) 770 $($Y + 6) Z"/>
</g>
"@
}

function Get-BottomBun {
  param([int]$Y)
  $rand = [System.Random]::new($Y)
  $crumbs = ''
  for ($i = 0; $i -lt 16; $i++) {
    $x = 340 + $rand.Next(0, 520)
    $y = $Y + 50 + $rand.Next(0, 80)
    $crumbs += "<circle cx='$x' cy='$y' r='$($rand.Next(1,4))' fill='#5b2a0a' opacity='$([math]::Round(0.2 + $rand.NextDouble() * 0.25, 2))'/>"
  }
  return @"
<g>
  <ellipse cx="600" cy="$($Y + 154)" rx="342" ry="30" fill="#000000" opacity="0.55" filter="url(#softShade)"/>
  <g filter="url(#bunBump)">
    <path d="M300 $($Y + 44) C360 $($Y + 10) 840 $($Y + 10) 900 $($Y + 44) C928 $($Y + 72) 912 $($Y + 126) 858 $($Y + 142) L342 $($Y + 142) C288 $($Y + 126) 272 $($Y + 72) 300 $($Y + 44) Z" fill="url(#bunBottom)"/>
  </g>
  <path d="M322 $($Y + 54) C390 $($Y + 34) 810 $($Y + 34) 878 $($Y + 54)" fill="none" stroke="#f2b96e" stroke-width="8" stroke-linecap="round" opacity="0.45"/>
  <path d="M310 $($Y + 112) C390 $($Y + 134) 810 $($Y + 134) 890 $($Y + 112)" fill="none" stroke="#4f2109" stroke-width="8" stroke-linecap="round" opacity="0.35"/>
  <path d="M304 $($Y + 44) C370 $($Y + 16) 830 $($Y + 16) 896 $($Y + 44)" fill="none" stroke="#ffce8c" stroke-width="3" opacity="0.35"/>
  $crumbs
</g>
"@
}

function Get-Toothpick {
  param([int]$X, [int]$Y)
  return @"
<g transform="translate($X $Y) rotate(7)">
  <line x1="0" y1="0" x2="0" y2="168" stroke="#d6ad78" stroke-width="10" stroke-linecap="round"/>
  <line x1="-2" y1="0" x2="-2" y2="168" stroke="#f5d6aa" stroke-width="3" stroke-linecap="round" opacity="0.5"/>
  <path d="M5 -4 L132 28 L5 78 Z" fill="#ff5a1f"/>
  <path d="M28 20 L98 38" stroke="#7d2108" stroke-width="6" stroke-linecap="round" opacity="0.35"/>
  <circle cx="18" cy="14" r="3" fill="#ffd9c2" opacity="0.9"/>
</g>
"@
}

function Get-TableGarnish {
  $rand = [System.Random]::new(77)
  $items = ''
  for ($i = 0; $i -lt 18; $i++) {
    $x = $rand.Next(170, 1030)
    $y = $rand.Next(1235, 1370)
    if ($x -gt 380 -and $x -lt 820 -and $y -lt 1300) { continue }
    $r = $rand.Next(2, 7)
    $items += "<circle cx='$x' cy='$y' r='$r' fill='#d8b174' opacity='$([math]::Round(0.24 + $rand.NextDouble() * 0.35, 2))'/>"
  }
  return @"
<g>
  <ellipse cx="600" cy="1215" rx="360" ry="66" fill="#000000" opacity="0.72" filter="url(#soft)"/>
  <ellipse cx="600" cy="1195" rx="290" ry="40" fill="#000000" opacity="0.5" filter="url(#softSmall)"/>
  <path d="M250 1198 Q600 1160 950 1198" fill="none" stroke="#ff8a4d" stroke-width="2" opacity="0.14"/>
  $items
</g>
"@
}

function New-BurgerSvg {
  param(
    [string]$Name,
    [string]$Title,
    [int]$PattyCount = 2,
    [switch]$Bacon,
    [switch]$Mushrooms,
    [switch]$Jalapeno,
    [switch]$Avocado,
    [switch]$Halloumi,
    [switch]$CrispyOnion,
    [switch]$Parmesan,
    [switch]$Arugula,
    [switch]$Chicken,
    [switch]$Veggie,
    [switch]$Hero,
    [string]$CheeseFill = 'url(#cheese)',
    [string]$CheeseHighlight = '#ffe28a',
    [int]$Seed = 3
  )

  $topY = if ($Hero) { 240 } elseif ($PattyCount -ge 2) { 300 } else { 350 }
  $cheese1Y = $topY + 288
  $patty1Y = $topY + 318
  $lastPattyY = $patty1Y
  $layers = ''

  $cheese2Y = $patty1Y + 138
  $patty2Y = $patty1Y + 172
  $cheese3Y = $patty2Y + 138
  $patty3Y = $patty2Y + 172

  if ($PattyCount -ge 2) { $lastPattyY = $patty2Y }
  if ($PattyCount -ge 3) { $lastPattyY = $patty3Y }

  $saladY = $lastPattyY + 150
  $tomatoY = $saladY + 64
  $onionY = $saladY + 110
  $bottomY = $saladY + 138

  $layers += Get-Cheese -Y $cheese1Y -Fill $CheeseFill -Highlight $CheeseHighlight
  if ($Chicken) { $layers += Get-ChickenPatty -Y $patty1Y }
  elseif ($Veggie) { $layers += Get-VeggiePatty -Y $patty1Y }
  else { $layers += Get-Patty -Y $patty1Y -Seed $Seed }
  $layers += Get-SauceDrips -Y ($patty1Y + 104)

  if ($PattyCount -ge 2) {
    $layers += Get-Cheese -Y $cheese2Y -Fill $CheeseFill -Highlight $CheeseHighlight
    $layers += Get-Patty -Y $patty2Y -Seed ($Seed + 7)
    $layers += Get-SauceDrips -Y ($patty2Y + 104)
  }
  if ($PattyCount -ge 3) {
    $layers += Get-Cheese -Y $cheese3Y -Fill $CheeseFill -Highlight $CheeseHighlight
    $layers += Get-Patty -Y $patty3Y -Seed ($Seed + 13)
    $layers += Get-SauceDrips -Y ($patty3Y + 104)
  }

  $layers += Get-Lettuce -Y $saladY

  if ($Bacon) { $layers += Get-Bacon -Y ($saladY + 30) }
  if ($Mushrooms) { $layers += Get-Mushrooms -Y ($saladY + 34) }
  if ($Jalapeno) { $layers += Get-Jalapeno -Y ($saladY + 40) }
  if ($Halloumi) { $layers += Get-Halloumi -Y ($saladY + 42) }
  if ($Avocado) { $layers += Get-Avocado -Y ($saladY + 54) }
  if ($CrispyOnion) { $layers += Get-CrispyOnion -Y ($saladY + 40) }
  if ($Parmesan) { $layers += Get-Parmesan -Y ($saladY + 50) }
  if ($Arugula) { $layers += Get-Arugula -Y ($saladY + 54) }

  $layers += Get-Tomato -Y $tomatoY
  $layers += Get-Onion -Y $onionY
  $layers += Get-Pickles -Y ($onionY + 18)
  $layers += Get-BottomBun -Y $bottomY

  $heroExtras = ''
  if ($Hero) {
    $heroExtras = @'
<g opacity="0.75">
  <circle cx="600" cy="640" r="470" fill="none" stroke="#ff5a1f" stroke-width="2" stroke-dasharray="3 14"/>
  <circle cx="600" cy="640" r="520" fill="none" stroke="#ff5a1f" stroke-width="1" opacity="0.4"/>
  <path d="M600 60 L600 190 M600 1090 L600 1220 M40 640 L170 640 M1030 640 L1160 640" stroke="#ff7a32" stroke-width="2" opacity="0.3"/>
</g>
'@
  }

  $randBokeh = [System.Random]::new(99)
  $bokeh = ''
  for ($i = 0; $i -lt 12; $i++) {
    $x = $randBokeh.Next(40, 1160)
    $y = $randBokeh.Next(120, 1240)
    if ($x -gt 230 -and $x -lt 970 -and $y -gt 280 -and $y -lt 1140) { continue }
    $r = $randBokeh.Next(8, 34)
    $opacity = [math]::Round(0.04 + $randBokeh.NextDouble() * 0.09, 2)
    $bokeh += "<circle cx='$x' cy='$y' r='$r' fill='#ff9a5a' opacity='$opacity' filter='url(#softSmall)'/>"
  }

  $svg = @"
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1500" role="img" aria-label="$Title">
  <title>$Title</title>
  $(Get-Defs)
  <rect width="1200" height="1500" fill="url(#bg)"/>
  <circle cx="600" cy="630" r="470" fill="url(#sun)"/>
  <ellipse cx="600" cy="620" rx="560" ry="540" fill="url(#glow)"/>
  $heroExtras
  $bokeh
  $(Get-Smoke)
  $(Get-Particles)
  $(Get-TableGarnish)
  <g transform="rotate(-2.2 600 720)" filter="url(#foodGrade)">
    $(Get-Toothpick -X 838 -Y ($topY - 42))
    $(Get-TopBun -Y $topY)
    $layers
  </g>
  <ellipse cx="600" cy="1205" rx="330" ry="52" fill="#000" opacity="0.55" filter="url(#soft)"/>
  <rect width="1200" height="1500" fill="url(#halftone)" opacity="0.12"/>
  <rect width="1200" height="1500" fill="url(#vignette)"/>
  <rect width="1200" height="1500" filter="url(#grain)" opacity="0.55"/>
</svg>
"@

  Write-Svg -Name $Name -Content $svg
}

function New-FriesSvg {
  $rand = [System.Random]::new(88)
  $fries = ''
  for ($i = 0; $i -lt 34; $i++) {
    $x = 310 + $rand.Next(0, 580)
    $y = 720 + $rand.Next(0, 260)
    $angle = $rand.Next(-34, 35)
    $h = 150 + $rand.Next(0, 180)
    $w = 30 + $rand.Next(0, 12)
    $color = @('#e8a949', '#f4bd68', '#d68b32', '#b96b20', '#ffd17c')[$rand.Next(0, 5)]
    $fries += "<g transform='translate($x $y) rotate($angle)'><rect width='$w' height='$h' rx='$([math]::Round($w / 2))' fill='$color'/><rect x='$([math]::Round($w * 0.18))' y='10' width='$([math]::Round($w * 0.18))' height='$($h - 30)' rx='4' fill='#ffe3a8' opacity='0.28'/></g>"
  }
  $parmesan = ''
  for ($i = 0; $i -lt 42; $i++) {
    $x = $rand.Next(320, 880)
    $y = $rand.Next(720, 1060)
    $parmesan += "<rect x='$x' y='$y' width='$($rand.Next(4,12))' height='$($rand.Next(2,5))' rx='2' fill='#fff0cc' opacity='$([math]::Round(0.35 + $rand.NextDouble() * 0.45, 2))' transform='rotate($($rand.Next(0,80)) $x $y)'/>"
  }
  $herbs = ''
  for ($i = 0; $i -lt 28; $i++) {
    $x = $rand.Next(320, 880)
    $y = $rand.Next(730, 1040)
    $herbs += "<ellipse cx='$x' cy='$y' rx='$($rand.Next(3,7))' ry='$($rand.Next(2,4))' fill='#6f8b3a' opacity='0.7' transform='rotate($($rand.Next(0,90)) $x $y)'/>"
  }

  $svg = @"
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1500" role="img" aria-label="Трюфельный картофель с пармезаном">
  <title>Трюфельный картофель с пармезаном</title>
  $(Get-Defs)
  <rect width="1200" height="1500" fill="url(#bg)"/>
  <ellipse cx="600" cy="760" rx="520" ry="500" fill="url(#glow)"/>
  $(Get-Smoke)
  $(Get-Particles)
  <ellipse cx="600" cy="1260" rx="360" ry="60" fill="#000" opacity="0.7" filter="url(#soft)"/>
  <g>
    $fries
    <g>
      <path d="M260 920 L940 920 L870 1240 C858 1284 820 1308 774 1308 L426 1308 C380 1308 342 1284 330 1240 Z" fill="url(#metal)"/>
      <path d="M290 946 L910 946 L862 1180 L338 1180 Z" fill="#0a0a09" opacity="0.65"/>
      <path d="M260 920 L940 920" stroke="#5b5650" stroke-width="12" stroke-linecap="round"/>
      <path d="M300 960 L900 960" stroke="#807a72" stroke-width="4" opacity="0.5"/>
      <path d="M330 1240 C420 1280 780 1280 870 1240" fill="none" stroke="#ff8a4d" stroke-width="3" opacity="0.2"/>
      <path d="M420 900 C470 880 730 880 780 900" fill="none" stroke="#7a746c" stroke-width="8" opacity="0.35"/>
    </g>
    $parmesan
    $herbs
    <g>
      <ellipse cx="890" cy="1090" rx="140" ry="44" fill="#0b0a09" opacity="0.6" filter="url(#softSmall)"/>
      <ellipse cx="890" cy="1060" rx="118" ry="38" fill="#22201d"/>
      <ellipse cx="890" cy="1048" rx="100" ry="28" fill="#efe0b8"/>
      <ellipse cx="890" cy="1044" rx="80" ry="18" fill="#fff3d6" opacity="0.6"/>
      <circle cx="862" cy="1042" r="5" fill="#d9b86a"/><circle cx="912" cy="1050" r="4" fill="#d9b86a"/>
    </g>
  </g>
  <rect width="1200" height="1500" fill="url(#vignette)"/>
  <rect width="1200" height="1500" filter="url(#grain)" opacity="0.55"/>
</svg>
"@
  Write-Svg -Name 'fries-truffle.svg' -Content $svg
}

function New-GrillSvg {
  $rand = [System.Random]::new(51)
  $flames = ''
  for ($i = 0; $i -lt 9; $i++) {
    $x = 180 + $i * 110
    $h = 90 + $rand.Next(0, 180)
    $flames += "<path d='M$x 920 C$($x - 30) $($920 - $h * 0.45) $($x - 12) $($920 - $h) $($x + 10) $($920 - $h * 0.72) C$($x + 30) $($920 - $h * 1.12) $($x + 52) $($920 - $h * 0.48) $($x + 34) 920 Z' fill='#ff6a22' opacity='$([math]::Round(0.2 + $rand.NextDouble() * 0.45, 2))'/>"
  }
  $sparks = ''
  for ($i = 0; $i -lt 30; $i++) {
    $x = $rand.Next(160, 1040)
    $y = $rand.Next(540, 980)
    $r = $rand.Next(2, 6)
    $sparks += "<circle cx='$x' cy='$y' r='$r' fill='#ffb066' opacity='$([math]::Round(0.15 + $rand.NextDouble() * 0.5, 2))'/>"
  }

  $svg = @"
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1500" role="img" aria-label="Смэш-котлеты на раскалённой плите">
  <title>Смэш-котлеты на раскалённой плите</title>
  $(Get-Defs)
  <rect width="1200" height="1500" fill="#0a0908"/>
  <rect x="0" y="0" width="1200" height="1500" fill="url(#bg)"/>
  <ellipse cx="600" cy="720" rx="620" ry="480" fill="url(#glow)"/>
  <g opacity="0.5">
    <path d="M0 420 L1200 300" stroke="#3a2a1f" stroke-width="2"/>
    <path d="M0 560 L1200 430" stroke="#3a2a1f" stroke-width="2"/>
    <path d="M180 0 L80 760" stroke="#2a1e17" stroke-width="2"/>
    <path d="M1020 0 L1120 700" stroke="#2a1e17" stroke-width="2"/>
  </g>
  $flames
  <g filter="url(#steam)" opacity="0.5">
    <path d="M360 750 C300 620 410 540 350 420 C300 320 390 260 350 150" fill="none" stroke="#f0cdb0" stroke-width="30" opacity="0.16"/>
    <path d="M760 700 C700 590 810 500 750 390 C700 300 790 230 760 120" fill="none" stroke="#f0cdb0" stroke-width="24" opacity="0.12"/>
  </g>
  <g>
    <path d="M40 900 L1160 820 L1200 1260 L0 1320 Z" fill="#171310"/>
    <path d="M60 860 L1140 785 L1180 1180 L20 1230 Z" fill="url(#metal)"/>
    <path d="M60 860 L1140 785 L1148 820 L68 900 Z" fill="#5a554e" opacity="0.55"/>
    <path d="M120 920 L1080 850" stroke="#ff7a35" stroke-width="2" opacity="0.2"/>
    <path d="M150 1000 L1050 935" stroke="#6b655e" stroke-width="2" opacity="0.3"/>
  </g>
  <g transform="translate(300 850) rotate(-4)">
    <ellipse cx="160" cy="70" rx="170" ry="58" fill="#000" opacity="0.55" filter="url(#softSmall)"/>
    <path d="M0 40 C40 -10 100 20 150 0 C210 -20 270 16 320 4 L330 60 C300 96 250 104 200 98 C150 92 110 106 60 98 C20 92 -8 68 0 40 Z" fill="url(#patty)"/>
    <path d="M30 34 C90 54 150 12 210 34 C260 52 300 20 324 32" fill="none" stroke="#b87850" stroke-width="5" opacity="0.25"/>
  </g>
  <g transform="translate(650 800) rotate(5)">
    <ellipse cx="160" cy="70" rx="175" ry="60" fill="#000" opacity="0.55" filter="url(#softSmall)"/>
    <path d="M0 40 C40 -10 100 20 150 0 C210 -20 270 16 320 4 L330 60 C300 96 250 104 200 98 C150 92 110 106 60 98 C20 92 -8 68 0 40 Z" fill="url(#patty)"/>
    <path d="M30 34 C90 54 150 12 210 34 C260 52 300 20 324 32" fill="none" stroke="#b87850" stroke-width="5" opacity="0.25"/>
    <path d="M120 20 L180 60 M200 8 L260 48" stroke="#1b0905" stroke-width="6" opacity="0.45" stroke-linecap="round"/>
  </g>
  <g transform="translate(760 830)">
    <path d="M0 0 L210 24 L196 82 L-14 58 Z" fill="#2a2825"/>
    <path d="M0 0 L210 24 L204 42 L-6 18 Z" fill="#7c766d" opacity="0.5"/>
    <path d="M196 46 L470 -40 L486 -2 L212 88 Z" fill="#1a1917"/>
    <path d="M196 46 L470 -40 L476 -24 L204 62 Z" fill="#4d4943" opacity="0.45"/>
    <rect x="470" y="-58" width="120" height="46" rx="20" fill="#2a2724" transform="rotate(-17 470 -58)"/>
  </g>
  <g opacity="0.8">
    <ellipse cx="980" cy="980" rx="90" ry="30" fill="#000" opacity="0.5"/>
    <path d="M900 930 C910 890 1050 890 1060 930 L1040 990 L920 990 Z" fill="#b96d2b"/>
    <path d="M912 928 C930 900 1032 900 1048 928" fill="none" stroke="#f4c47a" stroke-width="6"/>
  </g>
  $sparks
  <rect width="1200" height="1500" fill="url(#vignette)"/>
  <rect width="1200" height="1500" filter="url(#grain)" opacity="0.65"/>
</svg>
"@
  Write-Svg -Name 'grill-action.svg' -Content $svg
}

function New-InteriorSvg {
  $rand = [System.Random]::new(64)
  $bottles = ''
  for ($i = 0; $i -lt 16; $i++) {
    $x = 720 + $i * 28
    $h = 40 + $rand.Next(0, 50)
    $color = @('#6b3d1e', '#8a5a26', '#3d4a2b', '#5e2c1d', '#7a5a35')[$rand.Next(0, 5)]
    $bottles += "<rect x='$x' y='$($1020 - $h)' width='14' height='$h' rx='4' fill='$color' opacity='0.75'/><rect x='$($x + 3)' y='$($1020 - $h - 14)' width='8' height='16' rx='3' fill='$color' opacity='0.8'/>"
  }
  $lights = ''
  for ($i = 0; $i -lt 5; $i++) {
    $x = 180 + $i * 220
    $lights += @"
<g>
  <line x1="$x" y1="110" x2="$x" y2="330" stroke="#2f2923" stroke-width="3"/>
  <ellipse cx="$x" cy="350" rx="58" ry="18" fill="#ff8a3d" opacity="0.2" filter="url(#softSmall)"/>
  <path d="M$($x - 34) 330 L$($x + 34) 330 L$($x + 22) 372 L$($x - 22) 372 Z" fill="#1f1b17"/>
  <ellipse cx="$x" cy="372" rx="22" ry="5" fill="#ffcf8a"/>
  <ellipse cx="$x" cy="398" rx="70" ry="20" fill="#ff7a2e" opacity="0.12" filter="url(#softSmall)"/>
</g>
"@
  }

  $svg = @"
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1500" role="img" aria-label="Интерьер Grill Theory">
  <title>Интерьер Grill Theory</title>
  $(Get-Defs)
  <rect width="1200" height="1500" fill="#0a0908"/>
  <rect width="1200" height="1500" fill="url(#bg)"/>
  <g>
    <path d="M0 0 L1200 0 L1200 900 L0 960 Z" fill="#151210"/>
    <path d="M0 960 L1200 900 L1200 1500 L0 1500 Z" fill="#0c0a09"/>
    <path d="M0 955 L1200 895" stroke="#33251b" stroke-width="2"/>
    <g stroke="#241b14" stroke-width="2" opacity="0.8">
      <path d="M0 260 L1200 220"/><path d="M0 520 L1200 480"/><path d="M0 740 L1200 700"/>
      <path d="M180 0 L120 960"/><path d="M480 0 L450 940"/><path d="M820 0 L840 920"/><path d="M1080 0 L1120 910"/>
    </g>
    <ellipse cx="600" cy="690" rx="500" ry="380" fill="url(#glow)" opacity="0.55"/>
  </g>
  $lights
  <g>
    <path d="M60 1040 L700 990 L700 1180 L60 1240 Z" fill="#171310"/>
    <path d="M60 1040 L700 990 L700 1020 L60 1070 Z" fill="#7a4a2b"/>
    <path d="M70 1070 L690 1020 L690 1034 L70 1084 Z" fill="#ff7a35" opacity="0.45"/>
    <path d="M60 1240 L700 1180 L700 1240 L60 1300 Z" fill="#0a0807"/>
  </g>
  <g>
    <path d="M720 1020 L1160 980 L1160 1110 L720 1150 Z" fill="#1c1612"/>
    <path d="M720 1020 L1160 980 L1160 1010 L720 1050 Z" fill="#8a552d"/>
    <path d="M735 1050 L1150 1010 L1150 1024 L735 1064 Z" fill="#ff9a4d" opacity="0.4"/>
    $bottles
  </g>
  <g opacity="0.9">
    <path d="M120 1240 L360 1220 L390 1450 L150 1470 Z" fill="#171310"/>
    <ellipse cx="255" cy="1210" rx="120" ry="26" fill="#241c16"/>
    <ellipse cx="255" cy="1210" rx="100" ry="17" fill="none" stroke="#b06a34" stroke-width="3" opacity="0.5"/>
    <path d="M180 1360 L180 1440 M330 1345 L330 1425" stroke="#2c221b" stroke-width="14"/>
  </g>
  <g opacity="0.85">
    <g transform="translate(900 1230)">
      <ellipse cx="0" cy="0" rx="95" ry="24" fill="#241c16"/>
      <path d="M-70 10 L-50 170 L50 170 L70 10 Z" fill="#171310"/>
      <path d="M-70 10 L-50 170" stroke="#ff7a35" stroke-width="2" opacity="0.25"/>
      <ellipse cx="0" cy="170" rx="58" ry="12" fill="#0a0807"/>
    </g>
  </g>
  <g opacity="0.6">
    <path d="M930 560 C960 500 980 460 1020 430" fill="none" stroke="#596b42" stroke-width="6"/>
    <path d="M960 600 C990 530 1040 500 1090 490" fill="none" stroke="#596b42" stroke-width="5"/>
    <ellipse cx="1010" cy="440" rx="36" ry="14" fill="#4d6a35" transform="rotate(-30 1010 440)"/>
    <ellipse cx="1085" cy="490" rx="32" ry="12" fill="#4d6a35" transform="rotate(-10 1085 490)"/>
    <ellipse cx="965" cy="530" rx="34" ry="13" fill="#3d5729" transform="rotate(30 965 530)"/>
    <path d="M900 600 L900 690 L980 690 L980 600 Z" fill="#1c1612"/>
  </g>
  <g opacity="0.22" filter="url(#steam)">
    <ellipse cx="420" cy="1320" rx="220" ry="60" fill="#ff7a35"/>
    <ellipse cx="880" cy="1320" rx="180" ry="50" fill="#ff7a35"/>
  </g>
  <rect width="1200" height="1500" fill="url(#vignette)"/>
  <rect width="1200" height="1500" filter="url(#grain)" opacity="0.65"/>
</svg>
"@
  Write-Svg -Name 'interior.svg' -Content $svg
}

New-BurgerSvg -Name 'burger-classic.svg' -Title 'Theory Classic — двойной смэш-бургер' -PattyCount 2 -Seed 3
New-BurgerSvg -Name 'burger-smoke.svg' -Title 'Smoke Theory — бургер с беконом и BBQ' -PattyCount 2 -Bacon -CrispyOnion -Seed 7
New-BurgerSvg -Name 'burger-truffle.svg' -Title 'Truffle Theory — бургер с грибами и трюфелем' -PattyCount 1 -Mushrooms -Arugula -Parmesan -CheeseFill 'url(#cheesePale)' -CheeseHighlight '#fff3c9' -Seed 11
New-BurgerSvg -Name 'burger-spicy.svg' -Title 'Fire Theory — острый бургер с халапеньо' -PattyCount 1 -Jalapeno -CrispyOnion -CheeseFill 'url(#cheesePepper)' -CheeseHighlight '#ffd49a' -Seed 15
New-BurgerSvg -Name 'burger-chicken.svg' -Title 'Chicken Crunch — бургер с хрустящей курицей' -PattyCount 1 -Chicken -Seed 19
New-BurgerSvg -Name 'burger-veggie.svg' -Title 'Green Theory — растительный бургер' -PattyCount 1 -Veggie -Avocado -Halloumi -Arugula -CheeseFill 'url(#cheesePale)' -CheeseHighlight '#fff3c9' -Seed 23
New-BurgerSvg -Name 'burger-hero.svg' -Title 'Фирменный бургер Grill Theory' -PattyCount 3 -Bacon -Jalapeno -CrispyOnion -Hero -Seed 5

New-FriesSvg
New-GrillSvg
New-InteriorSvg

Write-Output 'Artwork generation complete.'
