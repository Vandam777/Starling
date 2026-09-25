(function (global) {
  var EXPORT_WIDTH_PX = 720;

  function pdfOptions(filename, node) {
    var height = Math.max(
      (node && (node.scrollHeight || node.offsetHeight)) || 1100,
      1100
    );
    return {
      margin: [0.6, 0.6, 0.6, 0.6],
      filename: filename,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
        scrollX: 0,
        scrollY: 0,
        width: EXPORT_WIDTH_PX,
        height: height,
        windowWidth: EXPORT_WIDTH_PX,
        windowHeight: height,
        onclone: function (clonedDoc) {
          var el = clonedDoc.querySelector(".wiki-pdf-export");
          if (!el) return;
          el.style.position = "static";
          el.style.left = "0";
          el.style.top = "0";
          el.style.right = "auto";
          el.style.bottom = "auto";
          el.style.transform = "none";
          el.style.width = EXPORT_WIDTH_PX + "px";
          el.style.maxWidth = EXPORT_WIDTH_PX + "px";
          el.style.margin = "0";
          el.style.opacity = "1";
          el.style.visibility = "visible";
          el.style.background = "#ffffff";
          el.removeAttribute("aria-hidden");
        },
      },
      jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
      pagebreak: { mode: ["css", "legacy"], avoid: ["h1", "h2", "h3"] },
    };
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function inlineMarkdown(text) {
    var html = escapeHtml(text);
    html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/__(.+?)__/g, "<strong>$1</strong>");
    html = html.replace(/\*(.+?)\*/g, "<em>$1</em>");
    html = html.replace(/_(.+?)_/g, "<em>$1</em>");
    return html;
  }

  function fallbackMarkdown(text) {
    var lines = String(text || "").replace(/\r/g, "").split("\n");
    var html = [];
    var listType = null;

    function closeList() {
      if (listType === "ul") html.push("</ul>");
      if (listType === "ol") html.push("</ol>");
      listType = null;
    }

    function openList(type) {
      if (listType === type) return;
      closeList();
      html.push(type === "ol" ? "<ol>" : "<ul>");
      listType = type;
    }

    lines.forEach(function (line) {
      var match;
      if ((match = line.match(/^#\s+(.+)$/))) {
        closeList();
        html.push("<h1>" + inlineMarkdown(match[1]) + "</h1>");
        return;
      }
      if ((match = line.match(/^##\s+(.+)$/))) {
        closeList();
        html.push("<h2>" + inlineMarkdown(match[1]) + "</h2>");
        return;
      }
      if ((match = line.match(/^###\s+(.+)$/))) {
        closeList();
        html.push("<h3>" + inlineMarkdown(match[1]) + "</h3>");
        return;
      }
      if ((match = line.match(/^\s*[-*+]\s+(.+)$/))) {
        openList("ul");
        html.push("<li>" + inlineMarkdown(match[1]) + "</li>");
        return;
      }
      if ((match = line.match(/^\s*\d+\.\s+(.+)$/))) {
        openList("ol");
        html.push("<li>" + inlineMarkdown(match[1]) + "</li>");
        return;
      }
      if (!line.trim()) {
        closeList();
        return;
      }
      closeList();
      html.push("<p>" + inlineMarkdown(line) + "</p>");
    });
    closeList();
    return html.join("");
  }

  function renderMarkdown(text) {
    var source = String(text || "");
    if (!source.trim()) return "";
    if (typeof marked !== "undefined" && typeof marked.parse === "function") {
      var html = marked.parse(source, { gfm: true, breaks: false });
      if (typeof DOMPurify !== "undefined") {
        return DOMPurify.sanitize(html);
      }
      return html;
    }
    return fallbackMarkdown(source);
  }

  function pdfFilename(name) {
    var safe = String(name || "constitution")
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
    if (!safe) safe = "constitution";
    if (!/-constitution$/i.test(safe)) safe += "-constitution";
    return safe + ".pdf";
  }

  function buildExportNode(markdown) {
    var wrap = document.createElement("div");
    wrap.className = "wiki-pdf-export";

    var body = document.createElement("div");
    body.className = "wiki-pdf-export-body wiki-content";
    body.innerHTML = renderMarkdown(markdown);
    wrap.appendChild(body);
    return wrap;
  }

  function waitForFonts() {
    if (document.fonts && document.fonts.ready) return document.fonts.ready.catch(function () {});
    return Promise.resolve();
  }

  function waitForLayout(node) {
    return new Promise(function (resolve) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          void (node && node.offsetHeight);
          resolve();
        });
      });
    });
  }

  function download(options) {
    options = options || {};
    var markdown = String(options.markdown || "");
    var filename = options.filename || pdfFilename(options.teamName);
    var onStart = typeof options.onStart === "function" ? options.onStart : null;
    var onFinish = typeof options.onFinish === "function" ? options.onFinish : null;

    if (!markdown.trim()) {
      if (onFinish) onFinish(new Error("empty"));
      return Promise.resolve();
    }

    if (typeof html2pdf === "undefined") {
      window.alert("PDF export could not load. Check your connection and refresh the page.");
      if (onFinish) onFinish(new Error("html2pdf"));
      return Promise.reject(new Error("html2pdf"));
    }

    var overlay = document.createElement("div");
    overlay.className = "wiki-pdf-overlay";
    overlay.setAttribute("aria-hidden", "true");

    var node = buildExportNode(markdown);
    node.style.width = EXPORT_WIDTH_PX + "px";
    node.style.maxWidth = EXPORT_WIDTH_PX + "px";
    overlay.appendChild(node);
    document.body.appendChild(overlay);
    if (onStart) onStart();

    function cleanup(err) {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      if (onFinish) onFinish(err || null);
    }

    return waitForFonts()
      .then(function () {
        return waitForLayout(node);
      })
      .then(function () {
        if (!node.offsetHeight) {
          throw new Error("empty-layout");
        }
        overlay.scrollTop = 0;
        return html2pdf().set(pdfOptions(filename, node)).from(node).save();
      })
      .then(function () {
        cleanup();
      })
      .catch(function () {
        cleanup(new Error("save"));
        window.alert("Could not generate the PDF. Please try again.");
      });
  }

  global.StarlingConstitutionPdf = {
    renderMarkdown: renderMarkdown,
    pdfFilename: pdfFilename,
    buildExportNode: buildExportNode,
    download: download,
  };
})(window);
