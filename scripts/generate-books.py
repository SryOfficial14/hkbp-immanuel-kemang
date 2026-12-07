import html
import json
import os
from pathlib import Path
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

ROOT = Path(__file__).resolve().parent.parent
CACHE_DIR = ROOT / "buku-cetak" / "_cache"
OUT_DIR = ROOT / "buku-cetak"
COVERS_DIR = OUT_DIR / "covers"
COVERS_DIR.mkdir(parents=True, exist_ok=True)

FILENAME_MAP = {
    "buku-ende": "Buku-Ende-HKBP-Lengkap",
    "buku-nyanyian": "Buku-Nyanyian-HKBP-Lengkap",
    "kidung-jemaat": "Kidung-Jemaat-Lengkap",
    "ende-sekolah-minggu": "Ende-Sekolah-Minggu-HKBP-Lengkap",
}


def find_cover_image(cat_id: str):
    for ext in ("jpg", "jpeg", "png", "webp"):
        p = COVERS_DIR / f"cover-{cat_id}.{ext}"
        if p.exists():
            return p
    return None


def generate_html(data: dict, out_path: Path):
    cat_id = data["id"]
    judul_buku = data["judul"]
    singkatan = data["singkatan"]
    songs = data["songs"]
    cover_path = find_cover_image(cat_id)

    if cover_path:
        rel_cover = f"covers/{cover_path.name}"
        cover_html = f'<img src="{html.escape(rel_cover)}" alt="Cover {html.escape(judul_buku)}" class="cover-img" />'
    else:
        cover_html = f"""
        <div class="cover-placeholder">
          <div class="cover-badge">HKBP IMMANUEL KEMANG</div>
          <h1 class="cover-title">{html.escape(judul_buku)}</h1>
          <p class="cover-subtitle">Kumpulan Lengkap {len(songs)} Lagu ({singkatan} No. 1 &ndash; {songs[-1]['nomorLagu'] if songs else len(songs)})</p>
          <div class="cover-slot-note">
            Slot Cover Buku<br/>
            <small>Simpan gambar cover Anda sebagai <code>buku-cetak/covers/cover-{html.escape(cat_id)}.jpg</code> lalu jalankan ulang generator, atau sisipkan langsung saat cetak.</small>
          </div>
          <p class="cover-footer">Resort Agape Pangkalan Kerinci &bull; Distrik XXII Riau</p>
        </div>
        """

    toc_items = []
    songs_html = []

    for s in songs:
        no = html.escape(str(s["nomorLagu"]))
        jdl = html.escape(str(s["judul"]))
        toc_items.append(
            f'<a href="#lagu-{no}" class="toc-item"><span class="toc-no">{singkatan} {no}</span><span class="toc-title">{jdl}</span></a>'
        )

        meta_parts = []
        if s.get("tonalitas"):
            meta_parts.append(f"Nada: {html.escape(s['tonalitas'])}")
        if s.get("nomorBukuLagu"):
            meta_parts.append(f"BL: {html.escape(s['nomorBukuLagu'])}")
        if s.get("pengarang"):
            meta_parts.append(f"Pengarang: {html.escape(s['pengarang'])}")
        meta_line = (
            f'<p class="song-meta">{" &bull; ".join(meta_parts)}</p>'
            if meta_parts
            else ""
        )

        lirik_blocks = []
        bait_no = 0
        for blok in s.get("lirik", []):
            btype = (blok.get("type") or "verse").lower()
            lines_html = "<br/>".join(html.escape(l) for l in blok.get("lines", []))
            if btype in ("reff", "chorus"):
                lirik_blocks.append(
                    f'<div class="verse reff"><span class="verse-label">Reff:</span><div class="verse-lines">{lines_html}</div></div>'
                )
            else:
                bait_no += 1
                lirik_blocks.append(
                    f'<div class="verse"><span class="verse-no">{bait_no}.</span><div class="verse-lines">{lines_html}</div></div>'
                )

        if not lirik_blocks:
            lirik_blocks.append(
                '<p class="empty-lyric">(Lirik tidak tersedia di server sumber)</p>'
            )

        songs_html.append(
            f"""
            <article id="lagu-{no}" class="song-card">
              <div class="song-header">
                <span class="song-badge">{singkatan} No. {no}</span>
                <h2 class="song-title">{jdl}</h2>
              </div>
              {meta_line}
              <div class="song-body">
                {''.join(lirik_blocks)}
              </div>
            </article>
            """
        )

    doc_html = f"""<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{html.escape(judul_buku)} – HKBP Immanuel Kemang</title>
  <style>
    @page {{
      size: A4;
      margin: 16mm 14mm 18mm 14mm;
    }}
    * {{ box-sizing: border-box; }}
    body {{
      font-family: Georgia, "Times New Roman", serif;
      color: #0f172a;
      background: #ffffff;
      margin: 0;
      padding: 0;
      line-height: 1.48;
      font-size: 10.5pt;
    }}
    .print-bar {{
      position: sticky;
      top: 0;
      z-index: 100;
      background: #061c33;
      color: #fff;
      padding: 10px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 13px;
    }}
    .print-bar button {{
      background: #fbbf24;
      color: #061c33;
      border: none;
      padding: 8px 16px;
      border-radius: 8px;
      font-weight: 700;
      cursor: pointer;
    }}
    @media print {{
      .print-bar {{ display: none !important; }}
    }}
    .cover-page {{
      page-break-after: always;
      min-height: 92vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }}
    .cover-img {{
      max-width: 100%;
      max-height: 92vh;
      object-fit: contain;
      display: block;
      margin: 0 auto;
    }}
    .cover-placeholder {{
      width: 100%;
      max-width: 650px;
      min-height: 82vh;
      border: 3px double #061c33;
      border-radius: 16px;
      padding: 48px 36px;
      text-align: center;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);
    }}
    .cover-badge {{
      font-family: system-ui, sans-serif;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 2px;
      color: #b45309;
    }}
    .cover-title {{
      font-size: 34pt;
      color: #061c33;
      margin: 24px 0 8px;
    }}
    .cover-subtitle {{
      font-size: 13pt;
      color: #475569;
      margin: 0;
    }}
    .cover-slot-note {{
      margin: 36px auto;
      padding: 20px;
      border: 2px dashed #94a3b8;
      border-radius: 12px;
      color: #475569;
      font-family: system-ui, sans-serif;
      font-size: 12px;
      max-width: 440px;
    }}
    .cover-footer {{
      font-family: system-ui, sans-serif;
      font-size: 11px;
      color: #64748b;
    }}
    .toc-page {{
      page-break-after: always;
      max-width: 900px;
      margin: 0 auto;
      padding: 24px;
    }}
    .toc-heading {{
      font-size: 20pt;
      color: #061c33;
      border-bottom: 2px solid #061c33;
      padding-bottom: 8px;
      margin-bottom: 16px;
    }}
    .toc-grid {{
      column-count: 2;
      column-gap: 24px;
      font-family: system-ui, sans-serif;
      font-size: 8.5pt;
    }}
    .toc-item {{
      display: flex;
      gap: 6px;
      text-decoration: none;
      color: #1e293b;
      padding: 2px 0;
      break-inside: avoid;
    }}
    .toc-no {{
      font-weight: 700;
      color: #061c33;
      min-width: 58px;
    }}
    .songs-container {{
      max-width: 900px;
      margin: 0 auto;
      padding: 16px 24px;
      column-count: 2;
      column-gap: 26px;
    }}
    @media (max-width: 720px) {{
      .toc-grid, .songs-container {{ column-count: 1; }}
    }}
    .song-card {{
      break-inside: avoid;
      margin-bottom: 18px;
      padding-bottom: 12px;
      border-bottom: 1px solid #e2e8f0;
    }}
    .song-header {{
      margin-bottom: 4px;
    }}
    .song-badge {{
      display: inline-block;
      font-family: system-ui, sans-serif;
      font-size: 8pt;
      font-weight: 800;
      background: #061c33;
      color: #fbbf24;
      padding: 1px 7px;
      border-radius: 4px;
      margin-bottom: 3px;
    }}
    .song-title {{
      font-size: 11.5pt;
      font-weight: 700;
      color: #061c33;
      margin: 2px 0 0;
    }}
    .song-meta {{
      font-family: system-ui, sans-serif;
      font-size: 8pt;
      color: #64748b;
      margin: 2px 0 6px;
    }}
    .verse {{
      display: flex;
      gap: 6px;
      margin-bottom: 6px;
    }}
    .verse-no, .verse-label {{
      font-weight: 700;
      color: #334155;
      min-width: 18px;
    }}
    .verse.reff {{
      padding-left: 10px;
      border-left: 2px solid #cbd5e1;
      font-style: italic;
    }}
    .verse.reff .verse-label {{
      min-width: 34px;
    }}
    .empty-lyric {{
      font-size: 9pt;
      color: #94a3b8;
      font-style: italic;
    }}
  </style>
</head>
<body>
  <div class="print-bar">
    <span><strong>{html.escape(judul_buku)}</strong> &mdash; {len(songs)} Lagu (Siap Cetak / Save as PDF)</span>
    <button onclick="window.print()">Cetak / Simpan PDF</button>
  </div>

  <section class="cover-page">
    {cover_html}
  </section>

  <section class="toc-page">
    <h2 class="toc-heading">Daftar Isi &mdash; {html.escape(judul_buku)}</h2>
    <div class="toc-grid">
      {''.join(toc_items)}
    </div>
  </section>

  <main class="songs-container">
    {''.join(songs_html)}
  </main>
</body>
</html>
"""
    out_path.write_text(doc_html, encoding="utf-8")


def generate_docx(data: dict, out_path: Path):
    cat_id = data["id"]
    judul_buku = data["judul"]
    singkatan = data["singkatan"]
    songs = data["songs"]
    cover_path = find_cover_image(cat_id)

    doc = Document()

    # Page margins
    for section in doc.sections:
        section.top_margin = Inches(0.75)
        section.bottom_margin = Inches(0.75)
        section.left_margin = Inches(0.75)
        section.right_margin = Inches(0.75)

    normal_style = doc.styles["Normal"]
    normal_style.font.name = "Georgia"
    normal_style.font.size = Pt(10.5)

    # --- COVER PAGE ---
    if cover_path:
        p_img = doc.add_paragraph()
        p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run_img = p_img.add_run()
        run_img.add_picture(str(cover_path), width=Inches(6.2))
    else:
        p_org = doc.add_paragraph()
        p_org.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r_org = p_org.add_run("HKBP IMMANUEL KEMANG\nResort Agape Pangkalan Kerinci • Distrik XXII Riau")
        r_org.bold = True
        r_org.font.size = Pt(11)
        r_org.font.color.rgb = RGBColor(0xB4, 0x53, 0x09)

        doc.add_paragraph("\n\n")
        p_title = doc.add_paragraph()
        p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r_title = p_title.add_run(judul_buku)
        r_title.bold = True
        r_title.font.size = Pt(28)
        r_title.font.color.rgb = RGBColor(0x06, 0x1C, 0x33)

        p_sub = doc.add_paragraph()
        p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r_sub = p_sub.add_run(
            f"Kumpulan Lengkap {len(songs)} Lagu ({singkatan} No. 1 – {songs[-1]['nomorLagu'] if songs else len(songs)})"
        )
        r_sub.font.size = Pt(13)

        doc.add_paragraph("\n\n")
        p_slot = doc.add_paragraph()
        p_slot.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r_slot = p_slot.add_run(
            "[ TEMPAT GAMBAR COVER BUKU ]\n(Sisipkan gambar cover di halaman ini atau kirim gambar cover untuk digenerate otomatis)"
        )
        r_slot.italic = True
        r_slot.font.size = Pt(10)
        r_slot.font.color.rgb = RGBColor(0x64, 0x74, 0x8B)

    doc.add_page_break()

    # --- DAFTAR ISI ---
    h_toc = doc.add_heading(f"Daftar Isi – {judul_buku}", level=1)
    for s in songs:
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(1.5)
        r_no = p.add_run(f"{singkatan} No. {s['nomorLagu']}  ")
        r_no.bold = True
        r_no.font.size = Pt(9.5)
        r_j = p.add_run(s["judul"])
        r_j.font.size = Pt(9.5)

    doc.add_page_break()

    # --- ISI LAGU ---
    for s in songs:
        p_head = doc.add_paragraph()
        p_head.paragraph_format.space_before = Pt(10)
        p_head.paragraph_format.space_after = Pt(2)
        p_head.paragraph_format.keep_with_next = True

        r_badge = p_head.add_run(f"{singkatan} No. {s['nomorLagu']} — ")
        r_badge.bold = True
        r_badge.font.size = Pt(11.5)
        r_badge.font.color.rgb = RGBColor(0x06, 0x1C, 0x33)

        r_judul = p_head.add_run(s["judul"])
        r_judul.bold = True
        r_judul.font.size = Pt(11.5)
        r_judul.font.color.rgb = RGBColor(0x06, 0x1C, 0x33)

        meta_parts = []
        if s.get("tonalitas"):
            meta_parts.append(f"Nada: {s['tonalitas']}")
        if s.get("nomorBukuLagu"):
            meta_parts.append(f"BL: {s['nomorBukuLagu']}")
        if s.get("pengarang"):
            meta_parts.append(f"Pengarang: {s['pengarang']}")
        if meta_parts:
            p_meta = doc.add_paragraph()
            p_meta.paragraph_format.space_before = Pt(0)
            p_meta.paragraph_format.space_after = Pt(4)
            p_meta.paragraph_format.keep_with_next = True
            r_meta = p_meta.add_run(" • ".join(meta_parts))
            r_meta.italic = True
            r_meta.font.size = Pt(8.5)
            r_meta.font.color.rgb = RGBColor(0x64, 0x74, 0x8B)

        bait_no = 0
        for blok in s.get("lirik", []):
            btype = (blok.get("type") or "verse").lower()
            lines_text = "\n".join(blok.get("lines", []))
            p_v = doc.add_paragraph()
            p_v.paragraph_format.space_before = Pt(0)
            p_v.paragraph_format.space_after = Pt(4)
            p_v.paragraph_format.keep_together = True

            if btype in ("reff", "chorus"):
                p_v.paragraph_format.left_indent = Inches(0.25)
                r_lbl = p_v.add_run("Reff:\n")
                r_lbl.bold = True
                r_lbl.italic = True
                r_txt = p_v.add_run(lines_text)
                r_txt.italic = True
            else:
                bait_no += 1
                r_lbl = p_v.add_run(f"{bait_no}. ")
                r_lbl.bold = True
                p_v.add_run(lines_text)

    doc.save(str(out_path))


def main():
    json_files = sorted(CACHE_DIR.glob("*.json"))
    if not json_files:
        print("Tidak ada file JSON di buku-cetak/_cache/. Jalankan fetch-songs-to-json.mjs dulu.")
        return

    for jf in json_files:
        data = json.loads(jf.read_text(encoding="utf-8"))
        base_name = FILENAME_MAP.get(data["id"], data["id"])
        html_out = OUT_DIR / f"{base_name}.html"
        docx_out = OUT_DIR / f"{base_name}.docx"

        print(f"Membuat buku {data['judul']} ({len(data['songs'])} lagu)...")
        generate_html(data, html_out)
        generate_docx(data, docx_out)
        print(f"  -> {html_out.name}")
        print(f"  -> {docx_out.name}")

    print("Semua buku HTML & DOCX selesai dibuat di folder buku-cetak/!")


if __name__ == "__main__":
    main()
