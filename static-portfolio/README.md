# Vanilla Portfolio (HTML + CSS + JavaScript only)

A framework-free version of Vivekanandhan S.'s portfolio, built with the
[UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) skill's
guidance (design-system pattern, glassmorphism dark style, pre-delivery
checklist), adapted to the owner's mandated brand palette
(`#071317` background · `#02A0A0` teal · `#FFBD65` gold).

## Structure
- `index.html` — semantic sections: hero (canvas particles), about, skills,
  projects, certificates, education, resume, contact, footer, chatbot, dialogs
- `css/styles.css` — design tokens, glass cards, responsive breakpoints
  (375 / 768 / 1024 / 1440), visible focus, `prefers-reduced-motion` support
- `js/main.js` — vanilla JS: live API rendering (profile/skills/projects/
  certificates/resume/contact), particle canvas (pauses off-screen & for
  reduced motion), certificate search/filters/preview dialog, project dialog,
  rule-based chatbot

## Data (no hardcoding)
All content is fetched from the same Node/MongoDB API as the React site:
- GitHub Pages (`*.github.io`) → `https://portfolio-api-m2gx.onrender.com`
- Localhost → `http://localhost:5000` (or same-origin if served by Express)

Certificates/projects/skills/profile changes in the admin dashboard appear
here instantly. Missing uploaded images degrade to designed placeholders.

## Run locally
```powershell
# Option 1: any static server (API base resolves to Render automatically)
npx serve static-portfolio -l 5174
# Option 2: VS Code Live Server extension on index.html
```

## Deployed as the live site (HTML/CSS/JavaScript only)
The GitHub Actions Pages workflow publishes this folder at the site root
(`https://vivekanandhan20070101-sys.github.io/Portfolio/`), including
`admin.html` — a vanilla-JS admin dashboard (login, projects, certificates,
skills, profile, resume, messages) against the same API. The React app in
`client/` remains in the repo for local/alternate use but is no longer the
hosted frontend.
