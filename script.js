        // ===== INITIALIZATION =====
        let pyodide = null;
        let currentQuestion = 0;
        let score = 0;
        let timer = null;
        let timeLeft = 60;
        let selectedAnswer = null;
        let answered = false;
        const defaultCodes = {};

        // QCM Questions
        const qcmQuestions = [
            {
                question: "Une primitive de $f(x) = 3x^2$ sur $\\mathbb{R}$ est :",
                options: ["$x^3$", "$3x^3$", "$x^3 + C$", "Toutes ces reponses"],
                correct: 3,
                explanation: "$x^3$ est UNE primitive. $x^3 + C$ est LA FORME GENERALE. La reponse complete inclut toutes les primitives."
            },
            {
                question: "Les solutions de $y' = 3y$ sont :",
                options: ["$y = e^{3x}$", "$y = Ce^{3x}$", "$y = Ce^{-3x}$", "$y = 3e^x$"],
                correct: 1,
                explanation: "L'equation $y' = ay$ a pour solutions $y = Ce^{ax}$. Ici $a = 3$, donc $y = Ce^{3x}$."
            },
            {
                question: "Une primitive de $\\frac{1}{x}$ sur $]0, +\\infty[$ est :",
                options: ["$\\ln x$", "$\\ln|x|$", "$-\\frac{1}{x^2}$", "$\\ln x + C$"],
                correct: 3,
                explanation: "Toutes les primitives de $1/x$ sur $]0,+\\infty[$ sont $\\ln x + C$. La question demande UNE primitive, donc $\\ln x + C$ represente toutes les primitives."
            },
            {
                question: "La solution de $y' = -2y$ avec $y(0) = 5$ est :",
                options: ["$y = 5e^{-2x}$", "$y = 5e^{2x}$", "$y = -2e^{5x}$", "$y = e^{-2x+5}$"],
                correct: 0,
                explanation: "Solution generale : $y = Ce^{-2x}$. Avec $y(0) = C = 5$, donc $y = 5e^{-2x}$."
            },
            {
                question: "Une primitive de $e^{-3x}$ est :",
                options: ["$-3e^{-3x}$", "$-\\frac{1}{3}e^{-3x}$", "$\\frac{1}{3}e^{-3x}$", "$e^{-3x}$"],
                correct: 1,
                explanation: "La derivee de $-\\frac{1}{3}e^{-3x}$ est $-\\frac{1}{3} \\times (-3)e^{-3x} = e^{-3x}$."
            },
            {
                question: "Les solutions de $y' = 2y + 4$ sont :",
                options: ["$y = Ce^{2x} - 2$", "$y = Ce^{2x} + 2$", "$y = Ce^{2x}$", "$y = -2$"],
                correct: 0,
                explanation: "Solution equilibre : $y_p = -b/a = -2$. Solution generale : $y = Ce^{2x} - 2$."
            },
            {
                question: "Si $F$ et $G$ sont deux primitives de $f$ sur $I$, alors :",
                options: ["$F = G$", "$F - G$ est constante", "$F + G$ est constante", "$F \\cdot G$ est constante"],
                correct: 1,
                explanation: "$(F-G)' = F' - G' = f - f = 0$, donc $F-G$ est constante sur $I$."
            },
            {
                question: "La solution de $y' = y$ avec $y(0) = e$ est :",
                options: ["$y = e^x$", "$y = e \\cdot e^x = e^{x+1}$", "$y = e + x$", "$y = ex$"],
                correct: 1,
                explanation: "$y' = y$ donc $y = Ce^x$. Avec $y(0) = C = e$, on a $y = e \\cdot e^x = e^{x+1}$."
            },
            {
                question: "Une primitive de $\\cos(2x)$ est :",
                options: ["$\\sin(2x)$", "$-\\sin(2x)$", "$\\frac{1}{2}\\sin(2x)$", "$-\\frac{1}{2}\\sin(2x)$"],
                correct: 2,
                explanation: "La derivee de $\\frac{1}{2}\\sin(2x)$ est $\\frac{1}{2} \\times 2\\cos(2x) = \\cos(2x)$."
            },
            {
                question: "Si $y' = -0.1y$ et $y(0) = 100$, alors $\\lim_{t \\to +\\infty} y(t) = $",
                options: ["$+\\infty$", "$-\\infty$", "$0$", "$100$"],
                correct: 2,
                explanation: "Solution : $y = 100e^{-0.1t}$. Quand $t \\to +\\infty$, $e^{-0.1t} \\to 0$, donc $y \\to 0$."
            }
        ];

        // ===== PYODIDE =====
        async function initPyodide() {
            const statusEl = document.getElementById('py-status');
            try {
                statusEl.textContent = 'Chargement...';
                statusEl.className = 'px-3 py-1 rounded-full text-sm bg-yellow-900/50 text-yellow-400';
                pyodide = await loadPyodide();
                statusEl.textContent = 'Pret';
                statusEl.className = 'px-3 py-1 rounded-full text-sm bg-purple-900/50 text-purple-400';
            } catch (error) {
                statusEl.textContent = 'Erreur';
                statusEl.className = 'px-3 py-1 rounded-full text-sm bg-red-900/50 text-red-400';
            }
        }

        async function runCode(inputId, outputId) {
            if (!pyodide) {
                document.getElementById(outputId).textContent = 'Python en cours de chargement...';
                return;
            }
            const code = document.getElementById(inputId).value;
            const outputEl = document.getElementById(outputId);
            outputEl.textContent = 'Execution...';
            try {
                pyodide.runPython(`import sys; from io import StringIO; sys.stdout = StringIO()`);
                await pyodide.runPythonAsync(code);
                const stdout = pyodide.runPython('sys.stdout.getvalue()');
                outputEl.textContent = stdout || 'Execution terminee.';
            } catch (error) {
                outputEl.textContent = 'Erreur:\n' + error.message;
            }
        }

        function downloadCode(inputId, filename) {
            const code = document.getElementById(inputId).value;
            const blob = new Blob([code], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }

        function resetCode(inputId) {
            if (defaultCodes[inputId]) {
                document.getElementById(inputId).value = defaultCodes[inputId];
            }
        }

        // ===== TABS =====
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
                if (typeof renderMathInElement !== 'undefined') {
                    renderMathInElement(document.getElementById('tab-' + btn.dataset.tab), {
                        delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}]
                    });
                }
            });
        });

        // ===== ACCORDION =====
        function toggleAccordion(header) {
            const content = header.nextElementSibling;
            const icon = header.querySelector('.accordion-icon');
            content.classList.toggle('open');
            icon.style.transform = content.classList.contains('open') ? 'rotate(180deg)' : '';
            if (content.classList.contains('open') && typeof renderMathInElement !== 'undefined') {
                renderMathInElement(content, {
                    delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}]
                });
            }
        }

        // ===== QCM =====
        function startQCM() {
            currentQuestion = 0;
            score = 0;
            selectedAnswer = null;
            answered = false;
            document.getElementById('qcm-start').classList.add('hidden');
            document.getElementById('qcm-results').classList.add('hidden');
            document.getElementById('qcm-controls').classList.remove('hidden');
            showQuestion();
        }

        function showQuestion() {
            if (currentQuestion >= qcmQuestions.length) { showResults(); return; }
            const q = qcmQuestions[currentQuestion];
            answered = false;
            selectedAnswer = null;
            document.getElementById('qcm-progress').textContent = `${currentQuestion + 1}/${qcmQuestions.length}`;
            document.getElementById('qcm-bar').style.width = `${((currentQuestion + 1) / qcmQuestions.length) * 100}%`;
            document.getElementById('qcm-question').innerHTML = `<p class="text-xl font-semibold mb-6">${q.question}</p>`;
            document.getElementById('qcm-options').innerHTML = q.options.map((opt, idx) => `
                <button class="qcm-option w-full text-left" onclick="selectAnswer(${idx})">
                    <span class="font-semibold mr-3">${String.fromCharCode(65 + idx)}.</span> ${opt}
                </button>
            `).join('');
            document.getElementById('qcm-validate').disabled = true;
            document.getElementById('qcm-validate').classList.remove('hidden');
            document.getElementById('qcm-next').classList.add('hidden');
            document.getElementById('qcm-feedback').classList.add('hidden');
            if (typeof renderMathInElement !== 'undefined') {
                renderMathInElement(document.getElementById('qcm-question'), {
                    delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}]
                });
            }
            startTimer();
        }

        function selectAnswer(idx) {
            if (answered) return;
            selectedAnswer = idx;
            document.querySelectorAll('.qcm-option').forEach((opt, i) => opt.classList.toggle('selected', i === idx));
            document.getElementById('qcm-validate').disabled = false;
        }

        function validateAnswer() {
            if (answered || selectedAnswer === null) return;
            answered = true;
            clearInterval(timer);
            const q = qcmQuestions[currentQuestion];
            const isCorrect = selectedAnswer === q.correct;
            if (isCorrect) score++;
            document.querySelectorAll('.qcm-option').forEach((opt, i) => {
                if (i === q.correct) opt.classList.add('correct');
                else if (i === selectedAnswer && !isCorrect) opt.classList.add('incorrect');
            });
            const feedbackEl = document.getElementById('qcm-feedback');
            feedbackEl.classList.remove('hidden');
            feedbackEl.className = `mb-6 p-4 rounded-lg ${isCorrect ? 'bg-emerald-900/30 border border-emerald-500' : 'bg-red-900/30 border border-red-500'}`;
            feedbackEl.innerHTML = `<p class="font-semibold ${isCorrect ? 'text-emerald-400' : 'text-red-400'}">${isCorrect ? 'Correct !' : 'Incorrect'}</p><p class="mt-2 text-gray-300">${q.explanation}</p>`;
            if (typeof renderMathInElement !== 'undefined') {
                renderMathInElement(feedbackEl, { delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}] });
            }
            document.getElementById('qcm-validate').classList.add('hidden');
            document.getElementById('qcm-next').classList.remove('hidden');
        }

        function nextQuestion() { currentQuestion++; showQuestion(); }

        function startTimer() {
            timeLeft = 60;
            updateTimerDisplay();
            clearInterval(timer);
            timer = setInterval(() => {
                timeLeft--;
                updateTimerDisplay();
                if (timeLeft <= 0) { clearInterval(timer); if (!answered) validateAnswer(); }
            }, 1000);
        }

        function updateTimerDisplay() {
            document.getElementById('timer-text').textContent = timeLeft;
            const circle = document.getElementById('timer-circle');
            circle.style.strokeDashoffset = 283 * (1 - timeLeft / 60);
            if (timeLeft <= 10) { circle.classList.add('danger'); circle.classList.remove('warning'); }
            else if (timeLeft <= 20) { circle.classList.add('warning'); circle.classList.remove('danger'); }
            else { circle.classList.remove('warning', 'danger'); }
        }

        function showResults() {
            clearInterval(timer);
            document.getElementById('qcm-controls').classList.add('hidden');
            document.getElementById('qcm-question').innerHTML = '';
            document.getElementById('qcm-options').innerHTML = '';
            document.getElementById('qcm-feedback').classList.add('hidden');
            document.getElementById('qcm-results').classList.remove('hidden');
            const percentage = Math.round((score / qcmQuestions.length) * 100);
            let comment = '', color = '';
            if (percentage >= 80) { comment = 'Excellent ! Maitrise parfaite.'; color = 'text-emerald-400'; }
            else if (percentage >= 60) { comment = 'Bien ! Continuez.'; color = 'text-yellow-400'; }
            else { comment = 'A revoir.'; color = 'text-red-400'; }
            document.getElementById('qcm-score').innerHTML = `<span class="${color}">${score}/${qcmQuestions.length}</span> <span class="text-gray-400">(${percentage}%)</span><br><span class="text-lg">${comment}</span>`;
            document.getElementById('qcm-details').innerHTML = `<p class="text-gray-400 mt-4">Repartition :</p><ul class="mt-2 space-y-1"><li class="text-emerald-400">Correctes : ${score}</li><li class="text-red-400">Incorrectes : ${qcmQuestions.length - score}</li></ul>`;
        }

        function restartQCM() {
            document.getElementById('qcm-results').classList.add('hidden');
            document.getElementById('qcm-start').classList.remove('hidden');
            document.getElementById('qcm-progress').textContent = '1/10';
            document.getElementById('qcm-bar').style.width = '10%';
            document.getElementById('timer-text').textContent = '60';
            document.getElementById('timer-circle').style.strokeDashoffset = 0;
            document.getElementById('timer-circle').classList.remove('warning', 'danger');
        }

        // ===== MOBILE MENU =====
        document.getElementById('mobile-menu-btn').addEventListener('click', () => {
            document.getElementById('mobile-menu').classList.toggle('hidden');
        });
        document.querySelectorAll('#mobile-menu a').forEach(link => {
            link.addEventListener('click', () => document.getElementById('mobile-menu').classList.add('hidden'));
        });

        // ===== SCROLL REVEAL =====
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('visible'); });
        }, { threshold: 0.1 });
        document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

        // ===== PARTICLES =====
        function createParticles() {
            const container = document.getElementById('particles');
            for (let i = 0; i < 25; i++) {
                const particle = document.createElement('div');
                particle.className = 'particle';
                particle.style.left = Math.random() * 100 + '%';
                particle.style.width = (3 + Math.random() * 4) + 'px';
                particle.style.height = particle.style.width;
                particle.style.background = Math.random() > 0.5 ? 'var(--accent-primary)' : 'var(--accent-alt)';
                particle.style.animationDelay = Math.random() * 30 + 's';
                particle.style.animationDuration = (24 + Math.random() * 15) + 's';
                container.appendChild(particle);
            }
        }

        // ===== KATEX =====
        function initKaTeX() {
            if (typeof renderMathInElement !== 'undefined') {
                renderMathInElement(document.body, { delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}] });
            }
        }

        // ===== SAVE DEFAULT CODES =====
        function saveDefaultCodes() {
            ['code1', 'code2', 'code3', 'code4'].forEach(id => { defaultCodes[id] = document.getElementById(id).value; });
        }

        // ===== INIT =====
        document.addEventListener('DOMContentLoaded', () => {
            createParticles();
            initPyodide();
            saveDefaultCodes();
            setTimeout(initKaTeX, 500);
        });