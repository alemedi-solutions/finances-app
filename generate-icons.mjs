#!/usr/bin/env node
/**
 * generate-icons.mjs
 * Genera todos los íconos PNG necesarios para la PWA a partir de un SVG base.
 * Ejecutar con: node generate-icons.mjs
 *
 * Requisitos: npm install sharp (solo para generar íconos, no va al bundle)
 */

import sharp from 'sharp'
import { writeFileSync } from 'fs'

// ── SVG del ícono de la app ─────────────────────────────────────────────────
// Puedes reemplazar este SVG por el logo de tu app.
// Por ahora usa un ícono de billetera con los colores de la app.
const SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <!-- Fondo -->
  <rect width="512" height="512" rx="112" fill="#0A0A0F"/>

  <!-- Gradiente -->
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#7B61FF"/>
      <stop offset="100%" stop-color="#00D4AA"/>
    </linearGradient>
  </defs>

  <!-- Ícono de billetera -->
  <rect x="96" y="160" width="320" height="220" rx="28" fill="url(#g)"/>
  <rect x="96" y="160" width="320" height="60" rx="28" fill="rgba(255,255,255,0.15)"/>
  <circle cx="356" cy="282" r="28" fill="rgba(255,255,255,0.25)"/>
  <circle cx="356" cy="282" r="16" fill="rgba(255,255,255,0.5)"/>

  <!-- Signo $ -->
  <text x="256" y="310" font-family="Arial" font-size="90" font-weight="bold"
    fill="white" text-anchor="middle" opacity="0.15">$</text>
</svg>
`

const svgBuffer = Buffer.from(SVG)

const sizes = [
  { name: 'icon-16.png',    size: 16   },
  { name: 'icon-32.png',    size: 32   },
  { name: 'icon-152.png',   size: 152  },
  { name: 'icon-167.png',   size: 167  },
  { name: 'icon-180.png',   size: 180  },
  { name: 'icon-192.png',   size: 192  },
  { name: 'icon-512.png',   size: 512  },
]

// Splash screens (fondo oscuro + ícono centrado)
const splashes = [
  { name: 'splash-1290x2796.png', w: 1290, h: 2796 },
  { name: 'splash-1179x2556.png', w: 1179, h: 2556 },
  { name: 'splash-1170x2532.png', w: 1170, h: 2532 },
  { name: 'splash-750x1334.png',  w: 750,  h: 1334 },
]

async function generate() {
  console.log('Generando íconos...')

  for (const { name, size } of sizes) {
    await sharp(svgBuffer)
      .resize(size, size)
      .png()
      .toFile(`public/icons/${name}`)
    console.log(`  ✅ public/icons/${name}`)
  }

  // Genera favicon.ico (usa el de 32px)
  await sharp(svgBuffer).resize(32, 32).png().toFile('public/favicon.ico')
  console.log('  ✅ public/favicon.ico')

  // Genera splash screens
  console.log('\nGenerando splash screens...')
  for (const { name, w, h } of splashes) {
    const iconSize = Math.round(Math.min(w, h) * 0.3)
    const iconPng  = await sharp(svgBuffer).resize(iconSize, iconSize).png().toBuffer()

    await sharp({
      create: { width: w, height: h, channels: 4, background: { r: 10, g: 10, b: 15, alpha: 1 } }
    })
    .composite([{
      input: iconPng,
      top:  Math.round((h - iconSize) / 2),
      left: Math.round((w - iconSize) / 2),
    }])
    .png()
    .toFile(`public/icons/${name}`)
    console.log(`  ✅ public/icons/${name}`)
  }

  // Screenshot placeholder
  await sharp({
    create: { width: 390, height: 844, channels: 4, background: { r: 10, g: 10, b: 15, alpha: 1 } }
  }).png().toFile('public/icons/screenshot.png')
  console.log('  ✅ public/icons/screenshot.png')

  console.log('\n🎉 Todos los activos generados en public/icons/')
}

generate().catch(console.error)
