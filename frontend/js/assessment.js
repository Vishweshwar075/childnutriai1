// Nutrition Assessment Logic

let childrenCache = [];

async function initAssessmentPage() {
    await loadChildrenDropdown();

    // Check URL parameters for pre-selected child ID
    const urlParams = new URLSearchParams(window.location.search);
    const preChildId = urlParams.get("childId");
    if (preChildId) {
        const idInput = document.getElementById("childId");
        if (idInput) {
            idInput.value = preChildId;
            onChildIdInput();
        }
    }

    loadAssessmentHistory();
}

async function loadChildrenDropdown() {
    try {
        const response = await fetch(`${API_BASE}/api/children`);
        if (!response.ok) return;

        childrenCache = await response.json();
        const select = document.getElementById("childSelect");
        if (!select) return;

        select.innerHTML = '<option value="">-- Choose child from database --</option>';
        childrenCache.forEach(child => {
            const opt = document.createElement("option");
            opt.value = child.id;
            opt.textContent = `#${child.id} - ${child.name} (${child.age} yrs, ${child.gender || 'N/A'})`;
            select.appendChild(opt);
        });

    } catch (e) {
        console.error("Failed to populate children dropdown:", e);
    }
}

function onChildSelectChange() {
    const select = document.getElementById("childSelect");
    const childIdInput = document.getElementById("childId");
    const selectedId = parseInt(select.value);

    if (selectedId) {
        childIdInput.value = selectedId;
        populateChildData(selectedId);
    }
}

function onChildIdInput() {
    const childIdInput = document.getElementById("childId");
    const select = document.getElementById("childSelect");
    const id = parseInt(childIdInput.value);

    if (select && id) {
        select.value = id;
    }
    populateChildData(id);
}

function populateChildData(id) {
    const hint = document.getElementById("selectedChildHint");
    const child = childrenCache.find(c => c.id === id);

    if (child) {
        if (hint) hint.innerHTML = `Selected: <strong>${child.name}</strong> (${child.age} yrs, ${child.gender || '-'})`;
        // Pre-fill height and weight if inputs are empty
        const heightInput = document.getElementById("height");
        const weightInput = document.getElementById("weight");
        const muacInput = document.getElementById("muac");

        if (heightInput && !heightInput.value && child.height) heightInput.value = child.height;
        if (weightInput && !weightInput.value && child.weight) weightInput.value = child.weight;
        if (muacInput && !muacInput.value && child.muac) muacInput.value = child.muac;

        updateBmiPreview();
    } else {
        if (hint) hint.textContent = "Enter registered Child ID";
    }
}

function updateBmiPreview() {
    const height = parseFloat(document.getElementById("height").value);
    const weight = parseFloat(document.getElementById("weight").value);
    const display = document.getElementById("bmiDisplay");

    if (height && weight && height > 0) {
        const bmi = calculateBmiClient(height, weight);
        if (display && bmi) {
            display.textContent = `${bmi} kg/m²`;
        }
    } else {
        if (display) display.textContent = "-- (Enter height & weight)";
    }
}

document.getElementById("assessmentForm").addEventListener("submit", async function (event) {
    event.preventDefault();

    const childId = parseInt(document.getElementById("childId").value);
    const height = parseFloat(document.getElementById("height").value);
    const weight = parseFloat(document.getElementById("weight").value);
    const muac = parseFloat(document.getElementById("muac").value);

    if (isNaN(childId) || childId <= 0) {
        showToast("Please enter a valid Child ID", "error");
        return;
    }

    if (isNaN(height) || height <= 0) {
        showToast("Height must be a positive number in cm", "error");
        return;
    }

    if (isNaN(weight) || weight <= 0) {
        showToast("Weight must be a positive number in kg", "error");
        return;
    }

    if (isNaN(muac) || muac <= 0) {
        showToast("MUAC must be a positive number in cm", "error");
        return;
    }

    const calcBtn = document.getElementById("calculateBtn");
    calcBtn.disabled = true;
    calcBtn.innerHTML = `<span>⏳</span> Evaluating & Saving...`;

    const assessmentPayload = {
        child: { id: childId },
        height: height,
        weight: weight,
        muac: muac
    };

    try {
        const response = await fetch(`${API_BASE}/api/assessments`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(assessmentPayload)
        });

        if (!response.ok) {
            const err = await response.text();
            throw new Error(err || "Assessment creation failed");
        }

        const savedAssessment = await response.json();
        showToast(`Screening complete! Assessment recorded with ID #${savedAssessment.id}`, "success");

        // Render comprehensive screening result
        renderScreeningResultCard(savedAssessment);

        // Refresh assessment history table
        loadAssessmentHistory();

    } catch (error) {
        console.error("Assessment error:", error);
        showToast(`Assessment failed: ${error.message}. Verify Child ID.`, "error");
    } finally {
        calcBtn.disabled = false;
        calcBtn.innerHTML = `<span>⚡</span> Run Screening & Save Assessment`;
    }
});

function renderScreeningResultCard(assessment) {
    const container = document.getElementById("screeningResultSection");
    if (!container) return;

    const child = assessment.child || {};
    const status = (assessment.nutritionalStatus || "NORMAL").toUpperCase();
    const riskLevel = assessment.riskLevel || (status.includes("NORMAL") ? "Low / Normal" : "Moderate Risk");

    let cardStateClass = "state-normal";
    let gaugePercent = "15%";
    if (status.includes("SEVERE") || status.includes("MALNOURISHED")) {
        cardStateClass = "state-severe";
        gaugePercent = "90%";
    } else if (status.includes("MODERATE")) {
        cardStateClass = "state-moderate";
        gaugePercent = "65%";
    } else if (status.includes("RISK")) {
        cardStateClass = "state-risk";
        gaugePercent = "40%";
    }

    const recsArray = assessment.recommendations 
        ? assessment.recommendations.split(";").map(r => r.trim()).filter(Boolean)
        : ["Continue balanced daily nutrition."];

    const recsHtml = recsArray.map(r => `
        <li>
            <span class="rec-icon">✓</span>
            <span>${r}</span>
        </li>
    `).join("");

    container.innerHTML = `
        <div class="screening-result-card ${cardStateClass}">

            <div class="screening-header">
                <div class="screening-title">
                    <h3>Nutrition Screening Result</h3>
                    <p>Candidate: <strong>${child.name || 'Child #' + child.id}</strong> (Age: ${child.age || '-'} yrs) | Recorded: ${formatDate(assessment.assessmentDate)}</p>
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

            <!-- Key Indicators Grid -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; margin-bottom: 20px;">
                <div style="background: #f8fafc; padding: 12px; border-radius: var(--radius-md); border: 1px solid #e2e8f0; text-align: center;">
                    <div style="font-size: 11px; color: #64748b; text-transform: uppercase;">Height</div>
                    <div style="font-size: 18px; font-weight: 700; color: #0f172a;">${assessment.height || '-'} cm</div>
                </div>
                <div style="background: #f8fafc; padding: 12px; border-radius: var(--radius-md); border: 1px solid #e2e8f0; text-align: center;">
                    <div style="font-size: 11px; color: #64748b; text-transform: uppercase;">Weight</div>
                    <div style="font-size: 18px; font-weight: 700; color: #0f172a;">${assessment.weight || '-'} kg</div>
                </div>
                <div style="background: #f8fafc; padding: 12px; border-radius: var(--radius-md); border: 1px solid #e2e8f0; text-align: center;">
                    <div style="font-size: 11px; color: #64748b; text-transform: uppercase;">MUAC</div>
                    <div style="font-size: 18px; font-weight: 700; color: #0f172a;">${assessment.muac || '-'} cm</div>
                </div>
                <div style="background: #f8fafc; padding: 12px; border-radius: var(--radius-md); border: 1px solid #e2e8f0; text-align: center;">
                    <div style="font-size: 11px; color: #64748b; text-transform: uppercase;">BMI</div>
                    <div style="font-size: 18px; font-weight: 700; color: #2563eb;">${assessment.bmi || '-'} kg/m²</div>
                </div>
            </div>

            <!-- AI-Assisted Explanation -->
            <div class="ai-explanation-box">
                <h4>🤖 Prototype AI-Assisted Screening Reasoning</h4>
                <p>${assessment.aiExplanation || "The screening engine evaluated anthropometric indicators against pediatric growth standards."}</p>
            </div>

            <!-- Educational Recommendations -->
            <div class="recommendations-box">
                <h4>🥗 Clinical & Nutritional Guidance</h4>
                <ul class="recommendations-list">
                    ${recsHtml}
                </ul>
            </div>

            <!-- Actions -->
            <div style="display: flex; gap: 12px; flex-wrap: wrap; margin-top: 20px;">
                <a href="reports.html?highlight=${assessment.id}" class="btn btn-primary btn-sm">
                    🖨 View & Print Screening Summary
                </a>
                <a href="child-profile.html?id=${child.id}" class="btn btn-secondary btn-sm">
                    👤 View Full Child Profile & History
                </a>
            </div>

        </div>
    `;

    container.style.display = "block";
    container.scrollIntoView({ behavior: 'smooth' });
}

async function loadAssessmentHistory() {
    const tableBody = document.getElementById("assessmentHistoryBody");
    if (!tableBody) return;

    try {
        const response = await fetch(`${API_BASE}/api/assessments`);
        if (!response.ok) throw new Error("Failed to load assessments");

        const assessments = await response.json();
        tableBody.innerHTML = "";

        if (assessments.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="9" style="text-align: center; padding: 25px; color: #64748b;">
                        No assessments recorded yet. Fill out the form above to record one.
                    </td>
                </tr>
            `;
            return;
        }

        assessments.forEach(item => {
            const row = document.createElement("tr");
            const child = item.child || {};
            const childName = child.name || `Child #${child.id || '-'}`;
            const avatarHtml = getChildAvatar(child);
            const statusBadge = renderStatusBadge(item.nutritionalStatus);

            row.innerHTML = `
                <td><strong>#${item.id}</strong></td>
                <td>
                    <div class="child-cell">
                        ${avatarHtml}
                        <div class="child-details">
                            <div class="child-name">${childName}</div>
                            <div class="child-meta">ID: #${child.id || '-'}</div>
                        </div>
                    </div>
                </td>
                <td>${formatDate(item.assessmentDate)}</td>
                <td>${item.height ? item.height + ' cm' : '-'}</td>
                <td>${item.weight ? item.weight + ' kg' : '-'}</td>
                <td>${item.muac ? item.muac + ' cm' : '-'}</td>
                <td><strong>${item.bmi || '-'}</strong></td>
                <td>${statusBadge}</td>
                <td><span style="font-weight: 600;">${item.riskLevel || 'Low'}</span></td>
            `;

            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error("History loading error:", error);
    }
}

function resetAssessmentForm() {
    document.getElementById("assessmentForm").reset();
    document.getElementById("bmiDisplay").textContent = "-- (Enter height & weight)";
    const res = document.getElementById("screeningResultSection");
    if (res) res.style.display = "none";
}

document.addEventListener("DOMContentLoaded", () => {
    initAssessmentPage();
});