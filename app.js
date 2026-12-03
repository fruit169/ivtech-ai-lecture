/* =========================================================================
 *  app.js — data.js 내용을 화면에 그려주는 코드.
 *  보통은 수정할 필요 없습니다. (강의 내용 수정은 data.js 에서)
 * ========================================================================= */

const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ---------- 메인 페이지 ---------- */
function renderIndex() {
  const d = 강의정보;

  setText("강의일자", d.강의일자);
  setText("강의명", d.강의명);
  setText("부제", d.부제);
  setText("소개", d.소개);
  document.title = `${d.강의명} · ${d.부제 || ""}`;

  /* 강사 */
  const tags = (d.강사.소속 || []).map((s) => `<span class="tag">${esc(s)}</span>`).join("");
  const blog = d.강사.블로그
    ? `<a class="blog" href="${esc(d.강사.블로그)}" target="_blank" rel="noopener">블로그 ↗</a>`
    : "";
  document.getElementById("강사").innerHTML = `
    <div class="name">${esc(d.강사.이름)} <span>강사</span></div>
    <div class="tags">${tags}</div>
    ${blog}`;

  /* 차시 카드 */
  document.getElementById("차시목록").innerHTML = (d.차시 || [])
    .map(
      (c) => `
      <a class="card" href="session.html?n=${c.번호}">
        <span class="num">${c.번호}</span>
        <h3>${esc(c.제목)}</h3>
        <p>${esc(c.한줄설명 || "")}</p>
        <span class="go">강의안 보기 →</span>
      </a>`
    )
    .join("");

  /* 기능별 실습 프롬프트 */
  const feat = d.기능실습 || [];
  const fsec = document.getElementById("기능섹션");
  if (fsec) {
    if (!feat.length) fsec.style.display = "none";
    else {
      document.getElementById("기능목록").innerHTML = feat
        .map(
          (f) => `<div class="feat">
            <div class="feat-head"><span class="fn">${esc(f.번호)}</span><span class="ft">${esc(f.기능)}</span><span class="fs">${esc(f.제목)}</span></div>
            <pre>${esc(f.내용)}</pre>
            <button class="copy-btn" data-copy="${encodeURIComponent(f.내용)}">복사</button>
          </div>`
        )
        .join("");
      bindCopyButtons();
    }
  }

  /* 실습 사이트 */
  renderLinkSection("사이트섹션", "사이트목록", d.사이트, (s) => ({
    ico: s.아이콘 || "🔗",
    name: s.이름,
    desc: s.설명,
    href: s.링크,
    blank: true
  }));

  /* 샘플 자료 다운로드 */
  renderFileSection("자료섹션", "자료목록", d.자료);

  /* 제작 결과물 */
  renderLinkSection("결과물섹션", "결과물목록", d.결과물, (w) => ({
    ico: w.아이콘 || "📊",
    name: w.이름,
    desc: w.설명,
    href: w.링크,
    blank: true
  }));
}

/* 링크 카드 목록을 그립니다. 항목이 없으면 섹션 자체를 숨깁니다. */
function renderLinkSection(sectionId, listId, items, map) {
  const sec = document.getElementById(sectionId);
  if (!sec) return;
  if (!items || items.length === 0) { sec.style.display = "none"; return; }
  document.getElementById(listId).innerHTML = items
    .map((it) => {
      const o = map(it);
      return `<a href="${esc(o.href)}" ${o.blank ? 'target="_blank" rel="noopener"' : ""}>
        <span class="ico">${esc(o.ico)}</span>
        <span><span class="n">${esc(o.name)}</span><span class="d">${esc(o.desc || "")}</span></span>
        <span class="arrow">↗</span>
      </a>`;
    })
    .join("");
}

/* 다운로드 파일 목록 */
function renderFileSection(sectionId, listId, items) {
  const sec = document.getElementById(sectionId);
  if (!sec) return;
  if (!items || items.length === 0) { sec.style.display = "none"; return; }
  document.getElementById(listId).innerHTML = items
    .map(
      (f) => `
      <div class="file">
        <span class="ico">${esc(f.아이콘 || "📄")}</span>
        <div>
          <div class="name">${esc(f.이름)}</div>
          <div class="desc">${esc(f.설명 || "")}</div>
        </div>
        <a class="btn" href="${esc(f.링크)}" ${f.링크 && f.링크.startsWith("http") ? 'target="_blank" rel="noopener"' : "download"}>${esc(f.버튼 || "다운로드")}</a>
      </div>`
    )
    .join("");
}

/* ---------- 세션(강의안) 페이지 ---------- */
function renderSession() {
  const d = 강의정보;
  const n = parseInt(new URLSearchParams(location.search).get("n"), 10) || 1;
  const idx = (d.차시 || []).findIndex((c) => c.번호 === n);
  const c = d.차시[idx];
  const $ = (id) => document.getElementById(id);

  /* 사이드바: 파트별 묶음 + 현재 차시의 섹션 */
  let side = `
    <div class="sb-head">
      <div class="eyebrow">LECTURE NOTE</div>
      <h2>${esc(d.강의명)}</h2>
      <p>${esc(d.부제 || "")}</p>
    </div>
    <a class="sb-back" href="index.html">← 강의 목록으로</a>
    <nav class="sb-nav">`;
  let lastPart = null;
  d.차시.forEach((x) => {
    if (x.파트 && x.파트 !== lastPart) {
      side += `<div class="sb-part">${esc(x.파트)}</div>`;
      lastPart = x.파트;
    }
    const cur = x.번호 === n;
    side += `<a class="sb-item${cur ? " cur" : ""}" href="session.html?n=${x.번호}"><span class="num">${x.번호}</span><span class="tt">${esc(x.제목)}</span></a>`;
    if (cur) {
      side += `<div class="sb-subs">${(x.섹션 || [])
        .map((sec, i) => `<a href="#sec-${i}" data-sec="sec-${i}">${esc(sec.제목)}</a>`)
        .join("")}</div>`;
    }
  });
  side += `</nav>`;
  $("사이드바").innerHTML = side;

  /* 목차 숨기기/보기 */
  const app = $("app"), tgl = $("tocToggle");
  const label = () => {
    const mobile = window.innerWidth < 900;
    const hidden = mobile ? !app.classList.contains("toc-open") : app.classList.contains("toc-hidden");
    tgl.querySelector("span").textContent = hidden ? "목차 보기" : "목차 숨기기";
  };
  tgl.onclick = () => {
    if (window.innerWidth < 900) app.classList.toggle("toc-open");
    else app.classList.toggle("toc-hidden");
    label();
  };
  $("scrim").onclick = () => { app.classList.remove("toc-open"); label(); };
  label();

  if (!c) {
    $("세션본문").innerHTML = '<p>해당 차시를 찾을 수 없습니다. <a href="index.html">목록으로 돌아가기</a></p>';
    return;
  }
  document.title = `${n}차시 · ${c.제목} · ${d.강의명}`;

  const prev = d.차시[idx - 1];
  const next = d.차시[idx + 1];
  const tn = $("상단다음");
  if (next) { tn.href = `session.html?n=${next.번호}`; tn.textContent = `${next.번호}차시 →`; } else tn.style.display = "none";

  /* 머리 카드 */
  let html = `<header class="doc-head">
    <div class="part">${esc(c.파트 || n + "차시")}</div>
    <h1>${n}. ${esc(c.제목)}</h1>
    <div class="meta">${esc(d.강의일자)} · 강사 ${esc(d.강사.이름)}${c.페이지 ? " · 교안 " + esc(c.페이지) : ""}</div>
    ${c.목표 && c.목표.length ? `<ul class="goal-list">${c.목표.map((g) => `<li>${esc(g)}</li>`).join("")}</ul>` : ""}
  </header>`;

  (c.섹션 || []).forEach((sec, i) => {
    html += `<section class="block" id="sec-${i}"><h2>${esc(sec.제목)}</h2>${renderBlock(sec)}</section>`;
  });

  html += `<div class="pager">
    ${prev ? `<a class="btn ghost" href="session.html?n=${prev.번호}">← ${prev.번호}차시 · ${esc(prev.제목)}</a>` : `<span class="spacer"></span>`}
    ${next ? `<a class="btn" href="session.html?n=${next.번호}">${next.번호}차시 · ${esc(next.제목)} →</a>` : `<span class="spacer"></span>`}
  </div>`;
  $("세션본문").innerHTML = html;
  bindCopyButtons();

  /* 현재 위치 강조 (스크롤 감시) */
  const subs = [...document.querySelectorAll(".sb-subs a")];
  const setActive = (id) => subs.forEach((a) => a.classList.toggle("on", a.dataset.sec === id));
  if (subs.length) {
    setActive("sec-0");
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-80px 0px -65% 0px" }
    );
    document.querySelectorAll(".block").forEach((el) => io.observe(el));
  }
  subs.forEach((a) => a.addEventListener("click", () => { if (window.innerWidth < 900) { app.classList.remove("toc-open"); label(); } }));
  const curEl = document.querySelector(".sb-item.cur");
  if (curEl) curEl.scrollIntoView({ block: "nearest" });
}

/* 블록 타입별 렌더링 */
function renderBlock(s) {
  switch (s.type) {
    case "문단":
      return `<p>${esc(s.내용)}</p>`;

    case "표":
      return `<div class="table-scroll"><table>
        <thead><tr>${s.헤더.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
        <tbody>${s.행.map((r) => `<tr>${r.map((cell) => `<td>${esc(cell)}</td>`).join("")}</tr>`).join("")}</tbody>
      </table></div>`;

    case "실습": {
      let h = s.설명 ? `<p>${esc(s.설명)}</p>` : "";
      h += (s.프롬프트 || [])
        .map(
          (p) => `<div class="prompt">
            <span class="label">${esc(p.라벨 || "프롬프트")}</span>
            <pre>${esc(p.내용)}</pre>
            <button class="copy-btn" data-copy="${encodeURIComponent(p.내용)}">복사</button>
          </div>`
        )
        .join("");
      return h;
    }

    case "체크리스트":
      return `<ul class="checklist">${s.항목.map((it) => `<li>${esc(it)}</li>`).join("")}</ul>`;

    case "단계":
      return `<ol class="steps">${s.항목
        .map((it) =>
          typeof it === "string"
            ? `<li><span class="st">${esc(it)}</span></li>`
            : `<li><span class="st">${esc(it.제목)}</span><span class="sd">${esc(it.내용 || "")}</span></li>`
        )
        .join("")}</ol>`;

    case "강조":
      return `<div class="callout">${esc(s.내용)}</div>`;

    case "링크":
      return `<div class="linklist">${s.항목
        .map(
          (l) => `<a href="${esc(l.링크)}" target="_blank" rel="noopener">
            <span class="ico">${esc(l.아이콘 || "🔗")}</span>
            <span><span class="n">${esc(l.이름)}</span><span class="d">${esc(l.설명 || "")}</span></span>
            <span class="arrow">↗</span>
          </a>`
        )
        .join("")}</div>`;

    case "코드":
      return `<div class="codeblock"><pre>${esc(s.내용)}</pre></div>`;

    default:
      return "";
  }
}

/* 복사 버튼 동작 */
function bindCopyButtons() {
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const text = decodeURIComponent(btn.dataset.copy);
      const done = () => {
        btn.textContent = "복사됨";
        btn.classList.add("done");
        setTimeout(() => { btn.textContent = "복사"; btn.classList.remove("done"); }, 1500);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
      } else {
        fallbackCopy(text, done);
      }
    });
  });
}

/* file:// 로 열었을 때도 복사가 되도록 하는 대체 수단 */
function fallbackCopy(text, done) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.left = "-9999px";
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand("copy"); done(); } catch (e) { alert("복사에 실패했습니다. 직접 선택해 복사해 주세요."); }
  document.body.removeChild(ta);
}

/* ---------- 공통 ---------- */
function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text || "";
}
