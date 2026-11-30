(function () {
  const canvas = document.getElementById('storm-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  // Dense drifting clouds at top & mid sky
  const clouds = Array.from({ length: 30 }, (_, idx) => ({
    x: Math.random() * w,
    y: (idx % 3) * (h * 0.13) + Math.random() * 55,
    r: 180 + Math.random() * 270,
    speed: (idx % 2 === 0 ? 1 : -1) * (0.28 + Math.random() * 0.48),
    baseAlpha: 0.28 + Math.random() * 0.22
  }));

  // Heavy rain across whole screen starting from top
  const raindrops = Array.from({ length: 260 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    len: 16 + Math.random() * 24,
    speedY: 14 + Math.random() * 10,
    speedX: -3.0 - Math.random() * 1.8,
    alpha: 0.25 + Math.random() * 0.4
  }));

  let flashAlpha = 0;
  let bolts = [];
  let nextLightning = performance.now() + 800;

  function createBranchingBolt() {
    const startX = w * (0.1 + Math.random() * 0.8);
    let currX = startX;
    let currY = 0;
    const mainPts = [{ x: currX, y: currY }];
    const branchList = [];
    const steps = 14 + Math.floor(Math.random() * 8);

    for (let i = 0; i < steps; i++) {
      currX += (Math.random() - 0.5) * 80;
      currY += (h * 0.7) / steps;
      mainPts.push({ x: currX, y: currY });

      if (i > 2 && i < steps - 2 && Math.random() < 0.42) {
        let bx = currX;
        let by = currY;
        const bPts = [{ x: bx, y: by }];
        const dir = Math.random() < 0.5 ? -1 : 1;
        for (let b = 0; b < 5; b++) {
          bx += dir * (16 + Math.random() * 28);
          by += 18 + Math.random() * 24;
          bPts.push({ x: bx, y: by });
        }
        branchList.push(bPts);
      }
    }
    return { mainPts, branchList };
  }

  function triggerThunder() {
    flashAlpha = 0.6 + Math.random() * 0.3;
    bolts = [createBranchingBolt()];
    if (Math.random() < 0.5) {
      bolts.push(createBranchingBolt());
    }
    setTimeout(() => {
      flashAlpha = Math.max(flashAlpha, 0.52);
    }, 110);
  }

  function animateStorm(now) {
    ctx.clearRect(0, 0, w, h);

    if (now >= nextLightning) {
      triggerThunder();
      nextLightning = now + 1700 + Math.random() * 2600;
    }

    // Top & sky drifting storm clouds
    for (const c of clouds) {
      c.x += c.speed;
      if (c.x - c.r > w) c.x = -c.r;
      if (c.x + c.r < 0) c.x = w + c.r;

      const lit = flashAlpha * 0.7;
      const grad = ctx.createRadialGradient(c.x, c.y, c.r * 0.12, c.x, c.y, c.r);
      grad.addColorStop(
        0,
        `rgba(${36 + Math.floor(lit * 185)}, ${46 + Math.floor(lit * 200)}, ${70 + Math.floor(lit * 215)}, ${Math.min(0.78, c.baseAlpha + lit * 0.45)})`
      );
      grad.addColorStop(0.55, `rgba(18, 25, 40, ${Math.min(0.62, c.baseAlpha * 0.72)})`);
      grad.addColorStop(1, 'rgba(6, 10, 18, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lightning flash + bolts
    if (flashAlpha > 0.01) {
      ctx.fillStyle = `rgba(195, 222, 255, ${flashAlpha * 0.68})`;
      ctx.fillRect(0, 0, w, h);

      if (flashAlpha > 0.14) {
        ctx.save();
        ctx.shadowColor = '#93c5fd';
        ctx.shadowBlur = 26;

        for (const bolt of bolts) {
          ctx.strokeStyle = `rgba(245, 250, 255, ${Math.min(1, flashAlpha * 2.1)})`;
          ctx.lineWidth = 2.7;
          ctx.beginPath();
          ctx.moveTo(bolt.mainPts[0].x, bolt.mainPts[0].y);
          for (let i = 1; i < bolt.mainPts.length; i++) {
            ctx.lineTo(bolt.mainPts[i].x, bolt.mainPts[i].y);
          }
          ctx.stroke();

          ctx.lineWidth = 1.35;
          ctx.strokeStyle = `rgba(191, 219, 254, ${Math.min(0.92, flashAlpha * 1.85)})`;
          for (const br of bolt.branchList) {
            ctx.beginPath();
            ctx.moveTo(br[0].x, br[0].y);
            for (let j = 1; j < br.length; j++) {
              ctx.lineTo(br[j].x, br[j].y);
            }
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      flashAlpha *= 0.87;
    }

    // Rain falling from top
    ctx.lineWidth = 1.2;
    for (const r of raindrops) {
      ctx.strokeStyle = `rgba(186, 230, 253, ${r.alpha})`;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x + r.speedX * 1.4, r.y + r.len);
      ctx.stroke();

      r.x += r.speedX;
      r.y += r.speedY;
      if (r.y > h) {
        r.y = -25;
        r.x = Math.random() * (w + 140);
      }
      if (r.x < -70) r.x = w + 25;
    }

    requestAnimationFrame(animateStorm);
  }
  requestAnimationFrame(animateStorm);

  // Scroll reveal for cards
  const revealItems = document.querySelectorAll('.reveal-box');
  if (revealItems.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('shown');
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((el) => io.observe(el));
  }

  // Audio controls
  const music = document.getElementById('bg-music');
  const audioState = document.getElementById('audio-state');
  const playBtn = document.getElementById('play-btn');
  const muteBtn = document.getElementById('mute-btn');

  if (music && audioState && playBtn && muteBtn) {
    function syncAudioUI() {
      if (music.paused) {
        audioState.textContent = 'Audio: Paused';
        playBtn.textContent = 'Play';
      } else {
        audioState.textContent = music.muted ? 'Audio: Muted' : 'Audio: Playing';
        playBtn.textContent = 'Pause';
      }
      muteBtn.textContent = music.muted ? 'Unmute' : 'Mute';
    }

    music.volume = 0.65;
    music.play().then(syncAudioUI).catch(() => {
      syncAudioUI();
      const unlockOnce = () => {
        music.play().then(syncAudioUI).catch(() => {});
        document.removeEventListener('click', unlockOnce);
        document.removeEventListener('keydown', unlockOnce);
      };
      document.addEventListener('click', unlockOnce);
      document.addEventListener('keydown', unlockOnce);
    });

    playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (music.paused) music.play().catch(() => {});
      else music.pause();
      syncAudioUI();
    });

    muteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      music.muted = !music.muted;
      syncAudioUI();
    });

    music.addEventListener('play', syncAudioUI);
    music.addEventListener('pause', syncAudioUI);
  }
})();