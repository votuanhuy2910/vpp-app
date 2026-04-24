import { useState, useEffect } from "react";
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

/* ─── GLOBAL STYLES ─────────────────────────────────────────────────────── */
const G = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300&family=Sora:wght@300;400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --mono: 'DM Mono', monospace;
    --sans: 'Sora', sans-serif;
  }
    /* 🌞 LIGHT MODE */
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

  /* 🌙 DARK MODE */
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
    transition: background 0.2s, color 0.2s; /* Hiệu ứng chuyển đổi mượt */
  }
  input, select {
    font-family: var(--sans);
    background: var(--surface);
    color: var(--text);
    border: 1px solid var(--border2);
    border-radius: 6px;
    font-size: 13px;
    outline: none;
    transition: border-color .15s;
  }
  input:focus, select:focus { border-color: var(--accent); }
  select option { background: var(--surface); color: var(--text); }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 4px; }
  @keyframes fadeUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
`;

/* ─── SEED DATA ──────────────────────────────────────────────────────────── */
const INIT_PRODUCTS = [
    {
        id: 1,
        name: "Bút bi xanh Thiên Long",
        unit: "Cây",
        cat: "Bút",
        stock: 150,
        min: 20,
        price: 3500,
    },
    {
        id: 2,
        name: "Giấy A4 IK Yellow 500 tờ",
        unit: "Ram",
        cat: "Giấy",
        stock: 30,
        min: 5,
        price: 85000,
    },
    {
        id: 3,
        name: "Ghim dập 26/6",
        unit: "Hộp",
        cat: "Dụng cụ",
        stock: 25,
        min: 5,
        price: 12000,
    },
    {
        id: 4,
        name: "Bút highlight vàng",
        unit: "Cây",
        cat: "Bút",
        stock: 40,
        min: 10,
        price: 8000,
    },
    {
        id: 5,
        name: "Kẹp bướm 19mm",
        unit: "Hộp",
        cat: "Dụng cụ",
        stock: 4,
        min: 5,
        price: 18000,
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
];
const CATS = ["Tất cả", "Bút", "Giấy", "Dụng cụ", "Túi", "Khác"];

/* ─── HELPERS ────────────────────────────────────────────────────────────── */
const fmtVND = (n) => (n || 0).toLocaleString("vi-VN") + " ₫";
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
        // eslint-disable-next-line react-hooks/exhaustive-deps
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
        "accent-bg": "#var(--bg-alt)",
        danger: "#e05555",
        "danger-bg": "#var(--bg-alt)",
        success: "#3ecf8e",
        "success-bg": "#var(--bg-alt)",
        warn: "#f0a44a",
        "warn-bg": "#var(--bg-alt)",
    };
    return (
        <span
            style={{
                background: cols[c + "-bg"] || "#F6F4E8",
                color: cols[c] || "#aaa",
                border: `1px solid ${cols[c] || "#aaa"}22`,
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

/* ─── MODAL (generic) ────────────────────────────────────────────────────── */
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

/* ─── CONFIRM MODAL — replaces window.confirm & window.alert ─────────────── */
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
            }}
        >
            <div
                style={{
                    background: "#1a1b22",
                    border: "1px solid var(--border2)",
                    borderRadius: 12,
                    width: 340,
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
  <style>
    body{font-family:'Times New Roman',serif;max-width:700px;margin:40px auto;color:#111;font-size:14px;line-height:1.6}
    h1{text-align:center;font-size:22px;margin:0}
    .sub{text-align:center;color:#555;font-size:13px;margin:4px 0 24px}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:6px 32px;margin:16px 0;font-size:13px}
    .grid span{color:#666}
    table{width:100%;border-collapse:collapse;margin:20px 0}
    th,td{border:1px solid #ccc;padding:8px 12px;font-size:13px}
    th{background:#f5f5f5;font-weight:600;text-align:left}
    .sigs{display:grid;grid-template-columns:1fr 1fr;margin-top:48px;text-align:center;gap:20px}
    .sigs strong{display:block;margin-bottom:56px}
    @media print{.no-print{display:none}}
    .no-print{text-align:right;margin-bottom:16px}
    .no-print button{padding:6px 16px;cursor:pointer;border:1px solid #ccc;border-radius:4px}
  </style></head><body>
  <div class="no-print"><button onclick="window.print()">🖨 In phiếu</button></div>
  <p style="text-align:center;font-size:12px;margin-bottom:6px">ĐƠN VỊ TUYỂN SINH</p>
  <h1>PHIẾU ${r.type === "xuat" ? "XUẤT" : "NHẬP"} VĂN PHÒNG PHẨM</h1>
  <div class="sub">Số phiếu: <b>${r.id}</b> &nbsp;·&nbsp; Ngày: <b>${fmtDate(r.date)}</b></div>
  <div class="grid">
    <div><span>Người giao:</span> <b>${r.sender}</b></div>
    <div><span>Người nhận:</span> <b>${r.receiver}</b></div>
    <div><span>Nơi giao:</span> <b>${r.from}</b></div>
    <div><span>Nơi nhận:</span> <b>${r.to}</b></div>
    ${r.note ? `<div style="grid-column:1/-1"><span>Ghi chú:</span> ${r.note}</div>` : ""}
  </div>
  <table><thead><tr><th>#</th><th>Tên vật phẩm</th><th>Đơn vị</th><th>Số lượng</th></tr></thead>
  <tbody>${r.items.map((it, i) => `<tr><td>${i + 1}</td><td>${it.name}</td><td style="text-align:center">${it.unit}</td><td style="text-align:center;font-weight:600">${it.qty}</td></tr>`).join("")}</tbody>
  </table>
  <div class="sigs">
    <div><strong>Người giao</strong><em>(Ký, ghi rõ họ tên)</em><br><br>${r.sender}</div>
    <div><strong>Người nhận</strong><em>(Ký, ghi rõ họ tên)</em><br><br>${r.receiver}</div>
  </div></body></html>`);
    w.document.close();
}

/* ─── PRODUCTS TAB ───────────────────────────────────────────────────────── */
function ProductsTab({ products, setProducts, pushConfirm }) {
    const [search, setSearch] = useState("");
    const [cat, setCat] = useState("Tất cả");
    const [modal, setModal] = useState(false);
    const [editId, setEditId] = useState(null);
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
                }}
            >
                <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Tìm kiếm sản phẩm..."
                    style={{ ...iSt, flex: 1, minWidth: 160 }}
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
                <Btn onClick={openAdd}>＋ Thêm</Btn>
            </div>

            <div
                style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: 10,
                    overflow: "hidden",
                }}
            >
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <THead
                        cols={[
                            "Sản phẩm",
                            "Danh mục",
                            "Đơn vị",
                            "Tồn kho",
                            "Tối thiểu",
                            "Đơn giá",
                            "",
                        ]}
                    />
                    <tbody>
                        {list.length === 0 && (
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
                        {list.map((p) => (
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
                                    {p.stock}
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
                                placeholder="VD: Bút bi xanh Thiên Long"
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
                            placeholder="Cây, Ram, Hộp..."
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
                            type="number"
                            value={f.stock}
                            onChange={(e) =>
                                setF((x) => ({ ...x, stock: e.target.value }))
                            }
                            style={iSt}
                            min="0"
                        />
                    </Field>
                    <Field label="Tồn tối thiểu">
                        <input
                            type="number"
                            value={f.min}
                            onChange={(e) =>
                                setF((x) => ({ ...x, min: e.target.value }))
                            }
                            style={iSt}
                            min="0"
                        />
                    </Field>
                    <div style={{ gridColumn: "1/-1" }}>
                        <Field label="Đơn giá (₫)">
                            <input
                                type="number"
                                value={f.price}
                                onChange={(e) =>
                                    setF((x) => ({
                                        ...x,
                                        price: e.target.value,
                                    }))
                                }
                                style={iSt}
                                min="0"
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

    return (
        <div>
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
                    gap: 12,
                    marginBottom: 22,
                }}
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
                <StatCard
                    icon="◆"
                    label="Giá trị tồn kho"
                    value={fmtVND(
                        products.reduce((a, p) => a + p.stock * p.price, 0),
                    )}
                    color="var(--warn)"
                />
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
                                fontFamily: "var(--mono)",
                            }}
                        >
                            Cảnh báo tồn kho thấp —{" "}
                        </span>
                        <span style={{ color: "#9a7040", fontSize: 12 }}>
                            {lowList
                                .map((p) => `${p.name} (${p.stock} ${p.unit})`)
                                .join(" · ")}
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
            >
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <THead
                        cols={[
                            "Sản phẩm",
                            "Đơn vị",
                            "Tồn hiện tại",
                            "Tối thiểu",
                            "Tình trạng",
                            "Giá trị",
                            "Điều chỉnh",
                        ]}
                    />
                    <tbody>
                        {products.map((p) => {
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
                                    onMouseEnter={(e) =>
                                        (e.currentTarget.style.background = low
                                            ? "rgba(255,255,255,.025)"
                                            : "rgba(0,0,0,.03)")
                                    }
                                    onMouseLeave={(e) =>
                                        (e.currentTarget.style.background = low
                                            ? "rgba(224,85,85,.04)"
                                            : "transparent")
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
                                        <Mono>{p.unit}</Mono>
                                    </td>
                                    <td
                                        style={{
                                            padding: "12px 14px",
                                            fontFamily: "var(--mono)",
                                            fontSize: 16,
                                            fontWeight: 700,
                                            color: low
                                                ? "var(--danger)"
                                                : "var(--success)",
                                        }}
                                    >
                                        {p.stock}
                                    </td>
                                    <td style={{ padding: "12px 14px" }}>
                                        <Mono>{p.min}</Mono>
                                    </td>
                                    <td style={{ padding: "12px 14px" }}>
                                        {low ? (
                                            <Pill c="danger">Sắp hết</Pill>
                                        ) : (
                                            <Pill c="success">Đủ hàng</Pill>
                                        )}
                                    </td>
                                    <td style={{ padding: "12px 14px" }}>
                                        <Mono>{fmtVND(p.stock * p.price)}</Mono>
                                    </td>
                                    <td style={{ padding: "12px 14px" }}>
                                        <Btn
                                            v="subtle"
                                            onClick={() => {
                                                setAdj(p);
                                                setQty("");
                                                setType("add");
                                                setErr("");
                                            }}
                                            style={{
                                                padding: "5px 11px",
                                                fontSize: 11,
                                            }}
                                        >
                                            ⇅ Điều chỉnh
                                        </Btn>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <Modal
                show={!!adj}
                onClose={() => setAdj(null)}
                title="Điều chỉnh tồn kho"
                width={400}
            >
                {adj && (
                    <>
                        <div
                            style={{
                                background: "var(--bg)",
                                borderRadius: 7,
                                padding: "12px 14px",
                                marginBottom: 16,
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <span style={{ fontSize: 13, fontWeight: 500 }}>
                                {adj.name}
                            </span>
                            <span
                                style={{
                                    fontFamily: "var(--mono)",
                                    fontSize: 18,
                                    fontWeight: 700,
                                    color: "var(--accent)",
                                }}
                            >
                                {adj.stock}{" "}
                                <span
                                    style={{
                                        fontSize: 12,
                                        color: "var(--muted)",
                                    }}
                                >
                                    {adj.unit}
                                </span>
                            </span>
                        </div>
                        <Field label="Loại điều chỉnh">
                            <select
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                                style={iSt}
                            >
                                <option value="add">Nhập thêm vào kho</option>
                                <option value="sub">Xuất bớt khỏi kho</option>
                            </select>
                        </Field>
                        <Field label="Số lượng">
                            <input
                                type="number"
                                value={qty}
                                onChange={(e) => setQty(e.target.value)}
                                style={iSt}
                                placeholder="Nhập số lượng..."
                                autoFocus
                                min="1"
                                onKeyDown={(e) => e.key === "Enter" && doAdj()}
                            />
                        </Field>
                        <ErrBox msg={err} />
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "flex-end",
                                gap: 8,
                                marginTop: 4,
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
    const [view, setView] = useState(null);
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
            return setIErr(`Không đủ tồn kho! Hiện còn: ${p.stock} ${p.unit}.`);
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
                {receipts.map((r) => (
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
                                            {it.name} × {it.qty}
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
                                    onClick={() => setView(r)}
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

            {/* View */}
            <Modal
                show={!!view}
                onClose={() => setView(null)}
                title={view ? `Phiếu ${view.id}` : ""}
                width={560}
            >
                {view && (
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
                                    {view.type === "xuat"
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
                                    {fmtDate(view.date)}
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
                                    {view.sender}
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
                                    {view.receiver}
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
                                    {view.from}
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
                                    {view.to}
                                </span>
                            </div>
                            {view.note && (
                                <div
                                    style={{
                                        gridColumn: "1/-1",
                                        color: "var(--muted)",
                                    }}
                                >
                                    Ghi chú:{" "}
                                    <span style={{ color: "var(--text)" }}>
                                        {view.note}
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
                                {view.items.map((it) => (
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
                                                color: "var(--accent)",
                                                fontSize: 14,
                                            }}
                                        >
                                            {it.qty}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "flex-end",
                                gap: 8,
                                marginTop: 18,
                            }}
                        >
                            <Btn v="ghost" onClick={() => setView(null)}>
                                Đóng
                            </Btn>
                            <Btn onClick={() => printReceipt(view)}>
                                🖨 In phiếu
                            </Btn>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Create */}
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
                    <Field label="Loại phiếu">
                        <select
                            value={f.type}
                            onChange={(e) =>
                                setF((x) => ({ ...x, type: e.target.value }))
                            }
                            style={iSt}
                        >
                            <option value="xuat">Xuất kho</option>
                            <option value="nhap">Nhập kho</option>
                        </select>
                    </Field>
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
                    <Field label="Địa chỉ giao *">
                        <input
                            value={f.from}
                            onChange={(e) =>
                                setF((x) => ({ ...x, from: e.target.value }))
                            }
                            style={iSt}
                        />
                    </Field>
                    <Field label="Địa chỉ nhận *">
                        <input
                            value={f.to}
                            onChange={(e) =>
                                setF((x) => ({ ...x, to: e.target.value }))
                            }
                            style={iSt}
                            placeholder="Nơi nhận"
                        />
                    </Field>
                    <div style={{ gridColumn: "1/-1" }}>
                        <Field label="Ghi chú">
                            <input
                                value={f.note}
                                onChange={(e) =>
                                    setF((x) => ({
                                        ...x,
                                        note: e.target.value,
                                    }))
                                }
                                style={iSt}
                                placeholder="Tùy chọn..."
                            />
                        </Field>
                    </div>
                </div>
                <div
                    style={{
                        background: "var(--bg)",
                        borderRadius: 8,
                        padding: "14px",
                        marginTop: 4,
                    }}
                >
                    <Label>Danh sách sản phẩm</Label>
                    <div style={{ display: "flex", gap: 8, margin: "10px 0" }}>
                        <select
                            value={iF.pid}
                            onChange={(e) =>
                                setIF((x) => ({ ...x, pid: e.target.value }))
                            }
                            style={{ flex: 2, ...iSt, width: "auto" }}
                        >
                            <option value="">-- Chọn sản phẩm --</option>
                            {products.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.name} (còn {p.stock} {p.unit})
                                </option>
                            ))}
                        </select>
                        <input
                            type="number"
                            placeholder="SL"
                            value={iF.qty}
                            onChange={(e) =>
                                setIF((x) => ({ ...x, qty: e.target.value }))
                            }
                            style={{ width: 70, ...iSt }}
                            min="1"
                            onKeyDown={(e) => e.key === "Enter" && addItem()}
                        />
                        <Btn
                            v="success"
                            onClick={addItem}
                            style={{
                                padding: "7px 14px",
                                whiteSpace: "nowrap",
                            }}
                        >
                            ＋ Thêm
                        </Btn>
                    </div>
                    <ErrBox msg={iErr} />
                    {f.items.length === 0 && (
                        <div
                            style={{
                                textAlign: "center",
                                color: "var(--muted)",
                                fontSize: 12,
                                padding: "8px 0",
                                fontFamily: "var(--mono)",
                            }}
                        >
                            Chưa có sản phẩm
                        </div>
                    )}
                    {f.items.map((it) => (
                        <div
                            key={it.pid}
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                background: "var(--surface)",
                                borderRadius: 6,
                                padding: "7px 12px",
                                marginBottom: 6,
                                border: "1px solid var(--border)",
                            }}
                        >
                            <span style={{ fontSize: 13, fontWeight: 500 }}>
                                {it.name}
                            </span>
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 10,
                                }}
                            >
                                <span
                                    style={{
                                        fontFamily: "var(--mono)",
                                        color: "var(--accent)",
                                        fontSize: 13,
                                    }}
                                >
                                    {it.qty} {it.unit}
                                </span>
                                <button
                                    onClick={() => delItem(it.pid)}
                                    style={{
                                        background: "none",
                                        border: "none",
                                        color: "var(--danger)",
                                        cursor: "pointer",
                                        fontSize: 18,
                                        lineHeight: 1,
                                        padding: "0 2px",
                                    }}
                                >
                                    ×
                                </button>
                            </div>
                        </div>
                    ))}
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
    const xuat = receipts.filter((r) => r.type === "xuat").length;
    const nhap = receipts.filter((r) => r.type === "nhap").length;
    const units = receipts.reduce(
        (a, r) => a + r.items.reduce((b, i) => b + i.qty, 0),
        0,
    );
    return (
        <div>
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))",
                    gap: 12,
                    marginBottom: 22,
                }}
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
                    value={units}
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
                {receipts.map((r, i) => (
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
                                {r.items.reduce((a, i) => a + i.qty, 0)} đơn vị
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ─── NAV / APP ──────────────────────────────────────────────────────────── */
const NAV = [
    { id: 0, icon: "▣", label: "Sản phẩm" },
    { id: 1, icon: "◎", label: "Tồn kho" },
    { id: 2, icon: "▤", label: "Giao nhận" },
    { id: 3, icon: "◈", label: "Lịch sử" },
];

export default function App() {
    const [tab, setTab] = useState(0);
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
        localStorage.getItem("theme") || "light",
    );

    useEffect(() => {
        document.body.className = theme;
        localStorage.setItem("theme", theme);
    }, [theme]);

    const lowCount = products.filter((p) => p.stock <= p.min).length;

    const isLoading = !productsLoaded || !receiptsLoaded;
    if (isLoading) {
        return (
            <>
                <style>{G}</style>
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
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
                        Đang tải dữ liệu vui lòng chờ trong giấy lát ❤💛💚
                    </span>
                </div>
            </>
        );
    }

    return (
        <>
            <style>{G}</style>
            <ConfirmModal data={confirm} onClose={() => setConfirm(null)} />

            <div
                style={{ display: "flex", height: "100vh", overflow: "hidden" }}
            >
                {/* Sidebar */}
                <div
                    style={{
                        width: 200,
                        flexShrink: 0,
                        background: "var(--surface)",
                        borderRight: "1px solid var(--border)",
                        display: "flex",
                        flexDirection: "column",
                        padding: "20px 12px",
                    }}
                >
                    <div style={{ padding: "4px 8px 24px" }}>
                        <div
                            style={{
                                fontFamily: "var(--mono)",
                                fontSize: 14,
                                color: "var(--muted)",
                                textTransform: "uppercase",
                                marginBottom: 4,
                            }}
                        >
                            UEH - Ban Đào tạo
                        </div>
                        <div
                            style={{
                                fontWeight: 700,
                                fontSize: 17,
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
                                    onClick={() => setTab(n.id)}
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
                    <div
                        style={{
                            padding: "8px 8px 0",
                            borderTop: "1px solid var(--border)",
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
                <div
                    style={{ flex: 1, overflow: "auto", padding: "28px 32px" }}
                >
                    <div
                        style={{
                            marginBottom: 22,
                        }}
                    >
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

                        <div
                            style={{
                                fontFamily: "var(--mono)",
                                fontSize: 11,
                                color: "var(--muted)",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            {tab === 0 && `${products.length} sản phẩm`}
                            {tab === 1 &&
                                `Tổng tồn: ${products.reduce((a, p) => a + p.stock, 0)} đơn vị`}
                            {tab === 2 && `${receipts.length} phiếu giao nhận`}
                            {tab === 3 &&
                                `${receipts.reduce((a, r) => a + r.items.reduce((b, i) => b + i.qty, 0), 0)} đơn vị đã giao/nhận`}
                            
                            <div style={{ display: "flex", gap: 10 }}>
                                <Btn
                                    v="subtle"
                                    onClick={() =>
                                        setTheme(
                                            theme === "light"
                                                ? "dark"
                                                : "light",
                                        )
                                    }
                                >
                                    {theme === "light" ? "🌙 Dark" : "☀️ Light"}
                                </Btn>
                            </div>
                        </div>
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
                    </div>
                </div>
            </div>
        </>
    );
}
