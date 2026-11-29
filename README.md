# ZapFig — Criador de Figurinhas & Memes com Áudio para WhatsApp

Micro-ferramenta gratuita que roda **100% no navegador do usuário** (custo zero de servidor) para criar figurinhas e memes prontos para o WhatsApp.

## Funcionalidades

- **Exportação PNG & WebP (512×512):** Texto superior/inferior estilo meme, formatos *Arredondado*, *Redondo* e *Quadrado*, com opção de borda branca.
- **Templates Rápidos (1 clique):** 6 moldes brasileiros prontos (*Pix Caiu*, *Bom Dia Grupo*, *Sextou*, *Não Tankei*, *Cadê o Pix?* e *Deu Ruim*).
- **Vídeo MP4 com Áudio (H.264 + AAC via `ffmpeg.wasm`):** Gravação de voz no navegador ou upload de MP3/OGG/WAV convertido localmente para `.mp4` padrão WhatsApp (`+faststart`, até 6s).
- **Apoie o Criador (LivePix):** Botão fixo no topo e modal pós-download configurável em `src/config.ts`.

## Como configurar seu Pix / LivePix

Edite `src/config.ts` e altere `livePixUrl` para o seu link do LivePix.

## Como rodar

```bash
npm install
npm run dev
```

Build de produção:

```bash
npm run build
```

## Licença

MIT — veja [LICENSE](./LICENSE).
