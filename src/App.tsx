import { useEffect, useRef, useState } from "react";
import {
  Coffee,
  Download,
  Heart,
  ImagePlus,
  Mic,
  Music,
  Sparkles,
  Square,
  Sticker,
  Video,
  X,
} from "lucide-react";
import { ZAPFIG_CONFIG } from "./config";

type ShapeMode = "rounded" | "circle" | "square";

interface StickerTemplate {
  id: string;
  label: string;
  topText: string;
  bottomText: string;
  shape: ShapeMode;
  colors: [string, string];
}

const STICKER_TEMPLATES: StickerTemplate[] = [
  {
    id: "pix",
    label: "Pix Caiu",
    topText: "QUANDO O PIX",
    bottomText: "PINGA NA CONTA",
    shape: "rounded",
    colors: ["#128c7e", "#075e54"],
  },
  {
    id: "bomdia",
    label: "Bom Dia Grupo",
    topText: "BOM DIA",
    bottomText: "SÓ PROS DE VERDADE",
    shape: "circle",
    colors: ["#f59e0b", "#b45309"],
  },
  {
    id: "sextou",
    label: "Sextou",
    topText: "SEXTOU",
    bottomText: "NINGUÉM ME SEGURA",
    shape: "rounded",
    colors: ["#7c3aed", "#4c1d95"],
  },
  {
    id: "normal",
    label: "Não Tankei",
    topText: "EU TENTANDO",
    bottomText: "SER NORMAL HOJE",
    shape: "rounded",
    colors: ["#e11d48", "#881337"],
  },
  {
    id: "cade",
    label: "Cadê o Pix?",
    topText: "CADÊ O PIX",
    bottomText: "QUE TU PROMETEU?",
    shape: "square",
    colors: ["#0284c7", "#0c4a6e"],
  },
  {
    id: "lascou",
    label: "Deu Ruim",
    topText: "OLHA A CARA",
    bottomText: "DE QUEM SE LASCOU",
    shape: "rounded",
    colors: ["#dc2626", "#7f1d1d"],
  },
];

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [topText, setTopText] = useState("QUANDO O PIX");
  const [bottomText, setBottomText] = useState("PINGA NA CONTA");
  const [shape, setShape] = useState<ShapeMode>("rounded");
  const [whiteBorder, setWhiteBorder] = useState(true);
  const [activeTemplateId, setActiveTemplateId] = useState<string>("pix");
  const [bgColors, setBgColors] = useState<[string, string]>(["#128c7e", "#075e54"]);

  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isExportingVideo, setIsExportingVideo] = useState(false);

  const [createdCount, setCreatedCount] = useState(0);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const drawSticker = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 512;
    ctx.clearRect(0, 0, size, size);

    ctx.save();
    if (shape === "circle") {
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - 8, 0, Math.PI * 2);
      ctx.clip();
    } else if (shape === "rounded") {
      const r = 56;
      const pad = 8;
      ctx.beginPath();
      ctx.roundRect(pad, pad, size - pad * 2, size - pad * 2, r);
      ctx.clip();
    }

    const img = loadedImageRef.current;
    if (img) {
      const scale = Math.max(size / img.width, size / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
    } else {
      const grad = ctx.createLinearGradient(0, 0, size, size);
      grad.addColorStop(0, bgColors[0]);
      grad.addColorStop(1, bgColors[1]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }

    const drawMemeText = (text: string, y: number, baseline: CanvasTextBaseline) => {
      const clean = text.trim().toUpperCase();
      if (!clean) return;
      ctx.font = "900 50px Impact, Arial Black, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = baseline;
      ctx.lineJoin = "round";
      ctx.lineWidth = 10;
      ctx.strokeStyle = "#000000";
      ctx.strokeText(clean, size / 2, y, size - 48);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(clean, size / 2, y, size - 48);
    };

    drawMemeText(topText, 34, "top");
    drawMemeText(bottomText, size - 34, "bottom");
    ctx.restore();

    if (whiteBorder) {
      ctx.save();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 14;
      if (shape === "circle") {
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2 - 10, 0, Math.PI * 2);
        ctx.stroke();
      } else if (shape === "rounded") {
        ctx.beginPath();
        ctx.roundRect(10, 10, size - 20, size - 20, 54);
        ctx.stroke();
      } else {
        ctx.strokeRect(7, 7, size - 14, size - 14);
      }
      ctx.restore();
    }
  };

  useEffect(() => {
    if (!imageUrl) {
      loadedImageRef.current = null;
      drawSticker();
      return;
    }
    const img = new Image();
    img.onload = () => {
      loadedImageRef.current = img;
      drawSticker();
    };
    img.src = imageUrl;
  }, [imageUrl]);

  useEffect(() => {
    drawSticker();
  }, [topText, bottomText, shape, whiteBorder, bgColors]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImageUrl(url);
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAudioBlob(file);
    setAudioUrl(URL.createObjectURL(file));
    setStatusMsg(`Áudio carregado: ${file.name}`);
  };

  const toggleRecordAudio = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
        setStatusMsg("Áudio gravado! Pronto para exportar vídeo com som.");
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setStatusMsg("Gravando áudio (máx. 10s recomendado)...");
    } catch {
      setStatusMsg("Permita acesso ao microfone ou envie um arquivo MP3/OGG.");
    }
  };

  const downloadStickerImage = (format: "webp" | "png") => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `zapfig-${Date.now()}.${format}`;
        a.click();
        URL.revokeObjectURL(url);
        setCreatedCount((c) => c + 1);
        setShowSupportModal(true);
      },
      format === "webp" ? "image/webp" : "image/png",
      0.92
    );
  };

  const exportAudioStickerVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !audioUrl) return;
    setIsExportingVideo(true);
    setStatusMsg("Gerando vídeo com áudio no seu navegador...");

    let frameTimer: number | undefined;
    try {
      const audioEl = new Audio(audioUrl);
      await audioEl.play();
      audioEl.pause();
      audioEl.currentTime = 0;

      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaElementSource(audioEl);
      const dest = audioCtx.createMediaStreamDestination();
      source.connect(dest);
      source.connect(audioCtx.destination);

      // Redraw continuously at 15fps so captureStream emits real video frames (not 1-frame empty MP4)
      frameTimer = window.setInterval(() => {
        drawSticker();
      }, 66);

      const canvasStream = canvas.captureStream(15);
      const combined = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...dest.stream.getAudioTracks(),
      ]);

      const preferredTypes = [
        "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
        "video/mp4",
        "video/webm;codecs=vp8,opus",
        "video/webm",
      ];
      const mimeType =
        preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || "video/webm";
      const isMp4 = mimeType.startsWith("video/mp4");

      const recorder = new MediaRecorder(combined, {
        mimeType,
        videoBitsPerSecond: 800_000,
      });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        if (frameTimer) window.clearInterval(frameTimer);
        const videoBlob = new Blob(chunks, { type: mimeType });
        const url = URL.createObjectURL(videoBlob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `zapfig-audio-${Date.now()}.${isMp4 ? "mp4" : "webm"}`;
        a.click();
        URL.revokeObjectURL(url);
        audioCtx.close();
        setIsExportingVideo(false);
        setCreatedCount((c) => c + 1);
        setStatusMsg(
          isMp4
            ? "Vídeo .mp4 baixado! Se o WhatsApp recusar MP4 do navegador, baixe em .png e adicione o som direto no WhatsApp."
            : "Vídeo .webm baixado! Para WhatsApp direto sem conversor, use .png ou .webp."
        );
        setShowSupportModal(true);
      };

      recorder.start(200);
      await audioEl.play();
      const rawDuration = Number.isFinite(audioEl.duration) ? audioEl.duration * 1000 : 3500;
      const maxMs = Math.max(1500, Math.min(rawDuration, 6000));
      window.setTimeout(() => {
        audioEl.pause();
        if (recorder.state !== "inactive") recorder.stop();
      }, maxMs);
    } catch {
      if (frameTimer) window.clearInterval(frameTimer);
      setIsExportingVideo(false);
      setStatusMsg("Seu navegador bloqueou a captura de áudio. Baixe a imagem em .png e grave o som no WhatsApp.");
    }
  };

  return (
    <div className="wrap">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <Sticker size={20} />
          </div>
          <div>
            <div className="brand-name">{ZAPFIG_CONFIG.brandName}</div>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>
              Figurinhas 512×512 &amp; Áudio para WhatsApp
            </div>
          </div>
        </div>

        <a
          href={ZAPFIG_CONFIG.livePixUrl}
          target="_blank"
          rel="noreferrer"
          className="support-pill"
        >
          <Coffee size={15} />
          Gostou? Apoie o criador
        </a>
      </header>

      <section className="hero">
        <h1>Crie figurinhas e memes com áudio em segundos.</h1>
        <p>
          100% grátis e direto no navegador — suas fotos e áudios não saem do seu celular.
          {createdCount > 0 && ` • ${createdCount} figurinha(s) criada(s) hoje`}
        </p>
      </section>

      <section className="panel" style={{ marginBottom: 18, padding: "14px 18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <Sparkles size={15} color="#34eb77" />
          <span style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)", textTransform: "uppercase" }}>
            Templates Rápidos (1 clique)
          </span>
        </div>
        <div className="pill-group">
          {STICKER_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              className={`pill ${activeTemplateId === tpl.id ? "active" : ""}`}
              onClick={() => {
                setActiveTemplateId(tpl.id);
                setTopText(tpl.topText);
                setBottomText(tpl.bottomText);
                setShape(tpl.shape);
                setBgColors(tpl.colors);
              }}
            >
              {tpl.label}
            </button>
          ))}
        </div>
      </section>

      <main className="studio-grid">
        {/* Preview */}
        <section className="panel preview-stage">
          <div className="checkerboard">
            <canvas ref={canvasRef} width={512} height={512} />
          </div>

          <div className="row-2" style={{ width: "100%" }}>
            <button
              type="button"
              className="btn btn-zap"
              onClick={() => downloadStickerImage("png")}
            >
              <Download size={16} />
              Baixar (.png)
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => downloadStickerImage("webp")}
            >
              <Download size={16} />
              Baixar (.webp)
            </button>
          </div>

          {audioBlob && (
            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: "100%" }}
              disabled={isExportingVideo}
              onClick={exportAudioStickerVideo}
            >
              <Video size={17} />
              {isExportingVideo ? "Renderizando vídeo..." : "Baixar Vídeo com Áudio (até 10s)"}
            </button>
          )}

          {statusMsg && (
            <p style={{ fontSize: 12, color: "var(--zap-bright)", textAlign: "center" }}>
              {statusMsg}
            </p>
          )}

          <div
            style={{
              width: "100%",
              background: "var(--surface-2)",
              border: "1px solid var(--border)",
              borderRadius: 12,
              padding: "10px 12px",
              fontSize: 12,
              color: "var(--muted)",
              textAlign: "left",
            }}
          >
            <strong style={{ color: "var(--text)", display: "block", marginBottom: 4 }}>
              Como colocar no WhatsApp:
            </strong>
            <div>1. Baixe a figurinha (.webp) ou vídeo com áudio (.mp4).</div>
            <div>2. No WhatsApp, abra <strong>Figurinhas → + (Criar)</strong>.</div>
            <div>3. Escolha o arquivo da galeria e envie!</div>
          </div>
        </section>

        {/* Controls */}
        <section className="panel">
          <div className="field">
            <label>1. Escolha uma foto ou meme</label>
            <label
              className="btn btn-secondary"
              style={{ width: "100%", cursor: "pointer", justifyContent: "center" }}
            >
              <ImagePlus size={17} />
              {imageUrl ? "Trocar imagem" : "Enviar foto da galeria"}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                style={{ display: "none" }}
              />
            </label>
          </div>

          <div className="row-2">
            <div className="field">
              <label>Texto em cima</label>
              <input
                className="input"
                value={topText}
                onChange={(e) => setTopText(e.target.value)}
                placeholder="Ex: BOM DIA"
              />
            </div>

            <div className="field">
              <label>Texto embaixo</label>
              <input
                className="input"
                value={bottomText}
                onChange={(e) => setBottomText(e.target.value)}
                placeholder="Ex: GRUPO"
              />
            </div>
          </div>

          <div className="field">
            <label>2. Formato e borda de figurinha</label>
            <div className="pill-group">
              <button
                type="button"
                className={`pill ${shape === "rounded" ? "active" : ""}`}
                onClick={() => setShape("rounded")}
              >
                Arredondado
              </button>
              <button
                type="button"
                className={`pill ${shape === "circle" ? "active" : ""}`}
                onClick={() => setShape("circle")}
              >
                Redondo
              </button>
              <button
                type="button"
                className={`pill ${shape === "square" ? "active" : ""}`}
                onClick={() => setShape("square")}
              >
                Quadrado
              </button>
              <button
                type="button"
                className={`pill ${whiteBorder ? "active" : ""}`}
                onClick={() => setWhiteBorder((v) => !v)}
              >
                Borda branca
              </button>
            </div>
          </div>

          <div className="field" style={{ paddingTop: 12, borderTop: "1px solid var(--border)" }}>
            <label>3. (Opcional) Áudio para Figurinha com Som</label>
            <div className="row-2">
              <button
                type="button"
                className={`btn ${isRecording ? "btn-danger" : "btn-secondary"}`}
                onClick={toggleRecordAudio}
              >
                {isRecording ? <Square size={15} /> : <Mic size={15} />}
                {isRecording ? "Parar gravação" : "Gravar voz"}
              </button>

              <label
                className="btn btn-secondary"
                style={{ cursor: "pointer", justifyContent: "center" }}
              >
                <Music size={15} />
                Enviar MP3/Áudio
                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleAudioUpload}
                  style={{ display: "none" }}
                />
              </label>
            </div>
            {audioUrl && (
              <audio controls src={audioUrl} style={{ width: "100%", marginTop: 10 }} />
            )}
          </div>
        </section>
      </main>

      {showSupportModal && (
        <div className="modal-backdrop" onClick={() => setShowSupportModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                type="button"
                onClick={() => setShowSupportModal(false)}
                aria-label="Fechar"
                style={{ color: "var(--muted)" }}
              >
                <X size={18} />
              </button>
            </div>

            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 999,
                background: "var(--zap-soft)",
                color: "var(--zap-bright)",
                display: "grid",
                placeItems: "center",
                margin: "0 auto 12px",
              }}
            >
              <Heart size={22} />
            </div>

            <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 6 }}>
              Figurinha baixada!
            </h2>
            <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
              O {ZAPFIG_CONFIG.brandName} é 100% gratuito e sem anúncios chatos. Se te ajudou no grupo, considere apoiar o criador com um Pix simbólico:
            </p>

            <div className="tip-grid">
              {ZAPFIG_CONFIG.suggestedAmounts.map((amount) => (
                <a
                  key={amount}
                  href={ZAPFIG_CONFIG.livePixUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="tip-btn"
                >
                  R$ {amount}
                </a>
              ))}
            </div>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: "100%" }}
              onClick={() => setShowSupportModal(false)}
            >
              Continuar criando grátis
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
