(function () {
  var data = window.StarlingDaos;
  if (!data) return;

  var typeListEl = document.getElementById("joinDaoTypeList");
  var rowsEl = document.getElementById("join-dao-rows");
  var searchInput = document.getElementById("join-dao-query");
  var meta = document.getElementById("join-dao-meta");
  var emptyState = document.getElementById("join-dao-empty");
  var activeCategory = "all";
  var searchQuery = "";
  var typeButtons = [];

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
  }

  function isSignedIn() {
    return !!(
      window.StarlingSession &&
      window.StarlingSession.getUser &&
      window.StarlingSession.getUser()
    );
  }

  function filteredDaos() {
    var query = searchQuery.trim().toLowerCase();
    return data.getCatalog().filter(function (dao) {
      if (activeCategory !== "all" && dao.category !== activeCategory) return false;
      if (!query) return true;
      var haystack = [dao.name, dao.mission, dao.categoryLabel]
        .join(" ")
        .toLowerCase();
      return haystack.indexOf(query) !== -1;
    });
  }

  function renderTypes() {
    if (!typeListEl) return;
    typeListEl.innerHTML = "";
    typeButtons = [];
    var catalog = data.getCatalog();
    (data.categories || []).forEach(function (category) {
      var count =
        category.id === "all"
          ? catalog.length
          : catalog.filter(function (dao) {
              return dao.category === category.id;
            }).length;
      var li = document.createElement("li");
      var button = document.createElement("button");
      button.type = "button";
      button.className = "join-type-btn" + (category.id === activeCategory ? " is-active" : "");
      button.setAttribute("data-category", category.id);
      button.setAttribute("aria-pressed", category.id === activeCategory ? "true" : "false");
      button.innerHTML =
        escapeHtml(category.label) +
        '<span class="join-type-count">' +
        count +
        "</span>";
      button.addEventListener("click", function () {
        activeCategory = category.id;
        renderTypes();
        renderRows();
      });
      li.appendChild(button);
      typeListEl.appendChild(li);
      typeButtons.push(button);
    });
  }

  function renderRows() {
    if (!rowsEl) return;
    var daos = filteredDaos();
    rowsEl.innerHTML = "";
    if (meta) {
      meta.textContent =
        daos.length === 1 ? "Showing 1 DAO" : "Showing " + daos.length + " DAOs";
    }
    if (emptyState) {
      emptyState.classList.toggle("is-hidden", daos.length > 0);
    }
    daos.forEach(function (dao) {
      var joined = data.isJoined(dao.id);
      var tr = document.createElement("tr");
      tr.innerHTML =
        "<td>" +
        '<a href="dao-page.html?id=' +
        encodeURIComponent(dao.id) +
        '">' +
        escapeHtml(dao.name) +
        "</a>" +
        "</td>" +
        "<td>" +
        escapeHtml(dao.categoryLabel || "DAO") +
        "</td>" +
        "<td>" +
        escapeHtml(String(dao.members || 1)) +
        "</td>" +
        "<td>" +
        escapeHtml(data.formatTreasury(dao.treasuryKas)) +
        "</td>" +
        "<td>" +
        escapeHtml(String(dao.openProposals || 0)) +
        "</td>" +
        "<td>" +
        (joined
          ? '<span class="btn-join-action btn-join-action--joined">Joined</span>'
          : '<button type="button" class="btn-join-action btn-join-action--request" data-join="' +
            escapeHtml(dao.id) +
            '">Join</button>') +
        "</td>";
      rowsEl.appendChild(tr);
    });

    rowsEl.querySelectorAll("[data-join]").forEach(function (button) {
      button.addEventListener("click", function () {
        if (!isSignedIn()) {
          window.location.href = "auth.html#signin";
          return;
        }
        data.joinDao(button.getAttribute("data-join"));
        window.location.href = "my-teams.html#daos";
      });
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      searchQuery = searchInput.value || "";
      renderRows();
    });
  }

  renderTypes();
  renderRows();
})();
