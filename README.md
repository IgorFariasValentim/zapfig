# ZapFig — Criador de Figurinhas & Figurinha com Áudio (100% Web)

Micro-ferramenta gratuita que roda **100% no navegador do usuário** (custo zero de servidor) para criar:
- **Figurinhas 512×512 em `.webp`** com texto de meme, borda branca de sticker e recorte (quadrado, arredondado ou círculo).
- **Vídeos curtos com áudio (até 10s)** combinando imagem + gravação de voz ou MP3 para importar direto na função **Criar figurinha com áudio** do WhatsApp.
- **Monetização "Grátis + Apoie o Criador":** Card pós-download com sugestão de apoio via **LivePix / Pix** configurado em `src/config.ts`.

## Como configurar seu Pix / LivePix

Edite `src/config.ts` e troque `livePixUrl` pelo seu link do LivePix (ou página de apoio).

## Como rodar

```bash
npm install
npm run dev
```

Build de produção:

```bash
npm run build
```
