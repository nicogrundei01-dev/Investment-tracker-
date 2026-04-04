(() => {
    'use strict';

    const STORAGE_KEY = 'cashReserveEntries';

    // ── DOM refs ──────────────────────────────────────────────────────────────
    const openModalBtn  = document.getElementById('openModalBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const modal         = document.getElementById('addModal');
    const addForm       = document.getElementById('addForm');
    const reserveList   = document.getElementById('reserveList');

    const totalInflowEl  = document.getElementById('totalInflow');
    const totalOutflowEl = document.getElementById('totalOutflow');
    const netReserveEl   = document.getElementById('netReserve');
    const totalEntriesEl = document.getElementById('totalEntries');
    const netCard        = document.getElementById('netCard');

    // ── Helpers ───────────────────────────────────────────────────────────────
    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // ── Persistence ───────────────────────────────────────────────────────────
    function loadEntries() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch (err) {
            console.warn('Failed to parse stored entries; resetting.', err);
            return [];
        }
    }

    function saveEntries(entries) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    }

    // ── Formatting ────────────────────────────────────────────────────────────
    function formatCurrency(value) {
        return '$' + Math.abs(value).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    }

    function formatDate(isoString) {
        return new Date(isoString).toLocaleDateString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric',
        });
    }

    // ── Metrics ───────────────────────────────────────────────────────────────
    function calcMetrics(entries) {
        let inflow = 0;
        let outflow = 0;
        entries.forEach(e => {
            inflow  += e.inflow  || 0;
            outflow += e.outflow || 0;
        });
        return { inflow, outflow, net: inflow - outflow };
    }

    // ── Render ────────────────────────────────────────────────────────────────
    function render() {
        const entries = loadEntries();
        const { inflow, outflow, net } = calcMetrics(entries);

        totalInflowEl.textContent  = formatCurrency(inflow);
        totalOutflowEl.textContent = formatCurrency(outflow);
        netReserveEl.textContent   = (net < 0 ? '-' : '') + formatCurrency(net);
        totalEntriesEl.textContent = entries.length;

        // Highlight net card red when negative
        netCard.classList.toggle('negative-net', net < 0);

        // Entry list
        reserveList.innerHTML = '';
        if (entries.length === 0) {
            const li = document.createElement('li');
            li.className = 'empty-state';
            li.textContent = 'No entries yet. Add your first entry above.';
            reserveList.appendChild(li);
            return;
        }

        // Show newest first
        [...entries].reverse().forEach(entry => {
            const li = document.createElement('li');
            li.innerHTML = `
                <div class="entry-info">
                    <div class="entry-date">${escapeHtml(formatDate(entry.date))}</div>
                    <div class="entry-values">
                        <span class="entry-value">${escapeHtml(entry.description)}</span>
                        ${entry.inflow  ? `<span class="entry-value inflow-value">+${escapeHtml(formatCurrency(entry.inflow))}</span>`  : ''}
                        ${entry.outflow ? `<span class="entry-value outflow-value">-${escapeHtml(formatCurrency(entry.outflow))}</span>` : ''}
                    </div>
                </div>
                <button class="delete-btn" data-id="${escapeHtml(entry.id)}" aria-label="Delete entry">Delete</button>
            `;
            reserveList.appendChild(li);
        });
    }

    // ── Modal ─────────────────────────────────────────────────────────────────
    function openModal() {
        addForm.reset();
        modal.style.display = 'block';
        document.getElementById('entryDescription').focus();
    }

    function closeModal() {
        modal.style.display = 'none';
    }

    openModalBtn.addEventListener('click', openModal);
    closeModalBtn.addEventListener('click', closeModal);

    window.addEventListener('click', e => {
        if (e.target === modal) closeModal();
    });

    window.addEventListener('keydown', e => {
        if (e.key === 'Escape' && modal.style.display === 'block') closeModal();
    });

    // ── Add Entry ─────────────────────────────────────────────────────────────
    addForm.addEventListener('submit', e => {
        e.preventDefault();

        const description = document.getElementById('entryDescription').value.trim();
        const inflow      = parseFloat(document.getElementById('entryInflow').value)  || 0;
        const outflow     = parseFloat(document.getElementById('entryOutflow').value) || 0;

        if (!description) {
            alert('Please enter a description.');
            document.getElementById('entryDescription').focus();
            return;
        }

        if (inflow === 0 && outflow === 0) {
            alert('Please enter an inflow or outflow amount.');
            document.getElementById('entryInflow').focus();
            return;
        }

        const entries = loadEntries();
        entries.push({
            id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9),
            date: new Date().toISOString(),
            description,
            inflow:  inflow  > 0 ? inflow  : 0,
            outflow: outflow > 0 ? outflow : 0,
        });
        saveEntries(entries);
        render();
        closeModal();
    });

    // ── Delete Entry ──────────────────────────────────────────────────────────
    reserveList.addEventListener('click', e => {
        const btn = e.target.closest('.delete-btn');
        if (!btn) return;

        const id = btn.dataset.id;
        const entries = loadEntries().filter(entry => entry.id !== id);
        saveEntries(entries);
        render();
    });

    // ── Init ──────────────────────────────────────────────────────────────────
    render();
})();
