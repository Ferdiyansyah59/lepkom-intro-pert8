import { LitElement, html, css } from "/lit-core.min.js";

class EventForm extends LitElement {
  static properties = {
    event: { type: Object },
    eventId: { type: String },
    isEdit: { type: Boolean },
    loading: { type: Boolean },
    saving: { type: Boolean },
    submitError: { type: String },
  };

  constructor() {
    super();
    this.event = {
      title: "",
      organizer: "",
      description: "",
      date: "",
      location: "",
      price: 0,
      capacity: 1,
      image_url: "",
      status: "draft",
    };
    this.eventId = "";
    this.isEdit = false;
    this.loading = false;
    this.saving = false;
    this.submitError = "";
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
      --shadow: 0 24px 70px rgba(17, 19, 21, 0.12);
      --radius: 8px;
      display: block;
      min-height: 100vh;
      color: var(--ink);
      font-family: Roboto, "Segoe UI", system-ui, -apple-system, sans-serif;
      background:
        radial-gradient(circle at 88% 0%, rgba(24, 199, 185, 0.16), transparent 28rem),
        radial-gradient(circle at 8% 100%, rgba(217, 76, 61, 0.12), transparent 24rem),
        repeating-linear-gradient(135deg, rgba(20, 20, 20, 0.04) 0 1px, transparent 1px 14px),
        var(--bg);
      box-sizing: border-box;
    }

    * {
      box-sizing: border-box;
    }

    .shell {
      width: min(1080px, calc(100% - 40px));
      margin: 0 auto;
      padding: 28px 0 54px;
    }

    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 20px;
    }

    .back-btn {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      min-height: 44px;
      padding: 10px 14px;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: rgba(255, 253, 247, 0.8);
      color: var(--ink);
      cursor: pointer;
      font: inherit;
      font-weight: 900;
      transition:
        transform 180ms ease,
        background 180ms ease,
        border-color 180ms ease;
    }

    .back-btn:hover {
      transform: translateX(-2px);
      border-color: rgba(20, 20, 20, 0.3);
      background: #fffdf7;
    }

    .mode-tag {
      padding: 9px 11px;
      border-radius: 999px;
      background: var(--panel-strong);
      color: #fffdf7;
      font-size: 0.75rem;
      font-weight: 900;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }

    .layout {
      display: grid;
      grid-template-columns: minmax(0, 0.82fr) minmax(360px, 1.18fr);
      border: 1px solid var(--line);
      background: rgba(255, 253, 247, 0.78);
      box-shadow: var(--shadow);
      overflow: hidden;
    }

    .intro {
      position: relative;
      min-height: 100%;
      padding: clamp(26px, 5vw, 54px);
      background: var(--panel-strong);
      color: #fffdf7;
      overflow: hidden;
    }

    .intro::before {
      content: "";
      position: absolute;
      inset: 0;
      background:
        radial-gradient(circle at 20% 20%, rgba(24, 199, 185, 0.3), transparent 17rem),
        repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0 1px, transparent 1px 12px);
      pointer-events: none;
    }

    .intro-content {
      position: relative;
      display: flex;
      flex-direction: column;
      min-height: 100%;
    }

    .eyebrow {
      width: fit-content;
      margin: 0 0 20px;
      padding: 7px 10px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: var(--accent);
      font-size: 0.72rem;
      font-weight: 900;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }

    h1 {
      margin: 0;
      font-size: clamp(2.35rem, 5vw, 4.9rem);
      line-height: 0.94;
      letter-spacing: 0;
      text-transform: uppercase;
    }

    .lead {
      max-width: 440px;
      margin: 22px 0 0;
      color: rgba(255, 255, 255, 0.72);
      font-size: 1rem;
      line-height: 1.7;
    }

    .preview {
      margin-top: auto;
      padding-top: 34px;
    }

    .preview-frame {
      overflow: hidden;
      aspect-ratio: 16 / 10;
      border: 1px solid rgba(255, 255, 255, 0.16);
      background:
        linear-gradient(135deg, rgba(24, 199, 185, 0.4), transparent 50%),
        repeating-linear-gradient(135deg, #202426 0 1px, #151819 1px 12px);
    }

    .preview-frame img {
      width: 100%;
      height: 100%;
      display: block;
      object-fit: cover;
    }

    .preview-empty {
      width: 100%;
      height: 100%;
      display: grid;
      place-items: center;
      color: rgba(255, 255, 255, 0.78);
      font-size: 0.86rem;
      font-weight: 900;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }

    .form-panel {
      padding: clamp(24px, 4vw, 42px);
      background: rgba(255, 253, 247, 0.9);
    }

    form {
      display: grid;
      gap: 22px;
    }

    .form-section {
      padding: 0 0 22px;
      border-bottom: 1px solid var(--line);
    }

    .form-section:last-of-type {
      border-bottom: 0;
    }

    .section-title {
      margin: 0 0 16px;
      color: #8a6b28;
      font-size: 0.75rem;
      font-weight: 900;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }

    .field {
      display: grid;
      gap: 8px;
    }

    .field.full {
      grid-column: 1 / -1;
    }

    label {
      color: #30343a;
      font-size: 0.9rem;
      font-weight: 900;
    }

    input,
    textarea,
    select {
      width: 100%;
      min-height: 46px;
      border: 1px solid rgba(20, 20, 20, 0.18);
      border-radius: var(--radius);
      background: #fffdf7;
      color: var(--ink);
      font: inherit;
      font-size: 0.98rem;
      padding: 12px 13px;
      transition:
        border-color 180ms ease,
        box-shadow 180ms ease,
        background 180ms ease;
    }

    textarea {
      min-height: 130px;
      resize: vertical;
      line-height: 1.55;
    }

    input::placeholder,
    textarea::placeholder {
      color: #989ba2;
    }

    input:focus,
    textarea:focus,
    select:focus {
      outline: none;
      border-color: var(--accent-dark);
      box-shadow: 0 0 0 4px rgba(24, 199, 185, 0.16);
      background: #ffffff;
    }

    .error-banner,
    .loading-banner {
      padding: 14px 16px;
      border-radius: var(--radius);
      font-weight: 800;
      line-height: 1.45;
    }

    .error-banner {
      border: 1px solid rgba(217, 76, 61, 0.28);
      background: rgba(217, 76, 61, 0.1);
      color: #8c261d;
    }

    .loading-banner {
      border: 1px solid rgba(24, 199, 185, 0.28);
      background: rgba(24, 199, 185, 0.1);
      color: #0a5e58;
    }

    .actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      padding-top: 4px;
    }

    .secondary-btn,
    .submit-btn {
      min-height: 48px;
      border-radius: var(--radius);
      cursor: pointer;
      font: inherit;
      font-weight: 900;
      padding: 13px 18px;
      transition:
        transform 180ms ease,
        box-shadow 180ms ease,
        background 180ms ease,
        border-color 180ms ease;
    }

    .secondary-btn {
      border: 1px solid var(--line);
      background: transparent;
      color: var(--ink);
    }

    .submit-btn {
      border: 1px solid var(--accent);
      background: var(--accent);
      color: #07100f;
      box-shadow: 0 16px 35px rgba(24, 199, 185, 0.22);
    }

    .secondary-btn:hover,
    .submit-btn:hover {
      transform: translateY(-2px);
    }

    .secondary-btn:hover {
      border-color: rgba(20, 20, 20, 0.32);
      background: #fffdf7;
    }

    .submit-btn:hover {
      background: #24dfd0;
      box-shadow: 0 20px 44px rgba(24, 199, 185, 0.3);
    }

    .submit-btn[disabled] {
      cursor: wait;
      opacity: 0.72;
      transform: none;
      box-shadow: none;
    }

    @media (max-width: 900px) {
      .layout {
        grid-template-columns: 1fr;
      }

      .intro {
        min-height: auto;
      }

      .preview {
        margin-top: 28px;
        padding-top: 0;
      }
    }

    @media (max-width: 640px) {
      .shell {
        width: min(100% - 28px, 1080px);
        padding-top: 14px;
      }

      .topbar {
        align-items: stretch;
        flex-direction: column-reverse;
      }

      .mode-tag {
        width: fit-content;
      }

      .grid {
        grid-template-columns: 1fr;
      }

      .actions {
        display: grid;
      }

      .secondary-btn,
      .submit-btn {
        width: 100%;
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

  async firstUpdated() {
    const eventId = this.eventId || this.getIdFromUrl();
    if (!eventId) return;

    this.eventId = eventId;
    this.isEdit = true;
    this.loading = true;
    this.submitError = "";

    try {
      const response = await fetch(`/api/events/${eventId}`);
      if (!response.ok) {
        throw new Error(`Server merespons ${response.status}`);
      }

      const event = await response.json();
      this.event = {
        ...event,
        image_url: event.image_url || "",
        date: this.toDateTimeLocal(event.date),
      };
    } catch (error) {
      this.submitError = "Data event tidak bisa dimuat. Pastikan API aktif dan ID event valid.";
    } finally {
      this.loading = false;
    }
  }

  getIdFromUrl() {
    const segments = window.location.pathname.split("/");
    return segments[2] || "";
  }

  toDateTimeLocal(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";

    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
  }

  validateEvent() {
    const labels = {
      title: "Judul Event",
      organizer: "Penyelenggara",
      description: "Deskripsi",
      date: "Tanggal & Waktu",
      location: "Lokasi",
    };

    const missingFields = Object.keys(labels).filter((field) => {
      const value = this.event[field];
      return !value || value.toString().trim() === "";
    });

    if (missingFields.length > 0) {
      return `Mohon lengkapi: ${missingFields.map((field) => labels[field]).join(", ")}.`;
    }

    return "";
  }

  async handleSubmit(e) {
    e.preventDefault();
    this.submitError = this.validateEvent();
    if (this.submitError) return;

    this.saving = true;

    const eventData = {
      ...this.event,
      title: this.event.title.trim(),
      organizer: this.event.organizer.trim(),
      description: this.event.description.trim(),
      location: this.event.location.trim(),
      image_url: (this.event.image_url || "").trim(),
      price: parseFloat(this.event.price) || 0,
      capacity: parseInt(this.event.capacity) || 1,
      date: new Date(this.event.date).toISOString(),
    };

    const method = this.isEdit ? "PUT" : "POST";
    const endpoint = this.isEdit ? `/api/events/${this.event.id || this.eventId}` : "/api/events";

    try {
      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(eventData),
      });

      if (!response.ok) {
        let message = "Event gagal disimpan.";
        try {
          const errorData = await response.json();
          message = errorData.error || message;
        } catch (error) {
          message = `Server merespons ${response.status}.`;
        }
        throw new Error(message);
      }

      this.goHome();
    } catch (error) {
      this.submitError = error.message;
    } finally {
      this.saving = false;
    }
  }

  handleInput(e) {
    const { name, value, type } = e.target;
    let processedValue = value;

    if (type === "number") {
      processedValue = name === "price" ? parseFloat(value) || 0 : parseInt(value) || 0;
    }

    this.event = {
      ...this.event,
      [name]: processedValue,
    };
  }

  goHome() {
    window.history.pushState({}, "", "/");
    window.dispatchEvent(new Event("popstate"));
  }

  renderPreview() {
    if (this.event.image_url) {
      return html`<img src="${this.event.image_url}" alt="Preview gambar event" />`;
    }

    return html`<div class="preview-empty">Image Preview</div>`;
  }

  render() {
    return html`
      <div class="shell">
        <div class="topbar">
          <button class="back-btn" type="button" @click="${this.goHome}">Kembali</button>
          <span class="mode-tag">${this.isEdit ? "Edit Mode" : "Create Mode"}</span>
        </div>

        <main class="layout">
          <section class="intro" aria-labelledby="form-title">
            <div class="intro-content">
              <p class="eyebrow">Event Builder</p>
              <h1 id="form-title">${this.isEdit ? "Update detail event." : "Rancang event baru."}</h1>
              <p class="lead">
                Isi informasi inti, atur kapasitas, tentukan status, lalu simpan. Struktur form dibuat ringkas
                supaya tetap nyaman dipakai dari layar besar sampai mobile.
              </p>

              <div class="preview">
                <div class="preview-frame">${this.renderPreview()}</div>
              </div>
            </div>
          </section>

          <section class="form-panel" aria-label="Form event">
            <form @submit="${this.handleSubmit}">
              ${this.loading ? html`<div class="loading-banner">Memuat data event...</div>` : ""}
              ${this.submitError ? html`<div class="error-banner">${this.submitError}</div>` : ""}

              <div class="form-section">
                <p class="section-title">Informasi Utama</p>
                <div class="grid">
                  <div class="field">
                    <label for="title">Judul Event</label>
                    <input
                      type="text"
                      name="title"
                      id="title"
                      placeholder="Contoh: Tech Meetup Jakarta"
                      .value="${this.event.title}"
                      @input="${this.handleInput}"
                      required
                    />
                  </div>

                  <div class="field">
                    <label for="organizer">Penyelenggara</label>
                    <input
                      type="text"
                      name="organizer"
                      id="organizer"
                      placeholder="Nama host atau komunitas"
                      .value="${this.event.organizer}"
                      @input="${this.handleInput}"
                      required
                    />
                  </div>

                  <div class="field full">
                    <label for="description">Deskripsi</label>
                    <textarea
                      name="description"
                      id="description"
                      placeholder="Tuliskan ringkasan event, agenda, atau benefit peserta"
                      .value="${this.event.description}"
                      @input="${this.handleInput}"
                      required
                    ></textarea>
                  </div>
                </div>
              </div>

              <div class="form-section">
                <p class="section-title">Jadwal & Venue</p>
                <div class="grid">
                  <div class="field">
                    <label for="date">Tanggal & Waktu</label>
                    <input
                      type="datetime-local"
                      name="date"
                      id="date"
                      .value="${this.event.date}"
                      @input="${this.handleInput}"
                      required
                    />
                  </div>

                  <div class="field">
                    <label for="location">Lokasi</label>
                    <input
                      type="text"
                      name="location"
                      id="location"
                      placeholder="Venue, kota, atau platform online"
                      .value="${this.event.location}"
                      @input="${this.handleInput}"
                      required
                    />
                  </div>
                </div>
              </div>

              <div class="form-section">
                <p class="section-title">Publikasi</p>
                <div class="grid">
                  <div class="field">
                    <label for="price">Harga (IDR)</label>
                    <input
                      type="number"
                      name="price"
                      id="price"
                      placeholder="0 untuk gratis"
                      .value="${this.event.price}"
                      step="1000"
                      min="0"
                      @input="${this.handleInput}"
                      required
                    />
                  </div>

                  <div class="field">
                    <label for="capacity">Kapasitas</label>
                    <input
                      type="number"
                      name="capacity"
                      id="capacity"
                      placeholder="Jumlah peserta"
                      .value="${this.event.capacity}"
                      min="1"
                      @input="${this.handleInput}"
                      required
                    />
                  </div>

                  <div class="field">
                    <label for="image_url">URL Gambar</label>
                    <input
                      type="url"
                      name="image_url"
                      id="image_url"
                      placeholder="https://example.com/event.jpg"
                      .value="${this.event.image_url}"
                      @input="${this.handleInput}"
                    />
                  </div>

                  <div class="field">
                    <label for="status">Status</label>
                    <select name="status" id="status" .value="${this.event.status}" @change="${this.handleInput}" required>
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
              </div>

              <div class="actions">
                <button class="secondary-btn" type="button" @click="${this.goHome}">Batal</button>
                <button class="submit-btn" type="submit" ?disabled="${this.saving || this.loading}">
                  ${this.saving ? "Menyimpan..." : this.isEdit ? "Update Event" : "Tambah Event"}
                </button>
              </div>
            </form>
          </section>
        </main>
      </div>
    `;
  }
}

customElements.define("event-form", EventForm);
