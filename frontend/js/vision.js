// Computer Vision Prototype Logic

let selectedImageFile = null;
let uploadedImageUrl = null;
let visionChildrenCache = [];

async function initVisionPage() {
    await loadVisionChildren();

    const urlParams = new URLSearchParams(window.location.search);
    const preChildId = urlParams.get("childId");
    if (preChildId) {
        const select = document.getElementById("visionChildSelect");
        if (select) {
            select.value = preChildId;
        }
    }

    setupDragAndDrop();
}

async function loadVisionChildren() {
    try {
        const res = await fetch(`${API_BASE}/api/children`);
        if (!res.ok) return;

        visionChildrenCache = await res.json();
        const select = document.getElementById("visionChildSelect");
        if (!select) return;

        select.innerHTML = '<option value="">-- Standalone analysis --</option>';
        visionChildrenCache.forEach(c => {
            const opt = document.createElement("option");
            opt.value = c.id;
            opt.textContent = `#${c.id} - ${c.name} (${c.age} yrs)`;
            select.appendChild(opt);
        });
    } catch (e) {
        console.error("Failed to load children for vision:", e);
    }
}

function setupDragAndDrop() {
    const dropZone = document.getElementById("dropZone");
    if (!dropZone) return;

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropZone.style.borderColor = '#2563eb';
            dropZone.style.background = '#eff6ff';
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropZone.style.borderColor = '#cbd5e1';
            dropZone.style.background = '#f8fafc';
        }, false);
    });

    dropZone.addEventListener('drop', (e) => {
        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            processSelectedFile(files[0]);
        }
    });
}

function handleFileSelected(event) {
    const files = event.target.files;
    if (files && files.length > 0) {
        processSelectedFile(files[0]);
    }
}

function processSelectedFile(file) {
    if (!file.type.startsWith("image/")) {
        showToast("Please select a valid image file (JPG, PNG, WEBP)", "error");
        return;
    }

    selectedImageFile = file;

    // Show instant local preview
    const reader = new FileReader();
    reader.onload = function (e) {
        const previewImg = document.getElementById("previewImage");
        const previewContainer = document.getElementById("previewContainer");
        const dropZone = document.getElementById("dropZone");

        if (previewImg && previewContainer) {
            previewImg.src = e.target.result;
            previewContainer.style.display = "flex";
            if (dropZone) dropZone.style.display = "none";
        }
    };
    reader.readAsDataURL(file);

    showToast(`Loaded ${file.name} (${(file.size / 1024).toFixed(1)} KB)`, "success");
}

async function runVisionPipeline() {
    if (!selectedImageFile && !uploadedImageUrl) {
        showToast("Please upload or drop a child image first", "warning");
        return;
    }

    const btn = document.getElementById("runVisionBtn");
    btn.disabled = true;
    btn.innerHTML = `<span>⏳</span> Processing Tensor Ingestion...`;

    try {
        // Step 1: Upload Image to Backend if not yet uploaded
        if (selectedImageFile) {
            const formData = new FormData();
            formData.append("file", selectedImageFile);

            const uploadRes = await fetch(`${API_BASE}/api/upload/image`, {
                method: "POST",
                body: formData
            });

            if (uploadRes.ok) {
                const uploadData = await uploadRes.json();
                uploadedImageUrl = uploadData.url;
            }
        }

        // Step 2: Run Prototype Vision Pipeline
        const visionRes = await fetch(`${API_BASE}/api/vision/analyze`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ imageUrl: uploadedImageUrl || "" })
        });

        if (!visionRes.ok) throw new Error("Vision pipeline invocation failed");

        const visionData = await visionRes.json();

        // Step 3: If child is selected, update their profile imageUrl
        const childSelect = document.getElementById("visionChildSelect");
        const selectedChildId = childSelect && childSelect.value ? parseInt(childSelect.value) : null;
        if (selectedChildId && uploadedImageUrl) {
            try {
                await fetch(`${API_BASE}/api/children/${selectedChildId}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ imageUrl: uploadedImageUrl })
                });
                showToast(`Child #${selectedChildId} photo record updated in PostgreSQL!`, "success");
            } catch (e) {
                console.error("Could not update child avatar:", e);
            }
        }

        renderVisionOutput(visionData);

    } catch (e) {
        console.error("Vision pipeline error:", e);
        showToast(e.message, "error");
    } finally {
        btn.disabled = false;
        btn.innerHTML = `<span>⚡</span> Run Computer Vision Pipeline`;
    }
}

function renderVisionOutput(data) {
    const card = document.getElementById("visionOutputCard");
    if (!card) return;

    const featuresHtml = (data.features || []).map(f => `
        <li style="margin-bottom: 6px; font-size: 12.5px; color: #334155;">
            <strong style="color: #0284c7;">✓</strong> ${f}
        </li>
    `).join("");

    card.innerHTML = `
        <div style="border-left: 4px solid #0284c7; padding-left: 12px; margin-bottom: 14px;">
            <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #0284c7;">Pipeline Status</div>
            <h4 style="font-size: 16px; font-weight: 800; color: #0f172a;">${data.status || 'PIPELINE_READY'}</h4>
            <div style="font-size: 12px; color: #64748b;">Confidence: <strong>${data.detectionConfidence}%</strong> | Architecture: <strong>${data.pipelineArchitecture}</strong></div>
        </div>

        <h5 style="font-size: 13px; font-weight: 700; color: #0f172a; margin-bottom: 8px;">Extracted Feature Maps & Artifacts:</h5>
        <ul style="list-style: none; padding-left: 0; margin-bottom: 14px;">
            ${featuresHtml}
        </ul>

        <div style="background: #f1f5f9; padding: 10px 14px; border-radius: var(--radius-sm); font-size: 12px; color: #475569; line-height: 1.5; margin-bottom: 12px;">
            <strong>Technical Note:</strong> ${data.technicalNotes}
        </div>

        <div style="font-size: 11.5px; color: #94a3b8; font-style: italic;">
            ${data.disclaimer}
        </div>
    `;

    card.style.display = "block";
    card.scrollIntoView({ behavior: 'smooth' });
}

document.addEventListener("DOMContentLoaded", () => {
    initVisionPage();
});
