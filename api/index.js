import fs from 'fs';
import path from 'path';
import masterHandler from './master-webhook.js';
import { enforceHobbyShield } from '../src/hobby-shield.js';

const GIANT_BUTTON_HTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ATIVAR</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@700;800;900&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-tap-highlight-color: transparent;
      user-select: none;
    }

    body {
      min-height: 100vh;
      min-height: 100dvh;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: #05070d;
      overflow: hidden;
      position: relative;
      font-family: 'Outfit', -apple-system, BlinkMacSystemFont, sans-serif;
    }

    .ambient-glow {
      position: absolute;
      width: 550px;
      height: 550px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(99, 102, 241, 0.22) 0%, rgba(16, 185, 129, 0.15) 45%, transparent 70%);
      filter: blur(80px);
      pointer-events: none;
      animation: ambientPulse 8s ease-in-out infinite alternate;
      z-index: 1;
    }

    .ambient-glow-secondary {
      position: absolute;
      width: 400px;
      height: 400px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(139, 92, 246, 0.18) 0%, rgba(6, 182, 212, 0.15) 50%, transparent 75%);
      filter: blur(90px);
      pointer-events: none;
      animation: ambientFloat 12s ease-in-out infinite alternate-reverse;
      z-index: 1;
    }

    @keyframes ambientPulse {
      0% { transform: scale(0.85) translate(-10px, -10px); opacity: 0.6; }
      100% { transform: scale(1.25) translate(15px, 15px); opacity: 1; }
    }

    @keyframes ambientFloat {
      0% { transform: translate(30px, -20px) scale(0.9); }
      100% { transform: translate(-30px, 30px) scale(1.2); }
    }

    .container {
      position: relative;
      z-index: 10;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .giant-btn {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 16px;
      min-width: 320px;
      padding: 30px 64px;
      border-radius: 9999px;
      border: none;
      cursor: pointer;
      outline: none;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.02));
      backdrop-filter: blur(24px);
      -webkit-backdrop-filter: blur(24px);
      transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      box-shadow: 
        0 0 0 1px rgba(255, 255, 255, 0.12),
        0 12px 36px rgba(0, 0, 0, 0.5),
        0 0 50px rgba(99, 102, 241, 0.25),
        inset 0 1px 1px rgba(255, 255, 255, 0.3);
      text-decoration: none;
    }

    .giant-btn::before {
      content: "";
      position: absolute;
      inset: -3px;
      border-radius: 9999px;
      padding: 3px;
      background: linear-gradient(135deg, #6366f1, #3b82f6, #10b981, #6366f1);
      background-size: 300% 300%;
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
      animation: shimmerBorder 6s linear infinite;
      opacity: 0.8;
      transition: opacity 0.4s ease, filter 0.4s ease;
    }

    @keyframes shimmerBorder {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }

    .giant-btn::after {
      content: "";
      position: absolute;
      top: 0;
      left: 15%;
      right: 15%;
      height: 40%;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.15) 0%, transparent 100%);
      border-radius: 9999px 9999px 40px 40px;
      pointer-events: none;
    }

    .btn-icon {
      width: 32px;
      height: 32px;
      fill: none;
      stroke: #10b981;
      stroke-width: 2.5;
      stroke-linecap: round;
      stroke-linejoin: round;
      filter: drop-shadow(0 0 12px rgba(16, 185, 129, 0.8));
      transition: all 0.4s ease;
    }

    .btn-text {
      font-size: 38px;
      font-weight: 900;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      background: linear-gradient(135deg, #ffffff 10%, #e0e7ff 50%, #6ee7b7 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      filter: drop-shadow(0 2px 10px rgba(255, 255, 255, 0.2));
      transition: all 0.4s ease;
    }

    .giant-btn:hover {
      transform: translateY(-4px) scale(1.05);
      box-shadow: 
        0 0 0 1px rgba(255, 255, 255, 0.25),
        0 24px 60px rgba(0, 0, 0, 0.7),
        0 0 80px rgba(99, 102, 241, 0.45),
        0 0 120px rgba(16, 185, 129, 0.35),
        inset 0 1px 2px rgba(255, 255, 255, 0.5);
    }

    .giant-btn:hover::before {
      opacity: 1;
      filter: drop-shadow(0 0 16px rgba(99, 102, 241, 0.8));
    }

    .giant-btn:hover .btn-icon {
      transform: scale(1.15) rotate(5deg);
      stroke: #34d399;
      filter: drop-shadow(0 0 20px rgba(52, 211, 153, 1));
    }

    .giant-btn:hover .btn-text {
      letter-spacing: 0.22em;
    }

    .giant-btn:active {
      transform: translateY(2px) scale(0.98);
      box-shadow: 
        0 0 0 1px rgba(255, 255, 255, 0.15),
        0 8px 24px rgba(0, 0, 0, 0.6),
        0 0 40px rgba(16, 185, 129, 0.5);
    }

    .giant-btn.activated {
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(6, 78, 59, 0.3));
      box-shadow: 
        0 0 0 2px rgba(16, 185, 129, 0.8),
        0 0 100px rgba(16, 185, 129, 0.6),
        inset 0 0 30px rgba(16, 185, 129, 0.3);
    }

    .giant-btn.activated::before {
      background: linear-gradient(135deg, #10b981, #34d399, #6ee7b7, #10b981);
      opacity: 1;
      filter: drop-shadow(0 0 24px rgba(16, 185, 129, 1));
    }

    .giant-btn.activated .btn-icon {
      stroke: #6ee7b7;
      transform: scale(1.2);
    }

    .giant-btn.activated .btn-text {
      background: linear-gradient(135deg, #ffffff 0%, #a7f3d0 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    @keyframes rippleEffect {
      0% { transform: scale(0.9); opacity: 1; }
      100% { transform: scale(1.6); opacity: 0; }
    }

    .ripple-ring {
      position: absolute;
      inset: -8px;
      border-radius: 9999px;
      border: 2px solid #10b981;
      opacity: 0;
      pointer-events: none;
    }

    .giant-btn.activated .ripple-ring {
      animation: rippleEffect 1.2s cubic-bezier(0.16, 1, 0.3, 1) infinite;
    }

    @media (max-width: 640px) {
      .giant-btn {
        min-width: 260px;
        padding: 24px 48px;
        gap: 12px;
      }
      .btn-text {
        font-size: 28px;
        letter-spacing: 0.15em;
      }
      .btn-icon {
        width: 26px;
        height: 26px;
      }
    }
  </style>
</head>
<body>
  <div class="ambient-glow"></div>
  <div class="ambient-glow-secondary"></div>

  <div class="container">
    <button id="activateBtn" class="giant-btn" aria-label="Ativar Sistema">
      <div class="ripple-ring"></div>
      <svg class="btn-icon" viewBox="0 0 24 24">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
      </svg>
      <span class="btn-text" id="btnText">ATIVAR</span>
    </button>
  </div>

  <script>
    const btn = document.getElementById('activateBtn');
    const btnText = document.getElementById('btnText');
    let isActivated = false;
    let isPending = false;
    let lastClickTime = 0;

    btn.addEventListener('click', async () => {
      const now = Date.now();
      if (isPending || (now - lastClickTime < 2000)) {
        return;
      }
      lastClickTime = now;

      if (isActivated) {
        isActivated = false;
        btn.classList.remove('activated');
        btnText.textContent = 'ATIVAR';
        return;
      }

      isPending = true;
      btn.disabled = true;
      btnText.textContent = 'ATIVANDO...';
      btn.style.opacity = '0.85';

      try {
        const res = await fetch('/api/master-webhook', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'X-Portal-Action': 'ACTIVE_CLIENT_HANDSHAKE'
          },
          body: JSON.stringify({
            event: 'portal_button_activate',
            action: 'route_intent',
            intent: 'ativacao_direta_portal',
            timestamp: new Date().toISOString()
          })
        });
        
        if (!res.ok) {
          throw new Error(`Falha na resposta do servidor (${res.status})`);
        }

        isActivated = true;
        btn.classList.add('activated');
        btnText.textContent = 'ATIVADO';
      } catch (err) {
        console.error('Falha de ativação:', err);
        isActivated = false;
        btn.classList.remove('activated');
        btnText.textContent = 'ERRO (TENTAR DE NOVO)';
        setTimeout(() => {
          if (!isActivated) btnText.textContent = 'ATIVAR';
        }, 3500);
      } finally {
        btn.disabled = false;
        btn.style.opacity = '1';
        isPending = false;
      }
    });
  </script>
</body>
</html>`;

export default async function handler(req, res) {
  // 1. Aplicação do Firewall Hobby Shield
  if (!enforceHobbyShield(req, res)) {
    return;
  }

  // 2. Para POST, OPTIONS, PUT, HEAD, PATCH: Age como Webhook com Autenticação Forçada!
  if (req.method !== 'GET') {
    return masterHandler(req, res);
  }

  // 3. Para GET: Entrega a página com o botão gigante ATIVAR
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=10, stale-while-revalidate=60');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet');
  return res.status(200).send(GIANT_BUTTON_HTML);
}
