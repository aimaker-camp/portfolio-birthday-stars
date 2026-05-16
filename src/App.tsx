import { useState, useEffect, useRef } from "react";
import "./App.css";

type Star = { x: number; y: number; size: number; opacity: number; twinkle: number };
type Shoot = { x: number; y: number; vx: number; vy: number; life: number };

export default function App() {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [message, setMessage] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  const displayName = name.trim() || "你的名字";
  const displayAge = age.trim() || "?";
  const displayMessage =
    message.trim() || "願每一天都像今天 — 被星星祝福、被在意你的人記得。";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }
    resize();
    window.addEventListener("resize", resize);

    const stars: Star[] = [];
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;
    for (let i = 0; i < 180; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        size: Math.random() * 1.8 + 0.3,
        opacity: Math.random() * 0.7 + 0.3,
        twinkle: Math.random() * Math.PI * 2,
      });
    }

    const shoots: Shoot[] = [];
    function maybeSpawnShoot() {
      if (Math.random() < 0.01 && shoots.length < 2) {
        shoots.push({
          x: Math.random() * w * 0.6 + w * 0.2,
          y: Math.random() * h * 0.3,
          vx: (Math.random() * 2 + 1.5) * (Math.random() < 0.5 ? -1 : 1),
          vy: Math.random() * 1 + 0.5,
          life: 1,
        });
      }
    }

    function draw() {
      if (!ctx) return;
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#0a0028");
      grad.addColorStop(0.5, "#1a0648");
      grad.addColorStop(1, "#2d0a55");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      for (const s of stars) {
        s.twinkle += 0.04;
        const a = s.opacity * (0.6 + 0.4 * Math.sin(s.twinkle));
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        if (s.size > 1.2) {
          ctx.fillStyle = `rgba(200,220,255,${a * 0.3})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      maybeSpawnShoot();
      for (let i = shoots.length - 1; i >= 0; i--) {
        const sh = shoots[i];
        sh.x += sh.vx;
        sh.y += sh.vy;
        sh.life -= 0.012;
        if (sh.life <= 0 || sh.y > h || sh.x < -30 || sh.x > w + 30) {
          shoots.splice(i, 1);
          continue;
        }
        const tailX = sh.x - sh.vx * 16;
        const tailY = sh.y - sh.vy * 16;
        const g = ctx.createLinearGradient(sh.x, sh.y, tailX, tailY);
        g.addColorStop(0, `rgba(255,255,255,${sh.life})`);
        g.addColorStop(1, `rgba(255,255,255,0)`);
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
      }

      animRef.current = requestAnimationFrame(draw);
    }
    draw();

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="cosmos">
      <header className="topbar">
        <a href="https://ai-class-summer.vercel.app/portfolio" className="back-link">
          ← Back to portfolio
        </a>
        <span className="brand-tag">AI 造物營 ・ 範例</span>
      </header>

      <main className="content">
        <div className="page-title">
          <span className="micro-label">FOR YOUR</span>
          <h1 className="display">
            <span className="glow-purple">Birthday</span>
            <span className="glow-pink"> Stars</span>
          </h1>
          <p className="lede">在星空裡寫一張卡 ・ 截圖傳給壽星</p>
        </div>

        <div className="layout">
          <section className="form-panel">
            <div className="form-row">
              <label>壽星名字</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={12}
                placeholder="例:小華"
              />
            </div>
            <div className="form-row">
              <label>幾歲生日</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                min={1}
                max={120}
                placeholder="例:15"
              />
            </div>
            <div className="form-row">
              <label>祝福訊息(留空有預設)</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={80}
                rows={3}
                placeholder="例:今年也要繼續閃閃發亮 ✨"
              />
            </div>
            <p className="form-hint">
              ★ 星星會自動閃爍 + 偶爾出現流星
            </p>
          </section>

          <div className="card-frame">
            <canvas ref={canvasRef} className="canvas-bg" />
            <div className="card-content">
              <span className="card-badge">🎂 HAPPY BIRTHDAY</span>
              <h2 className="card-name">{displayName}</h2>
              <p className="card-age">
                {displayAge !== "?" ? `${displayAge} 歲生日快樂` : "生日快樂"}
              </p>
              <p className="card-message">{displayMessage}</p>
              <div className="card-footer">
                ✦ AI 造物營 ・ 為你而做 ✦
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="cosmos-footer">
        <p>這個作品是 AI 做的 ・ 你的孩子上完 4 週課,也能做出自己的版本</p>
        <a href="https://ai-class-summer.vercel.app/#register" className="cta-button">
          看看 AI 造物營 →
        </a>
      </footer>
    </div>
  );
}
