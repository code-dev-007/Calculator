// ── Floating Particles ──
const pContainer = document.getElementById('particles');

for (let i = 0; i < 22; i++) {
    const p = document.createElement('div');
    p.className = 'particle';

    const size = Math.random() * 3 + 1;
    const hue  = Math.random() > 0.5 ? '195, 220, 255' : '160, 100, 255';

    p.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${Math.random() * 100}%;
        background: rgba(${hue}, ${(Math.random() * 0.5 + 0.3).toFixed(2)});
        box-shadow: 0 0 ${size * 3}px rgba(${hue}, 0.6);
        animation-duration: ${(Math.random() * 12 + 8).toFixed(1)}s;
        animation-delay: ${(Math.random() * 10).toFixed(1)}s;
    `;

    pContainer.appendChild(p);
}

// ── Calculator Logic ──
const display  = document.getElementById('calc-display');
const exprLine = document.getElementById('expr-line');
const buttons  = document.querySelectorAll('.btn');

let expression = '';
let justEvaled = false;

function updateDisplay(val) {
    display.value = val || '';
}

function setExpr(val) {
    exprLine.textContent = val || '\u00a0';
}

function triggerShake() {
    display.classList.remove('shake');
    void display.offsetWidth; // reflow to restart animation
    display.classList.add('shake');
    display.addEventListener('animationend', () => {
        display.classList.remove('shake');
    }, { once: true });
}

buttons.forEach(button => {
    button.addEventListener('click', () => {
        const value = button.getAttribute('data-value');

        if (value === 'C') {
            expression = '';
            justEvaled = false;
            updateDisplay('');
            setExpr('');
            return;
        }

        if (value === '=') {
            if (!expression) return;
            try {
                const result = Function('"use strict"; return (' + expression + ')')();
                setExpr(expression + ' =');
                expression = String(result);
                updateDisplay(expression);
                justEvaled = true;
            } catch (e) {
                triggerShake();
                updateDisplay('Error');
                setExpr(expression);
                expression = '';
                justEvaled = false;
            }
            return;
        }

        // After eval: typing a digit starts fresh; typing operator continues
        if (justEvaled && /\d/.test(value)) {
            expression = '';
            setExpr('');
            justEvaled = false;
        }

        if (justEvaled && /[\+\-\*\/]/.test(value)) {
            justEvaled = false;
        }

        expression += value;
        updateDisplay(expression);
        setExpr('');
    });
});

// ── Keyboard Support ──
document.addEventListener('keydown', e => {
    const keyMap = {
        'Enter': '=',
        'Escape': 'C',
        'Delete': 'C',
    };

    if (e.key === 'Backspace') {
        expression = expression.slice(0, -1);
        updateDisplay(expression);
        return;
    }

    const key = keyMap[e.key] || e.key;

    if (/^[\d\+\-\*\/\.\=C]$/.test(key)) {
        const btn = [...buttons].find(b => b.getAttribute('data-value') === key);
        if (btn) btn.click();
    }
});
