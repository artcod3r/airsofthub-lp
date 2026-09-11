    // API Base URL
    const API_BASE_URL = 'https://api-dev.airsofthub.app/api/v1';

    // Copy PIX key functionality
    const copyPixBtn = document.getElementById('copy-pix-btn');
    const pixKeyText = document.getElementById('pix-key-text');
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-msg');

    function showToast(msg) {
      toastMsg.textContent = msg;
      toast.classList.add('show');
      setTimeout(() => {
        toast.classList.remove('show');
      }, 3000);
    }

    if (copyPixBtn && pixKeyText) {
      copyPixBtn.addEventListener('click', async () => {
        const textToCopy = pixKeyText.textContent.trim();
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(textToCopy);
          } else {
            const input = document.createElement('input');
            input.value = textToCopy;
            document.body.appendChild(input);
            input.select();
            document.execCommand('copy');
            document.body.removeChild(input);
          }
          showToast('Chave PIX copiada para a área de transferência!');
        } catch (err) {
          showToast('Erro ao copiar chave: ' + textToCopy);
        }
      });
    }

    // Textarea character counter
    const reasonInput = document.getElementById('reason');
    const charCount = document.getElementById('char-count');
    if (reasonInput && charCount) {
      reasonInput.addEventListener('input', () => {
        charCount.textContent = `${reasonInput.value.length}/300`;
      });
    }

    // Number animation utility
    function animateCount(el, start, end, duration) {
      if (start === end) {
        el.textContent = end;
        return;
      }
      const startTime = performance.now();
      function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const current = Math.round(start + (end - start) * (1 - Math.pow(1 - progress, 3)));
        el.textContent = current;
        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          el.textContent = end;
        }
      }
      requestAnimationFrame(update);
    }

    // Fetch leads count on load
    async function fetchLeadsCount() {
      const countEl = document.getElementById('leads-count');
      if (!countEl) return;

      try {
        const response = await fetch(`${API_BASE_URL}/leads/count`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        const finalCount = typeof data.count === 'number' ? data.count : parseInt(data.count, 10);
        if (!isNaN(finalCount)) {
          const currentVal = parseInt(countEl.textContent, 10) || 0;
          animateCount(countEl, currentVal, finalCount, 1200);
        }
      } catch (err) {
        console.warn('Não foi possível obter contador da API, mantendo valor padrão:', err);
      }
    }

    // Form submission
    const betaForm = document.getElementById('beta-form');
    const submitBtn = document.getElementById('submit-btn');
    const formErrorAlert = document.getElementById('form-error-alert');
    const formErrorText = document.getElementById('form-error-text');
    const formSuccessBox = document.getElementById('form-success-box');
    const formCardHeader = document.getElementById('form-card-header');
    const successOperatorName = document.getElementById('success-operator-name');

    if (betaForm) {
      betaForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Oculta alertas anteriores
        formErrorAlert.style.display = 'none';

        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const state = document.getElementById('state').value;
        const experience = document.getElementById('experience').value;
        const comment = (document.getElementById('reason').value || '').trim();

        if (!name || !email || !state || !experience) {
          formErrorText.textContent = 'Preencha todos os campos obrigatórios (*).';
          formErrorAlert.style.display = 'flex';
          return;
        }

        const originalBtnHtml = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
          <div class="btn-spinner"></div>
          <span>ENVIANDO DADOS...</span>
        `;

        try {
          const payload = {
            name,
            email,
            state,
            experience,
            comment
          };

          const response = await fetch(`${API_BASE_URL}/leads`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
          });

          const data = await response.json().catch(() => ({}));

          if (response.ok) {
            // Sucesso inline
            betaForm.style.display = 'none';
            if (formCardHeader) formCardHeader.style.display = 'none';
            if (successOperatorName) successOperatorName.textContent = name.toUpperCase();
            formSuccessBox.style.display = 'flex';

            showToast('Inscrição confirmada com sucesso!');

            // Incrementa contador em tela
            const countEl = document.getElementById('leads-count');
            if (countEl) {
              const currentVal = parseInt(countEl.textContent, 10) || 0;
              animateCount(countEl, currentVal, currentVal + 1, 800);
            }
          } else {
            // Erro da API
            const errorMsg = data.message || data.error || (response.status === 409
              ? 'Este e-mail já está cadastrado na fila beta.'
              : 'Não foi possível processar o cadastro. Verifique os dados e tente novamente.');
            formErrorText.textContent = errorMsg;
            formErrorAlert.style.display = 'flex';
            showToast(errorMsg);
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHtml;
          }
        } catch (err) {
          console.error('Erro na requisição:', err);
          const errorMsg = 'Falha de conexão com os servidores. Tente novamente em instantes.';
          formErrorText.textContent = errorMsg;
          formErrorAlert.style.display = 'flex';
          showToast(errorMsg);
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
      });
    }

    // Initialize count on DOM ready
    fetchLeadsCount();

    // Smooth active nav link switching on scroll
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links .nav-link');

    window.addEventListener('scroll', () => {
      let current = '';
      sections.forEach(section => {
        const sectionTop = section.offsetTop - 80;
        if (window.pageYOffset >= sectionTop) {
          current = section.getAttribute('id');
        }
      });

      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
          link.classList.add('active');
        }
      });
    });
