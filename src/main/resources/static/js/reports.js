// Reports and History Logic

let allAssessmentsCache = [];
let activeAssessment = null;

async function loadAllReports() {
    const tbody = document.getElementById("reportsTableBody");
    const countSpan = document.getElementById("assessmentsCount");
    const printDate = document.getElementById("printDate");
    if (printDate) printDate.textContent = new Date().toLocaleString();

    try {
        const response = await fetch(`${API_BASE}/api/assessments`);
        if (!response.ok) throw new Error("Failed to load assessments");

        allAssessmentsCache = await response.json();
        if (countSpan) countSpan.textContent = allAssessmentsCache.length;

        // Check if a specific assessment was requested via URL
        const urlParams = new URLSearchParams(window.location.search);
        const highlightId = parseInt(urlParams.get("highlight"));

        if (highlightId) {
            activeAssessment = allAssessmentsCache.find(a => a.id === highlightId);
        }

        if (!activeAssessment && allAssessmentsCache.length > 0) {
            activeAssessment = allAssessmentsCache[0]; // latest
        }

        renderActiveReport(activeAssessment);
        renderReportsTable(allAssessmentsCache);

    } catch (e) {
        console.error("Reports loading error:", e);
        showToast("Error loading assessment log", "error");
        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="10" style="text-align: center; padding: 30px; color: #ef4444;">
                        ⚠️ Failed to retrieve assessment history from PostgreSQL. Ensure Spring Boot is running.
                    </td>
                </tr>
            `;
        }
    }
}

function renderActiveReport(assessment) {
    const content = document.getElementById("reportContentArea");
    const badgeContainer = document.getElementById("reportStatusBadge");
    if (!content) return;

    if (!assessment) {
        content.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #64748b;">
                No assessments found in database. Record an assessment first to generate a report.
            </div>
        `;
        return;
    }

    const child = assessment.child || {};
    const status = (assessment.nutritionalStatus || "NORMAL").toUpperCase();
    const riskLevel = assessment.riskLevel || (status.includes("NORMAL") ? "Low / Normal" : "Moderate Risk");

    if (badgeContainer) badgeContainer.innerHTML = renderStatusBadge(status);

    const recsArray = assessment.recommendations
        ? assessment.recommendations.split(";").map(r => r.trim()).filter(Boolean)
        : ["Continue routine nutritious dietary intake."];

    const recsListHtml = recsArray.map(r => `
        <li style="margin-bottom: 6px; font-size: 13px; color: #334155;">
            <strong style="color: #10b981;">✓</strong> ${r}
        </li>
    `).join("");

    content.innerHTML = `
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: var(--radius-md); padding: 20px; margin-bottom: 20px;">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;">
                <div>
                    <span style="font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 700;">Child Full Name</span>
                    <div style="font-size: 17px; font-weight: 700; color: #0f172a;">${child.name || 'Child #' + child.id}</div>
                    <div style="font-size: 12px; color: #64748b;">System ID: #${child.id || '-'}</div>
                </div>
                <div>
                    <span style="font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 700;">Demographics</span>
                    <div style="font-size: 14px; font-weight: 600; color: #0f172a;">Age: ${child.age || '-'} years | Gender: ${child.gender || '-'}</div>
                    <div style="font-size: 12px; color: #64748b;">Guardian: ${child.guardianName || 'N/A'} (${child.contactNumber || 'N/A'})</div>
                </div>
                <div>
                    <span style="font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 700;">Assessment Record</span>
                    <div style="font-size: 14px; font-weight: 600; color: #0f172a;">Assessment ID: #${assessment.id}</div>
                    <div style="font-size: 12px; color: #64748b;">Evaluated: ${formatDate(assessment.assessmentDate)}</div>
                </div>
            </div>
        </div>

        <!-- Quantitative Anthropometrics -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 12px; margin-bottom: 20px;">
            <div style="background: #ffffff; padding: 14px; border: 1px solid #cbd5e1; border-radius: var(--radius-md); text-align: center;">
                <div style="font-size: 11px; color: #64748b; font-weight: 700; text-transform: uppercase;">Height</div>
                <div style="font-size: 20px; font-weight: 800; color: #0f172a;">${assessment.height || '-'} cm</div>
            </div>
            <div style="background: #ffffff; padding: 14px; border: 1px solid #cbd5e1; border-radius: var(--radius-md); text-align: center;">
                <div style="font-size: 11px; color: #64748b; font-weight: 700; text-transform: uppercase;">Weight</div>
                <div style="font-size: 20px; font-weight: 800; color: #0f172a;">${assessment.weight || '-'} kg</div>
            </div>
            <div style="background: #ffffff; padding: 14px; border: 1px solid #cbd5e1; border-radius: var(--radius-md); text-align: center;">
                <div style="font-size: 11px; color: #64748b; font-weight: 700; text-transform: uppercase;">MUAC</div>
                <div style="font-size: 20px; font-weight: 800; color: #0f172a;">${assessment.muac || '-'} cm</div>
            </div>
            <div style="background: #ffffff; padding: 14px; border: 1px solid #cbd5e1; border-radius: var(--radius-md); text-align: center;">
                <div style="font-size: 11px; color: #64748b; font-weight: 700; text-transform: uppercase;">Calculated BMI</div>
                <div style="font-size: 20px; font-weight: 800; color: #2563eb;">${assessment.bmi || '-'} kg/m²</div>
            </div>
            <div style="background: #ffffff; padding: 14px; border: 1px solid #cbd5e1; border-radius: var(--radius-md); text-align: center;">
                <div style="font-size: 11px; color: #64748b; font-weight: 700; text-transform: uppercase;">Risk Level</div>
                <div style="font-size: 16px; font-weight: 800; color: #0f172a;">${riskLevel}</div>
            </div>
        </div>

        <!-- AI Explanation & Clinical Reasoning -->
        <div class="ai-explanation-box">
            <h4>🤖 AI-Assisted Screening Reasoning</h4>
            <p>${assessment.aiExplanation || 'The screening engine cross-referenced MUAC and BMI-for-age metrics against clinical pediatric wasting and stunting guidelines.'}</p>
        </div>

        <!-- Clinical Nutrition Guidance -->
        <div class="recommendations-box">
            <h4>🥗 Educational Nutritional Guidance</h4>
            <ul style="list-style: none; padding-left: 0;">
                ${recsListHtml}
            </ul>
        </div>

        <!-- Signature Section for Clinical Printout -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 36px; padding-top: 20px; border-top: 1px solid #cbd5e1;">
            <div>
                <div style="font-size: 12px; color: #64748b;">Community Health Worker / Anganwadi Screener:</div>
                <div style="margin-top: 30px; border-bottom: 1px solid #94a3b8; width: 80%;"></div>
                <div style="font-size: 11px; color: #64748b; margin-top: 4px;">Signature & Date</div>
            </div>
            <div>
                <div style="font-size: 12px; color: #64748b;">Pediatrician / Medical Officer (Reviewing Authority):</div>
                <div style="margin-top: 30px; border-bottom: 1px solid #94a3b8; width: 80%;"></div>
                <div style="font-size: 11px; color: #64748b; margin-top: 4px;">Signature & Seal</div>
            </div>
        </div>
    `;
}

function selectAssessmentForReport(id) {
    const found = allAssessmentsCache.find(a => a.id === id);
    if (found) {
        activeAssessment = found;
        renderActiveReport(found);
        document.getElementById("clinicalReportCard").scrollIntoView({ behavior: 'smooth' });
        showToast(`Report loaded for Assessment #${id}`, "success");
    }
}

function renderReportsTable(assessments) {
    const tbody = document.getElementById("reportsTableBody");
    if (!tbody) return;

    if (!assessments || assessments.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="10" style="text-align: center; padding: 25px; color: #64748b;">
                    No assessment records matching current filter.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = "";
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
                        <div class="child-meta">${child.age || '-'} yrs (${child.gender || '-'})</div>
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
            <td>
                <div class="btn-group">
                    <button type="button" class="btn btn-secondary btn-sm" onclick="selectAssessmentForReport(${item.id})">
                        📄 Report
                    </button>
                    <a href="child-profile.html?id=${child.id}" class="btn btn-secondary btn-sm">
                        👤 Profile
                    </a>
                </div>
            </td>
        `;

        tbody.appendChild(row);
    });
}

function handleReportSearch() {
    applyReportsFilters();
}

function handleReportFilter() {
    applyReportsFilters();
}

function handleReportSort() {
    applyReportsFilters();
}

function applyReportsFilters() {
    const query = (document.getElementById("reportSearchInput").value || "").toLowerCase().trim();
    const statusFilter = (document.getElementById("reportStatusFilter").value || "").toUpperCase();
    const sortVal = document.getElementById("reportSortSelect").value;

    let filtered = allAssessmentsCache.filter(item => {
        const child = item.child || {};
        const matchesQuery = !query ||
            (child.name && child.name.toLowerCase().includes(query)) ||
            (child.id && child.id.toString() === query) ||
            (item.id && item.id.toString() === query);

        const s = (item.nutritionalStatus || "").toUpperCase();
        const matchesStatus = !statusFilter || s.includes(statusFilter);

        return matchesQuery && matchesStatus;
    });

    if (sortVal === "oldest") {
        filtered.sort((a, b) => new Date(a.assessmentDate) - new Date(b.assessmentDate));
    } else {
        filtered.sort((a, b) => new Date(b.assessmentDate) - new Date(a.assessmentDate));
    }

    renderReportsTable(filtered);
}

document.addEventListener("DOMContentLoaded", () => {
    loadAllReports();
});
