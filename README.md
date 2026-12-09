# Akuma Finder (versão estática)

Site 100% estático: os dados das 142 frutas ficam em `src/data/fruits.json` e a lógica de busca/rankings roda no navegador (`src/api.js`). Sem servidor, sem banco, sem "dormir".

## Rodar local
    npm install --legacy-peer-deps
    npm start

## Publicar no Cloudflare Pages
- Build command: `npm run build`
- Build output directory: `build`
- Variável de ambiente: `NODE_VERSION` = `20`  (e `CI` = `false`)

## Editar uma fruta
Abra `src/data/fruits.json`, altere e faça commit — o Cloudflare republica sozinho.
