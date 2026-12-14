document.addEventListener('DOMContentLoaded', () => {
  // 1. Navigation Active State on Click
  const navBtns = document.querySelectorAll('.nav-btn');
  navBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      navBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
    });
  });

  // 2. Interactive 3D Perspective Tilt on Mouse Movement
  const viewport = document.getElementById('isometricViewport');
  const board3D = document.getElementById('board3D');

  if (viewport && board3D) {
    viewport.addEventListener('mousemove', (e) => {
      const rect = viewport.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Normalization between -1 and 1
      const xNorm = (x / rect.width) * 2 - 1;
      const yNorm = (y / rect.height) * 2 - 1;

      // Base: rotateX(54deg) rotateZ(-34deg)
      const targetRotateX = 54 + yNorm * 12;
      const targetRotateZ = -34 + xNorm * 15;

      board3D.style.transform = `rotateX(${targetRotateX}deg) rotateZ(${targetRotateZ}deg)`;
    });

    viewport.addEventListener('mouseleave', () => {
      board3D.style.transform = `rotateX(54deg) rotateZ(-34deg)`;
    });
  }

  // 3. Real-Time Telemetry Latency Jitter
  const liveLatencyEl = document.getElementById('liveLatency');
  const telemetryInspectEl = document.getElementById('telemetryInspection');

  setInterval(() => {
    const jitter = (1.85 + Math.random() * 0.6).toFixed(2);
    if (liveLatencyEl) liveLatencyEl.textContent = `${jitter} ms`;
    if (telemetryInspectEl) telemetryInspectEl.textContent = `${jitter} ms`;
  }, 2200);

  // 4. Smooth Counter Animation on Scroll
  const statNumbers = document.querySelectorAll('.stat-num[data-target]');
  let hasAnimatedStats = false;

  const animateCounters = () => {
    statNumbers.forEach((el) => {
      const target = parseFloat(el.getAttribute('data-target'));
      const prefix = el.getAttribute('data-prefix') || '';
      const suffix = el.getAttribute('data-suffix') || '';
      const isDecimal = target % 1 !== 0;
      const duration = 1800;
      const startTime = performance.now();

      const updateCounter = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing out quadratic
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const currentVal = progress === 1 ? target : (target * easeOut);

        el.textContent = `${prefix}${isDecimal ? currentVal.toFixed(3) : Math.floor(currentVal)}${suffix}`;

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        }
      };

      requestAnimationFrame(updateCounter);
    });
  };

  const statsStrip = document.querySelector('.stats-strip');
  if (statsStrip) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !hasAnimatedStats) {
          hasAnimatedStats = true;
          animateCounters();
        }
      });
    }, { threshold: 0.3 });

    observer.observe(statsStrip);
  }

  // 5. Live Simulated Telemetry Stream in Terminal
  const consoleEl = document.querySelector('#codeConsole pre code');
  const simulatedLogs = [
    '<span class="code-comment">// Security health probe active...</span>',
    '<span class="code-cyan">&gt; TLS 1.3 mutual-handshake confirmed for tenant pool</span>',
    '<span class="code-green">&gt; Zero cross-tenant leakage observed across 12 pods</span>',
    '<span class="code-cyan">&gt; Redis keyspace sync latency: 0.82ms</span>'
  ];

  let logIndex = 0;
  setInterval(() => {
    if (consoleEl && logIndex < simulatedLogs.length) {
      const newLine = document.createElement('div');
      newLine.style.marginTop = '6px';
      newLine.innerHTML = simulatedLogs[logIndex];
      consoleEl.appendChild(newLine);
      logIndex++;
    }
  }, 4000);

  // 6. Watch 3D Architecture Demo Button 360 Spin Sweep
  const playDemoBtn = document.getElementById('playDemoBtn');
  if (playDemoBtn && board3D) {
    playDemoBtn.addEventListener('click', () => {
      board3D.style.transition = 'transform 1.8s cubic-bezier(0.2, 0.8, 0.2, 1)';
      board3D.style.transform = 'rotateX(54deg) rotateZ(326deg)';

      setTimeout(() => {
        board3D.style.transition = 'transform 0.2s cubic-bezier(0.1, 0.9, 0.2, 1)';
        board3D.style.transform = 'rotateX(54deg) rotateZ(-34deg)';
      }, 1900);
    });
  }
});