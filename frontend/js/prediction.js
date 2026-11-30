// AI Screening & Explainable AI Logic

let predChildrenCache = [];

async function initPredictionPage() {
    await loadPredictionChildren();

    const urlParams = new URLSearchParams(window.location.search);
    const childIdParam = urlParams.get("childId");
    if (childIdParam) {
        const select = document.getElementById("predictionChildSelect");
        if (select) {
            select.value = childIdParam;
            onPredictionChildSelect();
        }
    } else {
        updatePredictionBmiPreview();
    }
}

async function loadPredictionChildren() {
    try {
        const res = await fetch(`${API_BASE}/api/children`);
        if (!res.ok) return;

        predChildrenCache = await res.json();
        const select = document.getElementById("predictionChildSelect");
        if (!select) return;

        select.innerHTML = '<option value="">-- Or enter custom values below --</option>';
        predChildrenCache.forEach(c => {
            const opt = document.createElement("option");
            opt.value = c.id;
            opt.textContent = `#${c.id} - ${c.name} (${c.age} yrs, ${c.gender || 'N/A'})`;
            select.appendChild(opt);
        });
    } catch (e) {
        console.error("Failed to load children for screening:", e);
    }
}

function onPredictionChildSelect() {
    const select = document.getElementById("predictionChildSelect");
    const id = parseInt(select.value);

    if (id) {
        const child = predChildrenCache.find(c => c.id === id);
        if (child) {
            document.getElementById("predictionAge").value = child.age || 4;
            document.getElementById("predictionGender").value = child.gender || "Male";
            if (child.height) document.getElementById("predictionHeight").value = child.height;
            if (child.weight) document.getElementById("predictionWeight").value = child.weight;
            if (child.muac) document.getElementById("predictionMuac").value = child.muac;
            updatePredictionBmiPreview();
        }
    }
}

function updatePredictionBmiPreview() {
    const h = parseFloat(document.getElementById("predictionHeight").value);
    const w = parseFloat(document.getElementById("predictionWeight").value);
    const display = document.getElementById("predBmiDisplay");

    if (h && w && h > 0) {
        const bmi = calculateBmiClient(h, w);
        if (display && bmi) {
            display.textContent = `${bmi} kg/m²`;
        }
    } else {
        if (display) display.textContent = "--";
    }
}

async function runPrediction() {
    const childSelect = document.getElementById("predictionChildSelect");
    const childId = childSelect && childSelect.value ? parseInt(childSelect.value) : null;
    const age = parseInt(document.getElementById("predictionAge").value);
    const gender = document.getElementById("predictionGender").value;
    const height = parseFloat(document.getElementById("predictionHeight").value);
    const weight = parseFloat(document.getElementById("predictionWeight").value);
    const muac = parseFloat(document.getElementById("predictionMuac").value);

    if (isNaN(height) || height <= 0 || isNaN(weight) || weight <= 0) {
        showToast("Please enter valid height and weight measurements", "error");
        return;
    }

    const btn = document.getElementById("analyzeBtn");
    btn.disabled = true;
    btn.innerHTML = `<span>⏳</span> Evaluating Multi-Indicator Engine...`;

    const payload = {
        childId: childId,
        age: age,
        gender: gender,
        height: height,
        weight: weight,
        muac: muac
    };

    try {
        const response = await fetch(`${API_BASE}/api/screening/evaluate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`Screening evaluation failed (HTTP ${response.status})`);
        }

        const result = await response.json();
        showToast("Screening evaluation generated successfully", "success");

        renderPredictionResult(result, childId);

    } catch (error) {
        console.error("Screening error:", error);
        showToast(`Error: ${error.message}`, "error");
    } finally {
        btn.disabled = false;
        btn.innerHTML = `<span>🤖</span> Run AI Screening Engine & Explain`;
    }
}

function renderPredictionResult(result, childId) {
    const card = document.getElementById("predictionResultCard");
    if (!card) return;

    const status = (result.status || "NORMAL").toUpperCase();
    const riskLevel = result.riskLevel || "Low / Normal";

    let stateClass = "state-normal";
    let gaugePercent = "15%";
    if (status.includes("SEVERE") || status.includes("MALNOURISHED")) {
        stateClass = "state-severe";
        gaugePercent = "90%";
    } else if (status.includes("MODERATE")) {
        stateClass = "state-moderate";
        gaugePercent = "65%";
    } else if (status.includes("RISK")) {
        stateClass = "state-risk";
        gaugePercent = "40%";
    }

    const indicatorsHtml = (result.keyIndicators || []).map(ind => `
        <li>
            <span class="indicator-bullet">•</span>
            <span>${ind}</span>
        </li>
    `).join("");

    const recsHtml = (result.recommendations || []).map(r => `
        <li>
            <span class="rec-icon">✓</span>
            <span>${r}</span>
        </li>
    `).join("");

    card.innerHTML = `
        <div class="screening-result-card ${stateClass}">

            <div class="screening-header">
                <div class="screening-title">
                    <h3>AI Screening Evaluation</h3>
                    <p>Subject: <strong>${result.childName || 'Candidate Child'}</strong> (Age: ${result.age} yrs, ${result.gender}) | Evaluated: ${result.assessmentDate}</p>
                </div>
                <div>
                    ${renderStatusBadge(status)}
                </div>
            </div>

            <!-- Risk Meter -->
            <div class="risk-meter">
                <div class="risk-meter-labels">
                    <span style="color: #10b981;">Normal</span>
                    <span style="color: #f59e0b;">At Risk</span>
                    <span style="color: #f97316;">Moderate Risk</span>
                    <span style="color: #ef4444;">Severe Risk</span>
                </div>
                <div class="risk-meter-track">
                    <div class="risk-meter-marker" style="left: ${gaugePercent};"></div>
                </div>
            </div>

            <!-- Quantitative Overview -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 12px; margin-bottom: 20px;">
                <div style="background: #f8fafc; padding: 12px; border-radius: var(--radius-md); border: 1px solid #e2e8f0; text-align: center;">
                    <div style="font-size: 11px; color: #64748b; text-transform: uppercase;">Height</div>
                    <div style="font-size: 17px; font-weight: 700; color: #0f172a;">${result.height} cm</div>
                </div>
                <div style="background: #f8fafc; padding: 12px; border-radius: var(--radius-md); border: 1px solid #e2e8f0; text-align: center;">
                    <div style="font-size: 11px; color: #64748b; text-transform: uppercase;">Weight</div>
                    <div style="font-size: 17px; font-weight: 700; color: #0f172a;">${result.weight} kg</div>
                </div>
                <div style="background: #f8fafc; padding: 12px; border-radius: var(--radius-md); border: 1px solid #e2e8f0; text-align: center;">
                    <div style="font-size: 11px; color: #64748b; text-transform: uppercase;">MUAC</div>
                    <div style="font-size: 17px; font-weight: 700; color: #0f172a;">${result.muac || '-'} cm</div>
                </div>
                <div style="background: #f8fafc; padding: 12px; border-radius: var(--radius-md); border: 1px solid #e2e8f0; text-align: center;">
                    <div style="font-size: 11px; color: #64748b; text-transform: uppercase;">BMI</div>
                    <div style="font-size: 17px; font-weight: 700; color: #2563eb;">${result.bmi} kg/m²</div>
                </div>
                <div style="background: #f8fafc; padding: 12px; border-radius: var(--radius-md); border: 1px solid #e2e8f0; text-align: center;">
                    <div style="font-size: 11px; color: #64748b; text-transform: uppercase;">Risk Level</div>
                    <div style="font-size: 15px; font-weight: 700; color: #0f172a;">${riskLevel}</div>
                </div>
            </div>

            <!-- Contributing Indicators (Module 8) -->
            <div class="indicators-box">
                <h4>📊 Contributing Indicators Identified</h4>
                <ul class="indicators-list">
                    ${indicatorsHtml}
                </ul>
            </div>

            <!-- AI Screening Explanation (Module 8) -->
            <div class="ai-explanation-box">
                <h4>🤖 Explainable AI Reasoning (Prototype Engine)</h4>
                <p>${result.aiExplanation}</p>
            </div>

            <!-- Recommendations (Module 7) -->
            <div class="recommendations-box">
                <h4>🥗 Clinical Nutritional Guidance</h4>
                <ul class="recommendations-list">
                    ${recsHtml}
                </ul>
            </div>

            <!-- Action Prompt -->
            <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: var(--radius-md); padding: 14px 18px; margin-bottom: 20px;">
                <span style="font-size: 12px; text-transform: uppercase; font-weight: 700; color: #1e40af;">Action Recommendation:</span>
                <div style="font-size: 14px; font-weight: 600; color: #1e3a8a; margin-top: 4px;">
                    ${result.clinicalAction || 'Continue routine growth monitoring'}
                </div>
            </div>

            <!-- Action Buttons -->
            <div style="display: flex; gap: 12px; flex-wrap: wrap;">
                ${childId ? `
                    <a href="assessment.html?childId=${childId}" class="btn btn-primary btn-sm">
                        💾 Save Formally to Child Record
                    </a>
                    <a href="child-profile.html?id=${childId}" class="btn btn-secondary btn-sm">
                        👤 Open Child Profile
                    </a>
                ` : `
                    <a href="add-child.html" class="btn btn-primary btn-sm">
                        ➕ Register Child in System
                    </a>
                `}
                <button type="button" class="btn btn-secondary btn-sm" onclick="window.print()">
                    🖨 Print Summary
                </button>
            </div>

        </div>
    `;

    card.style.display = "block";
    card.scrollIntoView({ behavior: 'smooth' });
}

document.addEventListener("DOMContentLoaded", () => {
    initPredictionPage();
});