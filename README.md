
# Pokémon Galleri – React + Vite + Contentful

Dette projekt er et moderne, responsivt galleri bygget med React og Vite, hvor alt indhold (billeder, beskrivelser, tekst) hentes dynamisk fra Contentful (headless CMS).

## Funktioner

- 📡 **Dynamisk data** fra Contentful
- 🖼️ **Galleri** med Pokémon-billeder og beskrivelser
- 📝 **Rich Text**-beskrivelser fra CMS
- ⚡ **Hurtig og skalerbar** frontend med Vite
- 📱 **Responsivt design** (mobil, tablet, desktop)

## Teknologier

- React
- Vite
- Contentful (Headless CMS)
- CSS (custom + variabler)
- [@contentful/rich-text-react-renderer](https://www.npmjs.com/package/@contentful/rich-text-react-renderer)

## Kom i gang

1. **Klon repoet**
2. Installer dependencies:
 ```bash
 npm install
 ```

3. Opret en `.env`-fil med dine Contentful API keys:
 ```
 VITE_PUBLIC_SPACE_ID=...
 VITE_PUBLIC_ACCESS_TOKEN=...
 ```

4. Start udviklingsserveren:
 ```bash
 npm run dev
 ```

## Tilpasning

- Alt indhold kan opdateres direkte i Contentful – ingen kodeændringer nødvendige for at tilføje billeder eller tekst.
- Rich Text bruges til beskrivelse, så du kan lave overskrifter, lister, links osv.

## Medvirkende

- [Sebastian]
