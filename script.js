(function () {
  var W = window.WORKS || { en: [], jp: [] };
  var LABEL = { en: "영어 번역 만화", jp: "일본어 번역 만화" };
  var q = new URLSearchParams(location.search);
  var lang = q.get("lang") === "jp" ? "jp" : "en";
  var page = document.body.dataset.page;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function pad(n) { return String(n).padStart(2, "0"); }
  function missing(path) {
    return el("div", "missing tone", path + " 파일을 올려 주세요");
  }
  function image(path, alt, eager) {
    var img = new Image();
    img.src = path; img.alt = alt; img.loading = eager ? "eager" : "lazy";
    img.onerror = function () { if (img.parentNode) img.parentNode.replaceChild(missing(path), img); };
    return img;
  }

  if (page === "home") {
    document.querySelectorAll("[data-count]").forEach(function (n) {
      n.textContent = (W[n.dataset.count] || []).length + "개 작품";
    });
  }

  if (page === "category") {
    var title = LABEL[lang];
    document.title = title;
    document.getElementById("cat-title").textContent = title;
    var list = document.getElementById("list");
    var works = W[lang] || [];
    if (!works.length) list.appendChild(el("p", null, "아직 작품이 없어요. works.js에 작품을 추가하세요."));
    works.forEach(function (w) {
      var a = el("a", "work");
      a.href = "work.html?lang=" + lang + "&id=" + encodeURIComponent(w.id);
      var thumb = el("div", "thumb");
      thumb.appendChild(image("images/" + lang + "/" + w.id + "/" + pad(1) + "." + (w.ext || "jpg"), w.title, true));
      a.appendChild(thumb);
      var info = el("div", "info");
      info.appendChild(el("b", null, w.title));
      info.appendChild(el("span", null, w.pages + "페이지"));
      a.appendChild(info);
      list.appendChild(a);
    });
    document.getElementById("back").href = "index.html#categories";
  }

  if (page === "work") {
    var id = q.get("id");
    var work = (W[lang] || []).filter(function (w) { return w.id === id; })[0];
    var reader = document.getElementById("reader");
    var back = document.getElementById("back");
    back.href = "category.html?lang=" + lang;
    back.textContent = "← " + LABEL[lang];
    if (!work) { document.getElementById("work-title").textContent = "작품을 찾을 수 없어요"; return; }
    document.title = work.title + " – " + LABEL[lang];
    document.getElementById("work-title").textContent = work.title;
    for (var i = 1; i <= work.pages; i++) {
      var fig = el("figure");
      fig.appendChild(image("images/" + lang + "/" + work.id + "/" + pad(i) + "." + (work.ext || "jpg"), work.title + " " + i, i < 3));
      fig.appendChild(el("figcaption", null, "p." + i));
      reader.appendChild(fig);
    }
  }
})();
