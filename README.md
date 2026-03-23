# 🔍 Tester de Expresiones Regulares Online Gratis

**Free Regex Tester.** Test regular expressions in real time with live match highlighting rendered as React nodes (no dangerouslySetInnerHTML). Toggle flags g/i/m/s/u individually, inspect capture groups (numbered and named), and pick from 10 built-in quick-reference patterns. No sign-up, no ads, 100% client-side.

🌐 **Demo en vivo / Live demo:** [miguelacm.es/tools/regex-tester](https://miguelacm.es/tools/regex-tester)

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## ✨ Features

- **Tiempo real / Real time:** Pattern compiles and highlights instantly as you type
- **Resaltado seguro / Safe highlighting:** Matches rendered as React `<mark>` nodes — zero `dangerouslySetInnerHTML`
- **Flags / Flags:** Toggle g, i, m, s, u individually; g is on by default
- **Grupos de captura / Capture groups:** Numbered and named groups shown per match with index and length
- **Referencia rápida / Quick reference:** 10 click-to-fill patterns — email, URL, IPv4, date, ES phone, hex colour, etc.
- **Contador de matches / Match counter:** Live badge showing total matches found
- **Límite de seguridad / Safety limit:** 50 000 chars max to prevent catastrophic backtracking
- **Sin servidor / Zero server:** Everything runs in the browser using JavaScript's native regex engine
- **Embebible / Embeddable:** Use it as an iframe on any website
- **Open source:** MIT license, use it freely

---

## 🚀 Quick start

```bash
git clone https://github.com/m-a-c-m/RegexTester.git
cd RegexTester
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables (optional)

```env
NEXT_PUBLIC_SITE_URL=https://miguelacm.es/tools/regex-tester
NEXT_PUBLIC_EMBED_URL=https://miguelacm.es/embed/regex-tester
```

---

## 📦 Embed on your website

### Iframe (plug & play)

```html
<iframe
  src="https://miguelacm.es/embed/regex-tester"
  width="100%"
  height="700"
  style="border:none;border-radius:12px;"
  title="Regex Tester — miguelacm.es"
  loading="lazy"
></iframe>
```

### Link with attribution (recommended for backlink)

```html
<a href="https://miguelacm.es/tools/regex-tester" target="_blank" rel="noopener">
  Tester de regex gratis por MACM
</a>
```

> 💡 The link option generates a real backlink that benefits the project. Recommended if your platform supports custom HTML.

---

## 🛠 Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| [Next.js](https://nextjs.org) | 15 | React framework + SSG |
| [TypeScript](https://www.typescriptlang.org) | 5 | Type safety |
| [Tailwind CSS](https://tailwindcss.com) | 4 | Styling |
| [react-icons](https://react-icons.github.io/react-icons/) | 5 | Icons |

---

## 📄 License

MIT © [Miguel Ángel Colorado Marin (MACM)](https://miguelacm.es)

Built with ❤️ by **[MACM](https://miguelacm.es)** — Full Stack Developer & Cybersecurity Specialist from Guadalajara, Spain.

- 🌐 Portfolio: [miguelacm.es](https://miguelacm.es)
- 💼 LinkedIn: [linkedin.com/in/macm](https://www.linkedin.com/in/macm/)
- 🐙 GitHub: [github.com/m-a-c-m](https://github.com/m-a-c-m)
