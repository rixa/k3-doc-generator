/* ===== K3 Document Generator — app.js =====
   Vanilla JS, no dependencies. Works offline by opening index.html. */

"use strict";

var LS_KEY = "k3-doc-generator-data";

/* ---------- Risk helpers ---------- */
function riskInfo(score) {
  if (score >= 17) return { label: "Ekstrem", cls: "risk-ext" };
  if (score >= 10) return { label: "Tinggi", cls: "risk-high" };
  if (score >= 5)  return { label: "Sedang", cls: "risk-med" };
  return { label: "Rendah", cls: "risk-low" };
}

function scoreSelect(value) {
  var sel = document.createElement("select");
  for (var i = 1; i <= 5; i++) {
    var opt = document.createElement("option");
    opt.value = i;
    opt.textContent = i;
    sel.appendChild(opt);
  }
  sel.value = value || 1;
  return sel;
}

function textInput(value, placeholder) {
  var inp = document.createElement("input");
  inp.type = "text";
  inp.value = value || "";
  if (placeholder) inp.placeholder = placeholder;
  return inp;
}

function textArea(value, placeholder) {
  var ta = document.createElement("textarea");
  ta.value = value || "";
  if (placeholder) ta.placeholder = placeholder;
  return ta;
}

function delButton() {
  var b = document.createElement("button");
  b.type = "button";
  b.className = "btn-del";
  b.title = "Hapus baris";
  b.textContent = "✕";
  b.onclick = function () {
    var tr = b.closest("tr");
    var tbody = tr.parentNode;
    tr.remove();
    renumber(tbody);
  };
  return b;
}

function renumber(tbody) {
  var rows = tbody.querySelectorAll("tr");
  rows.forEach(function (tr, i) {
    var cell = tr.querySelector(".col-no");
    if (cell) cell.textContent = i + 1;
  });
}

/* ---------- HIRADC ---------- */
function addHiradcRow(data) {
  data = data || {};
  var tbody = document.getElementById("hiradc-body");
  var tr = document.createElement("tr");

  var tdNo = document.createElement("td");
  tdNo.className = "col-no";
  tr.appendChild(tdNo);

  var fields = [
    { el: textArea(data.aktivitas, "Aktivitas / pekerjaan") },
    { el: textArea(data.bahaya, "Bahaya") },
    { el: textArea(data.risiko, "Risiko / dampak") },
    { el: scoreSelect(data.l), cls: "col-num ls" },
    { el: scoreSelect(data.s), cls: "col-num ls" },
    { risk: true },
    { el: textArea(data.pengendalian, "Pengendalian") },
    { el: scoreSelect(data.ls), cls: "col-num lsr" },
    { el: scoreSelect(data.ss), cls: "col-num lsr" },
    { risk: true },
    { el: textInput(data.pic, "PIC") }
  ];

  fields.forEach(function (f) {
    var td = document.createElement("td");
    if (f.risk) {
      td.className = "risk-cell";
      td.textContent = "—";
    } else {
      if (f.cls) td.className = f.cls;
      td.appendChild(f.el);
    }
    tr.appendChild(td);
  });

  var tdAct = document.createElement("td");
  tdAct.className = "col-act no-print";
  tdAct.appendChild(delButton());
  tr.appendChild(tdAct);

  tbody.appendChild(tr);
  renumber(tbody);
  calcHiradcRow(tr);
}

function calcHiradcRow(tr) {
  var cells = tr.children;
  // 0=No, 1=Aktivitas, 2=Bahaya, 3=Risiko, 4=L, 5=S, 6=Tingkat Risiko,
  // 7=Pengendalian, 8=L Sisa, 9=S Sisa, 10=Risiko Sisa, 11=PIC, 12=aksi
  var l = parseInt(cells[4].querySelector("select").value, 10);
  var s = parseInt(cells[5].querySelector("select").value, 10);
  var ls = parseInt(cells[8].querySelector("select").value, 10);
  var ss = parseInt(cells[9].querySelector("select").value, 10);

  var r1 = riskInfo(l * s);
  cells[6].className = "risk-cell " + r1.cls;
  cells[6].textContent = (l * s) + " (" + r1.label + ")";

  var r2 = riskInfo(ls * ss);
  cells[10].className = "risk-cell " + r2.cls;
  cells[10].textContent = (ls * ss) + " (" + r2.label + ")";
}

document.getElementById("hiradc-body").addEventListener("change", function (e) {
  if (e.target.tagName === "SELECT") calcHiradcRow(e.target.closest("tr"));
});

/* ---------- JSA ---------- */
function addJsaRow(data) {
  data = data || {};
  var tbody = document.getElementById("jsa-body");
  var tr = document.createElement("tr");

  var tdNo = document.createElement("td");
  tdNo.className = "col-no";
  tr.appendChild(tdNo);

  [textArea(data.langkah, "Langkah kerja"),
   textArea(data.bahaya, "Bahaya potensial"),
   textArea(data.pengendalian, "Tindakan pengendalian"),
   textArea(data.apd, "APD yang digunakan")
  ].forEach(function (el) {
    var td = document.createElement("td");
    td.appendChild(el);
    tr.appendChild(td);
  });

  var tdAct = document.createElement("td");
  tdAct.className = "col-act no-print";
  tdAct.appendChild(delButton());
  tr.appendChild(tdAct);

  tbody.appendChild(tr);
  renumber(tbody);
}

/* ---------- Permit checklist (editable) ---------- */
var DEFAULT_CHECKLIST_ITEMS = [
  "Area kerja sudah diamankan dan diberi tanda/barikade",
  "LOTO (Lock Out Tag Out) diterapkan pada sumber energi",
  "APD lengkap dan digunakan sesuai pekerjaan",
  "Alat kerja sudah diperiksa dan layak pakai",
  "Sudah dilakukan toolbox meeting / safety briefing",
  "JSA / HIRADC sudah dibuat dan dipahami pelaksana",
  "Alat pemadam api ringan (APAR) tersedia di lokasi",
  "Pekerja dalam kondisi sehat dan fit to work",
  "Komunikasi dengan pengawas / control room terjalin",
  "Area kerja bebas dari bahan mudah terbakar (khusus hot work)",
  "Jalur evakuasi dan titik kumpul diketahui",
  "Peralatan darurat / P3K tersedia"
];

/* Standard 12 items as {text, checked} objects; checkedFlags optional. */
function defaultChecklist(checkedFlags) {
  return DEFAULT_CHECKLIST_ITEMS.map(function (text, i) {
    return { text: text, checked: !!(checkedFlags && checkedFlags[i]) };
  });
}

/* Accept current format ([{text, checked}]) and legacy format ([boolean...]). */
function normalizeChecklist(items) {
  if (!items) return defaultChecklist();
  if (items.length && typeof items[0] === "boolean") return defaultChecklist(items);
  return items.map(function (it) {
    return { text: (it && it.text) || "", checked: !!(it && it.checked) };
  });
}

function addChecklistItem(data, focus) {
  data = data || {};
  var ul = document.getElementById("permit-checklist");
  var li = document.createElement("li");

  var cb = document.createElement("input");
  cb.type = "checkbox";
  cb.checked = !!data.checked;

  /* Print-only ☑/☐ mark, kept in sync with the checkbox. */
  var mark = document.createElement("span");
  mark.className = "check-mark";
  mark.textContent = cb.checked ? "☑" : "☐";
  cb.addEventListener("change", function () {
    mark.textContent = cb.checked ? "☑" : "☐";
  });

  var txt = document.createElement("input");
  txt.type = "text";
  txt.className = "check-text";
  txt.value = data.text || "";
  txt.placeholder = "Tulis item checklist…";

  var del = document.createElement("button");
  del.type = "button";
  del.className = "btn-del no-print";
  del.title = "Hapus item";
  del.textContent = "✕";
  del.onclick = function () { li.remove(); };

  li.appendChild(cb);
  li.appendChild(mark);
  li.appendChild(txt);
  li.appendChild(del);
  ul.appendChild(li);
  if (focus) txt.focus();
}

function buildChecklist(items) {
  var ul = document.getElementById("permit-checklist");
  ul.innerHTML = "";
  normalizeChecklist(items).forEach(function (it) { addChecklistItem(it); });
}

function collectChecklist() {
  var out = [];
  document.querySelectorAll("#permit-checklist li").forEach(function (li) {
    out.push({
      text: li.querySelector(".check-text").value,
      checked: li.querySelector("input[type=checkbox]").checked
    });
  });
  return out;
}

/* ---------- Risk matrix ---------- */
function buildMatrix() {
  var table = document.getElementById("risk-matrix");
  var html = "<tr><th>S \\ L</th>";
  for (var l = 1; l <= 5; l++) html += "<th>" + l + "</th>";
  html += "</tr>";
  for (var s = 5; s >= 1; s--) {
    html += "<tr><th>" + s + "</th>";
    for (var l2 = 1; l2 <= 5; l2++) {
      var score = s * l2;
      html += '<td class="' + riskInfo(score).cls + '">' + score + "</td>";
    }
    html += "</tr>";
  }
  table.innerHTML = html;
}

/* ---------- Tabs ---------- */
document.querySelectorAll(".tab-btn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    document.querySelectorAll(".tab-btn").forEach(function (b) { b.classList.remove("active"); });
    document.querySelectorAll(".doc").forEach(function (d) { d.classList.remove("active"); });
    btn.classList.add("active");
    document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
  });
});

/* ---------- Collect / apply data ---------- */
function collectData() {
  var data = { meta: {}, hiradc: [], jsa: [], checklist: [] };

  ["h-perusahaan","h-departemen","h-tanggal","h-disusun","h-disetujui",
   "h-role-disusun","h-role-disetujui",
   "j-pekerjaan","j-lokasi","j-tanggal","j-tim","j-pengawas",
   "j-role-pengawas","j-role-tim",
   "p-jenis","p-lokasi","p-mulai","p-selesai","p-pelaksana","p-pengawas",
   "p-deskripsi","p-sign-pemohon","p-sign-pengawas","p-sign-pemberi",
   "p-role-pemohon","p-role-pengawas","p-role-pemberi"
  ].forEach(function (id) {
    data.meta[id] = document.getElementById(id).value;
  });

  document.querySelectorAll("#hiradc-body tr").forEach(function (tr) {
    var c = tr.children;
    data.hiradc.push({
      aktivitas: c[1].querySelector("textarea").value,
      bahaya: c[2].querySelector("textarea").value,
      risiko: c[3].querySelector("textarea").value,
      l: c[4].querySelector("select").value,
      s: c[5].querySelector("select").value,
      pengendalian: c[7].querySelector("textarea").value,
      ls: c[8].querySelector("select").value,
      ss: c[9].querySelector("select").value,
      pic: c[11].querySelector("input").value
    });
  });

  document.querySelectorAll("#jsa-body tr").forEach(function (tr) {
    var c = tr.children;
    data.jsa.push({
      langkah: c[1].querySelector("textarea").value,
      bahaya: c[2].querySelector("textarea").value,
      pengendalian: c[3].querySelector("textarea").value,
      apd: c[4].querySelector("textarea").value
    });
  });

  data.checklist = collectChecklist();

  return data;
}

/* Default signature role labels (used when saved data predates them). */
var ROLE_DEFAULTS = {
  "h-role-disusun": "Disusun Oleh",
  "h-role-disetujui": "Disetujui Oleh",
  "j-role-pengawas": "Pengawas Lapangan",
  "j-role-tim": "Perwakilan Tim Pelaksana",
  "p-role-pemohon": "Pemohon",
  "p-role-pengawas": "Pengawas",
  "p-role-pemberi": "Pemberi Izin"
};

function applyData(data) {
  if (!data) return;
  Object.keys(data.meta || {}).forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.value = data.meta[id];
  });
  Object.keys(ROLE_DEFAULTS).forEach(function (id) {
    var el = document.getElementById(id);
    if (el && !(data.meta && data.meta[id])) el.value = ROLE_DEFAULTS[id];
  });
  document.getElementById("hiradc-body").innerHTML = "";
  (data.hiradc || []).forEach(addHiradcRow);
  document.getElementById("jsa-body").innerHTML = "";
  (data.jsa || []).forEach(addJsaRow);
  buildChecklist(data.checklist);
}

function setStatus(msg) {
  var el = document.getElementById("save-status");
  el.textContent = msg;
  setTimeout(function () { el.textContent = ""; }, 3000);
}

function saveAll() {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(collectData()));
    setStatus("Tersimpan di browser ini ✓");
  } catch (e) {
    setStatus("Gagal menyimpan: " + e.message);
  }
}

function loadAll() {
  var raw = localStorage.getItem(LS_KEY);
  if (!raw) { setStatus("Belum ada data tersimpan."); return; }
  try {
    applyData(JSON.parse(raw));
    setStatus("Data dimuat ✓");
  } catch (e) {
    setStatus("Data tersimpan rusak, tidak bisa dimuat.");
  }
}

function clearAll() {
  if (!confirm("Kosongkan semua isian dokumen? Data tersimpan di browser tidak ikut terhapus.")) return;
  /* Keep current checklist items (incl. custom ones), just uncheck them all. */
  var items = collectChecklist().map(function (it) {
    return { text: it.text, checked: false };
  });
  applyData({
    meta: {},
    hiradc: [{}],
    jsa: [{}],
    checklist: items
  });
  setStatus("Formulir dikosongkan.");
}

/* ---------- Sample data ---------- */
function loadSamples() {
  var today = new Date().toISOString().slice(0, 10);
  applyData({
    meta: {
      "h-perusahaan": "PT Contoh Energi",
      "h-departemen": "Maintenance / Area Panel Distribusi",
      "h-tanggal": today,
      "h-disusun": "Tim K3",
      "h-disetujui": "Supervisor Maintenance",
      "h-role-disusun": "Disusun Oleh",
      "h-role-disetujui": "Disetujui Oleh",
      "j-pekerjaan": "Pemasangan dan penarikan kabel panel distribusi",
      "j-lokasi": "Ruang Panel Lantai 2",
      "j-tanggal": today,
      "j-tim": "Teknisi Listrik (3 orang)",
      "j-pengawas": "Supervisor Maintenance",
      "j-role-pengawas": "Pengawas Lapangan",
      "j-role-tim": "Perwakilan Tim Pelaksana",
      "p-jenis": "Pekerjaan Listrik",
      "p-lokasi": "Ruang Panel Lantai 2",
      "p-pelaksana": "Teknisi Listrik",
      "p-pengawas": "Supervisor Maintenance",
      "p-deskripsi": "Pemasangan dan penarikan kabel panel distribusi dari panel utama ke panel cabang, termasuk terminasi dan pengujian.",
      "p-role-pemohon": "Pemohon",
      "p-role-pengawas": "Pengawas",
      "p-role-pemberi": "Pemberi Izin"
    },
    hiradc: [
      {
        aktivitas: "Pemasangan dan penarikan kabel panel distribusi",
        bahaya: "Kontak dengan bagian bertegangan (tersengat listrik)",
        risiko: "Luka bakar, henti jantung, kematian",
        l: 3, s: 5,
        pengendalian: "Engineering: matikan sumber listrik & LOTO, verifikasi tidak ada tegangan dengan voltage tester. Administratif: permit kerja listrik, hanya teknisi berkompetensi. APD: sarung tangan isolasi, sepatu safety dielektrik.",
        ls: 1, ss: 5,
        pic: "Teknisi Listrik"
      },
      {
        aktivitas: "Penarikan kabel melalui cable tray di ketinggian",
        bahaya: "Jatuh dari ketinggian (tangga/scaffolding)",
        risiko: "Patah tulang, cedera kepala, kematian",
        l: 3, s: 4,
        pengendalian: "Engineering: gunakan scaffolding/stepladder standar dengan handrail. Administratif: inspeksi tangga sebelum pakai, larangan bekerja sendiri. APD: full body harness dengan lanyard terikat ke anchor point.",
        ls: 1, ss: 4,
        pic: "Teknisi Listrik"
      },
      {
        aktivitas: "Pengangkatan dan pemindahan gulungan kabel",
        bahaya: "Tertimpa material / beban jatuh",
        risiko: "Memar, patah tulang kaki",
        l: 3, s: 3,
        pengendalian: "Engineering: gunakan troli / alat bantu angkat. Administratif: teknik angkat yang benar, batasi beban manual maks 25 kg per orang. APD: sepatu safety steel toe, sarung tangan kerja.",
        ls: 2, ss: 2,
        pic: "Tim Pelaksana"
      },
      {
        aktivitas: "Terminasi dan penyambungan kabel di panel",
        bahaya: "Hubungan singkat (short circuit) memicu kebakaran / arc flash",
        risiko: "Luka bakar, kerusakan peralatan, kebakaran area",
        l: 2, s: 5,
        pengendalian: "Engineering: pastikan panel dalam keadaan mati (de-energized), gunakan alat berinsulasi 1000V. Administratif: double-check urutan fasa & kekencangan baut terminasi. APD: face shield, sarung tangan isolasi, pakaian tahan api. APAR CO2 tersedia di lokasi.",
        ls: 1, ss: 4,
        pic: "Teknisi Listrik"
      },
      {
        aktivitas: "Pengupasan dan pemotongan kabel",
        bahaya: "Tersayat cutter / alat potong",
        risiko: "Luka potong pada tangan",
        l: 4, s: 2,
        pengendalian: "Substitusi: gunakan cable stripper khusus menggantikan cutter umum. Administratif: arahkan potongan menjauhi tubuh. APD: sarung tangan anti-sayat.",
        ls: 2, ss: 2,
        pic: "Tim Pelaksana"
      }
    ],
    jsa: [
      {
        langkah: "Persiapan: toolbox meeting, cek permit kerja, siapkan alat & material",
        bahaya: "Pekerja tidak memahami risiko pekerjaan",
        pengendalian: "Briefing keselamatan oleh pengawas; pastikan permit kerja sudah disetujui sebelum mulai",
        apd: "Helm, sepatu safety, sarung tangan"
      },
      {
        langkah: "Matikan sumber listrik panel & terapkan LOTO",
        bahaya: "Tersengat listrik dari panel yang masih bertegangan",
        pengendalian: "Lock out tag out pada MCCB utama; verifikasi nol tegangan dengan voltage tester; pasang rambu \"SEDANG DIPERBAIKI\"",
        apd: "Sarung tangan isolasi, face shield, sepatu dielektrik"
      },
      {
        langkah: "Penarikan kabel dari panel utama ke panel cabang melalui cable tray",
        bahaya: "Jatuh dari ketinggian; tertimpa gulungan kabel",
        pengendalian: "Gunakan stepladder/scaffolding standar; satu orang mengawasi di bawah; kabel ditarik bertahap, tidak ditarik paksa",
        apd: "Full body harness, helm, sepatu safety steel toe"
      },
      {
        langkah: "Pengupasan & terminasi kabel di panel",
        bahaya: "Luka potong; hubungan singkat saat terminasi",
        pengendalian: "Gunakan cable stripper & alat berinsulasi; pastikan urutan fasa benar; kencangkan baut sesuai torsi",
        apd: "Sarung tangan anti-sayat, sarung tangan isolasi, face shield"
      },
      {
        langkah: "Pengujian: insulation test & continuity test",
        bahaya: "Sengatan listrik dari tegangan uji",
        pengendalian: "Area pengujian diberi barikade; hanya penguji yang berada di area; alat uji terkalibrasi",
        apd: "Sarung tangan isolasi, sepatu dielektrik"
      },
      {
        langkah: "Energizing: lepas LOTO, nyalakan panel, cek beban",
        bahaya: "Arc flash saat panel dinyalakan kembali",
        pengendalian: "Pastikan semua penutup panel terpasang; personel menjauh saat switch-on pertama; pantau dengan thermal camera bila tersedia",
        apd: "Face shield, sarung tangan isolasi, pakaian tahan api"
      }
    ],
    checklist: defaultChecklist([true, true, true, true, true, true, true, false, false, false, false, false])
  });
  setStatus("Data contoh dimuat ✓");
}

/* ---------- Export (Excel .xls & Word .doc via HTML blobs) ---------- */
function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function downloadBlob(content, type, filename) {
  var blob = new Blob(["\ufeff" + content], { type: type });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(a.href);
}

var RISK_BG = { "risk-low": "#d5f5e3", "risk-med": "#fef9e7", "risk-high": "#fdebd0", "risk-ext": "#fadbd8" };

/* Shared data for both exports: title, meta lines, table, signature blocks. */
function buildExportData(which) {
  var data = collectData();
  var m = data.meta;

  if (which === "hiradc") {
    var rows = [], styles = [];
    data.hiradc.forEach(function (r, i) {
      var sc = (+r.l) * (+r.s), sc2 = (+r.ls) * (+r.ss);
      rows.push([i + 1, r.aktivitas, r.bahaya, r.risiko, r.l, r.s,
                 sc + " (" + riskInfo(sc).label + ")", r.pengendalian,
                 r.ls, r.ss, sc2 + " (" + riskInfo(sc2).label + ")", r.pic]);
      var st = new Array(12).fill(null);
      st[6] = "background-color:" + RISK_BG[riskInfo(sc).cls] + ";font-weight:bold;text-align:center";
      st[10] = "background-color:" + RISK_BG[riskInfo(sc2).cls] + ";font-weight:bold;text-align:center";
      styles.push(st);
    });
    return {
      title: "HIRADC",
      subtitle: "Hazard Identification, Risk Assessment and Determining Control",
      filename: "hiradc", landscape: true, fontPt: 9,
      metaLines: [
        ["Perusahaan", m["h-perusahaan"]],
        ["Departemen / Area", m["h-departemen"]],
        ["Tanggal", m["h-tanggal"]]
      ],
      headers: ["No", "Aktivitas / Pekerjaan", "Bahaya", "Risiko / Dampak", "L", "S",
                "Tingkat Risiko", "Pengendalian", "L Sisa", "S Sisa", "Risiko Sisa", "PIC"],
      colWidths: [4, 14, 13, 13, 5, 5, 9, 16, 6, 6, 9, 9],
      rows: rows, cellStyles: styles,
      signatures: [
        { role: m["h-role-disusun"] || "Disusun Oleh", name: m["h-disusun"] },
        { role: m["h-role-disetujui"] || "Disetujui Oleh", name: m["h-disetujui"] }
      ],
      note: "Keterangan: Tingkat Risiko = L × S — 1–4 Rendah, 5–9 Sedang, 10–16 Tinggi, 17–25 Ekstrem."
    };
  }

  if (which === "jsa") {
    var jrows = [];
    data.jsa.forEach(function (r, i) {
      jrows.push([i + 1, r.langkah, r.bahaya, r.pengendalian, r.apd]);
    });
    return {
      title: "JSA",
      subtitle: "Job Safety Analysis",
      filename: "jsa", landscape: false, fontPt: 10,
      metaLines: [
        ["Nama Pekerjaan", m["j-pekerjaan"]],
        ["Lokasi", m["j-lokasi"]],
        ["Tanggal", m["j-tanggal"]]
      ],
      headers: ["No", "Langkah Kerja", "Bahaya Potensial", "Tindakan Pengendalian", "APD yang Digunakan"],
      colWidths: [5, 26, 22, 27, 20],
      rows: jrows, cellStyles: null,
      signatures: [
        { role: m["j-role-pengawas"] || "Pengawas Lapangan", name: m["j-pengawas"] },
        { role: m["j-role-tim"] || "Perwakilan Tim Pelaksana", name: m["j-tim"] }
      ],
      note: ""
    };
  }

  var prows = [];
  data.checklist.forEach(function (it, i) {
    prows.push([i + 1, it.text, it.checked ? "☑ Sudah" : "☐ Belum"]);
  });
  return {
    title: "Permit Kerja",
    subtitle: "Izin Kerja / Work Permit",
    filename: "permit-kerja", landscape: false, fontPt: 10,
    metaLines: [
      ["Jenis Pekerjaan", m["p-jenis"]],
      ["Lokasi", m["p-lokasi"]],
      ["Tanggal & Jam Mulai", m["p-mulai"]],
      ["Tanggal & Jam Selesai", m["p-selesai"]],
      ["Pelaksana", m["p-pelaksana"]],
      ["Pengawas", m["p-pengawas"]],
      ["Deskripsi Pekerjaan", m["p-deskripsi"]]
    ],
    headers: ["No", "Item Checklist Keselamatan", "Status"],
    colWidths: [6, 74, 20],
    rows: prows, cellStyles: null,
    signatures: [
      { role: m["p-role-pemohon"] || "Pemohon", name: m["p-sign-pemohon"] },
      { role: m["p-role-pengawas"] || "Pengawas", name: m["p-sign-pengawas"] },
      { role: m["p-role-pemberi"] || "Pemberi Izin", name: m["p-sign-pemberi"] }
    ],
    note: ""
  };
}

function exportExcel(which) {
  var d = buildExportData(which);
  var html = '<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8"></head><body>';
  html += "<h2>" + esc(d.title) + "</h2><table border='1'>";
  d.metaLines.forEach(function (ml) {
    html += "<tr><td><b>" + esc(ml[0]) + "</b></td><td colspan='" + (d.headers.length - 1) + "'>" + esc(ml[1]) + "</td></tr>";
  });
  html += "</table><br><table border='1'><colgroup>";
  d.colWidths.forEach(function (w) { html += '<col width="' + Math.round(w * 14) + '">'; });
  html += "</colgroup><tr>";
  d.headers.forEach(function (h) {
    html += '<th bgcolor="#1a5276" style="color:#ffffff;white-space:normal;vertical-align:middle">' + esc(h) + "</th>";
  });
  html += "</tr>";
  d.rows.forEach(function (r, ri) {
    html += "<tr>";
    r.forEach(function (c, ci) {
      var st = d.cellStyles && d.cellStyles[ri] && d.cellStyles[ri][ci];
      html += "<td style=\"white-space:normal;vertical-align:top" + (st ? ";" + st : "") + "\">" + esc(c) + "</td>";
    });
    html += "</tr>";
  });
  html += "</table>";
  if (d.note) html += "<p>" + esc(d.note) + "</p>";

  /* Signature block: role row, blank signing space, name row. */
  var span = Math.max(1, Math.floor(d.headers.length / d.signatures.length));
  html += "<br><table><tr>";
  d.signatures.forEach(function (s) {
    html += "<td colspan='" + span + "' align='center'><b>" + esc(s.role) + "</b></td>";
  });
  html += "</tr><tr height='60'>";
  d.signatures.forEach(function () { html += "<td colspan='" + span + "'></td>"; });
  html += "</tr><tr>";
  d.signatures.forEach(function (s) {
    html += "<td colspan='" + span + "' align='center'><b>" + esc(s.name) + "</b></td>";
  });
  html += "</tr></table></body></html>";

  downloadBlob(html, "application/vnd.ms-excel", d.filename + ".xls");
}

function exportWord(which) {
  var d = buildExportData(which);
  var size = d.landscape ? "29.7cm 21.0cm" : "21.0cm 29.7cm";
  var orient = d.landscape ? "landscape" : "portrait";
  var fs = d.fontPt + "pt";
  var thStyle = "background-color:#1a5276;color:#ffffff;font-weight:bold;border:1pt solid #154360;padding:4pt;font-size:" + fs + ";text-align:center;vertical-align:middle";
  var tdStyle = "border:1pt solid #808080;padding:3pt;font-size:" + fs + ";vertical-align:top";

  /* % widths on EVERY cell: LibreOffice ignores colgroup-only widths in
     HTML .doc files and shrinks tables to content; per-cell % widths render
     full-width in both Word and LibreOffice. */
  var totalPct = d.colWidths.reduce(function (a, b) { return a + b; }, 0);
  var colPct = d.colWidths.map(function (w) { return (w / totalPct * 100).toFixed(1); });

  var html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">' +
    '<head><meta charset="UTF-8"><title>' + esc(d.title) + "</title>" +
    '<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]-->' +
    "<style>" +
    "@page Section1 { size: " + size + "; mso-page-orientation: " + orient + "; margin: 1.5cm 1.5cm 1.5cm 1.5cm; mso-header-margin: 0.8cm; mso-footer-margin: 0.8cm; }" +
    "div.Section1 { page: Section1; }" +
    "body { font-family: Calibri, Arial, sans-serif; font-size: 10pt; color: #000000; }" +
    "p { margin: 0 0 6pt 0; }" +
    "table { border-collapse: collapse; table-layout: fixed; mso-table-layout-alt: fixed; }" +
    "</style></head><body><div class=\"Section1\">";

  /* Title block */
  html += '<p align="center" style="font-size:16pt;font-weight:bold;margin:0">' + esc(d.title) + "</p>";
  html += '<p align="center" style="font-size:11pt;margin:0 0 12pt 0">' + esc(d.subtitle) + "</p>";

  /* Meta info table: % widths on every cell so it spans the page */
  html += '<table width="100%" style="width:100%;margin-bottom:12pt">';
  html += '<colgroup><col style="width:26%"><col style="width:2%"><col style="width:72%"></colgroup>';
  d.metaLines.forEach(function (ml) {
    html += '<tr><td width="26%" style="width:26%;font-weight:bold;font-size:10pt;padding:2pt 4pt;vertical-align:top">' + esc(ml[0]) +
            '</td><td width="2%" style="width:2%;font-size:10pt;padding:2pt 0;vertical-align:top">:</td>' +
            '<td width="72%" style="width:72%;font-size:10pt;padding:2pt 4pt;vertical-align:top">' + esc(ml[1]) + "</td></tr>";
  });
  html += "</table>";

  /* Main table */
  html += '<table width="100%" style="width:100%"><colgroup>';
  colPct.forEach(function (w) { html += '<col style="width:' + w + '%">'; });
  html += "</colgroup><thead><tr>";
  d.headers.forEach(function (h, hi) { html += '<th width="' + colPct[hi] + '%" style="width:' + colPct[hi] + '%;' + thStyle + '">' + esc(h) + "</th>"; });
  html += "</tr></thead><tbody>";
  d.rows.forEach(function (r, ri) {
    html += "<tr>";
    r.forEach(function (c, ci) {
      var extra = (d.cellStyles && d.cellStyles[ri] && d.cellStyles[ri][ci]) || "";
      var align = ci === 0 ? "text-align:center;" : "";
      html += '<td width="' + colPct[ci] + '%" style="width:' + colPct[ci] + '%;' + tdStyle + ";" + align + extra + '">' + esc(c) + "</td>";
    });
    html += "</tr>";
  });
  html += "</tbody></table>";
  if (d.note) html += '<p style="font-size:9pt;margin-top:6pt">' + esc(d.note) + "</p>";

  /* Signature block */
  var sigPct = (100 / d.signatures.length).toFixed(1);
  html += '<table width="100%" style="width:100%;margin-top:24pt"><colgroup>';
  d.signatures.forEach(function () { html += '<col style="width:' + sigPct + '%">'; });
  html += "</colgroup><tr>";
  d.signatures.forEach(function (s) {
    html += '<td width="' + sigPct + '%" style="width:' + sigPct + '%;text-align:center;font-size:10pt;vertical-align:top;padding:0 8pt">' +
            '<p style="font-weight:bold;margin:0">' + esc(s.role) + "</p>" +
            '<p style="height:42pt;border-bottom:1pt solid #000000;margin:0 6pt"></p>' +
            '<p style="font-weight:bold;margin:4pt 0 0 0">' + esc(s.name) + "</p></td>";
  });
  html += "</tr></table>";

  html += "</div></body></html>";
  downloadBlob(html, "application/msword", d.filename + ".doc");
}

/* ---------- Init ---------- */
buildMatrix();
loadSamples();
