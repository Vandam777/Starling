(function (global) {
  var STORAGE_KEY = "starling_hire_pro_files_v1";

  var ACCEPT_TYPES =
    "image/*,video/*,application/pdf,.pdf,.doc,.docx,.txt,.rtf,.odt,.xls,.xlsx,.ppt,.pptx";

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function makeId(prefix) {
    return prefix + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function loadAll() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveAll(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function loadFiles(proId) {
    var all = loadAll();
    return all[proId] ? all[proId].slice() : [];
  }

  function saveFiles(proId, files) {
    var all = loadAll();
    all[proId] = files;
    saveAll(all);
  }

  function fileCategory(file) {
    if (!file) return "other";
    var mime = (file.mimeType || "").toLowerCase();
    var name = (file.name || "").toLowerCase();
    if (mime.indexOf("image/") === 0) return "image";
    if (mime.indexOf("video/") === 0) return "video";
    if (mime === "application/pdf" || name.endsWith(".pdf")) return "pdf";
    if (
      mime.indexOf("text/") === 0 ||
      name.endsWith(".doc") ||
      name.endsWith(".docx") ||
      name.endsWith(".txt") ||
      name.endsWith(".rtf") ||
      name.endsWith(".odt") ||
      name.endsWith(".xls") ||
      name.endsWith(".xlsx") ||
      name.endsWith(".ppt") ||
      name.endsWith(".pptx") ||
      mime.indexOf("word") !== -1 ||
      mime.indexOf("document") !== -1 ||
      mime.indexOf("spreadsheet") !== -1 ||
      mime.indexOf("presentation") !== -1
    ) {
      return "document";
    }
    return "other";
  }

  function categoryIcon(category) {
    switch (category) {
      case "image":
        return "🖼️";
      case "video":
        return "🎬";
      case "pdf":
        return "📄";
      case "document":
        return "📝";
      default:
        return "📎";
    }
  }

  function formatSize(bytes) {
    if (!bytes || bytes < 1024) return bytes ? bytes + " B" : "";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  function formatDate(iso) {
    try {
      return new Date(iso).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch (e) {
      return "";
    }
  }

  function readFileAsDataUrl(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        resolve(reader.result);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function renderFileThumb(file) {
    var category = file.category || fileCategory(file);
    if (category === "image" && file.dataUrl) {
      return (
        '<img class="hire-pro-file-thumb" src="' +
        escapeHtml(file.dataUrl) +
        '" alt="" loading="lazy" />'
      );
    }
    if (category === "video" && file.dataUrl) {
      return (
        '<video class="hire-pro-file-thumb" muted preload="metadata"><source src="' +
        escapeHtml(file.dataUrl) +
        '"></video>'
      );
    }
    return (
      '<span class="hire-pro-file-icon" aria-hidden="true">' +
      categoryIcon(category) +
      "</span>"
    );
  }

  function renderFileItem(file) {
    var category = file.category || fileCategory(file);
    return (
      '<li class="hire-pro-file-item" data-file-id="' +
      escapeHtml(file.id) +
      '">' +
      '<button type="button" class="hire-pro-file-open" data-file-id="' +
      escapeHtml(file.id) +
      '" title="Open ' +
      escapeHtml(file.name) +
      '">' +
      renderFileThumb(file) +
      '<span class="hire-pro-file-meta">' +
      '<span class="hire-pro-file-name">' +
      escapeHtml(file.name) +
      "</span>" +
      '<span class="hire-pro-file-detail">' +
      escapeHtml(categoryIcon(category) + " " + formatSize(file.size)) +
      (file.addedAt ? " · " + escapeHtml(formatDate(file.addedAt)) : "") +
      "</span>" +
      "</span>" +
      "</button>" +
      '<button type="button" class="hire-pro-file-remove" data-file-id="' +
      escapeHtml(file.id) +
      '" aria-label="Remove ' +
      escapeHtml(file.name) +
      '">&times;</button>' +
      "</li>"
    );
  }

  function renderFolder(container, proId, proName, options) {
    if (!container) return;
    options = options || {};
    if (options.compact) {
      container.setAttribute("data-folder-compact", "true");
    } else if (options.compact === false) {
      container.removeAttribute("data-folder-compact");
    }
    var compact = container.getAttribute("data-folder-compact") === "true";
    var files = loadFiles(proId);
    var label = proName ? proName + "'s folder" : "Worker folder";
    var shortLabel = compact ? "Folder" : label;

    container.innerHTML =
      '<section class="hire-pro-folder' +
      (compact ? " hire-pro-folder--compact" : "") +
      '" aria-label="' +
      escapeHtml(label) +
      '">' +
      '<div class="hire-pro-folder-head">' +
      '<div class="hire-pro-folder-title-wrap">' +
      '<span class="hire-pro-folder-icon" aria-hidden="true">📁</span>' +
      "<h2 class=\"hire-pro-folder-title\">" +
      escapeHtml(shortLabel) +
      "</h2>" +
      (compact
        ? ""
        : '<p class="hire-pro-folder-lede">Store documents, PDFs, videos, and other media for this profile.</p>') +
      "</div>" +
      '<button type="button" class="btn btn-primary hire-pro-folder-add" id="hireProFolderAdd">Add files</button>' +
      '<input type="file" id="hireProFolderInput" class="visually-hidden" multiple accept="' +
      ACCEPT_TYPES +
      '" />' +
      "</div>" +
      '<ul class="hire-pro-file-list" id="hireProFileList" aria-label="Stored files">' +
      (files.length
        ? files.map(renderFileItem).join("")
        : '<li class="hire-pro-file-empty">' +
          (compact
            ? "No files yet."
            : "No files yet — add resumes, portfolios, contracts, or reference videos.") +
          "</li>") +
      "</ul>" +
      "</section>";

    bindFolder(container, proId);
  }

  function bindFolder(container, proId) {
    var addBtn = container.querySelector("#hireProFolderAdd");
    var input = container.querySelector("#hireProFolderInput");
    var list = container.querySelector("#hireProFileList");

    if (addBtn && input) {
      addBtn.addEventListener("click", function () {
        input.click();
      });
      input.addEventListener("change", function () {
        if (!input.files || !input.files.length) return;
        addFiles(proId, input.files, container);
        input.value = "";
      });
    }

    if (list) {
      list.addEventListener("click", function (e) {
        var removeBtn = e.target.closest(".hire-pro-file-remove");
        if (removeBtn) {
          e.preventDefault();
          removeFile(proId, removeBtn.getAttribute("data-file-id"), container);
          return;
        }
        var openBtn = e.target.closest(".hire-pro-file-open");
        if (!openBtn) return;
        var fileId = openBtn.getAttribute("data-file-id");
        var files = loadFiles(proId);
        var file = files.find(function (f) {
          return f.id === fileId;
        });
        if (file && file.dataUrl) {
          window.open(file.dataUrl, "_blank", "noopener,noreferrer");
        }
      });
    }
  }

  function addFiles(proId, fileList, container) {
    if (!fileList || !fileList.length) return;
    var files = loadFiles(proId);
    var pending = fileList.length;
    var done = 0;

    function finishOne() {
      done += 1;
      if (done >= pending && container) {
        var proName = container.getAttribute("data-pro-name") || "";
        renderFolder(container, proId, proName);
      }
    }

    for (var i = 0; i < fileList.length; i++) {
      (function (file) {
        readFileAsDataUrl(file)
          .then(function (dataUrl) {
            files.push({
              id: makeId("file"),
              name: file.name,
              mimeType: file.type || "application/octet-stream",
              category: fileCategory({ mimeType: file.type, name: file.name }),
              dataUrl: dataUrl,
              size: file.size || 0,
              addedAt: new Date().toISOString(),
            });
            saveFiles(proId, files);
            finishOne();
          })
          .catch(function () {
            window.alert("Could not read " + file.name + ".");
            finishOne();
          });
      })(fileList[i]);
    }
  }

  function removeFile(proId, fileId, container) {
    var files = loadFiles(proId).filter(function (f) {
      return f.id !== fileId;
    });
    saveFiles(proId, files);
    if (container) {
      var proName = container.getAttribute("data-pro-name") || "";
      renderFolder(container, proId, proName);
    }
  }

  function proFolderUrl(proId, boardId) {
    var url = "hire-profile.html?pro=" + encodeURIComponent(proId);
    if (boardId) url += "&board=" + encodeURIComponent(boardId);
    if (global.StarlingHire && global.StarlingHire.appendWhiteboardContext) {
      url = global.StarlingHire.appendWhiteboardContext(url);
    } else {
      try {
        var params = new URLSearchParams(location.search);
        if (params.get("priority")) {
          url += "&priority=" + encodeURIComponent(params.get("priority"));
        }
        if (params.get("id")) {
          url += "&id=" + encodeURIComponent(params.get("id"));
        }
      } catch (e) {
        /* ignore */
      }
    }
    return url + "#hireProfileFolder";
  }

  function folderIconSvg() {
    return (
      '<svg class="hire-folder-icon-svg" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>' +
      "</svg>"
    );
  }

  function folderIconLinkHtml(proId, proName, boardId) {
    var label = "Open folder for " + (proName || "this worker");
    return (
      '<a class="hire-folder-icon-link" href="' +
      escapeHtml(proFolderUrl(proId, boardId)) +
      '" title="' +
      escapeHtml(label) +
      '" aria-label="' +
      escapeHtml(label) +
      '">' +
      folderIconSvg() +
      "</a>"
    );
  }

  global.StarlingHireProFiles = {
    loadFiles: loadFiles,
    saveFiles: saveFiles,
    renderFolder: renderFolder,
    proFolderUrl: proFolderUrl,
    folderIconLinkHtml: folderIconLinkHtml,
    ACCEPT_TYPES: ACCEPT_TYPES,
  };
})(window);
