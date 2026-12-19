import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";

type Role = "owner" | "pegawai";
type OwnerPage = "rekap" | "menu" | "riwayat";
type StaffPage = "pesanan" | "pembayaran" | "riwayat";
type Category = "Makanan" | "Minuman";
type PaymentStatus = "Lunas" | "Belum Lunas";

type MenuItem = {
  id: number;
  name: string;
  category: Category;
  price: number;
};

type CartItem = MenuItem & { quantity: number };

type Transaction = {
  id: string;
  table: string;
  items: CartItem[];
  status: PaymentStatus;
  createdAt: string;
};

const initialMenus: MenuItem[] = [
  { id: 1, name: "Nasi Goreng", category: "Makanan", price: 15000 },
  { id: 2, name: "Mie Goreng", category: "Makanan", price: 17000 },
  { id: 3, name: "Roti Bakar", category: "Makanan", price: 14000 },
  { id: 4, name: "Es Teh", category: "Minuman", price: 5000 },
  { id: 5, name: "Kopi Susu", category: "Minuman", price: 18000 },
  { id: 6, name: "Jeruk Dingin", category: "Minuman", price: 8000 },
];

const initialTransactionDate = new Date().toISOString();

const initialTransactions: Transaction[] = [
  {
    id: "TRX001",
    table: "8",
    status: "Lunas",
    createdAt: initialTransactionDate,
    items: [
      { ...initialMenus[0], quantity: 2 },
      { ...initialMenus[3], quantity: 2 },
    ],
  },
  {
    id: "TRX002",
    table: "5",
    status: "Belum Lunas",
    createdAt: initialTransactionDate,
    items: [
      { ...initialMenus[0], quantity: 1 },
      { ...initialMenus[3], quantity: 2 },
    ],
  },
  {
    id: "TRX003",
    table: "3",
    status: "Lunas",
    createdAt: initialTransactionDate,
    items: [{ ...initialMenus[0], quantity: 2 }],
  },
];

const rupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const transactionTotal = (transaction: Transaction) =>
  transaction.items.reduce((total, item) => total + item.price * item.quantity, 0);

const isToday = (date: string) => {
  const transactionDate = new Date(date);
  const today = new Date();
  return (
    transactionDate.getFullYear() === today.getFullYear() &&
    transactionDate.getMonth() === today.getMonth() &&
    transactionDate.getDate() === today.getDate()
  );
};

const formatTransactionDate = (date: string) => {
  const value = new Date(date);
  const datePart = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(value);
  const timePart = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(value)
    .replace(":", ".");
  return `${datePart}, ${timePart}`;
};

function Icon({
  name,
  size = 20,
  className = "",
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const paths: Record<string, ReactNode> = {
    chart: <path d="M5 20v-9M12 20V5m7 15v-7" />,
    menu: <path d="M4 6h16M4 12h16M4 18h10" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    logout: <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4m7 14 5-5-5-5m5 5H9" />,
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </>
    ),
    eye: (
      <>
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    eyeOff: (
      <>
        <path d="m3 3 18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 5.2A9.8 9.8 0 0 1 12 5c6.4 0 10 7 10 7a15 15 0 0 1-2.1 3M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7a9.8 9.8 0 0 0 3.4-.6" />
      </>
    ),
    receipt: (
      <>
        <path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z" />
        <path d="M9 8h6M9 12h6" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    trash: (
      <>
        <path d="M4 7h16M9 7V4h6v3m3 0-1 14H7L6 7m4 4v6m4-6v6" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M3 10h18M8 3v4M16 3v4" />
      </>
    ),
    chevron: <path d="m9 18 6-6-6-6" />,
  };

  return (
    <svg
      width={size}
      height={size}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function Badge({ status }: { status: PaymentStatus }) {
  return <span className={`badge ${status === "Lunas" ? "paid" : "pending"}`}>{status}</span>;
}

function Toast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  useEffect(() => {
    const timeout = window.setTimeout(onDismiss, 3000);
    return () => window.clearTimeout(timeout);
  }, [message, onDismiss]);

  return (
    <div className="toast" role="status">
      <span className="toast-icon">
        <Icon name="check" size={14} />
      </span>
      {message}
    </div>
  );
}

function Login({ onLogin }: { onLogin: (role: Role) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!username.trim() || !password) {
      setError("Lengkapi username dan password terlebih dahulu.");
      return;
    }
    const normalized = username.trim().toLowerCase();
    if (normalized === "owner" && password === "12345") {
      onLogin("owner");
      return;
    }
    if (normalized === "pegawai" && password === "12345") {
      onLogin("pegawai");
      return;
    }
    setError("Username atau password salah. Periksa kembali lalu coba lagi.");
  }

  return (
    <main className="login-page page-enter">
      <section className="login-brand">
        <img src="/eldu-saji-logo.png" alt="Eldu Saji" />
        <div className="brand-tagline">Setiap Tegukan Punya Cerita</div>
        <div className="brand-address">Jl. Bangau Sakti, Pekanbaru</div>
      </section>
      <section className="login-panel">
        <form className="login-card" onSubmit={submit} noValidate>
          <h1>Masuk ke Sistem</h1>
          <p>Gunakan akun yang terdaftar. Hak akses mengikuti peran akun Anda.</p>
          {error && (
            <div className="alert error" role="alert">
              {error}
            </div>
          )}
          <label htmlFor="username">Username</label>
          <div className={`input-shell ${error && !username.trim() ? "invalid" : ""}`}>
            <Icon name="user" size={18} />
            <input
              id="username"
              autoComplete="username"
              placeholder="Masukkan username"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
                setError("");
              }}
            />
          </div>
          {error && !username.trim() && <span className="field-error">Username wajib diisi.</span>}
          <label htmlFor="password">Password</label>
          <div className={`input-shell ${error && !password ? "invalid" : ""}`}>
            <Icon name="lock" size={18} />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Masukkan password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError("");
              }}
            />
            <button
              className="icon-button"
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
            >
              <Icon name={showPassword ? "eyeOff" : "eye"} size={18} />
            </button>
          </div>
          {error && !password && <span className="field-error">Password wajib diisi.</span>}
          <button className="primary login-button" type="submit">
            Login
          </button>
          <div className="login-hint">
            <span>
              Owner: <b>owner</b> / <b>12345</b>
            </span>
            <span>
              Pegawai: <b>pegawai</b> / <b>12345</b>
            </span>
          </div>
        </form>
        <p className="login-footer">Setiap Tegukan Punya Cerita • Jl. Bangau Sakti, Pekanbaru</p>
      </section>
    </main>
  );
}

function OwnerShell({
  page,
  onPage,
  onLogout,
  children,
}: {
  page: OwnerPage;
  onPage: (page: OwnerPage) => void;
  onLogout: () => void;
  children: ReactNode;
}) {
  const links: { id: OwnerPage; label: string; icon: string }[] = [
    { id: "rekap", label: "Rekapitulasi Pendapatan", icon: "chart" },
    { id: "menu", label: "Kelola Data Menu", icon: "menu" },
    { id: "riwayat", label: "Riwayat Transaksi", icon: "clock" },
  ];

  return (
    <div className="owner-shell">
      <aside className="owner-sidebar">
        <img className="sidebar-logo" src="/DASHBOARDLOGO.png" alt="Eldu Saji" />
        <nav>
          {links.map((link) => (
            <button
              key={link.id}
              className={`sidebar-link ${page === link.id ? "active" : ""}`}
              onClick={() => onPage(link.id)}
            >
              <Icon name={link.icon} size={19} />
              {link.label}
            </button>
          ))}
        </nav>
        <div className="owner-profile">
          <div className="avatar">O</div>
          <div>
            <strong>Owner</strong>
            <span>Akses penuh</span>
          </div>
          <button onClick={onLogout}>
            <Icon name="logout" size={16} />
            Keluar
          </button>
        </div>
      </aside>
      <main className="owner-main page-enter" key={page}>
        {children}
      </main>
    </div>
  );
}

function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: ReactNode;
}) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action}
    </header>
  );
}

function Rekap({
  transactions,
  onHistory,
}: {
  transactions: Transaction[];
  onHistory: () => void;
}) {
  const todayTransactions = transactions.filter((transaction) => isToday(transaction.createdAt));
  const total = todayTransactions.reduce((sum, item) => sum + transactionTotal(item), 0);
  const paid = todayTransactions
    .filter((item) => item.status === "Lunas")
    .reduce((sum, item) => sum + transactionTotal(item), 0);
  const pending = total - paid;
  const hasTransactionsToday = todayTransactions.length > 0;

  return (
    <>
      <PageHeader
        title="Rekapitulasi Pendapatan"
        subtitle="Ringkasan dihitung dari transaksi pada hari berjalan."
        action={
          <div className="date-pill">
            <Icon name="calendar" size={16} /> Hari ini
          </div>
        }
      />
      <section className="stat-grid">
        <article className="stat-card blue">
          <span>Total nilai seluruh transaksi</span>
          <div className="stat-icon">
            <Icon name="receipt" size={20} />
          </div>
          <strong>{rupiah(total)}</strong>
          <small>
            {hasTransactionsToday
              ? `${todayTransactions.length} transaksi tercatat`
              : "Belum ada transaksi pada hari ini"}
          </small>
        </article>
        <article className="stat-card">
          <span>Total pembayaran Lunas</span>
          <div className="stat-icon green">
            <Icon name="check" size={20} />
          </div>
          <strong>{rupiah(paid)}</strong>
          <small>
            {hasTransactionsToday
              ? `${todayTransactions.filter((item) => item.status === "Lunas").length} transaksi lunas`
              : "Belum ada transaksi pada hari ini"}
          </small>
        </article>
        <article className="stat-card">
          <span>Total pembayaran Belum Lunas</span>
          <div className="stat-icon amber">
            <Icon name="clock" size={20} />
          </div>
          <strong>{rupiah(pending)}</strong>
          <small>
            {hasTransactionsToday
              ? `${todayTransactions.filter((item) => item.status === "Belum Lunas").length} transaksi menunggu`
              : "Belum ada transaksi pada hari ini"}
          </small>
        </article>
      </section>
      <section className="dashboard-grid rekap-list">
        <article className="card today-card">
          <div className="card-title-row">
            <h2>Transaksi hari ini</h2>
            <button className="text-button" onClick={onHistory}>
              Lihat semua
            </button>
          </div>
          {hasTransactionsToday ? (
            <div className="today-list">
              {todayTransactions.map((transaction) => (
                <button className="today-row" key={transaction.id} onClick={onHistory}>
                  <span>
                    <b>{transaction.id}</b>
                    <small>Meja {transaction.table}</small>
                  </span>
                  <span>
                    <b>{rupiah(transactionTotal(transaction))}</b>
                    <Badge status={transaction.status} />
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Belum ada transaksi pada hari ini"
              text="Informasi rekapitulasi akan muncul setelah ada transaksi hari ini."
            />
          )}
          <div className="today-total">
            <span>Total</span>
            <b>{rupiah(total)}</b>
          </div>
        </article>
      </section>
    </>
  );
}

function Segments<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: T[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="segments">
      {options.map((option) => (
        <button
          className={value === option ? "active" : ""}
          onClick={() => onChange(option)}
          key={option}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

type MenuDraft = { name: string; category: Category; price: string };

function MenuManager({
  menus,
  setMenus,
}: {
  menus: MenuItem[];
  setMenus: React.Dispatch<React.SetStateAction<MenuItem[]>>;
}) {
  const [filter, setFilter] = useState<"Semua" | Category>("Semua");
  const [editing, setEditing] = useState<MenuItem | null | "new">(null);
  const [deleting, setDeleting] = useState<MenuItem | null>(null);
  const [draft, setDraft] = useState<MenuDraft>({ name: "", category: "Makanan", price: "" });
  const [formError, setFormError] = useState(false);
  const [toast, setToast] = useState("");

  const filtered = filter === "Semua" ? menus : menus.filter((menu) => menu.category === filter);

  function openCreate() {
    setDraft({ name: "", category: "Makanan", price: "" });
    setFormError(false);
    setEditing("new");
  }

  function openEdit(menu: MenuItem) {
    setDraft({ name: menu.name, category: menu.category, price: String(menu.price) });
    setFormError(false);
    setEditing(menu);
  }

  function saveMenu(event: FormEvent) {
    event.preventDefault();
    const parsedPrice = Number(draft.price.replace(/\D/g, ""));
    if (!draft.name.trim() || !parsedPrice || parsedPrice < 1) {
      setFormError(true);
      return;
    }
    if (editing === "new") {
      setMenus((current) => [
        ...current,
        {
          id: Math.max(0, ...current.map((item) => item.id)) + 1,
          name: draft.name.trim(),
          category: draft.category,
          price: parsedPrice,
        },
      ]);
      setToast("Menu baru berhasil ditambahkan.");
    } else if (editing) {
      setMenus((current) =>
        current.map((item) =>
          item.id === editing.id
            ? { ...item, name: draft.name.trim(), category: draft.category, price: parsedPrice }
            : item,
        ),
      );
      setToast("Perubahan menu berhasil disimpan.");
    }
    setEditing(null);
  }

  function confirmDelete() {
    if (!deleting) return;
    setMenus((current) => current.filter((item) => item.id !== deleting.id));
    setToast(`Menu ${deleting.name} berhasil dihapus.`);
    setDeleting(null);
  }

  return (
    <>
      <PageHeader
        title="Kelola Data Menu"
        subtitle="Tambah, ubah, atau hapus menu makanan dan minuman yang tampil di halaman kasir."
        action={
          <button className="primary header-button" onClick={openCreate}>
            <Icon name="plus" size={17} /> Tambah Menu
          </button>
        }
      />
      <section className="card menu-table-card">
        <div className="table-toolbar">
          <Segments value={filter} options={["Semua", "Makanan", "Minuman"]} onChange={setFilter} />
          <span>{filtered.length} menu</span>
        </div>
        <div className="menu-table">
          <div className="menu-row menu-head">
            <span>Nama menu</span>
            <span>Kategori</span>
            <span>Harga</span>
            <span>Aksi</span>
          </div>
          {filtered.map((menu) => (
            <div className="menu-row" key={menu.id}>
              <strong>{menu.name}</strong>
              <span>
                <i className={`category-chip ${menu.category === "Minuman" ? "drink" : ""}`}>
                  {menu.category}
                </i>
              </span>
              <b>{rupiah(menu.price)}</b>
              <span className="row-actions">
                <button onClick={() => openEdit(menu)}>Ubah</button>
                <button className="danger-outline" onClick={() => setDeleting(menu)}>
                  Hapus
                </button>
              </span>
            </div>
          ))}
        </div>
      </section>
      {editing && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setEditing(null)}>
          <form
            className="modal menu-modal"
            onSubmit={saveMenu}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <h2>{editing === "new" ? "Tambah Menu" : "Ubah Menu"}</h2>
            <p>
              {editing === "new"
                ? "Isi nama, kategori, dan harga menu baru."
                : "Perbarui informasi menu yang dipilih."}
            </p>
            {formError && (
              <div className="alert error">
                Lengkapi informasi menu dengan benar sebelum menyimpan.
              </div>
            )}
            <label htmlFor="menu-name">Nama menu</label>
            <input
              id="menu-name"
              className={formError && !draft.name.trim() ? "invalid" : ""}
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              placeholder="Contoh: Teh Tarik"
              autoFocus
            />
            {formError && !draft.name.trim() && (
              <span className="field-error">Nama menu wajib diisi.</span>
            )}
            <label>Kategori</label>
            <Segments
              value={draft.category}
              options={["Makanan", "Minuman"]}
              onChange={(category) => setDraft({ ...draft, category })}
            />
            <label htmlFor="menu-price">Harga</label>
            <div
              className={`price-input ${formError && !Number(draft.price.replace(/\D/g, "")) ? "invalid" : ""}`}
            >
              <span>Rp</span>
              <input
                id="menu-price"
                inputMode="numeric"
                value={draft.price}
                onChange={(event) =>
                  setDraft({ ...draft, price: event.target.value.replace(/\D/g, "") })
                }
                placeholder="0"
              />
            </div>
            {formError && !Number(draft.price.replace(/\D/g, "")) && (
              <span className="field-error">Harga wajib diisi dan lebih dari 0.</span>
            )}
            <div className="modal-actions">
              <button type="button" className="secondary" onClick={() => setEditing(null)}>
                Batal
              </button>
              <button type="submit" className="primary">
                {editing === "new" ? "Simpan" : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}
      {deleting && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setDeleting(null)}>
          <div className="modal confirm-modal" onMouseDown={(event) => event.stopPropagation()}>
            <div className="danger-icon">
              <Icon name="trash" size={23} />
            </div>
            <h2>Hapus menu {deleting.name}?</h2>
            <p>
              Menu yang dihapus tidak akan tampil lagi di halaman kasir. Tindakan ini tidak dapat
              dibatalkan.
            </p>
            <div className="modal-actions">
              <button className="secondary" onClick={() => setDeleting(null)}>
                Batal
              </button>
              <button className="danger" onClick={confirmDelete}>
                Konfirmasi
              </button>
            </div>
          </div>
        </div>
      )}
      {toast && <Toast message={toast} onDismiss={() => setToast("")} />}
    </>
  );
}

function EmptyState({
  title,
  text,
  error = false,
}: {
  title: string;
  text: string;
  error?: boolean;
}) {
  return (
    <div className="empty-state">
      <div className={error ? "empty-icon error" : "empty-icon"}>{error ? "!" : "i"}</div>
      <b>{title}</b>
      <p>{text}</p>
    </div>
  );
}

function History({
  transactions,
  compact = false,
}: {
  transactions: Transaction[];
  compact?: boolean;
}) {
  const [filter, setFilter] = useState<"Semua" | PaymentStatus>("Semua");
  const filtered =
    filter === "Semua" ? transactions : transactions.filter((item) => item.status === filter);
  const [selectedId, setSelectedId] = useState(transactions[0]?.id ?? "");
  const selected = transactions.find((item) => item.id === selectedId) ?? filtered[0];

  return (
    <div className={compact ? "staff-history" : ""}>
      <PageHeader
        title="Riwayat Transaksi"
        subtitle="Daftar transaksi yang tersimpan, lengkap dengan status pembayarannya."
      />
      <div className="history-layout">
        <section className="card history-list-card">
          <div className="table-toolbar">
            <Segments
              value={filter}
              options={["Semua", "Lunas", "Belum Lunas"]}
              onChange={setFilter}
            />
            <span>{filtered.length} transaksi</span>
          </div>
          {filtered.length ? (
            <div className="transaction-list">
              {filtered.map((transaction) => (
                <button
                  className={`transaction-row ${selected?.id === transaction.id ? "selected" : ""}`}
                  onClick={() => setSelectedId(transaction.id)}
                  key={transaction.id}
                >
                  <span>
                    <b>{transaction.id}</b>
                    <small>Meja {transaction.table}</small>
                  </span>
                  <span>
                    <b>{rupiah(transactionTotal(transaction))}</b>
                    <Badge status={transaction.status} />
                  </span>
                  <Icon name="chevron" size={18} />
                </button>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Belum ada riwayat transaksi"
              text="Transaksi yang sesuai filter akan tampil di sini."
            />
          )}
        </section>
        <TransactionDetail transaction={selected} />
      </div>
    </div>
  );
}

function TransactionDetail({ transaction }: { transaction?: Transaction }) {
  if (!transaction) {
    return (
      <section className="card transaction-detail">
        <EmptyState
          title="Pilih transaksi"
          text="Detail transaksi yang dipilih akan tampil di sini."
        />
      </section>
    );
  }
  return (
    <section className="card transaction-detail">
      <div className="detail-title">
        <div>
          <h2>{transaction.id}</h2>
          <span>Meja {transaction.table}</span>
          <span>Tanggal transaksi: {formatTransactionDate(transaction.createdAt)}</span>
        </div>
        <Badge status={transaction.status} />
      </div>
      <div className="detail-items">
        {transaction.items.map((item) => (
          <div key={item.id}>
            <span>
              <b>{item.name}</b>
              <small>
                {item.quantity} x {rupiah(item.price)}
              </small>
            </span>
            <strong>{rupiah(item.price * item.quantity)}</strong>
          </div>
        ))}
      </div>
      <div className="detail-total">
        <span>Total harga</span>
        <b>{rupiah(transactionTotal(transaction))}</b>
      </div>
    </section>
  );
}

function StaffShell({
  page,
  onPage,
  onLogout,
  children,
}: {
  page: StaffPage;
  onPage: (page: StaffPage) => void;
  onLogout: () => void;
  children: ReactNode;
}) {
  const links: { id: StaffPage; label: string }[] = [
    { id: "pesanan", label: "Pemesanan" },
    { id: "pembayaran", label: "Status Pembayaran" },
    { id: "riwayat", label: "Riwayat Transaksi" },
  ];
  return (
    <div className="staff-shell">
      <header className="staff-header">
        <img src="/DASHBOARDLOGO.png" alt="Eldu Saji" />
        <nav>
          {links.map((link) => (
            <button
              className={page === link.id ? "active" : ""}
              onClick={() => onPage(link.id)}
              key={link.id}
            >
              {link.label}
            </button>
          ))}
        </nav>
        <div className="staff-user">
          <div className="avatar">P</div>
          <b>Pegawai</b>
          <button onClick={onLogout} aria-label="Keluar">
            <Icon name="logout" size={18} />
          </button>
        </div>
      </header>
      <main className="staff-main page-enter" key={page}>
        {children}
      </main>
    </div>
  );
}

function Orders({
  menus,
  transactions,
  addTransaction,
  updateTable,
}: {
  menus: MenuItem[];
  transactions: Transaction[];
  addTransaction: (transaction: Transaction) => void;
  updateTable: (id: string, table: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"Semua" | Category>("Semua");
  const [cart, setCart] = useState<CartItem[]>([
    { ...initialMenus[0], quantity: 2 },
    { ...initialMenus[3], quantity: 2 },
  ]);
  const [table, setTable] = useState("5");
  const [view, setView] = useState<"new" | "saved">("new");
  const [selectedSaved, setSelectedSaved] = useState("");
  const [savedTable, setSavedTable] = useState("");
  const [errors, setErrors] = useState({ table: false, cart: false, quantity: false });
  const [toast, setToast] = useState("");
  const savedTransactions = transactions;
  const displayedMenus = menus.filter(
    (menu) =>
      (category === "Semua" || menu.category === category) &&
      menu.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const cartTotal = cart.reduce((sum, item) => sum + item.price * Math.max(0, item.quantity), 0);
  const activeSaved = transactions.find((transaction) => transaction.id === selectedSaved);

  function addToCart(menu: MenuItem) {
    setView("new");
    setCart((current) => {
      const existing = current.find((item) => item.id === menu.id);
      if (existing) {
        return current.map((item) =>
          item.id === menu.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...current, { ...menu, quantity: 1 }];
    });
    setErrors({ table: false, cart: false, quantity: false });
  }

  function setQuantity(id: number, quantity: number) {
    setCart((current) => current.map((item) => (item.id === id ? { ...item, quantity } : item)));
    setErrors((current) => ({ ...current, quantity: quantity < 1 }));
  }

  function saveOrder() {
    const nextErrors = {
      table: !table.trim() || Number(table) < 1,
      cart: cart.length === 0,
      quantity: cart.some((item) => item.quantity < 1 || !Number.isFinite(item.quantity)),
    };
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;
    const id = `TRX${String(transactions.length + 1).padStart(3, "0")}`;
    addTransaction({
      id,
      table: table.trim(),
      items: cart,
      status: "Belum Lunas",
      createdAt: new Date().toISOString(),
    });
    setSelectedSaved(id);
    setCart([]);
    setTable("");
    setView("new");
    setErrors({ table: false, cart: false, quantity: false });
    setToast(`Pesanan ${id} berhasil disimpan dengan status Belum Lunas.`);
  }

  function saveSavedTable() {
    if (!activeSaved || !savedTable.trim() || Number(savedTable) < 1) {
      setErrors((current) => ({ ...current, table: true }));
      return;
    }
    updateTable(activeSaved.id, savedTable.trim());
    setErrors((current) => ({ ...current, table: false }));
    setToast("Nomor meja berhasil diperbarui.");
  }

  function showSaved() {
    setView("saved");
    setSelectedSaved("");
    setSavedTable("");
    setErrors({ table: false, cart: false, quantity: false });
  }

  function selectSaved(transaction: Transaction) {
    setSelectedSaved(transaction.id);
    setSavedTable(transaction.table);
    setErrors((current) => ({ ...current, table: false }));
  }

  function cancelNewOrder() {
    setCart([]);
    setTable("");
    setView("new");
    setErrors({ table: false, cart: false, quantity: false });
  }

  function cancelSavedEdit() {
    setSelectedSaved("");
    setSavedTable("");
    setView("new");
    setErrors({ table: false, cart: false, quantity: false });
  }

  return (
    <>
      <div className="order-layout">
        <section className="menu-picker">
          <div className="picker-toolbar">
            <div className="search-input">
              <Icon name="search" size={18} />
              <input
                placeholder="Cari menu"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <Segments
              value={category}
              options={["Semua", "Makanan", "Minuman"]}
              onChange={setCategory}
            />
          </div>
          <div className="mt-[18px] grid auto-rows-fr grid-cols-2 gap-4 max-[560px]:gap-2.5 min-[1051px]:grid-cols-3">
            {displayedMenus.map((menu) => (
              <article
                className="grid min-h-[80px] grid-cols-[minmax(0,1fr)_auto] content-center items-center gap-x-3 gap-y-0.5 rounded-2xl border border-(--line) bg-white px-4 py-3 max-[560px]:content-between max-[560px]:gap-x-1.5 max-[560px]:gap-y-1.5 max-[560px]:p-2.5"
                key={menu.id}
              >
                <h3 className="text-sm leading-snug font-bold wrap-anywhere max-[560px]:col-span-2">
                  {menu.name}
                </h3>
                <p className="col-start-1 text-sm font-semibold wrap-anywhere text-(--blue-dark)">
                  {rupiah(menu.price)}
                </p>
                <button
                  className="col-start-2 row-start-1 row-span-2 grid size-11 place-items-center rounded-[11px] bg-(--blue) text-white hover:bg-(--blue-dark) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--blue-dark) max-[560px]:row-start-2 max-[560px]:row-span-1"
                  type="button"
                  onClick={() => addToCart(menu)}
                  aria-label={`Tambah ${menu.name}`}
                >
                  <Icon name="plus" size={20} />
                </button>
              </article>
            ))}
          </div>
          {!displayedMenus.length && (
            <EmptyState title="Menu tidak ditemukan" text="Coba kata kunci atau kategori lain." />
          )}
        </section>
        <aside className="order-panel">
          <div className="order-switch">
            <button className={view === "new" ? "active" : ""} onClick={() => setView("new")}>
              Pesanan Baru
            </button>
            <button className={view === "saved" ? "active" : ""} onClick={showSaved}>
              Tersimpan ({savedTransactions.length})
            </button>
          </div>
          {view === "new" ? (
            <>
              <div className="order-title">
                <h2>Pesanan Baru</h2>
                <span>Belum disimpan</span>
              </div>
              {(errors.cart || errors.table || errors.quantity) && (
                <div className="alert error">
                  {errors.cart
                    ? "Pilih minimal satu menu sebelum menyimpan."
                    : errors.table
                      ? "Nomor meja wajib diisi dengan benar."
                      : "Jumlah pesanan minimal 1."}
                </div>
              )}
              <label className="table-number">
                <span>Nomor meja</span>
                <input
                  className={errors.table ? "invalid" : ""}
                  inputMode="numeric"
                  value={table}
                  onChange={(event) => setTable(event.target.value.replace(/\D/g, ""))}
                  placeholder="Contoh: 5"
                />
              </label>
              <div className="cart-list">
                {cart.map((item) => (
                  <div className="cart-item" key={item.id}>
                    <div>
                      <b>{item.name}</b>
                      <small>{rupiah(item.price)} per porsi</small>
                    </div>
                    <strong>{rupiah(item.price * Math.max(0, item.quantity))}</strong>
                    <div className="quantity-control">
                      <button onClick={() => setQuantity(item.id, item.quantity - 1)}>
                        <Icon name="minus" size={17} />
                      </button>
                      <input
                        aria-label={`Jumlah ${item.name}`}
                        className={item.quantity < 1 ? "invalid" : ""}
                        type="number"
                        min="0"
                        value={item.quantity}
                        onChange={(event) => setQuantity(item.id, Number(event.target.value))}
                      />
                      <button onClick={() => setQuantity(item.id, item.quantity + 1)}>
                        <Icon name="plus" size={17} />
                      </button>
                    </div>
                    <button
                      className="remove-item"
                      onClick={() => setCart((current) => current.filter((x) => x.id !== item.id))}
                    >
                      Hapus
                    </button>
                    {item.quantity < 1 && (
                      <span className="quantity-error">Jumlah pesanan minimal 1.</span>
                    )}
                  </div>
                ))}
                {!cart.length && (
                  <EmptyState title="Belum ada item" text="Pilih menu untuk memulai pesanan." />
                )}
              </div>
              <div className="order-footer">
                <div>
                  <span>Total harga</span>
                  <b>{rupiah(cartTotal)}</b>
                </div>
                <button className="primary" onClick={saveOrder}>
                  Simpan Pesanan
                </button>
                <button className="secondary" onClick={cancelNewOrder}>
                  Batalkan Pesanan
                </button>
              </div>
            </>
          ) : activeSaved ? (
            <>
              <div className="order-title">
                <div>
                  <h2>{activeSaved.id}</h2>
                  <small>Pesanan tersimpan</small>
                </div>
                <Badge status={activeSaved.status} />
              </div>
              <label className="table-number">
                <span>Nomor meja</span>
                <input
                  className={errors.table ? "invalid" : ""}
                  inputMode="numeric"
                  value={savedTable}
                  onChange={(event) => setSavedTable(event.target.value.replace(/\D/g, ""))}
                />
              </label>
              <div className="cart-list saved">
                {activeSaved.items.map((item) => (
                  <div className="saved-item" key={item.id}>
                    <span>
                      <b>{item.name}</b>
                      <small>
                        {item.quantity} x {rupiah(item.price)}
                      </small>
                    </span>
                    <strong>{rupiah(item.quantity * item.price)}</strong>
                  </div>
                ))}
              </div>
              <div className="order-footer">
                <div>
                  <span>Total harga</span>
                  <b>{rupiah(transactionTotal(activeSaved))}</b>
                </div>
                <button className="primary" onClick={saveSavedTable}>
                  Simpan Nomor Meja
                </button>
                <button className="secondary" onClick={cancelSavedEdit}>
                  Batal
                </button>
              </div>
            </>
          ) : (
            <div className="saved-order-list">
              {savedTransactions.map((transaction) => (
                <button
                  className="payment-card"
                  key={transaction.id}
                  onClick={() => selectSaved(transaction)}
                >
                  <span>
                    <b>{transaction.id}</b>
                    <small>Meja {transaction.table}</small>
                  </span>
                  <span>
                    <b>{rupiah(transactionTotal(transaction))}</b>
                    <Badge status={transaction.status} />
                  </span>
                </button>
              ))}
            </div>
          )}
        </aside>
      </div>
      {toast && <Toast message={toast} onDismiss={() => setToast("")} />}
    </>
  );
}

function Payments({
  transactions,
  setTransactions,
}: {
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"Semua" | PaymentStatus>("Semua");
  const [selectedId, setSelectedId] = useState("TRX002");
  const [nextStatus, setNextStatus] = useState<PaymentStatus>("Belum Lunas");
  const [toast, setToast] = useState("");
  const filtered = transactions.filter(
    (transaction) =>
      (filter === "Semua" || transaction.status === filter) &&
      transaction.id.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const selected = transactions.find((transaction) => transaction.id === selectedId);

  function choose(transaction: Transaction) {
    setSelectedId(transaction.id);
    setNextStatus(transaction.status);
  }

  function saveStatus() {
    if (!selected || selected.status === "Lunas" || nextStatus !== "Lunas") return;
    setTransactions((current) =>
      current.map((transaction) =>
        transaction.id === selected.id ? { ...transaction, status: "Lunas" } : transaction,
      ),
    );
    setToast("Status pembayaran berhasil diperbarui.");
  }

  return (
    <>
      <PageHeader
        title="Status Pembayaran"
        subtitle="Pilih transaksi, lalu perbarui status setelah pembayaran diterima."
      />
      <div className="payment-layout">
        <section className="payment-list">
          <div className="search-input">
            <Icon name="search" size={18} />
            <input
              placeholder="Cari kode transaksi, contoh TRX002"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <Segments
            value={filter}
            options={["Semua", "Belum Lunas", "Lunas"]}
            onChange={setFilter}
          />
          <div className="payment-cards">
            {filtered.map((transaction) => (
              <button
                className={`payment-card ${selectedId === transaction.id ? "selected" : ""}`}
                key={transaction.id}
                onClick={() => choose(transaction)}
              >
                <span>
                  <b>{transaction.id}</b>
                  <small>Meja {transaction.table}</small>
                </span>
                <span>
                  <b>{rupiah(transactionTotal(transaction))}</b>
                  <Badge status={transaction.status} />
                </span>
              </button>
            ))}
          </div>
          {!filtered.length && (
            <EmptyState
              title="Transaksi tidak ditemukan"
              text="Periksa kembali kode transaksi atau filter yang dipilih."
              error
            />
          )}
        </section>
        {selected ? (
          <section className="card payment-detail">
            <div className="detail-title">
              <div>
                <h2>{selected.id}</h2>
                <span>Meja {selected.table}</span>
              </div>
              <Badge status={selected.status} />
            </div>
            <div className="detail-items">
              {selected.items.map((item) => (
                <div key={item.id}>
                  <span>
                    <b>{item.name}</b>
                    <small>
                      {item.quantity} x {rupiah(item.price)}
                    </small>
                  </span>
                  <strong>{rupiah(item.quantity * item.price)}</strong>
                </div>
              ))}
            </div>
            <div className="payment-total">
              <span>Total yang harus dibayar</span>
              <b>{rupiah(transactionTotal(selected))}</b>
            </div>
            <div className="status-form">
              {selected.status === "Lunas" ? (
                <label>Pembayaran sudah lunas</label>
              ) : (
                <>
                  <label>Ubah status pembayaran</label>
                  <Segments value={nextStatus} options={["Lunas"]} onChange={setNextStatus} />
                </>
              )}
              <div>
                <button
                  className="primary"
                  onClick={saveStatus}
                  disabled={selected.status === "Lunas" || nextStatus !== "Lunas"}
                >
                  Simpan
                </button>
                <button className="secondary" onClick={() => setNextStatus(selected.status)}>
                  Batal
                </button>
              </div>
            </div>
          </section>
        ) : (
          <section className="card payment-detail">
            <EmptyState
              title="Pilih transaksi"
              text="Pilih transaksi untuk melihat detail dan mengubah status pembayaran."
            />
          </section>
        )}
      </div>
      {toast && <Toast message={toast} onDismiss={() => setToast("")} />}
    </>
  );
}

export default function App() {
  const [role, setRole] = useState<Role | null>(null);
  const [ownerPage, setOwnerPage] = useState<OwnerPage>("rekap");
  const [staffPage, setStaffPage] = useState<StaffPage>("pesanan");
  const [menus, setMenus] = useState(initialMenus);
  const [transactions, setTransactions] = useState(initialTransactions);

  const ownerContent = useMemo(() => {
    if (ownerPage === "menu") return <MenuManager menus={menus} setMenus={setMenus} />;
    if (ownerPage === "riwayat") return <History transactions={transactions} />;
    return <Rekap transactions={transactions} onHistory={() => setOwnerPage("riwayat")} />;
  }, [ownerPage, menus, transactions]);

  function logout() {
    setRole(null);
    setOwnerPage("rekap");
    setStaffPage("pesanan");
  }

  if (!role) return <Login onLogin={setRole} />;

  if (role === "owner") {
    return (
      <OwnerShell page={ownerPage} onPage={setOwnerPage} onLogout={logout}>
        {ownerContent}
      </OwnerShell>
    );
  }

  return (
    <StaffShell page={staffPage} onPage={setStaffPage} onLogout={logout}>
      {staffPage === "pesanan" && (
        <Orders
          menus={menus}
          transactions={transactions}
          addTransaction={(transaction) => setTransactions((current) => [...current, transaction])}
          updateTable={(id, table) =>
            setTransactions((current) =>
              current.map((transaction) =>
                transaction.id === id ? { ...transaction, table } : transaction,
              ),
            )
          }
        />
      )}
      {staffPage === "pembayaran" && (
        <Payments transactions={transactions} setTransactions={setTransactions} />
      )}
      {staffPage === "riwayat" && <History transactions={transactions} compact />}
    </StaffShell>
  );
}
