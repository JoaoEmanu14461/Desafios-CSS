 let currentDisplay = '0';
        let shouldReset = false;

        // Atualizar o display na tela
        function updateDisplay() {
            const display = document.getElementById('display');
            display.textContent = currentDisplay;
        }

        // Adicionar valores ao display
        function appendValue(value) {
            // Se deve resetar (após erro ou resultado)
            if (shouldReset) {
                currentDisplay = '0';
                shouldReset = false;
            }

            // Tratamento especial para porcentagem
            if (value === '%') {
                try {
                    let expression = currentDisplay.replace(/×/g, '*').replace(/÷/g, '/');
                    let evaluated = eval(expression);
                    if (!isNaN(evaluated) && isFinite(evaluated)) {
                        currentDisplay = (evaluated / 100).toString();
                        // Remove trailing zeros desnecessários
                        if (currentDisplay.includes('.')) {
                            currentDisplay = parseFloat(currentDisplay).toString();
                        }
                    } else {
                        currentDisplay = 'Erro';
                        shouldReset = true;
                    }
                    updateDisplay();
                    return;
                } catch {
                    currentDisplay = 'Erro';
                    shouldReset = true;
                    updateDisplay();
                    return;
                }
            }

            // Impedir operador consecutivo
            const lastChar = currentDisplay.slice(-1);
            const operators = ['+', '-', '*', '/', '×', '÷'];
            
            if (operators.includes(lastChar) && operators.includes(value)) {
                return;
            }

            // Impedir múltiplos pontos decimais no mesmo número
            if (value === '.') {
                // Pegar o último número da expressão
                const parts = currentDisplay.split(/[+\-*/×÷]/);
                const lastNumber = parts[parts.length - 1];
                if (lastNumber.includes('.')) {
                    return; // Já tem ponto neste número
                }
            }

            // Impedir começar com operador (exceto - para negativo)
            if (currentDisplay === '0' && !operators.includes(value) && value !== '.') {
                currentDisplay = value;
            } 
            // Impedir começar com × ou ÷
            else if (currentDisplay === '0' && (value === '×' || value === '÷' || value === '*')) {
                return;
            }
            else {
                // Limitar tamanho do display
                if (currentDisplay.length < 25) {
                    currentDisplay += value;
                }
            }

            updateDisplay();
        }

        // Limpar completamente a tela
        function clearDisplay() {
            currentDisplay = '0';
            shouldReset = false;
            updateDisplay();
        }

        // Apagar o último caractere
        function deleteLast() {
            if (shouldReset) {
                clearDisplay();
                return;
            }
            
            if (currentDisplay === 'Erro' || currentDisplay === 'Erro de sintaxe' || currentDisplay === 'Erro: divisão por zero') {
                currentDisplay = '0';
            } else if (currentDisplay.length === 1) {
                currentDisplay = '0';
            } else {
                currentDisplay = currentDisplay.slice(0, -1);
                if (currentDisplay === '' || currentDisplay === '-') {
                    currentDisplay = '0';
                }
            }
            updateDisplay();
        }

        // Calcular o resultado
        function calculateResult() {
            // Se já está em erro, limpar e sair
            if (currentDisplay === 'Erro' || currentDisplay === 'Erro de sintaxe' || currentDisplay === 'Erro: divisão por zero') {
                clearDisplay();
                return;
            }

            if (currentDisplay === '' || currentDisplay === '0') {
                return;
            }

            try {
                // Substituir × por * e ÷ por /
                let expression = currentDisplay.replace(/×/g, '*').replace(/÷/g, '/');
                
                // Verificar se a expressão termina com operador
                if (/[+\-*/]$/.test(expression)) {
                    currentDisplay = 'Erro de sintaxe';
                    shouldReset = true;
                    updateDisplay();
                    return;
                }

                // Verificar se há divisão por zero
                if (expression.includes('/0') && !expression.includes('/0.')) {
                    // Verificar se não é algo como 0/0
                    if (!expression.match(/\/0[^0-9]/) && expression !== '0/0') {
                        currentDisplay = 'Erro: divisão por zero';
                        shouldReset = true;
                        updateDisplay();
                        return;
                    }
                }

                // Calcular usando eval
                let result = eval(expression);
                
                // Verificar divisão por zero (caso o eval retorne Infinity)
                if (!isFinite(result)) {
                    currentDisplay = 'Erro: divisão por zero';
                    shouldReset = true;
                    updateDisplay();
                    return;
                }

                // Verificar se é NaN
                if (isNaN(result)) {
                    currentDisplay = 'Erro de sintaxe';
                    shouldReset = true;
                    updateDisplay();
                    return;
                }

                // Arredondar para evitar decimais muito grandes
                if (Number.isInteger(result)) {
                    currentDisplay = result.toString();
                } else {
                    // Limitar a 8 casas decimais
                    currentDisplay = parseFloat(result.toFixed(8)).toString();
                }
                
                shouldReset = true;
                updateDisplay();
            } catch (error) {
                currentDisplay = 'Erro de sintaxe';
                shouldReset = true;
                updateDisplay();
            }
        }

        // Eventos de teclado
        document.addEventListener('keydown', (event) => {
            const key = event.key;
            
            // Números
            if (/[0-9]/.test(key)) {
                event.preventDefault();
                appendValue(key);
            }
            // Operadores
            else if (key === '+') {
                event.preventDefault();
                appendValue('+');
            }
            else if (key === '-') {
                event.preventDefault();
                appendValue('-');
            }
            else if (key === '*') {
                event.preventDefault();
                appendValue('*');
            }
            else if (key === '/') {
                event.preventDefault();
                appendValue('/');
            }
            // Enter para calcular
            else if (key === 'Enter') {
                event.preventDefault();
                calculateResult();
            }
            // Backspace para apagar
            else if (key === 'Backspace') {
                event.preventDefault();
                deleteLast();
            }
            // Escape para limpar
            else if (key === 'Escape') {
                event.preventDefault();
                clearDisplay();
            }
            // Ponto decimal
            else if (key === '.') {
                event.preventDefault();
                appendValue('.');
            }
            // Porcentagem
            else if (key === '%') {
                event.preventDefault();
                appendValue('%');
            }
        });

        // Inicializar o display
        updateDisplay();