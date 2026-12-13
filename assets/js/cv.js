// ─── Theme Synchronization with Portfolio ───
    (function () {
      const htmlEl = document.documentElement;
      const themeToggleBtn = document.getElementById('themeToggleBtn');
      const themeLabel = document.getElementById('themeLabel');

      function applyTheme(theme) {
        htmlEl.setAttribute('data-theme', theme);
        if (themeLabel) themeLabel.textContent = (theme === 'dark') ? 'Dark' : 'Light';
        try { localStorage.setItem('babs_theme', theme); } catch (e) { }
      }

      const savedTheme = (function () {
        try {
          const value = localStorage.getItem('babs_theme');
          if (value === 'dark' || value === 'light') return value;
        } catch (error) { /* Storage may be unavailable. */ }
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      })();

      applyTheme(savedTheme);

      if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', function () {
          const current = htmlEl.getAttribute('data-theme') || 'light';
          applyTheme(current === 'dark' ? 'light' : 'dark');
        });
      }
    })();

    // ─── Print / Browser Save as PDF ───
    const printPdfBtn = document.getElementById('printPdfBtn');
    if (printPdfBtn) {
      printPdfBtn.addEventListener('click', function () {
        window.print();
      });
    }

    // ─── Return to Portfolio Navigation Safe Guard ───
    const returnLink = document.getElementById('returnPortfolioLink');
    if (returnLink && window.location.protocol === 'file:' && window.location.pathname.includes('portfolio')) {
      returnLink.href = 'index.html';
    }

    
    // Export the visible CV content so the text download cannot drift from the page.
    const downloadTxtBtn = document.getElementById('downloadTxtBtn');
    if (downloadTxtBtn) {
      downloadTxtBtn.addEventListener('click', function () {
        const cvDocument = document.querySelector('.cv-sheet');
        const cvText = cvDocument ? cvDocument.innerText.trim() : '';
        if (!cvText) return;

        const blob = new Blob([cvText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'Ahmed_Baba_Ahmed_CV.txt';
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
    }

