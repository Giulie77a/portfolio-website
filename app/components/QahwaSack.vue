<template>
  <svg viewBox="20 10 360 464" role="img" aria-label="A jute coffee sack printed with the new Qahwa symbol">
    <defs>
      <pattern id="jute" width="7" height="7" patternUnits="userSpaceOnUse">
        <path d="M0 1.5h7M1.5 0v7" stroke="#6b4a1c" stroke-opacity=".17" stroke-width="1.6" />
      </pattern>
    </defs>
    <g v-for="f in ['var(--q-jute)', 'url(#jute)']" :key="f" :fill="f">
      <path d="M112 112C96 84 86 52 78 28C104 40 120 22 146 32C168 40 182 20 204 28C226 36 246 18 264 30C284 40 302 26 322 28C314 54 304 84 288 112Z" />
      <path d="M92 118C50 170 30 270 44 380C48 430 64 456 100 460C160 468 240 468 300 460C336 456 352 430 356 380C370 270 350 170 308 118C260 104 140 104 92 118Z" />
    </g>
    <path d="M132 46c2 22 8 42 14 58M200 42v62M268 46c-2 22-8 42-14 58M120 130c-18 26-28 54-34 84M280 130c18 26 28 54 34 84M62 400c8 22 18 34 34 40M338 400c-8 22-18 34-34 40" fill="none" stroke="#6b4a1c" stroke-opacity=".35" stroke-width="4" stroke-linecap="round" />
    <rect x="98" y="100" width="204" height="20" rx="10" fill="var(--q-red)" />
    <path d="M286 112c20 14 26 34 22 58M292 110c24 6 38 22 42 44" fill="none" stroke="var(--q-red)" stroke-width="8" stroke-linecap="round" />
    <QahwaMark x="112" y="172" width="176" height="174" />
    <QahwaWordmark x="120" y="366" width="160" height="42" color="var(--q-dark)" />
  </svg>
</template>
