import { useState, useEffect, useRef } from "react";
import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";

/* ─── FIREBASE SETUP ─────────────────────────────────────────────────────── */
const firebaseConfig = {
    apiKey: "AIzaSyBzUXbdQ1UJlqEfcALlpTIRtfbLAlwxwMk",
    authDomain: "ueh-vpp-app.firebaseapp.com",
    projectId: "ueh-vpp-app",
    storageBucket: "ueh-vpp-app.firebasestorage.app",
    messagingSenderId: "293367782598",
    appId: "1:293367782598:web:c0c448e5741e92c1ca8bc7",
    measurementId: "G-ZV2NMX7VFH",
};
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);

/* ─── ACCOUNTS (static, có thể mở rộng sang Firestore) ──────────────────── */
const ACCOUNTS = [
    {
        username: "admin",
        password: "admin123",
        role: "admin",
        name: "Quản trị viên",
    },
    {
        username: "thaonp",
        password: "thaonp",
        role: "admin",
        name: "Nguyễn Phương Thảo",
    },
    {
        username: "huyvt",
        password: "huyvt",
        role: "admin",
        name: "Võ Tuấn Huy",
    },
    {
        username: "trinhvt",
        password: "trinhvt",
        role: "admin",
        name: "Vũ Thiên Trinh",
    },
];

/* ─── GLOBAL STYLES ─────────────────────────────────────────────────────── */
const G = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300&family=Sora:wght@300;400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --mono: 'DM Mono', monospace;
    --sans: 'Sora', sans-serif;
    --sidebar-w: 210px;
  }
  body.light {
    --bg:      #f6f8fb;
    --surface: #ffffff;
    --border:  #e5e7eb;
    --border2: #d1d5db;
    --text:    #111827;
    --muted:   #6b7280;
    --accent:  #2563eb;
    --danger:  #dc2626;
    --success: #16a34a;
    --warn:    #d97706;
    --bg-alt:  #f6f4e8;
  }
  body.dark {
    --bg:      #0d0e11;
    --surface: #13141a;
    --border:  #1e2028;
    --border2: #2a2c38;
    --text:    #e8eaf2;
    --muted:   #5a5f7a;
    --accent:  #4f8ef7;
    --danger:  #e05555;
    --success: #3ecf8e;
    --warn:    #f0a44a;
    --bg-alt:  #0d2244;
  }
  body { 
    background: var(--bg); 
    color: var(--text); 
    font-family: var(--sans); 
    transition: background 0.2s, color 0.2s;
  }
  input, select, textarea {
    font-family: var(--sans);
    background: var(--surface);
    color: var(--text);
    border: 1px solid var(--border2);
    border-radius: 6px;
    font-size: 13px;
    outline: none;
    transition: border-color .15s;
  }
  input:focus, select:focus, textarea:focus { border-color: var(--accent); }
  select option { background: var(--surface); color: var(--text); }
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 4px; }
  @keyframes fadeUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes slideIn { from { transform: translateX(-100%); } to { transform: translateX(0); } }

  /* ── RESPONSIVE ── */
  .sidebar {
    width: var(--sidebar-w);
    flex-shrink: 0;
    background: var(--surface);
    border-right: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    padding: 20px 12px;
    transition: transform 0.25s ease;
    z-index: 100;
  }
  .main-content {
    flex: 1;
    overflow: auto;
    padding: 28px 32px;
  }
  .mobile-overlay {
    display: none;
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,.5);
    z-index: 99;
  }
  .hamburger {
    display: none;
    background: none;
    border: 1px solid var(--border2);
    border-radius: 6px;
    color: var(--text);
    cursor: pointer;
    padding: 6px 10px;
    font-size: 16px;
    align-items: center;
    justify-content: center;
  }

  @media (max-width: 768px) {
    .sidebar {
      position: fixed;
      top: 0; left: 0; bottom: 0;
      transform: translateX(-100%);
      z-index: 200;
    }
    .sidebar.open {
      transform: translateX(0);
      animation: slideIn 0.25s ease;
    }
    .mobile-overlay.open {
        display: block;
    }
    .hamburger {
        display: flex;
    }
    .main-content {
        padding: 16px;
    }
    .top-bar {
        padding: 12px 16px !important;
    }
    .stat-grid {
        grid-template-columns: 1fr 1fr !important;
        gap: 8px !important;
    }
    .receipt-grid {
        grid-template-columns: 1fr !important;
    }
    .hide-mobile {
        display: none !important;
    }
    .table-scroll {
        overflow-x: auto;
    }
    .mobile-stack {
        flex-direction: column !important;
        align-items: stretch !important;
    }
    .mobile-stack > * {
        width: 100% !important;
    }
    .chart-row {
        flex-direction: column !important;
    }
    .chart-box {
        width: 100% !important;
    }
  }

  @media (min-width: 769px) and (max-width: 1024px) {
    .main-content { padding: 20px 22px; }
    .stat-grid { grid-template-columns: repeat(2, 1fr) !important; }
  }

  /* Bar chart */
  .bar-wrap {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .bar-row {
    display: flex;
    align-items: center;
    gap: 10px; font-size: 12px;
  }
  .bar-label {
    width: 130px;
    flex-shrink: 0;
    color: var(--muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: var(--mono);
    font-size: 11px;
  }
  .bar-track {
    flex: 1;
    height: 14px;
    background: var(--border);
    border-radius: 7px;
    overflow: hidden;
  }
  .bar-fill {
    height: 100%;
    border-radius: 7px;
    transition: width 0.6s ease;
  }
  .bar-val {
    width: 48px;
    text-align: right;
    font-family: var(--mono);
    font-size: 11px;
    color: var(--muted);
   }

  /* Donut */
  .donut-legend {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 12px;
  }
  .legend-item {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
  }
  .legend-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  /* Login */
  .login-wrap {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  }
  .login-card {
    background: var(--surface);
    border: 1px solid var(--border2);
    border-radius: 16px;
    padding: 40px 36px; width: 100%;
    max-width: 380px;
    box-shadow: 0 20px 60px rgba(0,0,0,.15);
    animation: fadeUp .3s ease;
  }
`;

/* ─── SEED DATA ──────────────────────────────────────────────────────────── */
const INIT_PRODUCTS = [
    {
        id: 1,
        name: "Brochure chính thức 2026",
        unit: "Tờ",
        cat: "Giấy",
        stock: 0,
        min: 700,
        price: 25000,
    },
    {
        id: 2,
        name: "Brochure vắn tắt 2026",
        unit: "Tờ",
        cat: "Giấy",
        stock: 1485,
        min: 350,
        price: 0,
    },
    {
        id: 3,
        name: "Brochure 2025",
        unit: "Tờ",
        cat: "Giấy",
        stock: 2390,
        min: 350,
        price: 5040,
    },
    {
        id: 4,
        name: "Ticket2026",
        unit: "Tờ",
        cat: "Giấy",
        stock: 0,
        min: 500,
        price: 1856,
    },
    {
        id: 5,
        name: "Ticket2025",
        unit: "Tờ",
        cat: "Giấy",
        stock: 1575,
        min: 500,
        price: 4305,
    },
];
const INIT_RECEIPTS = [
    {
        id: "PGN-001",
        date: "2025-01-15",
        type: "xuat",
        sender: "Nguyễn Văn An",
        receiver: "Trần Thị Bích",
        from: "Kho Vật Tư – P. Hành Chính",
        to: "P. Tuyển Sinh – Tầng 3",
        items: [
            { pid: 1, name: "Bút bi xanh Thiên Long", unit: "Cây", qty: 20 },
            { pid: 2, name: "Giấy A4 IK Yellow 500 tờ", unit: "Ram", qty: 5 },
        ],
        note: "Cấp phát đợt tuyển sinh HK2",
    },
    {
        id: "PGN-002",
        date: "2025-02-10",
        type: "nhap",
        sender: "Công ty VPP Minh Anh",
        receiver: "Nguyễn Văn An",
        from: "Nhà cung cấp",
        to: "Kho Vật Tư – P. Hành Chính",
        items: [
            { pid: 3, name: "Ghim dập 26/6", unit: "Hộp", qty: 10 },
            { pid: 4, name: "Bút highlight vàng", unit: "Cây", qty: 30 },
        ],
        note: "Nhập hàng quý 1",
    },
    {
        id: "PGN-003",
        date: "2025-03-05",
        type: "xuat",
        sender: "Trần Thị Bích",
        receiver: "Lê Văn Cường",
        from: "Kho Vật Tư – P. Hành Chính",
        to: "P. Đào tạo – Tầng 5",
        items: [
            { pid: 1, name: "Bút bi xanh Thiên Long", unit: "Cây", qty: 50 },
        ],
        note: "",
    },
];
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
const padId = (n) => `PGN-${String(n).padStart(3, "0")}`;

function useFirestore(key, init) {
    const [val, setVal] = useState(init);
    const [loaded, setLoaded] = useState(false);
    useEffect(() => {
        const ref = doc(db, "vpp_store", key);
        getDoc(ref)
            .then((snap) => {
                if (snap.exists()) {
                    const data = snap.data();
                    setVal(data.value ?? init);
                }
            })
            .catch((e) => console.error("Firebase read error:", e))
            .finally(() => setLoaded(true));
    }, [key]);
    const setter = (fn) =>
        setVal((prev) => {
            const next = typeof fn === "function" ? fn(prev) : fn;
            const ref = doc(db, "vpp_store", key);
            setDoc(ref, { value: next }).catch((e) =>
                console.error("Firebase write error:", e),
            );
            return next;
        });
    return [val, setter, loaded];
}

/* ─── UI ATOMS ───────────────────────────────────────────────────────────── */
function Btn({ children, v = "primary", style: st, ...p }) {
    const map = {
        primary: { background: "var(--accent)", color: "#fff", border: "none" },
        ghost: {
            background: "transparent",
            color: "var(--muted)",
            border: "1px solid var(--border2)",
        },
        danger: { background: "var(--danger)", color: "#fff", border: "none" },
        success: {
            background: "var(--success)",
            color: "#0b2b1e",
            border: "none",
        },
        warn: { background: "var(--warn)", color: "#1a0d00", border: "none" },
        subtle: {
            background: "var(--surface)",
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
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                fontFamily: "var(--sans)",
                transition: "opacity .12s",
                ...st,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = ".8")}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
        >
            {children}
        </button>
    );
}

function Pill({ c = "accent", children }) {
    const cols = {
        accent: "#4f8ef7",
        danger: "#e05555",
        success: "#3ecf8e",
        warn: "#f0a44a",
    };
    return (
        <span
            style={{
                background: (cols[c] || "#aaa") + "18",
                color: cols[c] || "#aaa",
                border: `1px solid ${cols[c] || "#aaa"}33`,
                borderRadius: 4,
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
                background: "rgba(224,85,85,.1)",
                borderRadius: 6,
                border: "1px solid rgba(224,85,85,.2)",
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

function StatCard({ icon, label, value, color = "#4f8ef7" }) {
    return (
        <div
            style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 10,
                padding: "18px 20px",
            }}
        >
            <div style={{ fontSize: 18, marginBottom: 10 }}>{icon}</div>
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
                <button
                    onClick={() => onChange(Math.max(1, page - 1))}
                    disabled={page === 1}
                    style={{
                        padding: "5px 10px",
                        borderRadius: 5,
                        border: "1px solid var(--border2)",
                        background: "var(--surface)",
                        color: "var(--muted)",
                        cursor: page === 1 ? "not-allowed" : "pointer",
                        fontSize: 12,
                        opacity: page === 1 ? 0.4 : 1,
                    }}
                >
                    ‹
                </button>
                {pages.map((p) => (
                    <button
                        key={p}
                        onClick={() => onChange(p)}
                        style={{
                            padding: "5px 10px",
                            borderRadius: 5,
                            border:
                                p === page
                                    ? "1px solid var(--accent)"
                                    : "1px solid var(--border2)",
                            background:
                                p === page ? "var(--accent)" : "var(--surface)",
                            color: p === page ? "#fff" : "var(--muted)",
                            cursor: "pointer",
                            fontSize: 12,
                            fontFamily: "var(--mono)",
                            fontWeight: p === page ? 700 : 400,
                        }}
                    >
                        {p}
                    </button>
                ))}
                <button
                    onClick={() => onChange(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages}
                    style={{
                        padding: "5px 10px",
                        borderRadius: 5,
                        border: "1px solid var(--border2)",
                        background: "var(--surface)",
                        color: "var(--muted)",
                        cursor: page === totalPages ? "not-allowed" : "pointer",
                        fontSize: 12,
                        opacity: page === totalPages ? 0.4 : 1,
                    }}
                >
                    ›
                </button>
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
                background: "rgba(0,0,0,.65)",
                zIndex: 999,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                animation: "fadeIn .12s ease",
                padding: 16,
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border2)",
                    borderRadius: 12,
                    width,
                    maxWidth: "95vw",
                    maxHeight: "90vh",
                    overflow: "auto",
                    animation: "fadeUp .18s ease",
                    boxShadow: "0 32px 80px rgba(0,0,0,.6)",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "18px 22px",
                        borderBottom: "1px solid var(--border)",
                    }}
                >
                    <span style={{ fontWeight: 600, fontSize: 15 }}>
                        {title}
                    </span>
                    <button
                        onClick={onClose}
                        style={{
                            background: "none",
                            border: "none",
                            color: "var(--muted)",
                            fontSize: 20,
                            cursor: "pointer",
                            lineHeight: 1,
                            padding: "0 4px",
                        }}
                    >
                        ×
                    </button>
                </div>
                <div style={{ padding: "22px" }}>{children}</div>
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
                background: "rgba(0,0,0,.72)",
                zIndex: 2000,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                animation: "fadeIn .1s ease",
                padding: 16,
            }}
        >
            <div
                style={{
                    background: "#1a1b22",
                    border: "1px solid var(--border2)",
                    borderRadius: 12,
                    width: 340,
                    maxWidth: "95vw",
                    padding: "26px",
                    boxShadow: "0 28px 70px rgba(0,0,0,.8)",
                    animation: "fadeUp .15s ease",
                }}
            >
                <div style={{ fontSize: 22, marginBottom: 12 }}>
                    {data.icon || "⚠️"}
                </div>
                <div
                    style={{
                        fontWeight: 700,
                        fontSize: 15,
                        marginBottom: 7,
                        color: "var(--text)",
                    }}
                >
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
function printReceipt(r) {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document
        .write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${r.id}</title>
  <style>body{font-family:'Times New Roman',serif;max-width:700px;margin:40px auto;color:#111;font-size:14px;line-height:1.6}h1{text-align:center;font-size:22px;margin:0}.sub{text-align:center;color:#555;font-size:13px;margin:4px 0 24px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:6px 32px;margin:16px 0;font-size:13px}.grid span{color:#666}table{width:100%;border-collapse:collapse;margin:20px 0}th,td{border:1px solid #ccc;padding:8px 12px;font-size:13px}th{background:#f5f5f5;font-weight:600;text-align:left}.sigs{display:grid;grid-template-columns:1fr 1fr;margin-top:48px;text-align:center;gap:20px}.sigs strong{display:block;margin-bottom:56px}@media print{.no-print{display:none}}.no-print{text-align:right;margin-bottom:16px}.no-print button{padding:6px 16px;cursor:pointer;border:1px solid #ccc;border-radius:4px}</style></head><body>
  <div class="no-print"><button onclick="window.print()">🖨 In phiếu</button></div>
  <p style="text-align:center;font-size:12px;margin-bottom:6px">ĐƠN VỊ TUYỂN SINH</p>
  <h1>PHIẾU ${r.type === "xuat" ? "XUẤT" : "NHẬP"} VĂN PHÒNG PHẨM</h1>
  <div class="sub">Số phiếu: <b>${r.id}</b> &nbsp;·&nbsp; Ngày: <b>${fmtDate(r.date)}</b></div>
  <div class="grid"><div><span>Người giao:</span> <b>${r.sender}</b></div><div><span>Người nhận:</span> <b>${r.receiver}</b></div><div><span>Nơi giao:</span> <b>${r.from}</b></div><div><span>Nơi nhận:</span> <b>${r.to}</b></div>${r.note ? `<div style="grid-column:1/-1"><span>Ghi chú:</span> ${r.note}</div>` : ""}</div>
  <table><thead><tr><th>#</th><th>Tên vật phẩm</th><th>Đơn vị</th><th>Số lượng</th></tr></thead><tbody>${r.items.map((it, i) => `<tr><td>${i + 1}</td><td>${it.name}</td><td style="text-align:center">${it.unit}</td><td style="text-align:center;font-weight:600">${it.qty}</td></tr>`).join("")}</tbody></table>
  <div class="sigs"><div><strong>Người giao</strong><em>(Ký, ghi rõ họ tên)</em><br><br>${r.sender}</div><div><strong>Người nhận</strong><em>(Ký, ghi rõ họ tên)</em><br><br>${r.receiver}</div></div></body></html>`);
    w.document.close();
}

/* ─── LOGIN PAGE ─────────────────────────────────────────────────────────── */
function LoginPage({ onLogin, theme, setTheme }) {
    const [u, setU] = useState("");
    const [p, setP] = useState("");
    const [err, setErr] = useState("");
    const [show, setShow] = useState(false);

    const doLogin = () => {
        const acc = ACCOUNTS.find(
            (a) => a.username === u.trim() && a.password === p,
        );
        if (!acc) {
            setErr("Tên đăng nhập hoặc mật khẩu không đúng.");
            return;
        }
        setErr("");
        onLogin(acc);
    };

    return (
        <>
            <style>{G}</style>
            <div className="login-wrap">
                <div className="login-card">
                    <div style={{ textAlign: "center", marginBottom: 32 }}>
                        <div style={{ fontSize: 36, marginBottom: 10 }}>🗄️</div>
                        <div
                            style={{
                                fontFamily: "var(--mono)",
                                fontSize: 11,
                                color: "var(--muted)",
                                textTransform: "uppercase",
                                letterSpacing: 1,
                                marginBottom: 6,
                            }}
                        >
                            UEH – Ban Đào tạo
                        </div>
                        <div
                            style={{
                                fontWeight: 700,
                                fontSize: 18,
                                letterSpacing: -0.3,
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
                        style={{
                            width: "100%",
                            justifyContent: "center",
                            padding: "10px 16px",
                            fontSize: 13,
                            marginTop: 4,
                        }}
                    >
                        Đăng nhập
                    </Btn>

                    <div
                        style={{
                            marginTop: 24,
                            padding: "14px 16px",
                            background: "var(--bg)",
                            borderRadius: 8,
                            border: "1px solid var(--border)",
                        }}
                    >
                        <div
                            style={{
                                fontSize: 10,
                                fontFamily: "var(--mono)",
                                color: "var(--muted)",
                                marginBottom: 8,
                                textTransform: "uppercase",
                                letterSpacing: 0.8,
                            }}
                        >
                            Tài khoản demo
                        </div>
                        {ACCOUNTS.map((a) => (
                            <div
                                key={a.username}
                                onClick={() => {
                                    setU(a.username);
                                    setP(a.password);
                                }}
                                style={{
                                    cursor: "pointer",
                                    fontSize: 12,
                                    color: "var(--muted)",
                                    padding: "3px 0",
                                    display: "flex",
                                    gap: 8,
                                }}
                            >
                                <span
                                    style={{
                                        fontFamily: "var(--mono)",
                                        color: "var(--accent)",
                                    }}
                                >
                                    {a.username}
                                </span>
                                <span>/</span>
                                <span>{a.password}</span>
                                <span
                                    style={{
                                        marginLeft: "auto",
                                        color:
                                            a.role === "admin"
                                                ? "var(--warn)"
                                                : "var(--success)",
                                    }}
                                >
                                    {a.role}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div style={{ textAlign: "right", marginTop: 16 }}>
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
function ProductsTab({ products, setProducts, pushConfirm }) {
    const [search, setSearch] = useState("");
    const [cat, setCat] = useState("Tất cả");
    const [modal, setModal] = useState(false);
    const [editId, setEditId] = useState(null);
    const [page, setPage] = useState(1);
    const PER_PAGE = 10;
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

    useEffect(() => {
        setPage(1);
    }, [search, cat]);

    const openAdd = () => {
        setEditId(null);
        setF(blank);
        setErr("");
        setModal(true);
    };
    const openEdit = (p) => {
        setEditId(p.id);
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
            onOk: () => setProducts((ps) => ps.filter((x) => x.id !== p.id)),
        });
    const save = () => {
        if (!f.name.trim()) return setErr("Vui lòng nhập tên sản phẩm.");
        if (!f.unit.trim()) return setErr("Vui lòng nhập đơn vị tính.");
        setErr("");
        if (editId)
            setProducts((ps) =>
                ps.map((p) =>
                    p.id === editId
                        ? {
                              ...p,
                              ...f,
                              stock: +f.stock,
                              min: +f.min,
                              price: +f.price,
                          }
                        : p,
                ),
            );
        else
            setProducts((ps) => [
                ...ps,
                {
                    id: Date.now(),
                    ...f,
                    stock: +f.stock,
                    min: +f.min,
                    price: +f.price,
                },
            ]);
        setModal(false);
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
                    placeholder="Tìm kiếm sản phẩm..."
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
                <Btn
                    style={{ padding: "9px 16px", fontSize: 13 }}
                    onClick={openAdd}
                >
                    ＋ Thêm
                </Btn>
            </div>

            <div
                style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: 10,
                    overflow: "hidden",
                }}
                className="table-scroll"
            >
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <THead
                        cols={[
                            "Sản phẩm",
                            "Danh mục",
                            "Đơn vị",
                            "Tồn kho",
                            "Tối thiểu",
                            "Tổng kho đầu kỳ",
                            "",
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
                                        "rgba(0,0,0,.03)")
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
                title={editId ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}
            >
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
                                setF((x) => ({ ...x, unit: e.target.value }))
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
                                    ? Number(f.stock).toLocaleString("vi-VN")
                                    : ""
                            }
                            onChange={(e) => {
                                const raw = e.target.value.replace(/\./g, "");
                                if (!/^\d*$/.test(raw)) return;

                                setF((x) => ({ ...x, stock: raw }));
                            }}
                            style={iSt}
                            min="0"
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
                                const raw = e.target.value.replace(/\./g, "");
                                if (!/^\d*$/.test(raw)) return;

                                setF((x) => ({ ...x, min: raw }));
                            }}
                            style={iSt}
                            min="0"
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
                                min="0"
                                placeholder="Nhập số lượng..."
                            />
                        </Field>
                    </div>
                </div>
                <ErrBox msg={err} />
                <div
                    style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        gap: 8,
                        marginTop: 4,
                    }}
                >
                    <Btn v="ghost" onClick={() => setModal(false)}>
                        Hủy
                    </Btn>
                    <Btn onClick={save}>
                        {editId ? "Lưu thay đổi" : "Thêm sản phẩm"}
                    </Btn>
                </div>
            </Modal>
        </div>
    );
}

/* ─── INVENTORY TAB ──────────────────────────────────────────────────────── */
function InventoryTab({ products, setProducts }) {
    const [adj, setAdj] = useState(null);
    const [qty, setQty] = useState("");
    const [type, setType] = useState("add");
    const [err, setErr] = useState("");
    const [page, setPage] = useState(1);
    const PER_PAGE = 10;
    const lowList = products.filter((p) => p.stock <= p.min);

    const doAdj = () => {
        const n = parseInt(qty);
        if (!n || n <= 0) return setErr("Vui lòng nhập số lượng lớn hơn 0.");
        setErr("");
        setProducts((ps) =>
            ps.map((p) => {
                if (p.id !== adj.id) return p;
                return {
                    ...p,
                    stock:
                        type === "add" ? p.stock + n : Math.max(0, p.stock - n),
                };
            }),
        );
        setAdj(null);
        setQty("");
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
                    icon="◈"
                    label="Tổng sản phẩm"
                    value={products.length}
                />
                <StatCard
                    icon="◎"
                    label="Tổng tồn kho"
                    value={products.reduce((a, p) => a + p.stock, 0)}
                    color="var(--success)"
                />
                <StatCard
                    icon="◉"
                    label="Sắp hết hàng"
                    value={lowList.length}
                    color={
                        lowList.length > 0 ? "var(--danger)" : "var(--muted)"
                    }
                />
                {/* <StatCard
                    icon="◆"
                    label="Giá trị tồn kho"
                    value={fmtVND(
                        products.reduce((a, p) => a + p.stock * p.price, 0),
                    )}
                    color="var(--warn)"
                /> */}
            </div>

            {lowList.length > 0 && (
                <div
                    style={{
                        background: "#F6F4E8",
                        border: "1px solid #f0a44a33",
                        borderRadius: 8,
                        padding: "12px 16px",
                        marginBottom: 18,
                        display: "flex",
                        gap: 10,
                        alignItems: "center",
                    }}
                >
                    <span style={{ color: "var(--warn)", fontSize: 14 }}>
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
                            Cảnh báo tồn kho thấp:{" "}
                        </span>
                        <span style={{ fontSize: 12, color: "#92631a" }}>
                            {lowList.map((p) => p.name).join(", ")}
                        </span>
                    </div>
                </div>
            )}

            <div
                style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: 10,
                    overflow: "hidden",
                }}
                className="table-scroll"
            >
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <THead
                        cols={[
                            "Sản phẩm",
                            "Danh mục",
                            "Tồn kho",
                            "Tối thiểu",
                            "Trạng thái",
                            "",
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
                                            ? "rgba(225,2,2,.07)"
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
                                        <Pill c={low ? "danger" : "success"}>
                                            {low ? "Sắp hết" : "Đủ hàng"}
                                        </Pill>
                                    </td>
                                    <td style={{ padding: "12px 14px" }}>
                                        <div
                                            style={{ display: "flex", gap: 6 }}
                                        >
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
                {adj && (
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
                                    {t === "add" ? "↓ Nhập kho" : "↑ Xuất kho"}
                                </Btn>
                            ))}
                        </div>
                        <Field label="Số lượng">
                            <input
                                type="text"
                                value={
                                    qty
                                        ? Number(qty).toLocaleString("vi-VN")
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
                                min="1"
                                autoFocus
                                placeholder="Nhập số lượng..."
                                onKeyDown={(e) => e.key === "Enter" && doAdj()}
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
                            >
                                {type === "add" ? "Nhập kho" : "Xuất kho"}
                            </Btn>
                        </div>
                    </>
                )}
            </Modal>
        </div>
    );
}

/* ─── RECEIPTS TAB ───────────────────────────────────────────────────────── */
function ReceiptsTab({ products, setProducts, receipts, setReceipts }) {
    const [modal, setModal] = useState(false);
    const [viewR, setViewR] = useState(null);
    const [page, setPage] = useState(1);
    const PER_PAGE = 5;
    const blank = {
        type: "xuat",
        date: new Date().toISOString().slice(0, 10),
        sender: "",
        receiver: "",
        from: "Kho Vật Tư – P. Hành Chính",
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

    const save = () => {
        if (!f.sender.trim() || !f.receiver.trim())
            return setErr("Vui lòng nhập đầy đủ người giao và người nhận.");
        if (!f.from.trim() || !f.to.trim())
            return setErr("Vui lòng nhập đầy đủ địa chỉ giao và nhận.");
        if (!f.items.length) return setErr("Chưa có sản phẩm nào trong phiếu.");
        setErr("");
        const r = { ...f, id: padId(receipts.length + 1) };
        setReceipts((rs) => [r, ...rs]);
        setProducts((ps) =>
            ps.map((p) => {
                const it = f.items.find((i) => i.pid === p.id);
                if (!it) return p;
                return {
                    ...p,
                    stock:
                        f.type === "xuat" ? p.stock - it.qty : p.stock + it.qty,
                };
            }),
        );
        setModal(false);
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
            </div>

            {receipts.length === 0 && (
                <div
                    style={{
                        textAlign: "center",
                        padding: 60,
                        color: "var(--muted)",
                        background: "var(--surface)",
                        borderRadius: 10,
                        border: "1px solid var(--border)",
                        fontSize: 13,
                    }}
                >
                    Chưa có phiếu giao nhận nào
                </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {paged.map((r) => (
                    <div
                        key={r.id}
                        style={{
                            background: "var(--surface)",
                            border: "1px solid var(--border)",
                            borderRadius: 10,
                            padding: "16px 20px",
                            transition: "border-color .15s",
                        }}
                        onMouseEnter={(e) =>
                            (e.currentTarget.style.borderColor =
                                "var(--border2)")
                        }
                        onMouseLeave={(e) =>
                            (e.currentTarget.style.borderColor =
                                "var(--border)")
                        }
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
                                    <Mono color="var(--muted)">
                                        {fmtDate(r.date)}
                                    </Mono>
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
                                                background: "var(--bg)",
                                                border: "1px solid var(--border2)",
                                                borderRadius: 5,
                                                padding: "2px 9px",
                                                fontSize: 11,
                                                fontFamily: "var(--mono)",
                                            }}
                                        >
                                            {it.name} ×{" "}
                                            {Number(it.qty).toLocaleString(
                                                "vi-VN",
                                            )}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div
                                style={{
                                    display: "flex",
                                    gap: 8,
                                    flexShrink: 0,
                                }}
                            >
                                <Btn
                                    v="subtle"
                                    onClick={() => setViewR(r)}
                                    style={{
                                        padding: "6px 12px",
                                        fontSize: 11,
                                    }}
                                >
                                    Xem
                                </Btn>
                                <Btn
                                    v="ghost"
                                    onClick={() => printReceipt(r)}
                                    style={{
                                        padding: "6px 12px",
                                        fontSize: 11,
                                    }}
                                >
                                    🖨 In
                                </Btn>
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
                title={viewR ? `Phiếu ${viewR.id}` : ""}
                width={560}
            >
                {viewR && (
                    <div>
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: "8px 20px",
                                fontSize: 13,
                                marginBottom: 16,
                            }}
                        >
                            <div style={{ color: "var(--muted)" }}>
                                Loại:{" "}
                                <span
                                    style={{
                                        color: "var(--text)",
                                        fontWeight: 600,
                                    }}
                                >
                                    {viewR.type === "xuat"
                                        ? "Xuất kho"
                                        : "Nhập kho"}
                                </span>
                            </div>
                            <div style={{ color: "var(--muted)" }}>
                                Ngày:{" "}
                                <span
                                    style={{
                                        color: "var(--text)",
                                        fontFamily: "var(--mono)",
                                        fontWeight: 600,
                                    }}
                                >
                                    {fmtDate(viewR.date)}
                                </span>
                            </div>
                            <div style={{ color: "var(--muted)" }}>
                                Người giao:{" "}
                                <span
                                    style={{
                                        color: "var(--text)",
                                        fontWeight: 600,
                                    }}
                                >
                                    {viewR.sender}
                                </span>
                            </div>
                            <div style={{ color: "var(--muted)" }}>
                                Người nhận:{" "}
                                <span
                                    style={{
                                        color: "var(--text)",
                                        fontWeight: 600,
                                    }}
                                >
                                    {viewR.receiver}
                                </span>
                            </div>
                            <div
                                style={{
                                    gridColumn: "1/-1",
                                    color: "var(--muted)",
                                }}
                            >
                                Từ:{" "}
                                <span style={{ color: "var(--text)" }}>
                                    {viewR.from}
                                </span>
                            </div>
                            <div
                                style={{
                                    gridColumn: "1/-1",
                                    color: "var(--muted)",
                                }}
                            >
                                Đến:{" "}
                                <span style={{ color: "var(--text)" }}>
                                    {viewR.to}
                                </span>
                            </div>
                            {viewR.note && (
                                <div
                                    style={{
                                        gridColumn: "1/-1",
                                        color: "var(--muted)",
                                    }}
                                >
                                    Ghi chú:{" "}
                                    <span style={{ color: "var(--text)" }}>
                                        {viewR.note}
                                    </span>
                                </div>
                            )}
                        </div>
                        <table
                            style={{
                                width: "100%",
                                borderCollapse: "collapse",
                            }}
                        >
                            <THead cols={["Sản phẩm", "Đơn vị", "Số lượng"]} />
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
                                            style={{
                                                padding: "10px 14px",
                                                fontSize: 13,
                                            }}
                                        >
                                            {it.name}
                                        </td>
                                        <td style={{ padding: "10px 14px" }}>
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
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "flex-end",
                                marginTop: 16,
                            }}
                        >
                            <Btn v="ghost" onClick={() => printReceipt(viewR)}>
                                🖨 In phiếu
                            </Btn>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Create modal */}
            <Modal
                show={modal}
                onClose={() => setModal(false)}
                title="Tạo phiếu giao nhận"
                width={600}
            >
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "0 16px",
                    }}
                >
                    <div style={{ gridColumn: "1/-1" }}>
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
                    </div>
                    <Field label="Ngày">
                        <input
                            type="date"
                            value={f.date}
                            onChange={(e) =>
                                setF((x) => ({ ...x, date: e.target.value }))
                            }
                            style={iSt}
                        />
                    </Field>
                    <div />
                    <Field label="Người giao *">
                        <input
                            value={f.sender}
                            onChange={(e) =>
                                setF((x) => ({ ...x, sender: e.target.value }))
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
                                    setF((x) => ({ ...x, to: e.target.value }))
                                }
                                style={iSt}
                                placeholder="Phòng ban nhận hàng"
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
                                setIF((x) => ({ ...x, pid: e.target.value }))
                            }
                            style={{ ...iSt, flex: 2, minWidth: 140 }}
                        >
                            <option value="">-- Chọn sản phẩm --</option>
                            {products.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.name} (còn:{" "}
                                    {Number(p.stock).toLocaleString("vi-VN")}{" "}
                                    {p.unit})
                                </option>
                            ))}
                        </select>
                        <input
                            type="text"
                            value={
                                iF.qty
                                    ? Number(iF.qty).toLocaleString("vi-VN")
                                    : ""
                            }
                            onChange={(e) => {
                                const raw = e.target.value.replace(/\./g, "");
                                if (!/^\d*$/.test(raw)) return;

                                setIF((x) => ({ ...x, qty: raw }));
                            }}
                            style={{ ...iSt, width: 100 }}
                            min="1"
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
                                background: "var(--bg)",
                                borderRadius: 8,
                                padding: "10px 14px",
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
                                        borderBottom: "1px solid var(--border)",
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
                                            onClick={() => delItem(it.pid)}
                                            style={{
                                                background: "none",
                                                border: "none",
                                                color: "var(--danger)",
                                                cursor: "pointer",
                                                fontSize: 14,
                                                lineHeight: 1,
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
                    <Btn onClick={save}>Lưu phiếu</Btn>
                </div>
            </Modal>
        </div>
    );
}

/* ─── HISTORY TAB ────────────────────────────────────────────────────────── */
function HistoryTab({ receipts }) {
    const [page, setPage] = useState(1);
    const PER_PAGE = 8;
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
                <StatCard icon="▣" label="Tổng phiếu" value={receipts.length} />
                <StatCard
                    icon="↑"
                    label="Phiếu xuất"
                    value={xuat}
                    color="var(--danger)"
                />
                <StatCard
                    icon="↓"
                    label="Phiếu nhập"
                    value={nhap}
                    color="var(--success)"
                />
                <StatCard
                    icon="◈"
                    label="Tổng đơn vị"
                    value={Number(units).toLocaleString("vi-VN")}
                    color="var(--warn)"
                />
            </div>
            <div
                style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: 10,
                    overflow: "hidden",
                }}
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
                                borderRadius: 8,
                                background:
                                    r.type === "xuat"
                                        ? "rgba(224,85,85,.12)"
                                        : "rgba(62,207,142,.12)",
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
        stroke = 18;
    const circumference = 2 * Math.PI * r;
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

    // --- Products charts data ---
    const catColors = [
        "#4f8ef7",
        "#3ecf8e",
        "#f0a44a",
        "#e05555",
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
    const valueItems = [...products]
        .sort((a, b) => b.stock * b.price - a.stock * a.price)
        .slice(0, 8)
        .map((p) => ({ label: p.name, value: p.stock * p.price }));

    // --- Receipt charts data ---
    const byMonth = {};
    receipts.forEach((r) => {
        const m = r.date ? r.date.slice(0, 7) : "unknown";
        if (!byMonth[m]) byMonth[m] = { nhap: 0, xuat: 0 };
        byMonth[m][r.type]++;
    });
    const months = Object.keys(byMonth).sort();
    const monthItems = months.map((m) => {
        const [y, mo] = m.split("-");
        return {
            label: `T${mo}/${y}`,
            nhap: byMonth[m].nhap,
            xuat: byMonth[m].xuat,
        };
    });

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
            style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 10,
                padding: "20px 22px",
                flex: 1,
                minWidth: 0,
            }}
            className="chart-box"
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
                            colorFn={(item, i) => {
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

                    {/* <Card title="Giá trị tồn kho (top 8)">
                        <BarChart
                            items={valueItems.map((i) => ({
                                ...i,
                                value: Math.round(i.value / 1000),
                            }))}
                            colorFn={() => "var(--warn)"}
                        />
                        <div
                            style={{
                                fontSize: 11,
                                color: "var(--muted)",
                                marginTop: 10,
                                fontFamily: "var(--mono)",
                            }}
                        >
                            Đơn vị: nghìn ₫
                        </div>
                    </Card> */}
                </div>
            )}

            {chartTab === "receipts" && (
                <div
                    style={{ display: "flex", gap: 16, flexWrap: "wrap" }}
                    className="chart-row"
                >
                    <Card title="Phiếu nhập/xuất theo tháng">
                        {monthItems.length === 0 ? (
                            <div
                                style={{
                                    color: "var(--muted)",
                                    fontSize: 13,
                                    textAlign: "center",
                                    padding: 30,
                                }}
                            >
                                Chưa có dữ liệu
                            </div>
                        ) : (
                            <div className="bar-wrap">
                                {monthItems.map((m, i) => (
                                    <div key={i} style={{ marginBottom: 12 }}>
                                        <div
                                            style={{
                                                fontSize: 11,
                                                fontFamily: "var(--mono)",
                                                color: "var(--muted)",
                                                marginBottom: 4,
                                            }}
                                        >
                                            {m.label}
                                        </div>
                                        <div
                                            style={{
                                                display: "flex",
                                                flexDirection: "column",
                                                gap: 4,
                                            }}
                                        >
                                            <div className="bar-row">
                                                <div
                                                    style={{
                                                        width: 40,
                                                        fontSize: 10,
                                                        color: "var(--danger)",
                                                        fontFamily:
                                                            "var(--mono)",
                                                    }}
                                                >
                                                    Xuất
                                                </div>
                                                <div className="bar-track">
                                                    <div
                                                        className="bar-fill"
                                                        style={{
                                                            width: `${Math.min(100, m.xuat * 25)}%`,
                                                            background:
                                                                "var(--danger)",
                                                        }}
                                                    />
                                                </div>
                                                <div className="bar-val">
                                                    {m.xuat}
                                                </div>
                                            </div>
                                            <div className="bar-row">
                                                <div
                                                    style={{
                                                        width: 40,
                                                        fontSize: 10,
                                                        color: "var(--success)",
                                                        fontFamily:
                                                            "var(--mono)",
                                                    }}
                                                >
                                                    Nhập
                                                </div>
                                                <div className="bar-track">
                                                    <div
                                                        className="bar-fill"
                                                        style={{
                                                            width: `${Math.min(100, m.nhap * 25)}%`,
                                                            background:
                                                                "var(--success)",
                                                        }}
                                                    />
                                                </div>
                                                <div className="bar-val">
                                                    {m.nhap}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>

                    <Card title="Tỉ lệ nhập/xuất">
                        {receipts.length === 0 ? (
                            <div
                                style={{
                                    color: "var(--muted)",
                                    fontSize: 13,
                                    textAlign: "center",
                                    padding: 30,
                                }}
                            >
                                Chưa có dữ liệu
                            </div>
                        ) : (
                            <>
                                <DonutChart
                                    segments={[
                                        {
                                            label: "Xuất kho",
                                            value: receipts.filter(
                                                (r) => r.type === "xuat",
                                            ).length,
                                            color: "var(--danger)",
                                        },
                                        {
                                            label: "Nhập kho",
                                            value: receipts.filter(
                                                (r) => r.type === "nhap",
                                            ).length,
                                            color: "var(--success)",
                                        },
                                    ]}
                                    size={130}
                                />
                                <div
                                    className="donut-legend"
                                    style={{ marginTop: 16 }}
                                >
                                    <div className="legend-item">
                                        <div
                                            className="legend-dot"
                                            style={{
                                                background: "var(--danger)",
                                            }}
                                        />
                                        <span style={{ flex: 1, fontSize: 12 }}>
                                            Xuất kho
                                        </span>
                                        <Mono>
                                            {
                                                receipts.filter(
                                                    (r) => r.type === "xuat",
                                                ).length
                                            }{" "}
                                            phiếu
                                        </Mono>
                                    </div>
                                    <div className="legend-item">
                                        <div
                                            className="legend-dot"
                                            style={{
                                                background: "var(--success)",
                                            }}
                                        />
                                        <span style={{ flex: 1, fontSize: 12 }}>
                                            Nhập kho
                                        </span>
                                        <Mono>
                                            {
                                                receipts.filter(
                                                    (r) => r.type === "nhap",
                                                ).length
                                            }{" "}
                                            phiếu
                                        </Mono>
                                    </div>
                                </div>
                            </>
                        )}
                    </Card>

                    <Card title="Sản phẩm xuất/nhập nhiều nhất">
                        {activityItems.length === 0 ? (
                            <div
                                style={{
                                    color: "var(--muted)",
                                    fontSize: 13,
                                    textAlign: "center",
                                    padding: 30,
                                }}
                            >
                                Chưa có dữ liệu
                            </div>
                        ) : (
                            <BarChart
                                items={activityItems}
                                colorFn={(_, i) =>
                                    catColors[i % catColors.length]
                                }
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
    { id: 0, icon: "▣", label: "Sản phẩm" },
    { id: 1, icon: "◎", label: "Tồn kho" },
    { id: 2, icon: "▤", label: "Giao nhận" },
    { id: 3, icon: "◈", label: "Lịch sử" },
    { id: 4, icon: "◉", label: "Biểu đồ" },
];

/* ─── APP ─────────────────────────────────────────────────────────────────── */
export default function App() {
    const [tab, setTab] = useState(0);
    const [user, setUser] = useState(() => {
        try {
            const u = localStorage.getItem("vpp_user");
            return u ? JSON.parse(u) : null;
        } catch {
            return null;
        }
    });
    const [products, setProducts, productsLoaded] = useFirestore(
        "vpp_products",
        INIT_PRODUCTS,
    );
    const [receipts, setReceipts, receiptsLoaded] = useFirestore(
        "vpp_receipts",
        INIT_RECEIPTS,
    );
    const [confirm, setConfirm] = useState(null);
    const [theme, setTheme] = useState(
        () => localStorage.getItem("theme") || "light",
    );
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        document.body.className = theme;
        localStorage.setItem("theme", theme);
    }, [theme]);

    const handleLogin = (acc) => {
        setUser(acc);
        localStorage.setItem("vpp_user", JSON.stringify(acc));
    };
    const handleLogout = () => {
        setUser(null);
        localStorage.removeItem("vpp_user");
    };

    const lowCount = products.filter((p) => p.stock <= p.min).length;

    if (!user)
        return (
            <LoginPage
                onLogin={handleLogin}
                theme={theme}
                setTheme={setTheme}
            />
        );

    const isLoading = !productsLoaded || !receiptsLoaded;
    if (isLoading) {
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
                    }}
                >
                    <div
                        style={{
                            width: 32,
                            height: 32,
                            border: "2px solid var(--border2)",
                            borderTop: "2px solid var(--accent)",
                            borderRadius: "50%",
                            animation: "spin 0.8s linear infinite",
                        }}
                    />
                    <span>
                        Đang tải dữ liệu vui lòng chờ trong giây lát 💙💛💚
                    </span>
                </div>
            </>
        );
    }

    const tabSubtitle = {
        0: `${products.length} sản phẩm`,
        1: `Tổng tồn: ${products.reduce((a, p) => a + p.stock, 0)} đơn vị`,
        2: `${receipts.length} phiếu giao nhận`,
        3: `${Number(
            receipts.reduce(
                (a, r) => a + r.items.reduce((b, i) => b + i.qty, 0),
                0,
            ),
        ).toLocaleString("vi-VN")} đơn vị đã giao/nhận`,
        4: "Phân tích trực quan",
    };

    return (
        <>
            <style>{G}</style>
            <ConfirmModal data={confirm} onClose={() => setConfirm(null)} />

            {/* Mobile overlay */}
            <div
                className={`mobile-overlay ${sidebarOpen ? "open" : ""}`}
                onClick={() => setSidebarOpen(false)}
            />

            <div
                style={{ display: "flex", height: "100vh", overflow: "hidden" }}
            >
                {/* Sidebar */}
                <div className={`sidebar ${sidebarOpen ? "open" : ""}`}>
                    <div style={{ padding: "4px 8px 24px" }}>
                        <div
                            style={{
                                fontFamily: "var(--mono)",
                                fontSize: 13,
                                color: "var(--muted)",
                                textTransform: "uppercase",
                                marginBottom: 4,
                            }}
                        >
                            UEH – Ban Đào tạo
                        </div>
                        <div
                            style={{
                                fontWeight: 700,
                                fontSize: 16,
                                letterSpacing: -0.3,
                            }}
                        >
                            Kho Văn Phòng Phẩm Tuyển Sinh
                        </div>
                    </div>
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
                                        padding: "9px 10px",
                                        borderRadius: 7,
                                        border: "none",
                                        background: active
                                            ? "rgba(79,142,247,.12)"
                                            : "transparent",
                                        color: active
                                            ? "var(--accent)"
                                            : "var(--muted)",
                                        fontFamily: "var(--sans)",
                                        fontSize: 13,
                                        fontWeight: active ? 600 : 400,
                                        cursor: "pointer",
                                        marginBottom: 2,
                                        transition: "all .12s",
                                        textAlign: "left",
                                    }}
                                >
                                    <span
                                        style={{
                                            fontFamily: "var(--mono)",
                                            fontSize: 14,
                                            width: 16,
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
                                    width: 28,
                                    height: 28,
                                    borderRadius: "50%",
                                    background: "var(--accent)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    color: "#fff",
                                    fontSize: 12,
                                    fontWeight: 700,
                                    flexShrink: 0,
                                }}
                            >
                                {user.name.charAt(0)}
                            </div>
                            <div>
                                <div style={{ fontSize: 12, fontWeight: 600 }}>
                                    {user.name}
                                </div>
                                <div
                                    style={{
                                        fontSize: 10,
                                        color:
                                            user.role === "admin"
                                                ? "var(--warn)"
                                                : "var(--success)",
                                        fontFamily: "var(--mono)",
                                    }}
                                >
                                    {user.role}
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            style={{
                                width: "100%",
                                background: "none",
                                border: "1px solid var(--border2)",
                                borderRadius: 6,
                                color: "var(--muted)",
                                fontSize: 11,
                                padding: "6px",
                                cursor: "pointer",
                                fontFamily: "var(--sans)",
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

                {/* Main */}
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

                    <div key={tab} style={{ animation: "fadeUp .18s ease" }}>
                        {tab === 0 && (
                            <ProductsTab
                                products={products}
                                setProducts={setProducts}
                                pushConfirm={setConfirm}
                            />
                        )}
                        {tab === 1 && (
                            <InventoryTab
                                products={products}
                                setProducts={setProducts}
                            />
                        )}
                        {tab === 2 && (
                            <ReceiptsTab
                                products={products}
                                setProducts={setProducts}
                                receipts={receipts}
                                setReceipts={setReceipts}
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
