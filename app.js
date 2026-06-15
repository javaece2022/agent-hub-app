// --- CONFIGURATION ---
const GITHUB_TOKEN = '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'; 
const OWNER = 'javaece2022'; 
const REPO = 'billing-data'; 
const PATH = 'collections_data.json';
const API_URL = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${PATH}`;

let fileSha = '';
let appData = { records: [], complaints: [] };

// Auto-calculate Total
document.getElementById('current-bill').addEventListener('input', calcTotal);
document.getElementById('last-due').addEventListener('input', calcTotal);
function calcTotal() {
    const current = parseFloat(document.getElementById('current-bill').value) || 0;
    const due = parseFloat(document.getElementById('last-due').value) || 0;
    document.getElementById('total-amount').value = current + due;
}

// Fetch from GitHub
async function fetchData() {
    try {
        const response = await fetch(API_URL, {
            headers: { 'Authorization': `token ${GITHUB_TOKEN}`, 'Accept': 'application/vnd.github.v3+json' }
        });
        if (response.status === 404) return; // File doesn't exist yet
        const data = await response.json();
        fileSha = data.sha; 
        appData = JSON.parse(decodeURIComponent(escape(atob(data.content))));
        updateDashboard();
    } catch (error) {
        console.error("Fetch error:", error);
    }
}

// Write to GitHub
async function updateData() {
    try {
        const content = btoa(unescape(encodeURIComponent(JSON.stringify(appData, null, 2))));
        const bodyData = {
            message: `PWA Update ${new Date().toISOString()}`,
            content: content,
            sha: fileSha || undefined 
        };
        const response = await fetch(API_URL, {
            method: 'PUT',
            headers: { 'Authorization': `token ${GITHUB_TOKEN}`, 'Accept': 'application/vnd.github.v3+json' },
            body: JSON.stringify(bodyData)
        });
        const data = await response.json();
        fileSha = data.content.sha;
        updateDashboard();
        alert("Saved successfully!");
    } catch (error) {
        alert("Failed to save.");
    }
}

// Update UI Dashboard
function updateDashboard() {
    let collected = 0, pending = 0;
    appData.records.forEach(r => {
        if (r.status === 'Paid') collected += parseFloat(r.total);
        else pending += parseFloat(r.total);
    });
    document.getElementById('total-collected').innerText = `₹${collected}`;
    document.getElementById('total-pending').innerText = `₹${pending}`;
}

// Handle Form Submissions
document.getElementById('billing-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    appData.records.push({
        agentId: document.getElementById('agent-id').value,
        custName: document.getElementById('cust-name').value,
        custId: document.getElementById('cust-id').value,
        custPhone: document.getElementById('cust-phone').value,
        total: document.getElementById('total-amount').value,
        status: document.querySelector('input[name="pay-status"]:checked').value,
        method: document.querySelector('input[name="pay-method"]:checked')?.value || 'N/A',
        date: new Date().toISOString()
    });
    await updateData();
    e.target.reset();
});

document.getElementById('complaint-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    appData.complaints.push({
        custId: document.getElementById('comp-cust-id').value,
        reason: document.getElementById('comp-reason').value,
        status: document.querySelector('input[name="comp-status"]:checked').value,
        date: new Date().toISOString()
    });
    await updateData();
    e.target.reset();
});

window.onload = fetchData;

// Service Worker for PWA
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js');
}