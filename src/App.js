import { useState, useEffect, useRef, useCallback } from "react";

/* ─── ROLE HELPERS ───────────────────────────────────────────────────────── */
// Quyền lấy từ UEH Admin Hub: admin (Quản trị), edit (Được sửa), view (Chỉ xem).
// Ở đây chỉ để ẩn hiện nút; máy chủ (api/store.js) mới là nơi quyết định.
const canEdit = (u) => u?.role === "admin" || u?.role === "edit";
const can = {
    manageProducts: canEdit, // thêm / sửa sản phẩm
    deleteProduct: (u) => u?.role === "admin",
    deleteReceipt: (u) => u?.role === "admin",
    createReceipt: canEdit,
    adjustStock: canEdit,
};

/* ─── GLOBAL STYLES (Glassmorphism) ──────────────────────────────────────── */
const G = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300&family=Sora:wght@300;400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --mono: 'DM Mono', monospace;
    --sans: 'Sora', sans-serif;
    --sidebar-w: 220px;
    --radius: 16px;
    --glass-blur: 18px;
  }

  /* ── LIGHT MODE ── */
  body.light {
    --bg-grad-a:   #dce8ff;
    --bg-grad-b:   #f0e9ff;
    --bg-grad-c:   #e8f8f1;
    --glass-bg:    rgba(255,255,255,0.70);
    --glass-border:rgba(255,255,255,0.80);
    --glass-shadow:rgba(100,120,180,0.12);
    --surface:     rgba(255,255,255,0.75);
    --surface2:    rgba(245,248,255,0.80);
    --border:      rgba(200,210,240,0.50);
    --border2:     rgba(170,185,230,0.70);
    --text:        #1a1f36;
    --muted:       #6b7280;
    --accent:      #3b6ef8;
    --accent-glow: rgba(59,110,248,0.25);
    --danger:      #e02d2d;
    --danger-glow: rgba(224,45,45,0.20);
    --success:     #10a861;
    --success-glow:rgba(16,168,97,0.20);
    --warn:        #d97706;
    --warn-glow:   rgba(217,119,6,0.20);
    --sidebar-bg:  rgba(255,255,255,0.65);
    --nav-active-bg: rgba(59,110,248,0.12);
    --scrollbar:   rgba(170,185,230,0.5);
  }

  /* ── DARK MODE ── */
  body.dark {
    --bg-grad-a:   #090c1a;
    --bg-grad-b:   #0d0a1f;
    --bg-grad-c:   #080f14;
    --glass-bg:    rgba(18,22,40,0.70);
    --glass-border:rgba(60,80,140,0.30);
    --glass-shadow:rgba(0,0,0,0.40);
    --surface:     rgba(22,26,50,0.80);
    --surface2:    rgba(16,20,40,0.90);
    --border:      rgba(50,65,120,0.35);
    --border2:     rgba(70,90,160,0.50);
    --text:        #e2e8ff;
    --muted:       #6475a8;
    --accent:      #5b8fff;
    --accent-glow: rgba(91,143,255,0.30);
    --danger:      #f05656;
    --danger-glow: rgba(240,86,86,0.25);
    --success:     #34d990;
    --success-glow:rgba(52,217,144,0.25);
    --warn:        #f5a430;
    --warn-glow:   rgba(245,164,48,0.25);
    --sidebar-bg:  rgba(12,15,30,0.80);
    --nav-active-bg: rgba(91,143,255,0.15);
    --scrollbar:   rgba(70,90,160,0.4);
  }

  body {
    background: linear-gradient(135deg, var(--bg-grad-a) 0%, var(--bg-grad-b) 50%, var(--bg-grad-c) 100%);
    background-attachment: fixed;
    color: var(--text);
    font-family: var(--sans);
    transition: background 0.3s, color 0.3s;
    min-height: 100vh;
  }

  /* Animated background orbs */
  body::before {
    content: '';
    position: fixed;
    width: 600px; height: 600px;
    background: radial-gradient(circle, var(--accent-glow) 0%, transparent 70%);
    top: -200px; left: -200px;
    pointer-events: none;
    z-index: 0;
    animation: orb1 20s ease-in-out infinite alternate;
  }
  body::after {
    content: '';
    position: fixed;
    width: 500px; height: 500px;
    background: radial-gradient(circle, var(--success-glow) 0%, transparent 70%);
    bottom: -150px; right: -100px;
    pointer-events: none;
    z-index: 0;
    animation: orb2 18s ease-in-out infinite alternate;
  }
  @keyframes orb1 { from { transform: translate(0,0) scale(1); } to { transform: translate(80px,60px) scale(1.15); } }
  @keyframes orb2 { from { transform: translate(0,0) scale(1); } to { transform: translate(-60px,-80px) scale(1.2); } }

  /* Glass mixin classes */
  .glass {
    background: var(--glass-bg);
    backdrop-filter: blur(var(--glass-blur));
    -webkit-backdrop-filter: blur(var(--glass-blur));
    border: 1px solid var(--glass-border);
    box-shadow: 0 8px 32px var(--glass-shadow), inset 0 1px 0 rgba(255,255,255,0.15);
  }
  .glass-surface {
    background: var(--surface);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid var(--border);
    box-shadow: 0 4px 20px var(--glass-shadow);
  }

  input, select, textarea {
    font-family: var(--sans);
    background: var(--surface2);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    color: var(--text);
    border: 1px solid var(--border2);
    border-radius: 10px;
    font-size: 13px;
    outline: none;
    transition: border-color .2s, box-shadow .2s;
  }
  input:focus, select:focus, textarea:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-glow);
  }
  select option { background: var(--surface); color: var(--text); }
  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--scrollbar); border-radius: 5px; }

  @keyframes fadeUp  { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeIn  { from { opacity:0; } to { opacity:1; } }
  @keyframes spin    { to { transform: rotate(360deg); } }
  @keyframes slideIn { from { transform: translateX(-100%); } to { transform: translateX(0); } }
  @keyframes shimmer { 0%,100% { opacity:.5; } 50% { opacity:1; } }

  /* ── SIDEBAR ── */
  .sidebar {
    width: var(--sidebar-w);
    flex-shrink: 0;
    background: var(--sidebar-bg);
    backdrop-filter: blur(var(--glass-blur));
    -webkit-backdrop-filter: blur(var(--glass-blur));
    border-right: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    padding: 20px 14px;
    transition: transform 0.28s cubic-bezier(.4,0,.2,1);
    /* z-index chỉ cần thiết trên mobile — đặt qua @media */
  }
  .sidebar::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(255,255,255,0.04) 0%, transparent 100%);
    pointer-events: none;
  }
  .main-content { flex: 1; overflow: auto; padding: 28px 32px; position: relative; z-index: 1; }
  /* Overlay nằm trên main (z:300) nhưng dưới sidebar (z:400) */
  .mobile-overlay {
    display: none;
    position: fixed; inset: 0;
    background: rgba(0,0,0,.55);
    backdrop-filter: blur(5px);
    -webkit-backdrop-filter: blur(5px);
    z-index: 300;
    cursor: pointer;
    animation: fadeIn .2s ease;
  }
  .hamburger {
    display: none;
    background: var(--glass-bg);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    border: 1px solid var(--border2);
    border-radius: 8px;
    color: var(--text);
    cursor: pointer;
    padding: 6px 10px;
    font-size: 16px;
    align-items: center;
    justify-content: center;
  }

  @media (max-width: 768px) {
    /* Desktop sidebar không fixed — mobile mới fixed + ẩn bên trái */
    .sidebar {
      position: fixed; top: 0; left: 0; bottom: 0;
      transform: translateX(-110%);   /* ẩn hẳn, tránh flash */
      z-index: 400;                    /* trên overlay */
      transition: transform 0.28s cubic-bezier(.4,0,.2,1);
      box-shadow: none;
    }
    .sidebar.open {
      transform: translateX(0);
      box-shadow: 8px 0 40px rgba(0,0,0,.35);
    }
    .mobile-overlay.open { display: block; }
    .hamburger { display: flex; }
    .main-content { padding: 16px; }
    .top-bar { padding: 12px 16px !important; }
    .stat-grid { grid-template-columns: 1fr 1fr !important; gap: 8px !important; }
    .receipt-grid { grid-template-columns: 1fr !important; }
    .hide-mobile { display: none !important; }
    .table-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; }
    .mobile-stack { flex-direction: column !important; align-items: stretch !important; }
    .mobile-stack > * { width: 100% !important; }
    .chart-row { flex-direction: column !important; }
    .chart-box { width: 100% !important; }
  }
  @media (min-width: 769px) and (max-width: 1024px) {
    .main-content { padding: 20px 22px; }
    .stat-grid { grid-template-columns: repeat(2, 1fr) !important; }
  }

  /* ── BAR CHART ── */
  .bar-wrap { display: flex; flex-direction: column; gap: 8px; }
  .bar-row  { display: flex; align-items: center; gap: 10px; font-size: 12px; }
  .bar-label { width: 130px; flex-shrink: 0; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-family: var(--mono); font-size: 11px; }
  .bar-track { flex: 1; height: 14px; background: var(--border); border-radius: 7px; overflow: hidden; }
  .bar-fill  { height: 100%; border-radius: 7px; transition: width 0.6s ease; }
  .bar-val   { width: 48px; text-align: right; font-family: var(--mono); font-size: 11px; color: var(--muted); }

  /* ── DONUT ── */
  .donut-legend { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
  .legend-item  { display: flex; align-items: center; gap: 8px; font-size: 12px; }
  .legend-dot   { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }

  /* ── LOGIN ── */
  .login-wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; position: relative; z-index: 1; }
  .login-card {
    background: var(--glass-bg);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    border: 1px solid var(--glass-border);
    box-shadow: 0 32px 80px var(--glass-shadow), inset 0 1px 0 rgba(255,255,255,0.20);
    border-radius: 24px;
    padding: 44px 40px;
    width: 100%;
    max-width: 400px;
    animation: fadeUp .35s ease;
  }

  /* ── ROLE BADGE ── */
  .role-admin     { background: rgba(217,119,6,0.15); color: var(--warn); border: 1px solid rgba(217,119,6,0.30); }
  .role-view      { background: rgba(128,128,128,0.15); color: var(--muted); border: 1px solid var(--border2); }
  .role-edit      { background: rgba(59,110,248,0.15); color: var(--accent); border: 1px solid rgba(59,110,248,0.30); }
  .role-badge {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 2px 8px; border-radius: 20px;
    font-size: 10px; font-weight: 700;
    font-family: var(--mono); letter-spacing: 0.5px;
    text-transform: uppercase;
  }

  /* ── LOCK OVERLAY ── */
  .locked-feature {
    opacity: 0.45;
    pointer-events: none;
    cursor: not-allowed;
    filter: grayscale(0.3);
    position: relative;
  }
  .access-denied {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 12px; padding: 60px 20px; text-align: center;
    color: var(--muted); font-size: 13px;
  }
  .access-denied-icon { font-size: 40px; margin-bottom: 6px; animation: shimmer 2s ease-in-out infinite; }
`;

/* ─── DANH MỤC ───────────────────────────────────────────────────────────── */
const CATS = [
    "Tất cả",
    "Bút",
    "Sổ",
    "Giấy",
    "Áo",
    "Nón",
    "Nón bảo hiểm",
    "Ly",
    "Bình",
    "Dụng cụ",
    "Túi",
    "Khác",
];

/* ─── HELPERS ────────────────────────────────────────────────────────────── */
const fmtVND = (n) => (n || 0).toLocaleString("vi-VN");
const fmtDate = (d) => {
    if (!d) return "";
    const [y, m, dd] = d.split("-");
    return `${dd}/${m}/${y}`;
};

/* ─── MÁY CHỦ ────────────────────────────────────────────────────────────── */
async function api(path, method = "GET", body) {
    let res, data;
    try {
        res = await fetch(path, {
            method,
            headers: body && { "Content-Type": "application/json" },
            body: body && JSON.stringify(body),
        });
        data = await res.json();
    } catch {
        throw new Error("Không kết nối được máy chủ. Hãy kiểm tra mạng rồi thử lại.");
    }
    if (!res.ok)
        throw Object.assign(new Error(data.error || "Máy chủ đang lỗi. Hãy thử lại sau."), { status: res.status });
    return data;
}

/* ─── UI ATOMS ───────────────────────────────────────────────────────────── */
function Btn({ children, v = "primary", style: st, ...p }) {
    const map = {
        primary: {
            background: "var(--accent)",
            color: "#fff",
            border: "none",
            boxShadow: "0 4px 14px var(--accent-glow)",
        },
        ghost: {
            background: "rgba(255,255,255,0.08)",
            backdropFilter: "blur(8px)",
            color: "var(--muted)",
            border: "1px solid var(--border2)",
        },
        danger: {
            background: "var(--danger)",
            color: "#fff",
            border: "none",
            boxShadow: "0 4px 14px var(--danger-glow)",
        },
        success: {
            background: "var(--success)",
            color: "#fff",
            border: "none",
            boxShadow: "0 4px 14px var(--success-glow)",
        },
        warn: {
            background: "var(--warn)",
            color: "#fff",
            border: "none",
            boxShadow: "0 4px 14px var(--warn-glow)",
        },
        subtle: {
            background: "var(--surface)",
            backdropFilter: "blur(8px)",
            color: "var(--text)",
            border: "1px solid var(--border2)",
        },
    };
    return (
        <button
            {...p}
            style={{
                ...map[v],
                padding: "7px 16px",
                borderRadius: 10,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                fontFamily: "var(--sans)",
                transition: "opacity .12s, transform .12s",
                ...st,
            }}
            onMouseEnter={(e) => {
                e.currentTarget.style.opacity = ".85";
                e.currentTarget.style.transform = "translateY(-1px)";
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.opacity = "1";
                e.currentTarget.style.transform = "translateY(0)";
            }}
        >
            {children}
        </button>
    );
}

function Pill({ c = "accent", children }) {
    const cols = {
        accent: "#5b8fff",
        danger: "#f05656",
        success: "#34d990",
        warn: "#f5a430",
    };
    return (
        <span
            style={{
                background: (cols[c] || "#aaa") + "18",
                color: cols[c] || "#aaa",
                border: `1px solid ${cols[c] || "#aaa"}33`,
                borderRadius: 6,
                padding: "2px 9px",
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: 0.3,
                fontFamily: "var(--mono)",
            }}
        >
            {children}
        </span>
    );
}
function Mono({ children, color }) {
    return (
        <span
            style={{
                fontFamily: "var(--mono)",
                fontSize: 12,
                color: color || "var(--muted)",
            }}
        >
            {children}
        </span>
    );
}
function Label({ children }) {
    return (
        <label
            style={{
                display: "block",
                fontSize: 11,
                fontWeight: 600,
                color: "var(--muted)",
                marginBottom: 5,
                textTransform: "uppercase",
                letterSpacing: 0.8,
                fontFamily: "var(--mono)",
            }}
        >
            {children}
        </label>
    );
}
function Field({ label, children }) {
    return (
        <div style={{ marginBottom: 14 }}>
            <Label>{label}</Label>
            {children}
        </div>
    );
}
const iSt = { width: "100%", padding: "9px 11px", boxSizing: "border-box" };

function ErrBox({ msg }) {
    if (!msg) return null;
    return (
        <div
            style={{
                color: "var(--danger)",
                fontSize: 12,
                marginBottom: 10,
                padding: "8px 12px",
                background: "rgba(224,45,45,.10)",
                borderRadius: 8,
                border: "1px solid rgba(224,45,45,.20)",
                backdropFilter: "blur(6px)",
            }}
        >
            ⚠ {msg}
        </div>
    );
}

function THead({ cols }) {
    return (
        <thead>
            <tr style={{ borderBottom: "1px solid var(--border2)" }}>
                {cols.map((c) => (
                    <th
                        key={c}
                        style={{
                            padding: "10px 14px",
                            textAlign: "left",
                            fontSize: 10,
                            fontWeight: 600,
                            color: "var(--muted)",
                            textTransform: "uppercase",
                            letterSpacing: 0.9,
                            fontFamily: "var(--mono)",
                            whiteSpace: "nowrap",
                        }}
                    >
                        {c}
                    </th>
                ))}
            </tr>
        </thead>
    );
}

function StatCard({ icon, label, value, color = "var(--accent)" }) {
    return (
        <div
            className="glass"
            style={{
                borderRadius: 16,
                padding: "20px 22px",
                transition: "transform .2s",
            }}
            onMouseEnter={(e) =>
                (e.currentTarget.style.transform = "translateY(-3px)")
            }
            onMouseLeave={(e) =>
                (e.currentTarget.style.transform = "translateY(0)")
            }
        >
            <div style={{ fontSize: 20, marginBottom: 10 }}>{icon}</div>
            <div
                style={{
                    fontSize: 26,
                    fontWeight: 700,
                    color,
                    fontFamily: "var(--mono)",
                    letterSpacing: -1,
                }}
            >
                {value}
            </div>
            <div
                style={{
                    fontSize: 12,
                    color: "var(--muted)",
                    marginTop: 3,
                    fontWeight: 500,
                }}
            >
                {label}
            </div>
        </div>
    );
}

/* ─── ROLE BADGE COMPONENT ───────────────────────────────────────────────── */
const ROLES = {
    admin: ["👑", "Quản trị"],
    edit: ["✏️", "Được sửa"],
    view: ["👁", "Chỉ xem"],
};
function RoleBadge({ role }) {
    const [icon, label] = ROLES[role] || ROLES.view;
    return (
        <span className={`role-badge role-${role}`}>
            {icon} {label}
        </span>
    );
}

/* ─── ACCESS DENIED ──────────────────────────────────────────────────────── */
function AccessDenied({
    message = "Bạn không có quyền thực hiện thao tác này.",
}) {
    return (
        <div className="access-denied">
            <div className="access-denied-icon">🔒</div>
            <div
                style={{
                    fontWeight: 700,
                    fontSize: 15,
                    color: "var(--text)",
                    marginBottom: 4,
                }}
            >
                Không có quyền truy cập
            </div>
            <div>{message}</div>
        </div>
    );
}

/* ─── PAGINATION ─────────────────────────────────────────────────────────── */
function Pagination({ total, page, perPage, onChange }) {
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    if (totalPages <= 1) return null;
    const pages = [];
    for (let i = 1; i <= totalPages; i++) pages.push(i);
    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                justifyContent: "flex-end",
                marginTop: 16,
                flexWrap: "wrap",
            }}
        >
            <Mono>
                {(page - 1) * perPage + 1}–{Math.min(page * perPage, total)} /{" "}
                {total}
            </Mono>
            <div style={{ display: "flex", gap: 4 }}>
                {[
                    {
                        label: "‹",
                        p: Math.max(1, page - 1),
                        disabled: page === 1,
                    },
                    ...pages.map((p) => ({
                        label: p,
                        p,
                        disabled: false,
                        active: p === page,
                    })),
                    {
                        label: "›",
                        p: Math.min(totalPages, page + 1),
                        disabled: page === totalPages,
                    },
                ].map((btn, i) => (
                    <button
                        key={i}
                        onClick={() => !btn.disabled && onChange(btn.p)}
                        disabled={btn.disabled}
                        style={{
                            padding: "5px 10px",
                            borderRadius: 7,
                            border: btn.active
                                ? "1px solid var(--accent)"
                                : "1px solid var(--border2)",
                            background: btn.active
                                ? "var(--accent)"
                                : "var(--surface)",
                            backdropFilter: "blur(6px)",
                            color: btn.active ? "#fff" : "var(--muted)",
                            cursor: btn.disabled ? "not-allowed" : "pointer",
                            fontSize: 12,
                            fontFamily: "var(--mono)",
                            fontWeight: btn.active ? 700 : 400,
                            opacity: btn.disabled ? 0.4 : 1,
                            transition: "all .12s",
                        }}
                    >
                        {btn.label}
                    </button>
                ))}
            </div>
        </div>
    );
}

/* ─── MODAL ──────────────────────────────────────────────────────────────── */
function Modal({ show, onClose, title, width = 520, children }) {
    if (!show) return null;
    return (
        <div
            onClick={onClose}
            style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,.60)",
                backdropFilter: "blur(8px)",
                zIndex: 999,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                animation: "fadeIn .15s ease",
                padding: 16,
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="glass"
                style={{
                    borderRadius: 20,
                    width,
                    maxWidth: "95vw",
                    maxHeight: "90vh",
                    overflow: "auto",
                    animation: "fadeUp .2s ease",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "20px 24px",
                        borderBottom: "1px solid var(--border)",
                    }}
                >
                    <span style={{ fontWeight: 700, fontSize: 15 }}>
                        {title}
                    </span>
                    <button
                        onClick={onClose}
                        style={{
                            background: "none",
                            border: "none",
                            color: "var(--muted)",
                            fontSize: 22,
                            cursor: "pointer",
                            lineHeight: 1,
                            padding: "0 4px",
                            transition: "color .12s",
                        }}
                        onMouseEnter={(e) =>
                            (e.currentTarget.style.color = "var(--text)")
                        }
                        onMouseLeave={(e) =>
                            (e.currentTarget.style.color = "var(--muted)")
                        }
                    >
                        ×
                    </button>
                </div>
                <div style={{ padding: "24px" }}>{children}</div>
            </div>
        </div>
    );
}

/* ─── CONFIRM MODAL ──────────────────────────────────────────────────────── */
function ConfirmModal({ data, onClose }) {
    if (!data) return null;
    return (
        <div
            style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,.70)",
                backdropFilter: "blur(10px)",
                zIndex: 2000,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                animation: "fadeIn .1s ease",
                padding: 16,
            }}
        >
            <div
                className="glass"
                style={{
                    borderRadius: 20,
                    width: 360,
                    maxWidth: "95vw",
                    padding: "28px 26px",
                    animation: "fadeUp .15s ease",
                }}
            >
                <div style={{ fontSize: 26, marginBottom: 12 }}>
                    {data.icon || "⚠️"}
                </div>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 7 }}>
                    {data.title || "Thông báo"}
                </div>
                <div
                    style={{
                        fontSize: 13,
                        color: "var(--muted)",
                        marginBottom: 22,
                        lineHeight: 1.65,
                    }}
                >
                    {data.message}
                </div>
                <div
                    style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        gap: 8,
                    }}
                >
                    {data.onCancel !== undefined && (
                        <Btn
                            v="ghost"
                            onClick={() => {
                                data.onCancel?.();
                                onClose();
                            }}
                        >
                            Hủy
                        </Btn>
                    )}
                    <Btn
                        v={data.danger ? "danger" : "primary"}
                        onClick={() => {
                            data.onOk?.();
                            onClose();
                        }}
                    >
                        {data.okLabel || "OK"}
                    </Btn>
                </div>
            </div>
        </div>
    );
}

/* ─── PRINT ──────────────────────────────────────────────────────────────── */
const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
function printReceipt(r) {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document
        .write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${esc(r.id)}</title>
    <style>body{font-family:'Times New Roman',serif;max-width:700px;margin:40px auto;color:#111;font-size:14px;line-height:1.6}
    h1{text-align:center;font-size:22px;margin:0}.sub{text-align:center;color:#555;font-size:13px;margin:4px 0 24px}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:6px 32px;margin:16px 0;font-size:13px}.grid span{color:#666}
    table{width:100%;border-collapse:collapse;margin:20px 0}th,td{border:1px solid #ccc;padding:8px 12px;font-size:13px}
    th{background:#f5f5f5;font-weight:600;text-align:left}
    .sigs{display:grid;grid-template-columns:1fr 1fr;margin-top:48px;text-align:center;gap:20px}
    .sigs strong{display:block;}.sigs em{display:block;margin-bottom:82px}
    @media print{.no-print{display:none}}.no-print{text-align:right;margin-bottom:16px}
    .no-print button{padding:6px 16px;cursor:pointer;border:1px solid #ccc;border-radius:4px}</style>
    </head><body>
    <div class="no-print"><button onclick="window.print()">🖨 In phiếu</button></div>
    <p style="text-align:center;font-size:12px;font-weight:bold;margin-bottom:6px">ĐƠN VỊ TUYỂN SINH</p>
    <h1>PHIẾU ${r.type === "xuat" ? "XUẤT" : "NHẬP"} VĂN PHÒNG PHẨM</h1>
    <div class="sub">Số phiếu: <b>${esc(r.id)}</b> &nbsp;·&nbsp; Ngày: <b>${esc(fmtDate(r.date))}</b></div>
    <div class="grid">
      <div><span>Người giao:</span> <b>${esc(r.sender)}</b></div>
      <div><span>Người nhận:</span> <b>${esc(r.receiver)}</b></div>
      <div><span>Nơi giao:</span> <b>${esc(r.from)}</b></div>
      <div><span>Nơi nhận:</span> <b>${esc(r.to)}</b></div>
      ${r.note ? `<div style="grid-column:1/-1"><span>Ghi chú:</span> ${esc(r.note)}</div>` : ""}
    </div>
    <table><thead><tr><th>#</th><th>Tên vật phẩm</th><th style="text-align:center">Đơn vị</th><th style="text-align:center">Số lượng</th></tr></thead>
    <tbody>${r.items.map((it, i) => `<tr><td>${i + 1}</td><td>${esc(it.name)}</td><td style="text-align:center">${esc(it.unit)}</td><td style="text-align:center;font-weight:600">${esc(it.qty)}</td></tr>`).join("")}</tbody></table>
    <div class="sigs">
      <div><strong>Người giao</strong><em>(Ký, ghi rõ họ tên)</em>${esc(r.sender)}</div>
      <div><strong>Người nhận</strong><em>(Ký, ghi rõ họ tên)</em>${esc(r.receiver)}</div>
    </div></body></html>`);
    w.document.close();
}

/* ─── LOGIN PAGE ─────────────────────────────────────────────────────────── */
function LoginPage({ onLogin, theme, setTheme, message }) {
    const [u, setU] = useState("");
    const [p, setP] = useState("");
    const [err, setErr] = useState(message || "");
    const [show, setShow] = useState(false);

    const [busy, setBusy] = useState(false);

    const doLogin = async () => {
        if (busy) return;
        if (!u.trim() || !p) return setErr("Hãy nhập tên đăng nhập và mật khẩu.");
        setErr("");
        setBusy(true);
        try {
            onLogin((await api("/api/auth", "POST", { username: u, password: p })).user);
        } catch (e) {
            setErr(e.message);
            setBusy(false);
        }
    };

    return (
        <>
            <style>{G}</style>
            <div className="login-wrap">
                <div className="login-card">
                    {/* Logo */}
                    <div style={{ textAlign: "center", marginBottom: 36 }}>
                        <div
                            style={{
                                fontSize: 44,
                                marginBottom: 12,
                                filter: "drop-shadow(0 4px 12px var(--accent-glow))",
                            }}
                        >
                            🗄️
                        </div>
                        <div
                            style={{
                                fontFamily: "var(--mono)",
                                fontSize: 10,
                                color: "var(--muted)",
                                textTransform: "uppercase",
                                letterSpacing: 2,
                                marginBottom: 6,
                            }}
                        >
                            UEH – Ban Đào tạo
                        </div>
                        <div
                            style={{
                                fontWeight: 700,
                                fontSize: 20,
                                letterSpacing: -0.5,
                            }}
                        >
                            Kho Văn Phòng Phẩm
                        </div>
                        <div
                            style={{
                                fontSize: 12,
                                color: "var(--muted)",
                                marginTop: 4,
                            }}
                        >
                            Tuyển Sinh
                        </div>
                    </div>

                    <Field label="Tên đăng nhập">
                        <input
                            value={u}
                            onChange={(e) => setU(e.target.value)}
                            style={iSt}
                            placeholder="Nhập tên đăng nhập"
                            autoFocus
                            onKeyDown={(e) => e.key === "Enter" && doLogin()}
                        />
                    </Field>
                    <Field label="Mật khẩu">
                        <div style={{ position: "relative" }}>
                            <input
                                type={show ? "text" : "password"}
                                value={p}
                                onChange={(e) => setP(e.target.value)}
                                style={{ ...iSt, paddingRight: 40 }}
                                placeholder="Nhập mật khẩu"
                                onKeyDown={(e) =>
                                    e.key === "Enter" && doLogin()
                                }
                            />
                            <button
                                onClick={() => setShow((s) => !s)}
                                style={{
                                    position: "absolute",
                                    right: 10,
                                    top: "50%",
                                    transform: "translateY(-50%)",
                                    background: "none",
                                    border: "none",
                                    color: "var(--muted)",
                                    cursor: "pointer",
                                    fontSize: 14,
                                    padding: 0,
                                }}
                            >
                                {show ? "🙈" : "👁️"}
                            </button>
                        </div>
                    </Field>

                    <ErrBox msg={err} />

                    <Btn
                        onClick={doLogin}
                        disabled={busy}
                        style={{
                            width: "100%",
                            justifyContent: "center",
                            padding: "11px 16px",
                            fontSize: 13,
                            marginTop: 4,
                            borderRadius: 12,
                        }}
                    >
                        {busy ? "Đang đăng nhập…" : "🔐 Đăng nhập"}
                    </Btn>

                    <div
                        style={{
                            marginTop: 18,
                            fontSize: 12,
                            lineHeight: 1.6,
                            color: "var(--muted)",
                            textAlign: "center",
                        }}
                    >
                        Dùng tài khoản UEH Admin Hub do quản trị viên cấp.
                    </div>

                    <div style={{ textAlign: "right", marginTop: 14 }}>
                        <Btn
                            v="subtle"
                            onClick={() =>
                                setTheme(theme === "light" ? "dark" : "light")
                            }
                            style={{ fontSize: 11, padding: "5px 12px" }}
                        >
                            {theme === "light" ? "🌙 Dark" : "☀️ Light"}
                        </Btn>
                    </div>
                </div>
            </div>
        </>
    );
}

/* ─── PRODUCTS TAB ───────────────────────────────────────────────────────── */
function ProductsTab({ products, act, pushConfirm, user }) {
    const [search, setSearch] = useState("");
    const [cat, setCat] = useState("Tất cả");
    const [modal, setModal] = useState(false);
    const [editing, setEditing] = useState(null); // sản phẩm lúc mở form, null là thêm mới
    const [busy, setBusy] = useState(false);
    const [page, setPage] = useState(1);
    const PER_PAGE = 14;
    const blank = {
        name: "",
        unit: "",
        cat: "Bút",
        stock: "",
        min: "",
        price: "",
    };
    const [f, setF] = useState(blank);
    const [err, setErr] = useState("");

    const list = products.filter(
        (p) =>
            (cat === "Tất cả" || p.cat === cat) &&
            p.name.toLowerCase().includes(search.toLowerCase()),
    );
    const paged = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
    useEffect(() => setPage(1), [search, cat]);

    const openAdd = () => {
        setEditing(null);
        setF(blank);
        setErr("");
        setModal(true);
    };
    const openEdit = (p) => {
        setEditing(p);
        setF({
            name: p.name,
            unit: p.unit,
            cat: p.cat,
            stock: p.stock,
            min: p.min,
            price: p.price,
        });
        setErr("");
        setModal(true);
    };
    const del = (p) =>
        pushConfirm({
            icon: "🗑️",
            title: "Xóa sản phẩm",
            danger: true,
            message: `Bạn có chắc muốn xóa "${p.name}"? Thao tác này không thể hoàn tác.`,
            okLabel: "Xóa",
            onCancel: () => {},
            onOk: () =>
                act({ action: "deleteProduct", id: p.id }, true).catch(() => {}),
        });
    const save = async () => {
        if (!f.name.trim()) return setErr("Vui lòng nhập tên sản phẩm.");
        if (!f.unit.trim()) return setErr("Vui lòng nhập đơn vị tính.");
        setErr("");
        setBusy(true);
        try {
            await act({
                action: "saveProduct",
                base: editing,
                product: { ...f, stock: +f.stock, min: +f.min, price: +f.price },
            });
            setModal(false);
        } catch (e) {
            setErr(e.message);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div>
            <div
                style={{
                    display: "flex",
                    gap: 10,
                    marginBottom: 18,
                    alignItems: "center",
                    flexWrap: "wrap",
                }}
                className="mobile-stack"
            >
                <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="🔍 Tìm kiếm sản phẩm..."
                    style={{ ...iSt, flex: 1, minWidth: 140 }}
                />
                <select
                    value={cat}
                    onChange={(e) => setCat(e.target.value)}
                    style={{ ...iSt, width: "auto" }}
                >
                    {CATS.map((c) => (
                        <option key={c}>{c}</option>
                    ))}
                </select>
                {can.manageProducts(user) && (
                    <Btn
                        style={{ padding: "9px 16px", fontSize: 13 }}
                        onClick={openAdd}
                    >
                        ＋ Thêm
                    </Btn>
                )}
            </div>

            <div
                className="glass-surface"
                style={{
                    borderRadius: 14,
                    overflowX: "auto",
                    WebkitOverflowScrolling: "touch",
                }}
            >
                <table
                    style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        minWidth: 620,
                    }}
                >
                    <THead
                        cols={[
                            "Sản phẩm",
                            "Danh mục",
                            "Đơn vị",
                            "Tồn kho",
                            "Tối thiểu",
                            "Tổng kho đầu kỳ",
                            "Chức năng",
                        ]}
                    />
                    <tbody>
                        {paged.length === 0 && (
                            <tr>
                                <td
                                    colSpan={7}
                                    style={{
                                        textAlign: "center",
                                        padding: 48,
                                        color: "var(--muted)",
                                        fontSize: 13,
                                    }}
                                >
                                    Không tìm thấy sản phẩm nào
                                </td>
                            </tr>
                        )}
                        {paged.map((p) => (
                            <tr
                                key={p.id}
                                style={{
                                    borderBottom: "1px solid var(--border)",
                                    transition: "background .1s",
                                }}
                                onMouseEnter={(e) =>
                                    (e.currentTarget.style.background =
                                        "rgba(255,255,255,0.05)")
                                }
                                onMouseLeave={(e) =>
                                    (e.currentTarget.style.background =
                                        "transparent")
                                }
                            >
                                <td
                                    style={{
                                        padding: "12px 14px",
                                        fontWeight: 500,
                                    }}
                                >
                                    {p.name}
                                </td>
                                <td style={{ padding: "12px 14px" }}>
                                    <Pill>{p.cat}</Pill>
                                </td>
                                <td style={{ padding: "12px 14px" }}>
                                    <Mono>{p.unit}</Mono>
                                </td>
                                <td
                                    style={{
                                        padding: "12px 14px",
                                        fontFamily: "var(--mono)",
                                        fontSize: 14,
                                        fontWeight: 600,
                                        color:
                                            p.stock <= p.min
                                                ? "var(--danger)"
                                                : "var(--success)",
                                    }}
                                >
                                    {Number(p.stock).toLocaleString("vi-VN")}
                                </td>
                                <td style={{ padding: "12px 14px" }}>
                                    <Mono>{p.min}</Mono>
                                </td>
                                <td style={{ padding: "12px 14px" }}>
                                    <Mono>{fmtVND(p.price)}</Mono>
                                </td>
                                <td style={{ padding: "12px 14px" }}>
                                    <div style={{ display: "flex", gap: 6 }}>
                                        {can.manageProducts(user) ? (
                                            <>
                                                <Btn
                                                    v="subtle"
                                                    onClick={() => openEdit(p)}
                                                    style={{
                                                        padding: "5px 11px",
                                                        fontSize: 11,
                                                    }}
                                                >
                                                    Sửa
                                                </Btn>
                                                {can.deleteProduct(user) && (
                                                    <Btn
                                                        v="ghost"
                                                        onClick={() => del(p)}
                                                        style={{
                                                            padding: "5px 11px",
                                                            fontSize: 11,
                                                            color: "var(--danger)",
                                                        }}
                                                    >
                                                        Xóa
                                                    </Btn>
                                                )}
                                            </>
                                        ) : (
                                            <Pill c="accent">👁 Chỉ xem</Pill>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Pagination
                total={list.length}
                page={page}
                perPage={PER_PAGE}
                onChange={setPage}
            />

            <Modal
                show={modal}
                onClose={() => setModal(false)}
                title={editing ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}
            >
                {!can.manageProducts(user) ? (
                    <AccessDenied />
                ) : (
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr",
                            gap: "0 16px",
                        }}
                    >
                        <div style={{ gridColumn: "1/-1" }}>
                            <Field label="Tên sản phẩm *">
                                <input
                                    value={f.name}
                                    onChange={(e) =>
                                        setF((x) => ({
                                            ...x,
                                            name: e.target.value,
                                        }))
                                    }
                                    style={iSt}
                                    placeholder="VD: Brochure"
                                    autoFocus
                                />
                            </Field>
                        </div>
                        <Field label="Đơn vị *">
                            <input
                                value={f.unit}
                                onChange={(e) =>
                                    setF((x) => ({
                                        ...x,
                                        unit: e.target.value,
                                    }))
                                }
                                style={iSt}
                                placeholder="Bút, Túi, Tờ..."
                            />
                        </Field>
                        <Field label="Danh mục">
                            <select
                                value={f.cat}
                                onChange={(e) =>
                                    setF((x) => ({ ...x, cat: e.target.value }))
                                }
                                style={iSt}
                            >
                                {CATS.filter((c) => c !== "Tất cả").map((c) => (
                                    <option key={c}>{c}</option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Tồn kho">
                            <input
                                type="text"
                                value={
                                    f.stock
                                        ? Number(f.stock).toLocaleString(
                                              "vi-VN",
                                          )
                                        : ""
                                }
                                onChange={(e) => {
                                    const raw = e.target.value.replace(
                                        /\./g,
                                        "",
                                    );
                                    if (!/^\d*$/.test(raw)) return;
                                    setF((x) => ({ ...x, stock: raw }));
                                }}
                                style={iSt}
                                placeholder="Nhập số lượng..."
                            />
                        </Field>
                        <Field label="Tồn tối thiểu">
                            <input
                                type="text"
                                value={
                                    f.min
                                        ? Number(f.min).toLocaleString("vi-VN")
                                        : ""
                                }
                                onChange={(e) => {
                                    const raw = e.target.value.replace(
                                        /\./g,
                                        "",
                                    );
                                    if (!/^\d*$/.test(raw)) return;
                                    setF((x) => ({ ...x, min: raw }));
                                }}
                                style={iSt}
                                placeholder="Nhập số lượng..."
                            />
                        </Field>
                        <div style={{ gridColumn: "1/-1" }}>
                            <Field label="Tổng kho đầu kỳ">
                                <input
                                    type="text"
                                    value={
                                        f.price
                                            ? Number(f.price).toLocaleString(
                                                  "vi-VN",
                                              )
                                            : ""
                                    }
                                    onChange={(e) => {
                                        const raw = e.target.value.replace(
                                            /\./g,
                                            "",
                                        );
                                        if (!/^\d*$/.test(raw)) return;
                                        setF((x) => ({ ...x, price: raw }));
                                    }}
                                    style={iSt}
                                    placeholder="Nhập số lượng..."
                                />
                            </Field>
                        </div>
                        <ErrBox msg={err} />
                        <div
                            style={{
                                gridColumn: "1/-1",
                                display: "flex",
                                justifyContent: "flex-end",
                                gap: 8,
                                marginTop: 4,
                            }}
                        >
                            <Btn v="ghost" onClick={() => setModal(false)}>
                                Hủy
                            </Btn>
                            <Btn onClick={save} disabled={busy}>
                                {busy
                                    ? "Đang lưu…"
                                    : editing
                                      ? "Lưu thay đổi"
                                      : "Thêm sản phẩm"}
                            </Btn>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}

/* ─── INVENTORY TAB ──────────────────────────────────────────────────────── */
function InventoryTab({ products, act, user }) {
    const [busy, setBusy] = useState(false);
    const [adj, setAdj] = useState(null);
    const [qty, setQty] = useState("");
    const [type, setType] = useState("add");
    const [err, setErr] = useState("");
    const [page, setPage] = useState(1);
    const PER_PAGE = 10;
    const lowList = products.filter((p) => p.stock <= p.min);

    const doAdj = async () => {
        if (busy) return;
        const n = parseInt(qty);
        if (!n || n <= 0) return setErr("Vui lòng nhập số lượng lớn hơn 0.");
        setErr("");
        setBusy(true);
        try {
            await act({ action: "adjust", id: adj.id, qty: type === "add" ? n : -n });
            setAdj(null);
            setQty("");
        } catch (e) {
            setErr(e.message);
        } finally {
            setBusy(false);
        }
    };

    const paged = products.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    return (
        <div>
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
                    gap: 12,
                    marginBottom: 22,
                }}
                className="stat-grid"
            >
                <StatCard
                    icon="📦"
                    label="Tổng sản phẩm"
                    value={products.length}
                />
                <StatCard
                    icon="📊"
                    label="Tổng tồn kho"
                    value={fmtVND(products.reduce((a, p) => a + p.stock, 0))}
                    color="var(--success)"
                />
                <StatCard
                    icon="⚠️"
                    label="Sắp || Hết hàng"
                    value={lowList.length}
                    color={
                        lowList.length > 0 ? "var(--danger)" : "var(--muted)"
                    }
                />
            </div>

            {lowList.length > 0 && (
                <div
                    style={{
                        background: "rgba(245,164,48,0.10)",
                        border: "1px solid rgba(245,164,48,0.30)",
                        backdropFilter: "blur(8px)",
                        borderRadius: 12,
                        padding: "12px 16px",
                        marginBottom: 18,
                        display: "flex",
                        gap: 10,
                        alignItems: "center",
                    }}
                >
                    <span style={{ color: "var(--warn)", fontSize: 18 }}>
                        ⚠
                    </span>
                    <div>
                        <span
                            style={{
                                color: "var(--warn)",
                                fontWeight: 600,
                                fontSize: 12,
                            }}
                        >
                            Cảnh báo tồn kho thấp/hết:{" "}
                        </span>
                        <span style={{ fontSize: 12, color: "var(--muted)" }}>
                            {lowList.map((p) => p.name).join(", ")}
                        </span>
                    </div>
                </div>
            )}

            <div
                className="glass-surface"
                style={{ borderRadius: 14, overflowX: "auto" }}
            >
                <table
                    style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        minWidth: 560,
                    }}
                >
                    <THead
                        cols={[
                            "Sản phẩm",
                            "Danh mục",
                            "Tồn kho",
                            "Tối thiểu",
                            "Trạng thái",
                            "Chức năng",
                        ]}
                    />
                    <tbody>
                        {paged.map((p) => {
                            const low = p.stock <= p.min;
                            return (
                                <tr
                                    key={p.id}
                                    style={{
                                        borderBottom: "1px solid var(--border)",
                                        background: low
                                            ? "rgba(240,86,86,0.06)"
                                            : "transparent",
                                    }}
                                >
                                    <td
                                        style={{
                                            padding: "12px 14px",
                                            fontWeight: 500,
                                        }}
                                    >
                                        {p.name}
                                    </td>
                                    <td style={{ padding: "12px 14px" }}>
                                        <Pill>{p.cat}</Pill>
                                    </td>
                                    <td
                                        style={{
                                            padding: "12px 14px",
                                            fontFamily: "var(--mono)",
                                            fontWeight: 700,
                                            color: low
                                                ? "var(--danger)"
                                                : "var(--success)",
                                        }}
                                    >
                                        {Number(p.stock).toLocaleString(
                                            "vi-VN",
                                        )}
                                    </td>
                                    <td style={{ padding: "12px 14px" }}>
                                        <Mono>{p.min}</Mono>
                                    </td>
                                    <td style={{ padding: "12px 14px" }}>
                                        <Pill
                                            c={
                                                p.stock === 0
                                                    ? "danger"
                                                    : low
                                                      ? "warn"
                                                      : "success"
                                            }
                                        >
                                            {p.stock === 0
                                                ? "Hết hàng"
                                                : low
                                                  ? "Sắp hết"
                                                  : "Đủ hàng"}
                                        </Pill>
                                    </td>
                                    <td style={{ padding: "12px 14px" }}>
                                        <div
                                            style={{ display: "flex", gap: 6 }}
                                        >
                                            {can.adjustStock(user) ? (
                                                <>
                                                    <Btn
                                                        v="success"
                                                        onClick={() => {
                                                            setAdj(p);
                                                            setType("add");
                                                            setQty("");
                                                            setErr("");
                                                        }}
                                                        style={{
                                                            padding: "5px 10px",
                                                            fontSize: 11,
                                                        }}
                                                    >
                                                        ↓ Nhập
                                                    </Btn>
                                                    <Btn
                                                        v="warn"
                                                        onClick={() => {
                                                            setAdj(p);
                                                            setType("sub");
                                                            setQty("");
                                                            setErr("");
                                                        }}
                                                        style={{
                                                            padding: "5px 10px",
                                                            fontSize: 11,
                                                        }}
                                                    >
                                                        ↑ Xuất
                                                    </Btn>
                                                </>
                                            ) : (
                                                <Pill c="accent">
                                                    🔒 Chỉ xem
                                                </Pill>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            <Pagination
                total={products.length}
                page={page}
                perPage={PER_PAGE}
                onChange={setPage}
            />

            <Modal
                show={!!adj}
                onClose={() => setAdj(null)}
                title={adj ? `Điều chỉnh: ${adj.name}` : ""}
                width={400}
            >
                {adj && !can.adjustStock(user) ? (
                    <AccessDenied />
                ) : (
                    adj && (
                        <>
                            <div
                                style={{
                                    display: "flex",
                                    gap: 8,
                                    marginBottom: 14,
                                }}
                            >
                                {["add", "sub"].map((t) => (
                                    <Btn
                                        key={t}
                                        v={
                                            type === t
                                                ? t === "add"
                                                    ? "success"
                                                    : "warn"
                                                : "ghost"
                                        }
                                        onClick={() => setType(t)}
                                        style={{
                                            flex: 1,
                                            justifyContent: "center",
                                        }}
                                    >
                                        {t === "add"
                                            ? "↓ Nhập kho"
                                            : "↑ Xuất kho"}
                                    </Btn>
                                ))}
                            </div>
                            <Field label="Số lượng">
                                <input
                                    type="text"
                                    value={
                                        qty
                                            ? Number(qty).toLocaleString(
                                                  "vi-VN",
                                              )
                                            : ""
                                    }
                                    onChange={(e) => {
                                        const raw = e.target.value.replace(
                                            /\./g,
                                            "",
                                        );
                                        if (!/^\d*$/.test(raw)) return;
                                        setQty(raw);
                                    }}
                                    style={iSt}
                                    autoFocus
                                    placeholder="Nhập số lượng..."
                                    onKeyDown={(e) =>
                                        e.key === "Enter" && doAdj()
                                    }
                                />
                            </Field>
                            <ErrBox msg={err} />
                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "flex-end",
                                    gap: 8,
                                }}
                            >
                                <Btn v="ghost" onClick={() => setAdj(null)}>
                                    Hủy
                                </Btn>
                                <Btn
                                    v={type === "add" ? "success" : "warn"}
                                    onClick={doAdj}
                                    disabled={busy}
                                >
                                    {type === "add" ? "Nhập kho" : "Xuất kho"}
                                </Btn>
                            </div>
                        </>
                    )
                )}
            </Modal>
        </div>
    );
}

/* ─── RECEIPTS TAB ───────────────────────────────────────────────────────── */
function ReceiptsTab({ products, receipts, act, user }) {
    const [busy, setBusy] = useState(false);
    const [modal, setModal] = useState(false);
    const [viewR, setViewR] = useState(null);
    const [deleteR, setDeleteR] = useState(null);
    const [page, setPage] = useState(1);
    const PER_PAGE = 10;
    const blank = {
        type: "xuat",
        date: new Date().toISOString().slice(0, 10),
        sender: "",
        receiver: "",
        from: "Ban Đào tạo",
        to: "",
        note: "",
        items: [],
    };
    const [f, setF] = useState(blank);
    const [iF, setIF] = useState({ pid: "", qty: "" });
    const [err, setErr] = useState("");
    const [iErr, setIErr] = useState("");

    const addItem = () => {
        const p = products.find((x) => x.id === +iF.pid);
        if (!p) return setIErr("Vui lòng chọn sản phẩm.");
        const q = parseInt(iF.qty);
        if (!q || q <= 0) return setIErr("Số lượng phải lớn hơn 0.");
        if (f.type === "xuat" && q > p.stock)
            return setIErr(
                `Không đủ tồn kho! Hiện còn: ${Number(p.stock).toLocaleString("vi-VN")} ${p.unit}.`,
            );
        if (f.items.find((i) => i.pid === p.id))
            return setIErr("Sản phẩm đã có trong phiếu.");
        setIErr("");
        setIF({ pid: "", qty: "" });
        setF((x) => ({
            ...x,
            items: [
                ...x.items,
                { pid: p.id, name: p.name, unit: p.unit, qty: q },
            ],
        }));
    };
    const delItem = (pid) =>
        setF((x) => ({ ...x, items: x.items.filter((i) => i.pid !== pid) }));

    const save = async () => {
        if (!f.sender.trim() || !f.receiver.trim())
            return setErr("Vui lòng nhập đầy đủ người giao và người nhận.");
        if (!f.from.trim() || !f.to.trim())
            return setErr("Vui lòng nhập đầy đủ địa chỉ giao và nhận.");
        if (!f.items.length) return setErr("Chưa có sản phẩm nào trong phiếu.");
        setErr("");
        setBusy(true);
        try {
            await act({ action: "addReceipt", receipt: f });
            setModal(false);
        } catch (e) {
            setErr(e.message);
        } finally {
            setBusy(false);
        }
    };

    const confirmDelete = async (r) => {
        setBusy(true);
        try {
            await act({ action: "deleteReceipt", receipt: r }, true);
        } catch {
            // act đã hiện thông báo
        }
        setBusy(false);
        setDeleteR(null);
        setViewR(null);
    };

    const paged = receipts.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    return (
        <div>
            <div
                style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    marginBottom: 16,
                }}
            >
                {can.createReceipt(user) ? (
                    <Btn
                        onClick={() => {
                            setF(blank);
                            setIF({ pid: "", qty: "" });
                            setErr("");
                            setIErr("");
                            setModal(true);
                        }}
                    >
                        ＋ Tạo phiếu
                    </Btn>
                ) : (
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            fontSize: 12,
                            color: "var(--muted)",
                        }}
                    >
                        <RoleBadge role={user.role} />{" "}
                        <span>Chế độ chỉ xem</span>
                    </div>
                )}
            </div>

            {receipts.length === 0 && (
                <div
                    className="glass"
                    style={{
                        textAlign: "center",
                        padding: 60,
                        borderRadius: 14,
                        fontSize: 13,
                        color: "var(--muted)",
                    }}
                >
                    Chưa có phiếu giao nhận nào
                </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {paged.map((r) => (
                    <div
                        key={r.id}
                        className="glass"
                        style={{
                            borderRadius: 14,
                            padding: "16px 20px",
                            transition: "transform .2s, box-shadow .2s",
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform =
                                "translateY(-2px)";
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = "translateY(0)";
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "flex-start",
                                flexWrap: "wrap",
                                gap: 10,
                            }}
                        >
                            <div style={{ flex: 1 }}>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 10,
                                        marginBottom: 6,
                                        flexWrap: "wrap",
                                    }}
                                >
                                    <span
                                        style={{
                                            fontFamily: "var(--mono)",
                                            fontWeight: 600,
                                            fontSize: 14,
                                            color: "var(--accent)",
                                        }}
                                    >
                                        {r.id}
                                    </span>
                                    <Pill
                                        c={
                                            r.type === "xuat"
                                                ? "danger"
                                                : "success"
                                        }
                                    >
                                        {r.type === "xuat"
                                            ? "Xuất kho"
                                            : "Nhập kho"}
                                    </Pill>
                                    <Mono>{fmtDate(r.date)}</Mono>
                                </div>
                                <div
                                    style={{
                                        display: "flex",
                                        gap: 16,
                                        fontSize: 13,
                                        flexWrap: "wrap",
                                        marginBottom: 6,
                                    }}
                                >
                                    <span>
                                        <span style={{ color: "var(--muted)" }}>
                                            Giao:{" "}
                                        </span>
                                        {r.sender}
                                    </span>
                                    <span>
                                        <span style={{ color: "var(--muted)" }}>
                                            Nhận:{" "}
                                        </span>
                                        {r.receiver}
                                    </span>
                                </div>
                                <div
                                    style={{
                                        fontSize: 12,
                                        color: "var(--muted)",
                                        marginBottom: 8,
                                    }}
                                >
                                    {r.from}{" "}
                                    <span style={{ color: "var(--accent)" }}>
                                        →
                                    </span>{" "}
                                    {r.to}
                                </div>
                                <div
                                    style={{
                                        display: "flex",
                                        gap: 6,
                                        flexWrap: "wrap",
                                    }}
                                >
                                    {r.items.map((it) => (
                                        <span
                                            key={it.pid}
                                            style={{
                                                background:
                                                    "rgba(255,255,255,0.08)",
                                                border: "1px solid var(--border2)",
                                                borderRadius: 6,
                                                padding: "2px 9px",
                                                fontSize: 11,
                                                fontFamily: "var(--mono)",
                                                backdropFilter: "blur(4px)",
                                            }}
                                        >
                                            {it.name} ×{" "}
                                            {Number(it.qty).toLocaleString(
                                                "vi-VN",
                                            )}
                                        </span>
                                    ))}
                                </div>
                                {r.note && (
                                    <div
                                        style={{
                                            fontSize: 11,
                                            color: "var(--muted)",
                                            marginTop: 6,
                                            fontStyle: "italic",
                                        }}
                                    >
                                        💬 {r.note}
                                    </div>
                                )}
                            </div>
                            <div
                                style={{
                                    display: "flex",
                                    gap: 6,
                                    flexShrink: 0,
                                }}
                            >
                                <Btn
                                    v="subtle"
                                    onClick={() => setViewR(r)}
                                    style={{
                                        padding: "5px 12px",
                                        fontSize: 11,
                                    }}
                                >
                                    👁 Xem
                                </Btn>
                                <Btn
                                    v="ghost"
                                    onClick={() => printReceipt(r)}
                                    style={{
                                        padding: "5px 12px",
                                        fontSize: 11,
                                    }}
                                >
                                    🖨 In
                                </Btn>
                                {can.deleteReceipt(user) && (
                                    <Btn
                                        v="ghost"
                                        onClick={() => setDeleteR(r)}
                                        style={{
                                            padding: "5px 12px",
                                            fontSize: 11,
                                            color: "var(--danger)",
                                        }}
                                    >
                                        Xóa
                                    </Btn>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <Pagination
                total={receipts.length}
                page={page}
                perPage={PER_PAGE}
                onChange={setPage}
            />

            {/* View modal */}
            <Modal
                show={!!viewR}
                onClose={() => setViewR(null)}
                title={viewR ? `Chi tiết phiếu ${viewR?.id}` : ""}
                width={560}
            >
                {viewR && (
                    <div>
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: "6px 20px",
                                marginBottom: 16,
                                fontSize: 13,
                            }}
                        >
                            {[
                                [
                                    "Loại phiếu",
                                    viewR.type === "xuat"
                                        ? "Xuất kho"
                                        : "Nhập kho",
                                ],
                                ["Ngày", fmtDate(viewR.date)],
                                ["Người giao", viewR.sender],
                                ["Người nhận", viewR.receiver],
                                ["Nơi giao", viewR.from],
                                ["Nơi nhận", viewR.to],
                            ].map(([k, v]) => (
                                <div key={k}>
                                    <span
                                        style={{
                                            color: "var(--muted)",
                                            fontSize: 11,
                                        }}
                                    >
                                        {k}:
                                    </span>{" "}
                                    <strong>{v}</strong>
                                </div>
                            ))}
                            {viewR.note && (
                                <div style={{ gridColumn: "1/-1" }}>
                                    <span
                                        style={{
                                            color: "var(--muted)",
                                            fontSize: 11,
                                        }}
                                    >
                                        Ghi chú:
                                    </span>{" "}
                                    {viewR.note}
                                </div>
                            )}
                        </div>
                        <div
                            className="glass-surface"
                            style={{ borderRadius: 10, overflow: "hidden" }}
                        >
                            <table
                                style={{
                                    width: "100%",
                                    borderCollapse: "collapse",
                                }}
                            >
                                <THead
                                    cols={["Sản phẩm", "Đơn vị", "Số lượng"]}
                                />
                                <tbody>
                                    {viewR.items.map((it) => (
                                        <tr
                                            key={it.pid}
                                            style={{
                                                borderBottom:
                                                    "1px solid var(--border)",
                                            }}
                                        >
                                            <td
                                                style={{ padding: "10px 14px" }}
                                            >
                                                {it.name}
                                            </td>
                                            <td
                                                style={{ padding: "10px 14px" }}
                                            >
                                                <Mono>{it.unit}</Mono>
                                            </td>
                                            <td
                                                style={{
                                                    padding: "10px 14px",
                                                    fontFamily: "var(--mono)",
                                                    fontWeight: 700,
                                                }}
                                            >
                                                {Number(it.qty).toLocaleString(
                                                    "vi-VN",
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div
                            style={{
                                marginTop: 16,
                                display: "flex",
                                gap: 8,
                                justifyContent: "flex-end",
                            }}
                        >
                            <Btn v="ghost" onClick={() => printReceipt(viewR)}>
                                🖨 In phiếu
                            </Btn>
                            {can.deleteReceipt(user) && (
                                <Btn
                                    v="danger"
                                    onClick={() => setDeleteR(viewR)}
                                >
                                    🗑 Xóa phiếu
                                </Btn>
                            )}
                        </div>
                    </div>
                )}
            </Modal>

            {/* Create modal */}
            <Modal
                show={modal}
                onClose={() => setModal(false)}
                title="Tạo phiếu giao nhận mới"
                width={600}
            >
                {!can.createReceipt(user) ? (
                    <AccessDenied message="Bạn không có quyền tạo phiếu giao nhận." />
                ) : (
                    <>
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: "0 16px",
                            }}
                        >
                            <Field label="Loại phiếu">
                                <div style={{ display: "flex", gap: 8 }}>
                                    {["xuat", "nhap"].map((t) => (
                                        <Btn
                                            key={t}
                                            v={
                                                f.type === t
                                                    ? t === "xuat"
                                                        ? "danger"
                                                        : "success"
                                                    : "ghost"
                                            }
                                            onClick={() =>
                                                setF((x) => ({ ...x, type: t }))
                                            }
                                            style={{
                                                flex: 1,
                                                justifyContent: "center",
                                            }}
                                        >
                                            {t === "xuat"
                                                ? "↑ Xuất kho"
                                                : "↓ Nhập kho"}
                                        </Btn>
                                    ))}
                                </div>
                            </Field>
                            <Field label="Ngày">
                                <input
                                    type="date"
                                    value={f.date}
                                    onChange={(e) =>
                                        setF((x) => ({
                                            ...x,
                                            date: e.target.value,
                                        }))
                                    }
                                    style={iSt}
                                />
                            </Field>
                            
                            <Field label="Người giao *">
                                <input
                                    value={f.sender}
                                    onChange={(e) =>
                                        setF((x) => ({
                                            ...x,
                                            sender: e.target.value,
                                        }))
                                    }
                                    style={iSt}
                                    placeholder="Họ tên người giao"
                                />
                            </Field>
                            <Field label="Người nhận *">
                                <input
                                    value={f.receiver}
                                    onChange={(e) =>
                                        setF((x) => ({
                                            ...x,
                                            receiver: e.target.value,
                                        }))
                                    }
                                    style={iSt}
                                    placeholder="Họ tên người nhận"
                                />
                            </Field>
                            <div style={{ gridColumn: "1/-1" }}>
                                <Field label="Nơi giao *">
                                    <input
                                        value={f.from}
                                        onChange={(e) =>
                                            setF((x) => ({
                                                ...x,
                                                from: e.target.value,
                                            }))
                                        }
                                        style={iSt}
                                    />
                                </Field>
                            </div>
                            <div style={{ gridColumn: "1/-1" }}>
                                <Field label="Nơi nhận *">
                                    <input
                                        value={f.to}
                                        onChange={(e) =>
                                            setF((x) => ({
                                                ...x,
                                                to: e.target.value,
                                            }))
                                        }
                                        style={iSt}
                                        placeholder="Điểm đến..."
                                    />
                                </Field>
                            </div>
                            <div style={{ gridColumn: "1/-1" }}>
                                <Field label="Ghi chú">
                                    <textarea
                                        value={f.note}
                                        onChange={(e) =>
                                            setF((x) => ({
                                                ...x,
                                                note: e.target.value,
                                            }))
                                        }
                                        style={{
                                            ...iSt,
                                            resize: "vertical",
                                            minHeight: 60,
                                        }}
                                    />
                                </Field>
                            </div>
                        </div>
                        <div
                            style={{
                                borderTop: "1px solid var(--border)",
                                paddingTop: 14,
                                marginTop: 6,
                            }}
                        >
                            <Label>Thêm sản phẩm vào phiếu</Label>
                            <div
                                style={{
                                    display: "flex",
                                    gap: 8,
                                    marginBottom: 8,
                                    flexWrap: "wrap",
                                }}
                            >
                                <select
                                    value={iF.pid}
                                    onChange={(e) =>
                                        setIF((x) => ({
                                            ...x,
                                            pid: e.target.value,
                                        }))
                                    }
                                    style={{ ...iSt, flex: 2, minWidth: 140 }}
                                >
                                    <option value="">
                                        -- Chọn sản phẩm --
                                    </option>
                                    {products.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.name} (còn:{" "}
                                            {Number(p.stock).toLocaleString(
                                                "vi-VN",
                                            )}{" "}
                                            {p.unit})
                                        </option>
                                    ))}
                                </select>
                                <input
                                    type="text"
                                    value={
                                        iF.qty
                                            ? Number(iF.qty).toLocaleString(
                                                  "vi-VN",
                                              )
                                            : ""
                                    }
                                    onChange={(e) => {
                                        const raw = e.target.value.replace(
                                            /\./g,
                                            "",
                                        );
                                        if (!/^\d*$/.test(raw)) return;
                                        setIF((x) => ({ ...x, qty: raw }));
                                    }}
                                    style={{ ...iSt, width: 100 }}
                                    placeholder="SL"
                                />
                                <Btn v="subtle" onClick={addItem}>
                                    Thêm
                                </Btn>
                            </div>
                            <ErrBox msg={iErr} />
                            {f.items.length > 0 && (
                                <div
                                    style={{
                                        background: "rgba(255,255,255,0.06)",
                                        borderRadius: 10,
                                        padding: "10px 14px",
                                        backdropFilter: "blur(6px)",
                                        border: "1px solid var(--border)",
                                    }}
                                >
                                    {f.items.map((it) => (
                                        <div
                                            key={it.pid}
                                            style={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                                padding: "5px 0",
                                                borderBottom:
                                                    "1px solid var(--border)",
                                                fontSize: 13,
                                            }}
                                        >
                                            <span>{it.name}</span>
                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: 10,
                                                }}
                                            >
                                                <Mono>
                                                    {it.qty} {it.unit}
                                                </Mono>
                                                <button
                                                    onClick={() =>
                                                        delItem(it.pid)
                                                    }
                                                    style={{
                                                        background: "none",
                                                        border: "none",
                                                        color: "var(--danger)",
                                                        cursor: "pointer",
                                                        fontSize: 16,
                                                    }}
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        <ErrBox msg={err} />
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "flex-end",
                                gap: 8,
                                marginTop: 14,
                            }}
                        >
                            <Btn v="ghost" onClick={() => setModal(false)}>
                                Hủy
                            </Btn>
                            <Btn onClick={save} disabled={busy}>
                                {busy ? "Đang lưu…" : "Lưu phiếu"}
                            </Btn>
                        </div>
                    </>
                )}
            </Modal>

            {/* Delete confirm */}
            {deleteR && (
                <div
                    style={{
                        position: "fixed",
                        inset: 0,
                        background: "rgba(0,0,0,.72)",
                        backdropFilter: "blur(10px)",
                        zIndex: 2000,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        animation: "fadeIn .1s ease",
                        padding: 16,
                    }}
                >
                    <div
                        className="glass"
                        style={{
                            borderRadius: 20,
                            width: 360,
                            maxWidth: "95vw",
                            padding: "28px 26px",
                            animation: "fadeUp .15s ease",
                        }}
                    >
                        <div style={{ fontSize: 26, marginBottom: 12 }}>🗑️</div>
                        <div
                            style={{
                                fontWeight: 700,
                                fontSize: 15,
                                marginBottom: 8,
                            }}
                        >
                            Xóa phiếu {deleteR.id}?
                        </div>
                        <div
                            style={{
                                fontSize: 13,
                                color: "var(--muted)",
                                marginBottom: 6,
                                lineHeight: 1.6,
                            }}
                        >
                            Hành động này sẽ xóa phiếu vĩnh viễn và{" "}
                            <strong style={{ color: "var(--warn)" }}>
                                hoàn tác tồn kho
                            </strong>{" "}
                            của tất cả sản phẩm trong phiếu.
                        </div>
                        <div
                            style={{
                                background: "rgba(255,255,255,0.06)",
                                borderRadius: 8,
                                padding: "10px 14px",
                                fontSize: 12,
                                fontFamily: "var(--mono)",
                                color: "var(--muted)",
                                marginBottom: 20,
                            }}
                        >
                            {deleteR.items.map((it) => (
                                <div key={it.pid}>
                                    {deleteR.type === "xuat" ? "+" : "-"}
                                    {Number(it.qty).toLocaleString(
                                        "vi-VN",
                                    )}{" "}
                                    {it.unit} ← {it.name}
                                </div>
                            ))}
                        </div>
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "flex-end",
                                gap: 8,
                            }}
                        >
                            <Btn v="ghost" onClick={() => setDeleteR(null)}>
                                Hủy
                            </Btn>
                            <Btn
                                v="danger"
                                onClick={() => confirmDelete(deleteR)}
                                disabled={busy}
                            >
                                Xóa phiếu
                            </Btn>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

/* ─── HISTORY TAB ────────────────────────────────────────────────────────── */
function HistoryTab({ receipts }) {
    const [page, setPage] = useState(1);
    const PER_PAGE = 10;
    const xuat = receipts.filter((r) => r.type === "xuat").length;
    const nhap = receipts.filter((r) => r.type === "nhap").length;
    const units = receipts.reduce(
        (a, r) => a + r.items.reduce((b, i) => b + i.qty, 0),
        0,
    );
    const paged = receipts.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    return (
        <div>
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))",
                    gap: 12,
                    marginBottom: 22,
                }}
                className="stat-grid"
            >
                <StatCard
                    icon="📋"
                    label="Tổng phiếu"
                    value={receipts.length}
                />
                <StatCard
                    icon="🚚"
                    label="Phiếu xuất"
                    value={xuat}
                    color="var(--danger)"
                />
                <StatCard
                    icon="🚛"
                    label="Phiếu nhập"
                    value={nhap}
                    color="var(--success)"
                />
                <StatCard
                    icon="📦"
                    label="Tổng đơn vị"
                    value={Number(units).toLocaleString("vi-VN")}
                    color="var(--warn)"
                />
            </div>
            <div
                className="glass-surface"
                style={{ borderRadius: 14, overflow: "hidden" }}
            >
                <div
                    style={{
                        padding: "14px 18px",
                        borderBottom: "1px solid var(--border)",
                        fontSize: 11,
                        fontWeight: 600,
                        color: "var(--muted)",
                        textTransform: "uppercase",
                        letterSpacing: 0.9,
                        fontFamily: "var(--mono)",
                    }}
                >
                    Lịch sử giao dịch
                </div>
                {receipts.length === 0 && (
                    <div
                        style={{
                            textAlign: "center",
                            padding: 50,
                            color: "var(--muted)",
                            fontSize: 13,
                        }}
                    >
                        Chưa có lịch sử
                    </div>
                )}
                {paged.map((r, i) => (
                    <div
                        key={r.id}
                        style={{
                            display: "flex",
                            gap: 14,
                            alignItems: "flex-start",
                            padding: "14px 18px",
                            borderBottom: "1px solid var(--border)",
                            animation: `fadeUp .15s ease ${i * 0.03}s both`,
                        }}
                    >
                        <div
                            style={{
                                width: 36,
                                height: 36,
                                borderRadius: 10,
                                background:
                                    r.type === "xuat"
                                        ? "rgba(240,86,86,.15)"
                                        : "rgba(52,217,144,.15)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: 16,
                                flexShrink: 0,
                            }}
                        >
                            {r.type === "xuat" ? "↑" : "↓"}
                        </div>
                        <div style={{ flex: 1 }}>
                            <div
                                style={{
                                    display: "flex",
                                    gap: 8,
                                    alignItems: "center",
                                    marginBottom: 3,
                                    flexWrap: "wrap",
                                }}
                            >
                                <span
                                    style={{
                                        fontFamily: "var(--mono)",
                                        fontWeight: 600,
                                        fontSize: 13,
                                        color: "var(--accent)",
                                    }}
                                >
                                    {r.id}
                                </span>
                                <Pill
                                    c={r.type === "xuat" ? "danger" : "success"}
                                >
                                    {r.type === "xuat" ? "Xuất" : "Nhập"}
                                </Pill>
                                <Mono>{fmtDate(r.date)}</Mono>
                            </div>
                            <div
                                style={{
                                    fontSize: 12,
                                    color: "var(--text)",
                                    marginBottom: 2,
                                }}
                            >
                                {r.sender}{" "}
                                <span style={{ color: "var(--muted)" }}>→</span>{" "}
                                {r.receiver}
                            </div>
                            <div
                                style={{ fontSize: 11, color: "var(--muted)" }}
                            >
                                {r.from} → {r.to} · {r.items.length} loại ·{" "}
                                {Number(
                                    r.items.reduce((a, i) => a + i.qty, 0),
                                ).toLocaleString("vi-VN")}{" "}
                                đơn vị
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <Pagination
                total={receipts.length}
                page={page}
                perPage={PER_PAGE}
                onChange={setPage}
            />
        </div>
    );
}

/* ─── CHARTS TAB ─────────────────────────────────────────────────────────── */
function DonutChart({ segments, size = 120 }) {
    const total = segments.reduce((a, s) => a + s.value, 0);
    if (total === 0)
        return (
            <div
                style={{
                    width: size,
                    height: size,
                    borderRadius: "50%",
                    background: "var(--border)",
                    margin: "0 auto",
                }}
            />
        );
    let offset = 0;
    const r = 40,
        cx = 50,
        cy = 50,
        stroke = 18,
        circumference = 2 * Math.PI * r;
    const arcs = segments.map((s) => {
        const pct = s.value / total;
        const arc = {
            color: s.color,
            dash: pct * circumference,
            offset: -offset * circumference,
        };
        offset += pct;
        return arc;
    });
    return (
        <svg
            viewBox="0 0 100 100"
            width={size}
            height={size}
            style={{ display: "block", margin: "0 auto" }}
        >
            {arcs.map((arc, i) => (
                <circle
                    key={i}
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill="none"
                    stroke={arc.color}
                    strokeWidth={stroke}
                    strokeDasharray={`${arc.dash} ${circumference}`}
                    strokeDashoffset={arc.offset}
                    style={{ transition: "all 0.5s ease" }}
                    transform={`rotate(-90 ${cx} ${cy})`}
                />
            ))}
            <text
                x={cx}
                y={cy + 1}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="12"
                fontWeight="700"
                fill="var(--text)"
            >
                {total}
            </text>
            <text
                x={cx}
                y={cy + 13}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="6"
                fill="var(--muted)"
            >
                tổng
            </text>
        </svg>
    );
}

function BarChart({ items, colorFn }) {
    const max = Math.max(...items.map((i) => i.value), 1);
    return (
        <div className="bar-wrap">
            {items.map((item, i) => (
                <div className="bar-row" key={i}>
                    <div className="bar-label" title={item.label}>
                        {item.label}
                    </div>
                    <div className="bar-track">
                        <div
                            className="bar-fill"
                            style={{
                                width: `${(item.value / max) * 100}%`,
                                background: colorFn
                                    ? colorFn(item, i)
                                    : "var(--accent)",
                            }}
                        />
                    </div>
                    <div className="bar-val">{item.value}</div>
                </div>
            ))}
        </div>
    );
}

function ChartsTab({ products, receipts }) {
    const [chartTab, setChartTab] = useState("products");
    const catColors = [
        "#5b8fff",
        "#34d990",
        "#f5a430",
        "#f05656",
        "#a855f7",
        "#ec4899",
    ];
    const catGroups = CATS.filter((c) => c !== "Tất cả")
        .map((cat, i) => ({
            label: cat,
            value: products.filter((p) => p.cat === cat).length,
            color: catColors[i % catColors.length],
        }))
        .filter((g) => g.value > 0);
    const stockItems = [...products]
        .sort((a, b) => b.stock - a.stock)
        .slice(0, 8)
        .map((p) => ({ label: p.name, value: p.stock }));
    const byMonth = {};
    receipts.forEach((r) => {
        const m = r.date ? r.date.slice(0, 7) : "unknown";
        if (!byMonth[m]) byMonth[m] = { nhap: 0, xuat: 0 };
        byMonth[m][r.type]++;
    });
    const months = Object.keys(byMonth).sort();
    const productActivity = {};
    receipts.forEach((r) =>
        r.items.forEach((it) => {
            if (!productActivity[it.name]) productActivity[it.name] = 0;
            productActivity[it.name] += it.qty;
        }),
    );
    const activityItems = Object.entries(productActivity)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([name, qty]) => ({ label: name, value: qty }));

    const Card = ({ title, children }) => (
        <div
            className="glass"
            style={{
                borderRadius: 16,
                padding: "20px 22px",
                flex: 1,
                minWidth: 0,
            }}
        >
            <div
                style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: "var(--muted)",
                    textTransform: "uppercase",
                    letterSpacing: 0.8,
                    fontFamily: "var(--mono)",
                    marginBottom: 16,
                }}
            >
                {title}
            </div>
            {children}
        </div>
    );

    return (
        <div>
            <div
                style={{
                    display: "flex",
                    gap: 8,
                    marginBottom: 22,
                    flexWrap: "wrap",
                }}
            >
                {[
                    ["products", "📦 Sản phẩm"],
                    ["receipts", "📋 Nhập/Xuất"],
                ].map(([id, label]) => (
                    <Btn
                        key={id}
                        v={chartTab === id ? "primary" : "subtle"}
                        onClick={() => setChartTab(id)}
                    >
                        {label}
                    </Btn>
                ))}
            </div>

            {chartTab === "products" && (
                <div
                    style={{ display: "flex", gap: 16, flexWrap: "wrap" }}
                    className="chart-row"
                >
                    <Card title="Phân bổ danh mục">
                        <DonutChart segments={catGroups} size={130} />
                        <div className="donut-legend" style={{ marginTop: 16 }}>
                            {catGroups.map((g) => (
                                <div className="legend-item" key={g.label}>
                                    <div
                                        className="legend-dot"
                                        style={{ background: g.color }}
                                    />
                                    <span
                                        style={{
                                            flex: 1,
                                            color: "var(--text)",
                                            fontSize: 12,
                                        }}
                                    >
                                        {g.label}
                                    </span>
                                    <Mono>{g.value} sản phẩm</Mono>
                                </div>
                            ))}
                        </div>
                    </Card>
                    <Card title="Tồn kho theo sản phẩm (top 8)">
                        <BarChart
                            items={stockItems}
                            colorFn={(item) => {
                                const p = products.find(
                                    (x) => x.name === item.label,
                                );
                                return p && Number(p.stock) <= Number(p.min)
                                    ? "var(--danger)"
                                    : "var(--success)";
                            }}
                        />
                        <div
                            style={{
                                fontSize: 11,
                                color: "var(--muted)",
                                marginTop: 10,
                                fontFamily: "var(--mono)",
                            }}
                        >
                            🔴 = dưới mức tối thiểu
                        </div>
                    </Card>
                </div>
            )}

            {chartTab === "receipts" && (
                <div
                    style={{ display: "flex", gap: 16, flexWrap: "wrap" }}
                    className="chart-row"
                >
                    <Card title="Hoạt động theo tháng">
                        {months.length === 0 ? (
                            <div
                                style={{ color: "var(--muted)", fontSize: 13 }}
                            >
                                Chưa có dữ liệu
                            </div>
                        ) : (
                            months.map((m) => {
                                const [y, mo] = m.split("-");
                                const { nhap, xuat } = byMonth[m];
                                const total = nhap + xuat;
                                return (
                                    <div key={m} style={{ marginBottom: 14 }}>
                                        <div
                                            style={{
                                                fontSize: 11,
                                                color: "var(--muted)",
                                                marginBottom: 6,
                                                fontFamily: "var(--mono)",
                                            }}
                                        >
                                            Tháng {mo}/{y}
                                        </div>
                                        <div
                                            style={{
                                                display: "flex",
                                                gap: 8,
                                                alignItems: "center",
                                            }}
                                        >
                                            <div
                                                style={{
                                                    flex: 1,
                                                    height: 10,
                                                    background: "var(--border)",
                                                    borderRadius: 5,
                                                    overflow: "hidden",
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        width: `${(xuat / total) * 100}%`,
                                                        height: "100%",
                                                        background:
                                                            "var(--danger)",
                                                        borderRadius: 5,
                                                    }}
                                                />
                                            </div>
                                            <Mono>
                                                {xuat} xuất · {nhap} nhập
                                            </Mono>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </Card>
                    <Card title="Sản phẩm giao dịch nhiều nhất">
                        {activityItems.length === 0 ? (
                            <div
                                style={{ color: "var(--muted)", fontSize: 13 }}
                            >
                                Chưa có dữ liệu
                            </div>
                        ) : (
                            <BarChart
                                items={activityItems}
                                colorFn={() => "var(--accent)"}
                            />
                        )}
                        <div
                            style={{
                                fontSize: 11,
                                color: "var(--muted)",
                                marginTop: 10,
                                fontFamily: "var(--mono)",
                            }}
                        >
                            Tổng số lượng đã giao dịch
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
}

/* ─── NAV ─────────────────────────────────────────────────────────────────── */
const NAV = [
    { id: 0, icon: "📦", label: "Sản phẩm" },
    { id: 1, icon: "📊", label: "Tồn kho" },
    { id: 2, icon: "📋", label: "Giao nhận" },
    { id: 3, icon: "🕐", label: "Lịch sử" },
    { id: 4, icon: "📈", label: "Biểu đồ" },
];

/* ─── APP ─────────────────────────────────────────────────────────────────── */
export default function App() {
    const [tab, setTab] = useState(0);
    const [user, setUser] = useState(undefined); // undefined: chưa biết, null: chưa đăng nhập
    const [data, setData] = useState(null);
    const [loadErr, setLoadErr] = useState("");
    const [loginMsg, setLoginMsg] = useState("");
    const [notice, setNotice] = useState("");
    const seq = useRef(0); // kết quả tải cũ về sau một lần lưu thì bỏ qua
    const saving = useRef(0);
    const [confirm, setConfirm] = useState(null);
    const [theme, setTheme] = useState(
        () => localStorage.getItem("theme") || "light",
    );
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        document.body.className = theme;
        localStorage.setItem("theme", theme);
    }, [theme]);

    const signOut = useCallback((message = "") => {
        seq.current++;
        setUser(null);
        setData(null);
        setNotice("");
        setLoginMsg(message);
    }, []);
    const apply = useCallback((d) => {
        setUser(d.user);
        setData({ products: d.products, receipts: d.receipts });
        setLoadErr("");
    }, []);
    const refresh = useCallback(
        async (first) => {
            const n = ++seq.current;
            try {
                const d = await api("/api/store");
                if (n === seq.current) apply(d);
            } catch (e) {
                if (n !== seq.current) return;
                if (e.status === 401) signOut(first === true ? "" : e.message);
                else setLoadErr(e.message);
            }
        },
        [apply, signOut],
    );
    // Gửi một thay đổi lên máy chủ. Lỗi thì throw để form tự báo và giữ nguyên nội dung;
    // thao tác không có form thì đặt showErr để báo ở đầu trang.
    const act = async (body, showErr = false) => {
        saving.current++;
        seq.current++;
        setNotice("");
        try {
            const d = await api("/api/store", "POST", body);
            seq.current++;
            apply(d);
        } catch (e) {
            if (e.status === 401) signOut(e.message);
            else {
                if (showErr) setNotice(e.message);
                if (e.status === 409) refresh();
            }
            throw e;
        } finally {
            saving.current--;
        }
    };

    useEffect(() => {
        refresh(true);
    }, [refresh]);
    // Lấy thay đổi của người khác: mỗi phút và khi quay lại trang
    const signedIn = !!user;
    useEffect(() => {
        if (!signedIn) return;
        const pull = () => {
            if (!document.hidden && !saving.current) refresh();
        };
        const t = setInterval(pull, 60000);
        document.addEventListener("visibilitychange", pull);
        return () => {
            clearInterval(t);
            document.removeEventListener("visibilitychange", pull);
        };
    }, [signedIn, refresh]);

    const handleLogin = (u) => {
        setLoginMsg("");
        setUser(u);
        refresh();
    };
    const handleLogout = async () => {
        try {
            await api("/api/auth", "DELETE");
            signOut();
        } catch (e) {
            setNotice(e.message);
        }
    };

    const { products, receipts } = data || { products: [], receipts: [] };
    const lowCount = products.filter((p) => p.stock <= p.min).length;

    if (user === null)
        return (
            <LoginPage
                message={loginMsg}
                onLogin={handleLogin}
                theme={theme}
                setTheme={setTheme}
            />
        );

    if (!data) {
        return (
            <>
                <style>{G}</style>
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        height: "100vh",
                        gap: 16,
                        color: "var(--muted)",
                        fontFamily: "var(--mono)",
                        fontSize: 13,
                        position: "relative",
                        zIndex: 1,
                    }}
                >
                    {loadErr ? (
                        <>
                            <span
                                style={{
                                    maxWidth: 420,
                                    textAlign: "center",
                                    lineHeight: 1.7,
                                    padding: "0 20px",
                                }}
                            >
                                {loadErr}
                            </span>
                            <Btn
                                onClick={() => {
                                    setLoadErr("");
                                    refresh();
                                }}
                            >
                                Thử lại
                            </Btn>
                        </>
                    ) : (
                        <>
                            <div
                                style={{
                                    width: 36,
                                    height: 36,
                                    border: "3px solid var(--border2)",
                                    borderTop: "3px solid var(--accent)",
                                    borderRadius: "50%",
                                    animation: "spin 0.8s linear infinite",
                                    boxShadow: "0 0 20px var(--accent-glow)",
                                }}
                            />
                            <span>
                                Đang tải dữ liệu vui lòng chờ trong giây lát 💙💛💚
                            </span>
                        </>
                    )}
                </div>
            </>
        );
    }

    const tabSubtitle = {
        0: `${products.length} sản phẩm`,
        1: `Tổng tồn: ${Number(products.reduce((a, p) => a + p.stock, 0)).toLocaleString("vi-VN")} đơn vị`,
        2: `${receipts.length} phiếu giao nhận`,
        3: `${Number(receipts.reduce((a, r) => a + r.items.reduce((b, i) => b + i.qty, 0), 0)).toLocaleString("vi-VN")} đơn vị đã giao/nhận`,
        4: "Phân tích trực quan",
    };

    return (
        <>
            <style>{G}</style>
            <ConfirmModal data={confirm} onClose={() => setConfirm(null)} />

            <div
                style={{
                    display: "flex",
                    height: "100vh",
                    overflow: "hidden",
                    position: "relative",
                }}
            >
                {/* Overlay chặn main, click để đóng sidebar — phải nằm trong wrapper và TRƯỚC sidebar trong DOM */}
                <div
                    className={`mobile-overlay ${sidebarOpen ? "open" : ""}`}
                    onClick={() => setSidebarOpen(false)}
                />

                {/* ── Sidebar ── */}
                <div className={`sidebar ${sidebarOpen ? "open" : ""}`}>
                    {/* Brand */}
                    <div style={{ padding: "4px 8px 24px" }}>
                        <div
                            style={{
                                fontFamily: "var(--mono)",
                                fontSize: 10,
                                color: "var(--muted)",
                                textTransform: "uppercase",
                                letterSpacing: 1.5,
                                marginBottom: 4,
                            }}
                        >
                            UEH – Ban Đào tạo
                        </div>
                        <div
                            style={{
                                fontWeight: 700,
                                fontSize: 14,
                                letterSpacing: -0.3,
                                lineHeight: 1.3,
                            }}
                        >
                            Kho Văn Phòng Phẩm Tuyển Sinh
                        </div>
                    </div>

                    {/* Nav */}
                    <nav style={{ flex: 1 }}>
                        {NAV.map((n) => {
                            const active = tab === n.id;
                            return (
                                <button
                                    key={n.id}
                                    onClick={() => {
                                        setTab(n.id);
                                        setSidebarOpen(false);
                                    }}
                                    style={{
                                        width: "100%",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 10,
                                        padding: "10px 12px",
                                        borderRadius: 10,
                                        border: "none",
                                        background: active
                                            ? "var(--nav-active-bg)"
                                            : "transparent",
                                        color: active
                                            ? "var(--accent)"
                                            : "var(--muted)",
                                        fontFamily: "var(--sans)",
                                        fontSize: 13,
                                        fontWeight: active ? 600 : 400,
                                        cursor: "pointer",
                                        marginBottom: 3,
                                        transition: "all .15s",
                                        backdropFilter: active
                                            ? "blur(6px)"
                                            : "none",
                                        boxShadow: active
                                            ? "inset 0 1px 0 rgba(255,255,255,0.10)"
                                            : "none",
                                    }}
                                >
                                    <span
                                        style={{
                                            fontSize: 15,
                                            width: 20,
                                            textAlign: "center",
                                        }}
                                    >
                                        {n.icon}
                                    </span>
                                    {n.label}
                                    {n.id === 1 && lowCount > 0 && (
                                        <span
                                            style={{
                                                marginLeft: "auto",
                                                background: "var(--danger)",
                                                color: "#fff",
                                                borderRadius: 10,
                                                padding: "1px 6px",
                                                fontSize: 10,
                                                fontWeight: 700,
                                                boxShadow:
                                                    "0 2px 8px var(--danger-glow)",
                                            }}
                                        >
                                            {lowCount}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </nav>

                    {/* User info */}
                    <div
                        style={{
                            padding: "12px 8px 0",
                            borderTop: "1px solid var(--border)",
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                                marginBottom: 10,
                            }}
                        >
                            <div
                                style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: "50%",
                                    background:
                                        "linear-gradient(135deg, var(--accent), var(--success))",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    color: "#fff",
                                    fontSize: 13,
                                    fontWeight: 700,
                                    flexShrink: 0,
                                    boxShadow: "0 4px 10px var(--accent-glow)",
                                }}
                            >
                                {user.name.charAt(0)}
                            </div>
                            <div>
                                <div
                                    style={{
                                        fontSize: 12,
                                        fontWeight: 600,
                                        marginBottom: 2,
                                    }}
                                >
                                    {user.name}
                                </div>
                                <RoleBadge role={user.role} />
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            style={{
                                width: "100%",
                                background: "rgba(255,255,255,0.06)",
                                backdropFilter: "blur(6px)",
                                border: "1px solid var(--border2)",
                                borderRadius: 8,
                                color: "var(--muted)",
                                fontSize: 11,
                                padding: "7px",
                                cursor: "pointer",
                                fontFamily: "var(--sans)",
                                transition: "all .12s",
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background =
                                    "rgba(240,86,86,0.12)";
                                e.currentTarget.style.color = "var(--danger)";
                                e.currentTarget.style.borderColor =
                                    "rgba(240,86,86,0.30)";
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background =
                                    "rgba(255,255,255,0.06)";
                                e.currentTarget.style.color = "var(--muted)";
                                e.currentTarget.style.borderColor =
                                    "var(--border2)";
                            }}
                        >
                            ⎋ Đăng xuất
                        </button>
                    </div>

                    <div
                        style={{
                            padding: "8px 8px 0",
                            marginTop: 8,
                            fontSize: 10,
                            fontFamily: "var(--mono)",
                            color: "var(--muted)",
                            lineHeight: 1.8,
                        }}
                    >
                        <div>{products.length} sản phẩm</div>
                        <div>{receipts.length} phiếu</div>
                    </div>
                </div>

                {/* ── Main ── */}
                <div className="main-content">
                    {/* Top bar */}
                    <div
                        style={{
                            marginBottom: 22,
                            display: "flex",
                            alignItems: "flex-start",
                            justifyContent: "space-between",
                            gap: 12,
                            flexWrap: "wrap",
                        }}
                        className="top-bar"
                    >
                        <div>
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 10,
                                }}
                            >
                                <button
                                    className="hamburger"
                                    onClick={() => setSidebarOpen((o) => !o)}
                                >
                                    ☰
                                </button>
                                <div
                                    style={{
                                        fontWeight: 700,
                                        fontSize: 20,
                                        letterSpacing: -0.4,
                                        marginBottom: 2,
                                    }}
                                >
                                    {NAV[tab].label}
                                </div>
                            </div>
                            <div
                                style={{
                                    fontFamily: "var(--mono)",
                                    fontSize: 11,
                                    color: "var(--muted)",
                                    marginTop: 2,
                                }}
                            >
                                {tabSubtitle[tab]}
                            </div>
                        </div>
                        <div
                            style={{
                                display: "flex",
                                gap: 8,
                                alignItems: "center",
                            }}
                        >
                            {/* Permission info chip */}
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 6,
                                    background: "var(--glass-bg)",
                                    backdropFilter: "blur(8px)",
                                    border: "1px solid var(--border)",
                                    borderRadius: 20,
                                    padding: "4px 10px",
                                }}
                            >
                                <RoleBadge role={user.role} />
                            </div>
                            <Btn
                                v="subtle"
                                onClick={() =>
                                    setTheme((t) =>
                                        t === "light" ? "dark" : "light",
                                    )
                                }
                                style={{ fontSize: 11, padding: "6px 12px" }}
                            >
                                {theme === "light" ? "🌙 Dark" : "☀️ Light"}
                            </Btn>
                        </div>
                    </div>

                    {(notice || loadErr) && (
                        <div
                            role="alert"
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 12,
                                marginBottom: 16,
                                padding: "10px 14px",
                                borderRadius: 12,
                                fontSize: 13,
                                lineHeight: 1.6,
                                color: "var(--danger)",
                                background: "rgba(240,86,86,0.12)",
                                border: "1px solid rgba(240,86,86,0.30)",
                            }}
                        >
                            <span>
                                {notice ||
                                    `Chưa cập nhật được dữ liệu mới. ${loadErr}`}
                            </span>
                            {notice && (
                                <Btn
                                    v="ghost"
                                    onClick={() => setNotice("")}
                                    style={{ padding: "4px 10px", fontSize: 11 }}
                                >
                                    Đóng
                                </Btn>
                            )}
                        </div>
                    )}

                    <div key={tab} style={{ animation: "fadeUp .2s ease" }}>
                        {tab === 0 && (
                            <ProductsTab
                                products={products}
                                act={act}
                                pushConfirm={setConfirm}
                                user={user}
                            />
                        )}
                        {tab === 1 && (
                            <InventoryTab
                                products={products}
                                act={act}
                                user={user}
                            />
                        )}
                        {tab === 2 && (
                            <ReceiptsTab
                                products={products}
                                receipts={receipts}
                                act={act}
                                user={user}
                            />
                        )}
                        {tab === 3 && <HistoryTab receipts={receipts} />}
                        {tab === 4 && (
                            <ChartsTab
                                products={products}
                                receipts={receipts}
                            />
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
