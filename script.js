// ESTADO DE ACESSIBILIDADE
    let currentFontScale = 1.0;
    let isSpaced = false;
    let themeIndex = 0; // 0: Azul Padrão, 1: Alto Contraste Preto/Azul, 2: Azul Claro
    const themes = ['', 'theme-high-contrast', 'theme-light-blue'];

    // 1. AJUSTE DE FONTE (A+ e A-)
    function changeFontSize(delta) {
      currentFontScale = Math.min(Math.max(currentFontScale + delta, 0.8), 1.6);
      document.documentElement.style.setProperty('--font-scale', currentFontScale);
      announceAccessibility(`Tamanho do texto ajustado para ${Math.round(currentFontScale * 100)} porcento`);
    }

    // 2. ALTERNAR ESPAÇAMENTO DE LETRAS
    function toggleSpacing() {
      isSpaced = !isSpaced;
      document.documentElement.style.setProperty('--letter-spacing', isSpaced ? '2px' : '0px');
      announceAccessibility(isSpaced ? 'Espaçamento aumentado entre as letras' : 'Espaçamento normal restaurado');
    }

    // 3. ALTERNAR TEMAS DE CONTRASTE
    function cycleTheme() {
      if (themes[themeIndex]) {
        document.body.classList.remove(themes[themeIndex]);
      }
      themeIndex = (themeIndex + 1) % themes.length;
      if (themes[themeIndex]) {
        document.body.classList.add(themes[themeIndex]);
      }
      const names = ['Azul Padrão', 'Alto Contraste Escuro', 'Azul Claro'];
      announceAccessibility(`Modo de cor alterado para ${names[themeIndex]}`);
    }

    // 4. LEITOR DE ÁUDIO (TEXT-TO-SPEECH)
    let currentUtterance = null;

    function speakText(elementId) {
      const element = document.getElementById(elementId);
      if (!element) return;

      // Parar qualquer fala anterior
      window.speechSynthesis.cancel();

      const textToRead = element.innerText || element.textContent;
      currentUtterance = new SpeechSynthesisUtterance(textToRead);
      currentUtterance.lang = 'pt-BR';
      currentUtterance.rate = 0.95; // Velocidade um pouco mais calma para melhor compreensão

      const stopBtn = document.getElementById('btn-stop-audio');
      if (stopBtn) stopBtn.classList.remove('hidden');

      currentUtterance.onend = () => {
        if (stopBtn) stopBtn.classList.add('hidden');
      };

      currentUtterance.onerror = () => {
        if (stopBtn) stopBtn.classList.add('hidden');
      };

      window.speechSynthesis.speak(currentUtterance);
    }

    function stopSpeech() {
      window.speechSynthesis.cancel();
      const stopBtn = document.getElementById('btn-stop-audio');
      if (stopBtn) stopBtn.classList.add('hidden');
      announceAccessibility('Leitura de voz interrompida');
    }

    // ANÚNCIO VIA LEITOR DE TELA (Aria Live)
    function announceAccessibility(message) {
      let ariaAnnouncer = document.getElementById('aria-announcer');
      if (!ariaAnnouncer) {
        ariaAnnouncer = document.createElement('div');
        ariaAnnouncer.id = 'aria-announcer';
        ariaAnnouncer.setAttribute('aria-live', 'polite');
        ariaAnnouncer.className = 'sr-only';
        document.body.appendChild(ariaAnnouncer);
      }
      ariaAnnouncer.textContent = message;
    }

    // 5. LÓGICA DO MINI QUIZ
    function calculateQuiz(event) {
      event.preventDefault();

      const form = document.getElementById('quiz-form');
      const formData = new FormData(form);

      const q1 = formData.get('q1');
      const q2 = formData.get('q2');
      const q3 = formData.get('q3');

      // Mapeamento de contagem
      const scores = {
        misterio: 0,
        aventura: 0,
        reflexao: 0,
        superacao: 0,
        humor: 0
      };

      if (q1) scores[q1]++;
      if (q2) scores[q2]++;
      if (q3) scores[q3]++;

      // Encontrar a opção mais votada
      let highestCategory = 'misterio';
      let maxScore = -1;

      for (const [category, score] of Object.entries(scores)) {
        if (score > maxScore) {
          maxScore = score;
          highestCategory = category;
        }
      }

      // Mapear resultado para o livro ideal
      const bookResults = {
        misterio: {
          title: "Dom Casmurro (Machado de Assis)",
          description: "Você gosta de mistérios profundos, psicologia dos personagens e grandes dúvidas! Sua escolha ideal é Dom Casmurro.",
          link: "#livro-1-titulo"
        },
        aventura: {
          title: "Capitães da Areia (Jorge Amado)",
          description: "Você valoriza a amizade, a liberdade e histórias cheias de vida e união! Seu livro ideal é Capitães da Areia.",
          link: "#livro-2-titulo"
        },
        reflexao: {
          title: "A Hora da Estrela (Clarice Lispector)",
          description: "Você aprecia a sensibilidade, a poesia da vida cotidiana e momentos de reflexão! Seu livro ideal é A Hora da Estrela.",
          link: "#livro-3-titulo"
        },
        superacao: {
          title: "Vidas Secas (Graciliano Ramos)",
          description: "Você admira histórias reais de coragem, força de vontade e amor em família! Seu livro ideal é Vidas Secas.",
          link: "#livro-4-titulo"
        },
        humor: {
          title: "O Auto da Compadecida (Ariano Suassuna)",
          description: "Você ama dar boas risadas, personagens muito espertos e aventuras divertidas! Seu livro ideal é O Auto da Compadecida.",
          link: "#livro-5-titulo"
        }
      };

      const result = bookResults[highestCategory];
      const resultContainer = document.getElementById('quiz-result');
      const resultText = document.getElementById('result-text');
      const resultLink = document.getElementById('result-link');

      resultText.textContent = `Seu livro ideal é: ${result.title}. ${result.description}`;
      resultLink.href = result.link;

      resultContainer.classList.remove('hidden');
      resultContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });

      // Ler o resultado automaticamente para o usuário
      speakText('result-text');
    }