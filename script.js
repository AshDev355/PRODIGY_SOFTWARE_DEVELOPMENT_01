(function() {
    'use strict';

    // ----- DOM refs -----
    const tempInput = document.getElementById('tempInput');
    const unitSelect = document.getElementById('unitSelect');
    const convertBtn = document.getElementById('convertBtn');
    const resultsContainer = document.getElementById('resultsContainer');

    // ----- conversion logic -----
    function convertTemperature(value, fromUnit) {
        let celsius, fahrenheit, kelvin;

        if (fromUnit === 'C') {
            celsius = value;
            fahrenheit = (value * 9 / 5) + 32;
            kelvin = value + 273.15;
        } else if (fromUnit === 'F') {
            celsius = (value - 32) * 5 / 9;
            fahrenheit = value;
            kelvin = (value - 32) * 5 / 9 + 273.15;
        } else if (fromUnit === 'K') {
            celsius = value - 273.15;
            fahrenheit = (value - 273.15) * 9 / 5 + 32;
            kelvin = value;
        } else {
            throw new Error('Invalid unit');
        }

        const round = (n) => Math.round(n * 100) / 100;
        return { C: round(celsius), F: round(fahrenheit), K: round(kelvin) };
    }

    function formatNumber(n) {
        if (n === undefined || n === null || isNaN(n)) return '—';
        if (Number.isInteger(n)) return n.toString();
        const s = n.toFixed(2);
        return s.replace(/\.?0+$/, '');
    }

    function renderResults(value, fromUnit) {
        resultsContainer.innerHTML = '';

        if (value === undefined || value === null || isNaN(value) || value === '') {
            const empty = document.createElement('div');
            empty.className = 'empty-state';
            empty.style.gridColumn = '1 / -1';
            empty.textContent = 'Enter a number and press Convert';
            resultsContainer.appendChild(empty);
            return;
        }

        const numValue = typeof value === 'number' ? value : parseFloat(value);
        if (isNaN(numValue) || !isFinite(numValue)) {
            const empty = document.createElement('div');
            empty.className = 'empty-state';
            empty.style.gridColumn = '1 / -1';
            empty.textContent = 'Please enter a valid number';
            resultsContainer.appendChild(empty);
            return;
        }

        let converted;
        try {
            converted = convertTemperature(numValue, fromUnit);
        } catch (_) {
            const empty = document.createElement('div');
            empty.className = 'empty-state';
            empty.style.gridColumn = '1 / -1';
            empty.textContent = 'Conversion error';
            resultsContainer.appendChild(empty);
            return;
        }

        const units = [
            { key: 'C', label: 'Celsius', symbol: '°C' },
            { key: 'F', label: 'Fahrenheit', symbol: '°F' },
            { key: 'K', label: 'Kelvin', symbol: 'K' }
        ];

        units.forEach((unit, index) => {
            const val = converted[unit.key];
            const displayVal = formatNumber(val);

            const item = document.createElement('div');
            item.className = 'result-item fade-in';
            item.style.animationDelay = (index * 50) + 'ms';

            const label = document.createElement('div');
            label.className = 'result-label';
            label.textContent = unit.label;

            const valueSpan = document.createElement('div');
            valueSpan.className = 'result-value';
            valueSpan.innerHTML = `${displayVal} <span class="unit-symbol">${unit.symbol}</span>`;

            item.appendChild(label);
            item.appendChild(valueSpan);

            if (unit.key === fromUnit) {
                const badge = document.createElement('div');
                badge.className = 'original-badge';
                badge.textContent = 'original';
                item.appendChild(badge);
            }

            resultsContainer.appendChild(item);
        });
    }

    function performConversion() {
        const rawValue = tempInput.value.trim();
        const fromUnit = unitSelect.value;

        if (rawValue === '') {
            renderResults(undefined, fromUnit);
            return;
        }

        const num = parseFloat(rawValue);
        if (isNaN(num) || !isFinite(num)) {
            renderResults(NaN, fromUnit);
            return;
        }

        renderResults(num, fromUnit);
    }

    // ----- event listeners -----
    convertBtn.addEventListener('click', performConversion);
    tempInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            performConversion();
        }
    });

    unitSelect.addEventListener('change', () => {
        const raw = tempInput.value.trim();
        if (raw !== '' && !isNaN(parseFloat(raw)) && isFinite(parseFloat(raw))) {
            performConversion();
        } else {
            renderResults(undefined, unitSelect.value);
        }
    });

    tempInput.addEventListener('input', () => {
        if (tempInput.value.trim() === '') {
            renderResults(undefined, unitSelect.value);
        }
    });

    // ----- initial state (25°C) -----
    tempInput.value = '25';
    unitSelect.value = 'C';
    performConversion();
    tempInput.focus();
    tempInput.select();
})();