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
   "j-pekerjaan","j-lokasi","j-tanggal","j-tim","j-pengawas",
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

function applyData(data) {
  if (!data) return;
  Object.keys(data.meta || {}).forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.value = data.meta[id];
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
      "j-pekerjaan": "Pemasangan dan penarikan kabel panel distribusi",
      "j-lokasi": "Ruang Panel Lantai 2",
      "j-tanggal": today,
      "j-tim": "Teknisi Listrik (3 orang)",
      "j-pengawas": "Supervisor Maintenance",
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

/* ---------- Export Excel (.xls via HTML table blob) ---------- */
function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function exportExcel(which) {
  var title, headers, rows = [], metaLines = [];
  var data = collectData();

  if (which === "hiradc") {
    title = "HIRADC";
    metaLines = [
      ["Perusahaan", data.meta["h-perusahaan"]],
      ["Departemen / Area", data.meta["h-departemen"]],
      ["Tanggal", data.meta["h-tanggal"]],
      ["Disusun Oleh", data.meta["h-disusun"]],
      ["Disetujui Oleh", data.meta["h-disetujui"]]
    ];
    headers = ["No", "Aktivitas / Pekerjaan", "Bahaya", "Risiko / Dampak", "L", "S",
               "Tingkat Risiko", "Pengendalian", "L Sisa", "S Sisa", "Risiko Sisa", "PIC"];
    data.hiradc.forEach(function (r, i) {
      var sc = (+r.l) * (+r.s), sc2 = (+r.ls) * (+r.ss);
      rows.push([i + 1, r.aktivitas, r.bahaya, r.risiko, r.l, r.s,
                 sc + " (" + riskInfo(sc).label + ")", r.pengendalian,
                 r.ls, r.ss, sc2 + " (" + riskInfo(sc2).label + ")", r.pic]);
    });
  } else if (which === "jsa") {
    title = "JSA";
    metaLines = [
      ["Nama Pekerjaan", data.meta["j-pekerjaan"]],
      ["Lokasi", data.meta["j-lokasi"]],
      ["Tanggal", data.meta["j-tanggal"]],
      ["Tim Pelaksana", data.meta["j-tim"]],
      ["Pengawas", data.meta["j-pengawas"]]
    ];
    headers = ["No", "Langkah Kerja", "Bahaya Potensial", "Tindakan Pengendalian", "APD yang Digunakan"];
    data.jsa.forEach(function (r, i) {
      rows.push([i + 1, r.langkah, r.bahaya, r.pengendalian, r.apd]);
    });
  } else {
    title = "Permit Kerja";
    metaLines = [
      ["Jenis Pekerjaan", data.meta["p-jenis"]],
      ["Lokasi", data.meta["p-lokasi"]],
      ["Tanggal & Jam Mulai", data.meta["p-mulai"]],
      ["Tanggal & Jam Selesai", data.meta["p-selesai"]],
      ["Pelaksana", data.meta["p-pelaksana"]],
      ["Pengawas", data.meta["p-pengawas"]],
      ["Deskripsi Pekerjaan", data.meta["p-deskripsi"]],
      [data.meta["p-role-pemohon"] || "Pemohon", data.meta["p-sign-pemohon"]],
      [(data.meta["p-role-pengawas"] || "Pengawas") + " (persetujuan)", data.meta["p-sign-pengawas"]],
      [data.meta["p-role-pemberi"] || "Pemberi Izin", data.meta["p-sign-pemberi"]]
    ];
    headers = ["No", "Item Checklist Keselamatan", "Status"];
    data.checklist.forEach(function (it, i) {
      rows.push([i + 1, it.text, it.checked ? "✓ Sudah" : "— Belum"]);
    });
  }

  var html = '<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8"></head><body>';
  html += "<h2>" + esc(title) + "</h2><table border='1'>";
  metaLines.forEach(function (m) {
    html += "<tr><td><b>" + esc(m[0]) + "</b></td><td colspan='" + (headers.length - 1) + "'>" + esc(m[1]) + "</td></tr>";
  });
  html += "</table><br><table border='1'><tr>";
  headers.forEach(function (h) { html += "<th>" + esc(h) + "</th>"; });
  html += "</tr>";
  rows.forEach(function (r) {
    html += "<tr>";
    r.forEach(function (c) { html += "<td>" + esc(c) + "</td>"; });
    html += "</tr>";
  });
  html += "</table></body></html>";

  var blob = new Blob(["\ufeff" + html], { type: "application/vnd.ms-excel" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = title.replace(/\s+/g, "-").toLowerCase() + ".xls";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(a.href);
}

/* ---------- Init ---------- */
buildMatrix();
loadSamples();
