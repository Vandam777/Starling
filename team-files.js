(function () {
  var STORAGE_KEY = "starling-active-team";

  var FOLDER_KINDS = [
    { id: "photos", label: "Photos folder", icon: "🖼️", defaultName: "Photos" },
    { id: "pdf", label: "PDF folder", icon: "📄", defaultName: "PDFs" },
    { id: "video", label: "Videos folder", icon: "🎬", defaultName: "Videos" },
    { id: "documents", label: "Documents folder", icon: "📝", defaultName: "Documents" },
  ];

  var ACCEPT_BY_KIND = {
    photos: "image/*",
    pdf: "application/pdf,.pdf",
    video: "video/*",
    documents:
      ".doc,.docx,.txt,.rtf,.odt,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain",
  };

  var team = null;
  var currentFolderId = null;
  var contextTarget = null;
  var pendingCreatePos = null;

  var el = {
    back: document.getElementById("files-back"),
    teamLabel: document.getElementById("files-team-label"),
    pageTitle: document.getElementById("files-page-title"),
    breadcrumb: document.getElementById("files-breadcrumb"),
    breadcrumbRoot: document.getElementById("files-breadcrumb-root"),
    workspace: document.getElementById("files-workspace"),
    workspaceHint: document.getElementById("files-workspace-hint"),
    workspaceItems: document.getElementById("files-workspace-items"),
    folderView: document.getElementById("files-folder-view"),
    folderItems: document.getElementById("files-folder-items"),
    folderEmpty: document.getElementById("files-folder-empty"),
    addBtn: document.getElementById("files-add-btn"),
    uploadInput: document.getElementById("files-upload-input"),
    contextMenu: document.getElementById("files-context-menu"),
  };

  function readStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (e) {
      return false;
    }
  }

  function getTeamIdFromUrl() {
    try {
      return new URLSearchParams(window.location.search).get("id");
    } catch (e) {
      return null;
    }
  }

  function loadTeam() {
    var teamId = getTeamIdFromUrl();

    if (teamId && window.StarlingUserTeams) {
      var fromList = window.StarlingUserTeams.getTeamById(teamId);
      if (fromList) {
        window.StarlingUserTeams.setActiveTeam(fromList);
        return fromList;
      }
    }

    if (window.StarlingUserTeams) {
      var active = window.StarlingUserTeams.getActiveTeam();
      if (active) return active;
    }

    // Account-scoped teams live in StarlingUserTeams; do not fall back to the shared key.
    if (window.StarlingUserTeams) return null;

    var raw = readStorage(STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function saveTeam() {
    if (!team) return;
    if (window.StarlingUserTeams) {
      window.StarlingUserTeams.upsertTeam(team);
      return;
    }
    writeStorage(STORAGE_KEY, JSON.stringify(team));
  }

  function ensureFolders() {
    if (!team) return [];
    if (!Array.isArray(team.fileFolders)) team.fileFolders = [];
    return team.fileFolders;
  }

  function filesPageUrl(t) {
    var base = "team-files.html";
    if (t && t.id) return base + "?id=" + encodeURIComponent(t.id);
    return base;
  }

  function teamPageUrl(t) {
    var base = "team-page.html";
    if (t && t.id) return base + "?id=" + encodeURIComponent(t.id);
    return base;
  }

  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function makeId(prefix) {
    return prefix + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function getKindMeta(kind) {
    for (var i = 0; i < FOLDER_KINDS.length; i++) {
      if (FOLDER_KINDS[i].id === kind) return FOLDER_KINDS[i];
    }
    return FOLDER_KINDS[0];
  }

  function getFolderById(id) {
    var folders = ensureFolders();
    for (var i = 0; i < folders.length; i++) {
      if (folders[i].id === id) return folders[i];
    }
    return null;
  }

  function uniqueFolderName(kind) {
    var meta = getKindMeta(kind);
    var folders = ensureFolders();
    var base = meta.defaultName;
    var names = folders.map(function (f) {
      return (f.name || "").toLowerCase();
    });
    if (names.indexOf(base.toLowerCase()) === -1) return base;
    var n = 2;
    while (names.indexOf((base + " (" + n + ")").toLowerCase()) !== -1) n++;
    return base + " (" + n + ")";
  }

  function createFolder(kind, x, y) {
    if (!team) return null;
    var folders = ensureFolders();
    var folder = {
      id: makeId("folder"),
      name: uniqueFolderName(kind),
      kind: kind,
      x: Math.max(16, x || 48),
      y: Math.max(16, y || 48),
      files: [],
      createdAt: new Date().toISOString(),
    };
    folders.push(folder);
    saveTeam();
    return folder;
  }

  function deleteFolder(id) {
    if (!team) return;
    var folders = ensureFolders();
    team.fileFolders = folders.filter(function (f) {
      return f.id !== id;
    });
    if (currentFolderId === id) {
      currentFolderId = null;
    }
    saveTeam();
  }

  function renameFolder(folder) {
    if (!folder) return;
    var next = window.prompt("Folder name", folder.name || "");
    if (next === null) return;
    next = next.trim();
    if (!next) return;
    folder.name = next;
    saveTeam();
  }

  function openFolder(id) {
    currentFolderId = id;
    render();
  }

  function closeFolderView() {
    currentFolderId = null;
    render();
  }

  function fileMatchesKind(file, kind) {
    if (!file) return false;
    var mime = (file.type || "").toLowerCase();
    var name = (file.name || "").toLowerCase();
    if (kind === "photos") return mime.indexOf("image/") === 0;
    if (kind === "video") return mime.indexOf("video/") === 0;
    if (kind === "pdf") return mime === "application/pdf" || name.endsWith(".pdf");
    if (kind === "documents") {
      if (mime.indexOf("text/") === 0) return true;
      return (
        name.endsWith(".doc") ||
        name.endsWith(".docx") ||
        name.endsWith(".txt") ||
        name.endsWith(".rtf") ||
        name.endsWith(".odt") ||
        mime.indexOf("word") !== -1 ||
        mime.indexOf("document") !== -1
      );
    }
    return false;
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

  function addFilesToFolder(folder, fileList) {
    if (!folder || !fileList || !fileList.length) return;
    var pending = fileList.length;
    var added = 0;

    function finishOne() {
      added += 1;
      if (added >= pending) {
        saveTeam();
        renderFolderContents();
      }
    }

    for (var i = 0; i < fileList.length; i++) {
      (function (file) {
        if (!fileMatchesKind(file, folder.kind)) {
          window.alert(
            '"' +
              file.name +
              '" is not allowed in a ' +
              getKindMeta(folder.kind).defaultName +
              " folder."
          );
          finishOne();
          return;
        }
        readFileAsDataUrl(file)
          .then(function (dataUrl) {
            if (!Array.isArray(folder.files)) folder.files = [];
            folder.files.push({
              id: makeId("file"),
              name: file.name,
              mimeType: file.type || "application/octet-stream",
              dataUrl: dataUrl,
              size: file.size || 0,
              addedAt: new Date().toISOString(),
            });
            finishOne();
          })
          .catch(function () {
            window.alert("Could not read " + file.name + ".");
            finishOne();
          });
      })(fileList[i]);
    }
  }

  function deleteFile(folder, fileId) {
    if (!folder || !Array.isArray(folder.files)) return;
    folder.files = folder.files.filter(function (f) {
      return f.id !== fileId;
    });
    saveTeam();
    renderFolderContents();
  }

  function openFile(file) {
    if (!file || !file.dataUrl) return;
    window.open(file.dataUrl, "_blank", "noopener,noreferrer");
  }

  function renderHeader() {
    if (!team) return;
    if (el.teamLabel) {
      el.teamLabel.textContent =
        (window.StarlingUserTeams && window.StarlingUserTeams.displayGroupName
          ? window.StarlingUserTeams.displayGroupName(team)
          : team.groupName || team.name) || "Team files";
    }
    if (el.pageTitle) {
      var openFolder = currentFolderId ? getFolderById(currentFolderId) : null;
      el.pageTitle.textContent = openFolder
        ? openFolder.name || "Folder"
        : "Shared workspace";
    }
    if (el.back) el.back.href = teamPageUrl(team);
  }

  function renderBreadcrumb() {
    if (!el.breadcrumb || !el.breadcrumbRoot) return;
    el.breadcrumb.innerHTML = "";

    var rootBtn = document.createElement("button");
    rootBtn.type = "button";
    rootBtn.className = "files-breadcrumb-item" + (currentFolderId ? "" : " is-current");
    rootBtn.textContent = "All folders";
    rootBtn.addEventListener("click", function () {
      closeFolderView();
    });
    el.breadcrumb.appendChild(rootBtn);

    if (currentFolderId) {
      var sep = document.createElement("span");
      sep.className = "files-breadcrumb-sep";
      sep.textContent = "/";
      sep.setAttribute("aria-hidden", "true");
      el.breadcrumb.appendChild(sep);

      var folder = getFolderById(currentFolderId);
      var currentBtn = document.createElement("button");
      currentBtn.type = "button";
      currentBtn.className = "files-breadcrumb-item is-current";
      currentBtn.textContent = folder ? folder.name : "Folder";
      el.breadcrumb.appendChild(currentBtn);
    }
  }

  function renderWorkspace() {
    if (!el.workspace || !el.workspaceItems) return;
    var folders = ensureFolders();
    el.workspace.hidden = !!currentFolderId;
    if (el.folderView) el.folderView.hidden = !currentFolderId;

    if (currentFolderId) return;

    el.workspaceItems.innerHTML = "";
    if (el.workspaceHint) el.workspaceHint.hidden = folders.length > 0;

    folders.forEach(function (folder) {
      var meta = getKindMeta(folder.kind);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "files-item files-item--" + folder.kind;
      btn.dataset.id = folder.id;
      btn.style.left = (folder.x || 48) + "px";
      btn.style.top = (folder.y || 48) + "px";
      btn.setAttribute("aria-label", folder.name + ", " + meta.label);
      btn.innerHTML =
        '<span class="files-item-icon" aria-hidden="true">' +
        escapeHtml(meta.icon) +
        "</span>" +
        '<span class="files-item-name">' +
        escapeHtml(folder.name) +
        "</span>";

      btn.addEventListener("dblclick", function (event) {
        event.preventDefault();
        openFolder(folder.id);
      });

      el.workspaceItems.appendChild(btn);
    });
  }

  function renderFileIcon(file, kind) {
    if (kind === "photos" && file.dataUrl) {
      return '<img class="files-file-thumb" src="' + escapeHtml(file.dataUrl) + '" alt="" />';
    }
    if (kind === "video" && file.dataUrl) {
      return (
        '<video class="files-file-thumb" muted preload="metadata"><source src="' +
        escapeHtml(file.dataUrl) +
        '"></video>'
      );
    }
    var icon = kind === "pdf" ? "📄" : kind === "video" ? "🎬" : kind === "documents" ? "📝" : "📎";
    return '<span class="files-file-icon" aria-hidden="true">' + icon + "</span>";
  }

  function renderFolderContents() {
    if (!currentFolderId || !el.folderItems) return;
    var folder = getFolderById(currentFolderId);
    if (!folder) {
      closeFolderView();
      return;
    }

    var files = Array.isArray(folder.files) ? folder.files : [];
    el.folderItems.innerHTML = "";

    if (el.folderEmpty) el.folderEmpty.hidden = files.length > 0;
    if (el.uploadInput) el.uploadInput.accept = ACCEPT_BY_KIND[folder.kind] || "*/*";

    files.forEach(function (file) {
      var item = document.createElement("button");
      item.type = "button";
      item.className = "files-file-item";
      item.dataset.id = file.id;
      item.innerHTML =
        renderFileIcon(file, folder.kind) +
        '<span class="files-file-name">' +
        escapeHtml(file.name) +
        "</span>";

      item.addEventListener("dblclick", function (event) {
        event.preventDefault();
        openFile(file);
      });

      el.folderItems.appendChild(item);
    });
  }

  function render() {
    renderHeader();
    renderBreadcrumb();
    renderWorkspace();
    renderFolderContents();
  }

  function ensureContextMenu() {
    if (!el.contextMenu) return;
    if (el.contextMenu.parentNode !== document.body) {
      document.body.appendChild(el.contextMenu);
    }
  }

  function closeContextMenu() {
    contextTarget = null;
    pendingCreatePos = null;
    if (!el.contextMenu) return;
    el.contextMenu.classList.remove("is-open");
    el.contextMenu.setAttribute("hidden", "");
    el.contextMenu.style.left = "";
    el.contextMenu.style.top = "";
    el.contextMenu.innerHTML = "";
    document.querySelectorAll(".files-item.is-selected").forEach(function (node) {
      node.classList.remove("is-selected");
    });
  }

  function openContextMenu(clientX, clientY, html) {
    if (!el.contextMenu) return;
    ensureContextMenu();
    el.contextMenu.innerHTML = html;
    el.contextMenu.classList.add("is-open");
    el.contextMenu.removeAttribute("hidden");
    el.contextMenu.style.left = clientX + "px";
    el.contextMenu.style.top = clientY + "px";

    requestAnimationFrame(function () {
      if (!el.contextMenu || !el.contextMenu.classList.contains("is-open")) return;
      var menuRect = el.contextMenu.getBoundingClientRect();
      var left = clientX;
      var top = clientY;
      var maxLeft = window.innerWidth - menuRect.width - 8;
      var maxTop = window.innerHeight - menuRect.height - 8;
      if (left > maxLeft) left = Math.max(8, maxLeft);
      if (top > maxTop) top = Math.max(8, maxTop);
      el.contextMenu.style.left = left + "px";
      el.contextMenu.style.top = top + "px";
    });

    el.contextMenu.querySelectorAll("[data-action]").forEach(function (btn) {
      btn.addEventListener("click", handleContextAction);
    });
  }

  function buildWorkspaceEmptyMenu() {
    var html = '<p class="files-context-menu-label">New folder</p>';
    FOLDER_KINDS.forEach(function (kind) {
      html +=
        '<button type="button" class="files-context-menu-item" data-action="create-' +
        kind.id +
        '" role="menuitem">' +
        escapeHtml(kind.icon + " " + kind.label) +
        "</button>";
    });
    return html;
  }

  function buildFolderItemMenu(folder) {
    return (
      '<button type="button" class="files-context-menu-item" data-action="open" role="menuitem">Open</button>' +
      '<button type="button" class="files-context-menu-item" data-action="rename" role="menuitem">Rename</button>' +
      '<button type="button" class="files-context-menu-item files-context-menu-item--danger" data-action="delete-folder" role="menuitem">Delete folder</button>'
    );
  }

  function buildFolderEmptyMenu() {
    return (
      '<button type="button" class="files-context-menu-item" data-action="add-files" role="menuitem">Add files…</button>'
    );
  }

  function buildFileItemMenu() {
    return (
      '<button type="button" class="files-context-menu-item" data-action="open-file" role="menuitem">Open</button>' +
      '<button type="button" class="files-context-menu-item files-context-menu-item--danger" data-action="delete-file" role="menuitem">Delete</button>'
    );
  }

  function handleContextAction(event) {
    var action = event.currentTarget.getAttribute("data-action");
    var savedTarget = contextTarget;
    var savedCreatePos = pendingCreatePos
      ? { x: pendingCreatePos.x, y: pendingCreatePos.y }
      : null;
    closeContextMenu();

    if (action && action.indexOf("create-") === 0) {
      var kind = action.replace("create-", "");
      var x = savedCreatePos ? savedCreatePos.x : 48;
      var y = savedCreatePos ? savedCreatePos.y : 48;
      createFolder(kind, x, y);
      renderWorkspace();
      return;
    }

    if (action === "open" && savedTarget && savedTarget.type === "folder") {
      openFolder(savedTarget.id);
      return;
    }

    if (action === "rename" && savedTarget && savedTarget.type === "folder") {
      var folder = getFolderById(savedTarget.id);
      renameFolder(folder);
      render();
      return;
    }

    if (action === "delete-folder" && savedTarget && savedTarget.type === "folder") {
      var targetFolder = getFolderById(savedTarget.id);
      if (!targetFolder) return;
      if (!window.confirm('Delete "' + targetFolder.name + '" and all files inside?')) return;
      deleteFolder(savedTarget.id);
      render();
      return;
    }

    if (action === "add-files") {
      if (el.uploadInput) el.uploadInput.click();
      return;
    }

    if (action === "open-file" && savedTarget && savedTarget.type === "file") {
      var parent = getFolderById(currentFolderId);
      if (!parent || !Array.isArray(parent.files)) return;
      for (var i = 0; i < parent.files.length; i++) {
        if (parent.files[i].id === savedTarget.id) {
          openFile(parent.files[i]);
          break;
        }
      }
      return;
    }

    if (action === "delete-file" && savedTarget && savedTarget.type === "file") {
      var folderRef = getFolderById(currentFolderId);
      if (!folderRef) return;
      if (!window.confirm("Delete this file?")) return;
      deleteFile(folderRef, savedTarget.id);
    }
  }

  function isEmptySpaceTarget(target) {
    if (!target) return false;
    if (currentFolderId) {
      return (
        target === el.folderView ||
        target === el.folderItems ||
        target === el.folderEmpty ||
        (el.folderView && el.folderView.contains(target) && !target.closest(".files-file-item"))
      );
    }
    return (
      target === el.workspace ||
      target === el.workspaceItems ||
      target === el.workspaceHint ||
      (el.workspace && el.workspace.contains(target) && !target.closest(".files-item"))
    );
  }

  function showContextMenu(event) {
    if (!isEmptySpaceTarget(event.target)) {
      var folderBtn = event.target.closest(".files-item");
      if (folderBtn && !currentFolderId) {
        event.preventDefault();
        event.stopPropagation();
        document.querySelectorAll(".files-item.is-selected").forEach(function (node) {
          node.classList.remove("is-selected");
        });
        folderBtn.classList.add("is-selected");
        contextTarget = { type: "folder", id: folderBtn.dataset.id };
        openContextMenu(event.clientX, event.clientY, buildFolderItemMenu());
        return;
      }

      var fileBtn = event.target.closest(".files-file-item");
      if (fileBtn && currentFolderId) {
        event.preventDefault();
        event.stopPropagation();
        contextTarget = { type: "file", id: fileBtn.dataset.id };
        openContextMenu(event.clientX, event.clientY, buildFileItemMenu());
      }
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    contextTarget = null;

    if (currentFolderId) {
      openContextMenu(event.clientX, event.clientY, buildFolderEmptyMenu());
      return;
    }

    var rect = el.workspaceItems ? el.workspaceItems.getBoundingClientRect() : null;
    pendingCreatePos = {
      x: rect ? event.clientX - rect.left : 48,
      y: rect ? event.clientY - rect.top : 48,
    };
    openContextMenu(event.clientX, event.clientY, buildWorkspaceEmptyMenu());
  }

  function bindEvents() {
    if (el.workspace) {
      el.workspace.addEventListener("contextmenu", showContextMenu);
      el.workspace.addEventListener("pointerdown", function (event) {
        if (event.button === 2) showContextMenu(event);
      });
    }

    if (el.folderView) {
      el.folderView.addEventListener("contextmenu", showContextMenu);
      el.folderView.addEventListener("pointerdown", function (event) {
        if (event.button === 2) showContextMenu(event);
      });
    }

    document.addEventListener("mousedown", function (event) {
      if (!el.contextMenu || !el.contextMenu.classList.contains("is-open")) return;
      if (event.button !== 0) return;
      if (el.contextMenu.contains(event.target)) return;
      closeContextMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeContextMenu();
    });

    window.addEventListener("resize", closeContextMenu);
    window.addEventListener("scroll", closeContextMenu, true);

    if (el.addBtn && el.uploadInput) {
      el.addBtn.addEventListener("click", function () {
        el.uploadInput.click();
      });

      el.uploadInput.addEventListener("change", function () {
        var folder = getFolderById(currentFolderId);
        if (!folder || !el.uploadInput.files) return;
        addFilesToFolder(folder, Array.from(el.uploadInput.files));
        el.uploadInput.value = "";
      });
    }
  }

  function init() {
    team = loadTeam();
    if (!team) {
      window.location.href = "my-teams.html";
      return;
    }
    ensureFolders();
    bindEvents();
    render();
  }

  window.StarlingFiles = {
    filesPageUrl: filesPageUrl,
    ensureFolders: ensureFolders,
  };

  if (document.body && document.body.classList.contains("files-page")) {
    init();
  }
})();
