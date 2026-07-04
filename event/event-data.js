import { LitElement, html, css } from "/lit-core.min.js";

class EventData extends LitElement {
  static properties = {
    events: { type: Array },
    loading: { type: Boolean },
    error: { type: String },
    toast: { type: Object },
  };

  constructor() {
    super();
    this.events = [];
    this.loading = false;
    this.error = "";
    this.toast = null;
    this.toastTimer = null;
    this.fetchEvents();
  }

  static styles = css`
    :host {
      --bg: #f4f1ea;
      --ink: #141414;
      --muted: #686b73;
      --panel: #fffdf7;
      --panel-strong: #111315;
      --line: rgba(20, 20, 20, 0.12);
      --accent: #18c7b9;
      --accent-dark: #0e756e;
      --danger: #d94c3d;
      --warning: #d8901f;
      --ok: #20885f;
      --shadow: 0 24px 70px rgba(17, 19, 21, 0.12);
      --radius: 8px;
      display: block;
      min-height: 100vh;
      color: var(--ink);
      font-family: Roboto, "Segoe UI", system-ui, -apple-system, sans-serif;
      background:
        radial-gradient(circle at 12% 10%, rgba(24, 199, 185, 0.14), transparent 30rem),
        radial-gradient(circle at 88% 0%, rgba(217, 76, 61, 0.12), transparent 26rem),
        linear-gradient(135deg, rgba(20, 20, 20, 0.045) 25%, transparent 25%) 0 0 / 18px 18px,
        var(--bg);
      box-sizing: border-box;
    }

    * {
      box-sizing: border-box;
    }

    .shell {
      width: min(1180px, calc(100% - 40px));
      margin: 0 auto;
      padding: 28px 0 52px;
    }

    .hero {
      display: grid;
      grid-template-columns: minmax(0, 1.15fr) minmax(320px, 0.85fr);
      min-height: 330px;
      border: 1px solid var(--line);
      background: rgba(255, 253, 247, 0.76);
      box-shadow: var(--shadow);
      overflow: hidden;
      position: relative;
    }

    .hero::before {
      content: "";
      position: absolute;
      inset: 0;
      pointer-events: none;
      background:
        linear-gradient(90deg, rgba(20, 20, 20, 0.08) 1px, transparent 1px) 0 0 / 72px 72px,
        linear-gradient(0deg, rgba(20, 20, 20, 0.06) 1px, transparent 1px) 0 0 / 72px 72px;
      mask-image: linear-gradient(90deg, #000, transparent 72%);
    }

    .hero-copy {
      position: relative;
      padding: clamp(28px, 5vw, 58px);
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .eyebrow {
      width: fit-content;
      margin: 0 0 18px;
      padding: 7px 10px;
      border: 1px solid var(--ink);
      background: var(--ink);
      color: #fffdf7;
      font-size: 0.73rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    h1 {
      max-width: 760px;
      margin: 0;
      font-size: clamp(2.35rem, 6vw, 5.75rem);
      line-height: 0.92;
      letter-spacing: 0;
      text-transform: uppercase;
    }

    .lead {
      max-width: 640px;
      margin: 22px 0 0;
      color: #3c3f45;
      font-size: clamp(1rem, 2vw, 1.15rem);
      line-height: 1.72;
    }

    .hero-panel {
      position: relative;
      display: grid;
      align-content: stretch;
      gap: 0;
      background: var(--panel-strong);
      color: #fffdf7;
      border-left: 1px solid rgba(255, 255, 255, 0.12);
    }

    .hero-panel::before {
      content: "";
      position: absolute;
      inset: 0;
      background:
        repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.07) 0 1px, transparent 1px 10px),
        radial-gradient(circle at top right, rgba(24, 199, 185, 0.25), transparent 18rem);
      pointer-events: none;
    }

    .panel-top,
    .stats-grid,
    .panel-action {
      position: relative;
    }

    .panel-top {
      padding: 28px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.14);
    }

    .panel-label {
      margin: 0 0 10px;
      color: rgba(255, 255, 255, 0.62);
      font-size: 0.74rem;
      font-weight: 800;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }

    .panel-title {
      margin: 0;
      font-size: 1.42rem;
      line-height: 1.25;
      font-weight: 800;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      border-bottom: 1px solid rgba(255, 255, 255, 0.14);
    }

    .stat {
      min-height: 122px;
      padding: 24px;
      border-right: 1px solid rgba(255, 255, 255, 0.14);
      border-bottom: 1px solid rgba(255, 255, 255, 0.14);
    }

    .stat:nth-child(2n) {
      border-right: 0;
    }

    .stat:nth-last-child(-n + 2) {
      border-bottom: 0;
    }

    .stat-value {
      display: block;
      font-size: clamp(2rem, 4vw, 3rem);
      line-height: 1;
      font-weight: 900;
      color: var(--accent);
    }

    .stat-label {
      display: block;
      margin-top: 9px;
      color: rgba(255, 255, 255, 0.7);
      font-size: 0.85rem;
      line-height: 1.35;
    }

    .panel-action {
      padding: 28px;
      align-self: end;
    }

    button,
    .button {
      min-height: 44px;
      border: 1px solid transparent;
      border-radius: var(--radius);
      cursor: pointer;
      font: inherit;
      font-weight: 800;
      transition:
        transform 180ms ease,
        border-color 180ms ease,
        background 180ms ease,
        box-shadow 180ms ease;
    }

    .primary-action {
      width: 100%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      padding: 15px 18px;
      background: var(--accent);
      color: #07100f;
      box-shadow: 0 16px 35px rgba(24, 199, 185, 0.22);
    }

    .primary-action:hover {
      transform: translateY(-2px);
      background: #24dfd0;
      box-shadow: 0 20px 44px rgba(24, 199, 185, 0.3);
    }

    .section-bar {
      display: flex;
      align-items: end;
      justify-content: space-between;
      gap: 18px;
      margin: 38px 0 18px;
      padding-bottom: 18px;
      border-bottom: 1px solid var(--line);
    }

    h2 {
      margin: 0;
      font-size: clamp(1.55rem, 3vw, 2.35rem);
      line-height: 1.05;
    }

    .section-meta {
      color: var(--muted);
      font-size: 0.95rem;
      font-weight: 700;
    }

    .event-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 18px;
    }

    .event-card {
      display: grid;
      grid-template-rows: auto 1fr auto;
      min-height: 100%;
      overflow: hidden;
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      box-shadow: 0 14px 38px rgba(17, 19, 21, 0.08);
      transition:
        transform 200ms ease,
        box-shadow 200ms ease,
        border-color 200ms ease;
    }

    .event-card:hover {
      transform: translateY(-5px);
      border-color: rgba(20, 20, 20, 0.28);
      box-shadow: 0 20px 55px rgba(17, 19, 21, 0.14);
    }

    .media {
      position: relative;
      aspect-ratio: 16 / 10;
      overflow: hidden;
      background:
        linear-gradient(135deg, rgba(24, 199, 185, 0.42), transparent 50%),
        repeating-linear-gradient(135deg, #202426 0 1px, #151819 1px 12px);
    }

    .event-image {
      width: 100%;
      height: 100%;
      display: block;
      object-fit: cover;
      filter: saturate(0.95) contrast(1.05);
      transition: transform 260ms ease;
    }

    .event-card:hover .event-image {
      transform: scale(1.04);
    }

    .image-fallback {
      width: 100%;
      height: 100%;
      display: grid;
      place-items: center;
      color: #fffdf7;
      font-size: clamp(2.4rem, 7vw, 4.5rem);
      font-weight: 900;
      letter-spacing: 0;
      text-transform: uppercase;
    }

    .status {
      position: absolute;
      left: 14px;
      top: 14px;
      padding: 7px 10px;
      border-radius: 999px;
      color: #fff;
      font-size: 0.72rem;
      font-weight: 900;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.18);
    }

    .status.published {
      background: var(--ok);
    }

    .status.draft {
      background: var(--warning);
      color: #1d1404;
    }

    .status.cancelled {
      background: var(--danger);
    }

    .status.completed {
      background: #516070;
    }

    .card-body {
      padding: 20px;
    }

    .event-title {
      min-height: 3.1em;
      margin: 0 0 13px;
      font-size: 1.35rem;
      line-height: 1.15;
      font-weight: 900;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .event-detail-list {
      display: grid;
      gap: 8px;
      margin: 0 0 16px;
      color: #4e535b;
      font-size: 0.94rem;
      line-height: 1.45;
    }

    .detail {
      display: grid;
      grid-template-columns: 78px minmax(0, 1fr);
      gap: 10px;
    }

    .detail-label {
      color: #8a6b28;
      font-size: 0.72rem;
      font-weight: 900;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .description {
      min-height: 4.65em;
      margin: 0;
      color: #5c6068;
      font-size: 0.96rem;
      line-height: 1.55;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .meta-strip {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 12px;
      align-items: center;
      margin: 18px 0 0;
      padding: 14px;
      background: #f1eadc;
      border: 1px solid rgba(20, 20, 20, 0.08);
    }

    .price {
      font-size: 1.05rem;
      font-weight: 900;
      color: var(--ink);
    }

    .capacity {
      color: var(--muted);
      font-size: 0.86rem;
      font-weight: 800;
      white-space: nowrap;
    }

    .card-actions {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1px;
      border-top: 1px solid var(--line);
      background: var(--line);
    }

    .card-actions button {
      border: 0;
      border-radius: 0;
      background: #fffdf7;
      color: var(--ink);
      padding: 14px;
    }

    .card-actions button:hover {
      background: var(--ink);
      color: #fffdf7;
    }

    .card-actions .delete-btn:hover {
      background: var(--danger);
      color: #fff;
    }

    .state {
      display: grid;
      place-items: center;
      min-height: 280px;
      padding: 34px;
      text-align: center;
      border: 1px dashed rgba(20, 20, 20, 0.25);
      background: rgba(255, 253, 247, 0.75);
    }

    .state-title {
      margin: 0;
      font-size: 1.5rem;
      font-weight: 900;
    }

    .state-text {
      max-width: 520px;
      margin: 12px auto 0;
      color: var(--muted);
      line-height: 1.6;
    }

    .toast {
      position: fixed;
      top: 24px;
      right: 24px;
      z-index: 20;
      width: min(360px, calc(100vw - 32px));
      padding: 16px 18px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: var(--radius);
      background: var(--panel-strong);
      color: #fffdf7;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.24);
      font-weight: 800;
      animation: toastIn 240ms ease both;
    }

    .toast.success {
      border-left: 6px solid var(--ok);
    }

    .toast.error {
      border-left: 6px solid var(--danger);
    }

    @keyframes toastIn {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @media (max-width: 980px) {
      .hero {
        grid-template-columns: 1fr;
      }

      .hero-panel {
        border-left: 0;
        border-top: 1px solid rgba(255, 255, 255, 0.12);
      }

      .event-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 680px) {
      .shell {
        width: min(100% - 28px, 1180px);
        padding-top: 14px;
      }

      .hero-copy,
      .panel-top,
      .panel-action {
        padding: 22px;
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }

      .stat,
      .stat:nth-child(2n),
      .stat:nth-last-child(-n + 2) {
        min-height: 96px;
        border-right: 0;
        border-bottom: 1px solid rgba(255, 255, 255, 0.14);
      }

      .stat:last-child {
        border-bottom: 0;
      }

      .section-bar {
        display: grid;
        align-items: start;
      }

      .event-grid {
        grid-template-columns: 1fr;
      }

      .detail {
        grid-template-columns: 1fr;
        gap: 2px;
      }

      .event-title,
      .description {
        min-height: auto;
      }

      .toast {
        top: 14px;
        right: 14px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      *,
      *::before,
      *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        scroll-behavior: auto !important;
        transition-duration: 0.01ms !important;
      }
    }
  `;

  async fetchEvents() {
    this.loading = true;
    this.error = "";

    try {
      const response = await fetch("/api/events");
      if (!response.ok) {
        throw new Error(`Server merespons ${response.status}`);
      }

      const data = await response.json();
      this.events = Array.isArray(data) ? data : [];
    } catch (error) {
      this.error = "Data event belum bisa dimuat. Pastikan server API aktif.";
      this.events = [];
    } finally {
      this.loading = false;
    }
  }

  async deleteEvent(id) {
    const confirmed = window.confirm("Hapus event ini?");
    if (!confirmed) return;

    try {
      const response = await fetch(`/api/events/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(`Server merespons ${response.status}`);
      }

      this.showToast("Event berhasil dihapus.", "success");
      this.fetchEvents();
    } catch (error) {
      this.showToast("Gagal menghapus event.", "error");
    }
  }

  showToast(message, type = "info") {
    window.clearTimeout(this.toastTimer);
    this.toast = { message, type };
    this.toastTimer = window.setTimeout(() => {
      this.toast = null;
    }, 3200);
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "Tanggal belum valid";

    return date.toLocaleDateString("id-ID", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  formatPrice(price) {
    const numericPrice = Number(price) || 0;
    if (numericPrice === 0) return "Gratis";

    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(numericPrice);
  }

  getInitials(title = "Event") {
    return title
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("");
  }

  getStats() {
    const total = this.events.length;
    const published = this.events.filter((event) => event.status === "published").length;
    const capacity = this.events.reduce((sum, event) => sum + (Number(event.capacity) || 0), 0);
    const upcoming = this.events.filter((event) => {
      const date = new Date(event.date);
      return !Number.isNaN(date.getTime()) && date >= new Date();
    }).length;

    return { total, published, upcoming, capacity };
  }

  getStatusLabel(status = "draft") {
    const labels = {
      published: "Published",
      draft: "Draft",
      cancelled: "Cancelled",
      completed: "Completed",
    };

    return labels[status] || status;
  }

  getStatusClass(status = "draft") {
    const normalized = String(status).toLowerCase();
    return ["published", "draft", "cancelled", "completed"].includes(normalized) ? normalized : "draft";
  }

  navigateToAdd() {
    this.navigateTo("/add");
  }

  navigateToEdit(id) {
    this.navigateTo(`/edit/${id}`);
  }

  renderState() {
    if (this.loading) {
      return html`
        <div class="state">
          <div>
            <p class="state-title">Memuat event...</p>
            <p class="state-text">Sedang mengambil data terbaru dari server.</p>
          </div>
        </div>
      `;
    }

    if (this.error) {
      return html`
        <div class="state">
          <div>
            <p class="state-title">Koneksi API belum siap</p>
            <p class="state-text">${this.error}</p>
          </div>
        </div>
      `;
    }

    if (this.events.length === 0) {
      return html`
        <div class="state">
          <div>
            <p class="state-title">Belum ada event</p>
            <p class="state-text">Mulai dengan membuat event pertama untuk mengisi dashboard ini.</p>
          </div>
        </div>
      `;
    }

    return html`
      <div class="event-grid">
        ${this.events.map(
          (event) => html`
            <article class="event-card">
              <div class="media">
                ${event.image_url
                  ? html`<img src="${event.image_url}" alt="${event.title}" class="event-image" />`
                  : html`<div class="image-fallback">${this.getInitials(event.title)}</div>`}
                <span class="status ${this.getStatusClass(event.status || "draft")}">${this.getStatusLabel(event.status)}</span>
              </div>

              <div class="card-body">
                <h3 class="event-title">${event.title}</h3>
                <div class="event-detail-list">
                  <div class="detail">
                    <span class="detail-label">Host</span>
                    <span>${event.organizer}</span>
                  </div>
                  <div class="detail">
                    <span class="detail-label">Waktu</span>
                    <span>${this.formatDate(event.date)}</span>
                  </div>
                  <div class="detail">
                    <span class="detail-label">Lokasi</span>
                    <span>${event.location}</span>
                  </div>
                </div>
                <p class="description">${event.description}</p>
                <div class="meta-strip">
                  <div class="price">${this.formatPrice(event.price)}</div>
                  <div class="capacity">${event.capacity} peserta</div>
                </div>
              </div>

              <div class="card-actions">
                <button class="edit-btn" @click="${() => this.navigateToEdit(event.id)}">Edit</button>
                <button class="delete-btn" @click="${() => this.deleteEvent(event.id)}">Hapus</button>
              </div>
            </article>
          `
        )}
      </div>
    `;
  }

  render() {
    const stats = this.getStats();

    return html`
      <div class="shell">
        <section class="hero" aria-labelledby="page-title">
          <div class="hero-copy">
            <p class="eyebrow">Event Operations</p>
            <h1 id="page-title">Kelola event dengan ritme yang rapi.</h1>
            <p class="lead">
              Dashboard ringan untuk mengatur jadwal, kapasitas, status publikasi, dan detail event dalam
              satu tampilan yang siap dipakai di desktop maupun mobile.
            </p>
          </div>

          <aside class="hero-panel" aria-label="Ringkasan event">
            <div class="panel-top">
              <p class="panel-label">Control Room</p>
              <p class="panel-title">Pantau event aktif tanpa kehilangan konteks.</p>
            </div>
            <div class="stats-grid">
              <div class="stat">
                <span class="stat-value">${stats.total}</span>
                <span class="stat-label">Total event</span>
              </div>
              <div class="stat">
                <span class="stat-value">${stats.published}</span>
                <span class="stat-label">Published</span>
              </div>
              <div class="stat">
                <span class="stat-value">${stats.upcoming}</span>
                <span class="stat-label">Upcoming</span>
              </div>
              <div class="stat">
                <span class="stat-value">${stats.capacity}</span>
                <span class="stat-label">Kapasitas</span>
              </div>
            </div>
            <div class="panel-action">
              <button class="primary-action" @click="${this.navigateToAdd}">Tambah Event</button>
            </div>
          </aside>
        </section>

        <section class="section-bar" aria-label="Daftar event">
          <h2>Daftar Event</h2>
          <span class="section-meta">${stats.total} data tersimpan</span>
        </section>

        ${this.renderState()} ${this.toast ? html`<div class="toast ${this.toast.type}">${this.toast.message}</div>` : ""}
      </div>
    `;
  }
}

customElements.define("event-data", EventData);
