const STORAGE_KEY = "cashReserveEntries";

const reserveList = document.getElementById("reserveList");
const totalInflows = document.getElementById("totalInflows");
const totalOutflows = document.getElementById("totalOutflows");
const netReserve = document.getElementById("netReserve");
const runway = document.getElementById("runway");

const addModal = document.getElementById("addModal");
const openModalBtn = document.getElementById("openModalBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const addForm = document.getElementById("addForm");

const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
});

let entries = loadEntries();

function loadEntries() {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) {
        return [];
    }

    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error("Failed to parse local entries", error);
        return [];
    }
}

function saveEntries() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function openModal() {
    addModal.style.display = "block";
    addModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}

function closeModal() {
    addModal.style.display = "none";
    addModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "auto";
    addForm.reset();
}

function formatDate(dateString) {
    if (!dateString) {
        return "No date";
    }

    const parsed = new Date(dateString);
    if (Number.isNaN(parsed.getTime())) {
        return dateString;
    }

    return parsed.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

function calculateMetrics() {
    const totals = entries.reduce(
        (acc, entry) => {
            acc.inflows += entry.inflow;
            acc.outflows += entry.outflow;
            return acc;
        },
        { inflows: 0, outflows: 0 },
    );

    const net = totals.inflows - totals.outflows;
    const averageMonthlyOutflow = entries.length > 0 ? totals.outflows / entries.length : 0;
    const estimatedRunway = averageMonthlyOutflow > 0 ? net / averageMonthlyOutflow : 0;

    totalInflows.textContent = currencyFormatter.format(totals.inflows);
    totalOutflows.textContent = currencyFormatter.format(totals.outflows);
    netReserve.textContent = currencyFormatter.format(net);
    runway.textContent = `${Math.max(estimatedRunway, 0).toFixed(1)} mo`;

    netReserve.classList.toggle("negative", net < 0);
}

function renderEntries() {
    reserveList.innerHTML = "";

    if (entries.length === 0) {
        const li = document.createElement("li");
        li.className = "empty-state";
        li.textContent = "No entries yet. Add your first reserve entry.";
        reserveList.appendChild(li);
        calculateMetrics();
        return;
    }

    const sortedEntries = [...entries].sort((a, b) => {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

    sortedEntries.forEach((entry) => {
        const li = document.createElement("li");

        const info = document.createElement("div");
        info.className = "entry-info";

        const date = document.createElement("p");
        date.className = "entry-date";
        date.textContent = formatDate(entry.date);

        const values = document.createElement("div");
        values.className = "entry-values";

        const inflowValue = document.createElement("span");
        inflowValue.className = "entry-value";
        inflowValue.textContent = `In: ${currencyFormatter.format(entry.inflow)}`;

        const outflowValue = document.createElement("span");
        outflowValue.className = "entry-value";
        outflowValue.textContent = `Out: ${currencyFormatter.format(entry.outflow)}`;

        values.append(inflowValue, outflowValue);
        info.append(date, values);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute("aria-label", `Delete entry from ${formatDate(entry.date)}`);
        deleteButton.addEventListener("click", () => {
            entries = entries.filter((item) => item.id !== entry.id);
            saveEntries();
            renderEntries();
        });

        li.append(info, deleteButton);
        reserveList.appendChild(li);
    });

    calculateMetrics();
}

function onSubmit(event) {
    event.preventDefault();

    const formData = new FormData(addForm);
    const date = String(formData.get("entryDate") || "").trim();
    const inflow = Number(formData.get("cashInflow"));
    const outflow = Number(formData.get("cashOutflow"));

    if (!date || Number.isNaN(inflow) || Number.isNaN(outflow) || inflow < 0 || outflow < 0) {
        return;
    }

    entries.push({
        id: crypto.randomUUID(),
        date,
        inflow,
        outflow,
    });

    saveEntries();
    renderEntries();
    closeModal();
}

openModalBtn.addEventListener("click", openModal);
closeModalBtn.addEventListener("click", closeModal);
closeModalBtn.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        closeModal();
    }
});

window.addEventListener("click", (event) => {
    if (event.target === addModal) {
        closeModal();
    }
});

window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && addModal.style.display === "block") {
        closeModal();
    }
});

addForm.addEventListener("submit", onSubmit);

renderEntries();
