// Shared API and Utilities for ChildNutri AI

const API_BASE = (window.location.port === "8080" || window.location.port === "8081")
    ? ""
    : "http://localhost:8080";

// Toast Notification
function showToast(message, type = "success") {
    let container = document.getElementById("toast-container");
    if (!container) {
        container = document.createElement("div");
        container.id = "toast-container";
        document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    const icon = type === "success" ? "✓" : type === "error" ? "⚠" : "ℹ";
    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateX(100%)";
        toast.style.transition = "all 0.3s ease";
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// Status Badge Generator
function renderStatusBadge(status) {
    if (!status) return '<span class="badge badge-pending">PENDING</span>';
    const s = status.toUpperCase();
    if (s.includes("NORMAL")) {
        return '<span class="badge badge-normal">● NORMAL</span>';
    } else if (s.includes("SEVERE") || s.includes("MALNOURISHED")) {
        return '<span class="badge badge-severe">▲ SEVERE RISK</span>';
    } else if (s.includes("MODERATE")) {
        return '<span class="badge badge-moderate">■ MODERATE RISK</span>';
    } else if (s.includes("RISK")) {
        return '<span class="badge badge-risk">◆ AT RISK</span>';
    }
    return `<span class="badge badge-pending">${status}</span>`;
}

// BMI Calculator
function calculateBmiClient(heightCm, weightKg) {
    if (!heightCm || !weightKg || heightCm <= 0) return null;
    const heightM = heightCm / 100;
    return (weightKg / (heightM * heightM)).toFixed(2);
}

// Child Avatar Generator
function getChildAvatar(child) {
    if (child && child.imageUrl && child.imageUrl.startsWith("http")) {
        return `<img src="${child.imageUrl}" alt="${child.name || 'Child'}" class="child-avatar" onerror="this.onerror=null;this.parentElement.innerHTML='<div class=\'child-avatar\'>${(child.name || 'C').charAt(0).toUpperCase()}</div>';">`;
    }
    const initial = child && child.name ? child.name.charAt(0).toUpperCase() : "C";
    return `<div class="child-avatar">${initial}</div>`;
}

// Formats date string nicely
function formatDate(dateString) {
    if (!dateString) return "Just now";
    try {
        const d = new Date(dateString);
        return d.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    } catch (e) {
        return dateString;
    }
}
