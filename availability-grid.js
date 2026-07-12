(function (global) {
  var SLOTS_PER_HOUR = 4;
  var HOURS = 24;
  var TOTAL_SLOTS = HOURS * SLOTS_PER_HOUR;
  var WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function slotKey(dayIndex, slotIndex) {
    return dayIndex + ":" + slotIndex;
  }

  function parseSlotKey(key) {
    var parts = String(key || "").split(":");
    if (parts.length !== 2) return null;
    var day = parseInt(parts[0], 10);
    var slot = parseInt(parts[1], 10);
    if (isNaN(day) || isNaN(slot)) return null;
    return { day: day, slot: slot };
  }

  function formatHourLabel(hour) {
    if (hour === 0) return "12:00 am";
    if (hour < 12) return hour + ":00 am";
    if (hour === 12) return "12:00 pm";
    return hour - 12 + ":00 pm";
  }

  function selectionToSet(selection) {
    var set = new Set();
    if (!selection) return set;
    if (selection instanceof Set) {
      selection.forEach(function (key) {
        set.add(String(key));
      });
      return set;
    }
    if (Array.isArray(selection)) {
      selection.forEach(function (key) {
        set.add(String(key));
      });
    }
    return set;
  }

  function mount(container, options) {
    if (!container) return null;

    options = options || {};
    var dayCount = typeof options.days === "number" ? options.days : 7;
    var readOnly = !!options.readOnly;
    var selected = selectionToSet(options.selected);
    var onChange = typeof options.onChange === "function" ? options.onChange : null;

    var painting = false;
    var paintMode = true;
    var anchorDay = null;
    var anchorSlot = null;
    var activePointerId = null;
    var slotButtons = {};

    container.innerHTML = "";
    container.classList.add("avail-grid");
    if (readOnly) container.classList.add("avail-grid--readonly");

    var header = document.createElement("div");
    header.className = "avail-grid-header";
    header.setAttribute("aria-hidden", "true");

    var gutter = document.createElement("div");
    gutter.className = "avail-grid-header-gutter";
    header.appendChild(gutter);

    var dayLabels = [];
    for (var d = 0; d < dayCount; d += 1) {
      var label = WEEKDAY_LABELS[d] || "Day " + (d + 1);
      dayLabels.push(label);
      var dayLabel = document.createElement("div");
      dayLabel.className = "avail-grid-day-label";
      dayLabel.textContent = label;
      header.appendChild(dayLabel);
    }

    var scroll = document.createElement("div");
    scroll.className = "avail-grid-scroll";
    scroll.setAttribute("tabindex", "0");
    scroll.setAttribute("role", "grid");
    scroll.setAttribute("aria-label", "Weekly availability");

    var body = document.createElement("div");
    body.className = "avail-grid-body";

    for (var hour = 0; hour < HOURS; hour += 1) {
      var row = document.createElement("div");
      row.className = "avail-grid-hour-row";

      var timeLabel = document.createElement("div");
      timeLabel.className = "avail-grid-time-label";
      timeLabel.textContent = formatHourLabel(hour);
      row.appendChild(timeLabel);

      for (var day = 0; day < dayCount; day += 1) {
        var col = document.createElement("div");
        col.className = "avail-grid-day-col";
        col.setAttribute("data-day", String(day));

        for (var quarter = 0; quarter < SLOTS_PER_HOUR; quarter += 1) {
          var slotIndex = hour * SLOTS_PER_HOUR + quarter;
          var key = slotKey(day, slotIndex);
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "avail-slot";
          btn.setAttribute("data-day", String(day));
          btn.setAttribute("data-slot", String(slotIndex));
          btn.setAttribute("aria-pressed", selected.has(key) ? "true" : "false");
          btn.setAttribute(
            "aria-label",
            formatSlotAria(dayLabels[day], slotIndex)
          );
          if (selected.has(key)) btn.classList.add("is-selected");
          if (readOnly) btn.disabled = true;
          slotButtons[key] = btn;
          col.appendChild(btn);
        }

        row.appendChild(col);
      }

      body.appendChild(row);
    }

    scroll.appendChild(body);
    container.appendChild(header);
    container.appendChild(scroll);

    function formatSlotAria(weekday, slotIndex) {
      var totalMinutes = slotIndex * 15;
      var h = Math.floor(totalMinutes / 60);
      var m = totalMinutes % 60;
      var endMinutes = totalMinutes + 15;
      var eh = Math.floor(endMinutes / 60);
      var em = endMinutes % 60;
      return (
        weekday +
        ", " +
        formatClock(h, m) +
        " to " +
        formatClock(eh, em)
      );
    }

    function formatClock(hour, minute) {
      var h12 = hour % 12;
      if (h12 === 0) h12 = 12;
      var suffix = hour < 12 ? "am" : "pm";
      return h12 + ":" + pad2(minute) + " " + suffix;
    }

    function applySlot(day, slotIndex, isSelected) {
      var key = slotKey(day, slotIndex);
      var btn = slotButtons[key];
      if (!btn) return;
      if (isSelected) {
        selected.add(key);
        btn.classList.add("is-selected");
        btn.setAttribute("aria-pressed", "true");
      } else {
        selected.delete(key);
        btn.classList.remove("is-selected");
        btn.setAttribute("aria-pressed", "false");
      }
    }

    function notifyChange() {
      if (onChange) onChange(getSelection());
    }

    function paintSlot(day, slotIndex) {
      applySlot(day, slotIndex, paintMode);
    }

    function slotAtPoint(clientX, clientY) {
      if (typeof document.elementFromPoint !== "function") return null;

      var node = document.elementFromPoint(clientX, clientY);
      if (!node) return null;

      var btn = node.closest ? node.closest(".avail-slot") : null;
      if (btn && container.contains(btn)) {
        return {
          day: parseInt(btn.getAttribute("data-day"), 10),
          slot: parseInt(btn.getAttribute("data-slot"), 10),
        };
      }

      var col = node.closest ? node.closest(".avail-grid-day-col") : null;
      if (!col || !container.contains(col)) return null;

      var rect = col.getBoundingClientRect();
      if (!rect.height) return null;

      var day = parseInt(col.getAttribute("data-day"), 10);
      var hourRow = col.closest(".avail-grid-hour-row");
      if (!hourRow) return null;

      var hourRows = body.querySelectorAll(".avail-grid-hour-row");
      var hourIndex = -1;
      for (var i = 0; i < hourRows.length; i += 1) {
        if (hourRows[i] === hourRow) {
          hourIndex = i;
          break;
        }
      }
      if (hourIndex < 0) return null;

      var quarter = Math.min(
        SLOTS_PER_HOUR - 1,
        Math.max(0, Math.floor(((clientY - rect.top) / rect.height) * SLOTS_PER_HOUR))
      );

      return {
        day: day,
        slot: hourIndex * SLOTS_PER_HOUR + quarter,
      };
    }

    function paintRectangle(fromDay, fromSlot, toDay, toSlot) {
      var minDay = Math.min(fromDay, toDay);
      var maxDay = Math.max(fromDay, toDay);
      var minSlot = Math.min(fromSlot, toSlot);
      var maxSlot = Math.max(fromSlot, toSlot);
      var changed = false;

      for (var d = minDay; d <= maxDay; d += 1) {
        for (var s = minSlot; s <= maxSlot; s += 1) {
          var key = slotKey(d, s);
          var shouldSelect = paintMode;
          if (shouldSelect !== selected.has(key)) {
            paintSlot(d, s);
            changed = true;
          }
        }
      }

      if (changed) notifyChange();
    }

    function paintAtPoint(clientX, clientY) {
      if (anchorDay === null || anchorSlot === null) return;
      var pos = slotAtPoint(clientX, clientY);
      if (!pos || isNaN(pos.day) || isNaN(pos.slot)) return;
      paintRectangle(anchorDay, anchorSlot, pos.day, pos.slot);
    }

    function handlePointerDown(event) {
      if (readOnly || event.button !== 0) return;
      var pos = slotAtPoint(event.clientX, event.clientY);
      if (!pos || isNaN(pos.day) || isNaN(pos.slot)) return;

      event.preventDefault();
      painting = true;
      activePointerId = event.pointerId;
      anchorDay = pos.day;
      anchorSlot = pos.slot;
      paintMode = !selected.has(slotKey(pos.day, pos.slot));
      container.classList.add("is-painting");

      if (scroll.setPointerCapture) {
        try {
          scroll.setPointerCapture(event.pointerId);
        } catch (e) {
          /* ignore */
        }
      }

      paintRectangle(anchorDay, anchorSlot, anchorDay, anchorSlot);
    }

    function handlePointerMove(event) {
      if (!painting || readOnly || event.pointerId !== activePointerId) return;
      event.preventDefault();
      paintAtPoint(event.clientX, event.clientY);
    }

    function endPainting(event) {
      if (!painting) return;
      if (event && event.pointerId !== activePointerId) return;

      painting = false;
      activePointerId = null;
      anchorDay = null;
      anchorSlot = null;
      container.classList.remove("is-painting");

      if (scroll.releasePointerCapture) {
        try {
          scroll.releasePointerCapture(event.pointerId);
        } catch (e) {
          /* ignore */
        }
      }
    }

    scroll.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", endPainting);
    window.addEventListener("pointercancel", endPainting);

    function getSelection() {
      return Array.from(selected).sort();
    }

    function setSelection(next) {
      selected = selectionToSet(next);
      Object.keys(slotButtons).forEach(function (key) {
        var btn = slotButtons[key];
        var on = selected.has(key);
        btn.classList.toggle("is-selected", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    function destroy() {
      scroll.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", endPainting);
      window.removeEventListener("pointercancel", endPainting);
      container.innerHTML = "";
      container.classList.remove("avail-grid", "avail-grid--readonly", "is-painting");
    }

    return {
      getSelection: getSelection,
      setSelection: setSelection,
      destroy: destroy,
      getDayLabels: function () {
        return dayLabels.slice();
      },
    };
  }

  function serializeSelection(selection) {
    return JSON.stringify(selection || []);
  }

  function deserializeSelection(raw) {
    try {
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  var STORAGE_KEY = "starling-meeting-availability";

  function loadSelection(storageId) {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var data = JSON.parse(raw);
      if (!data || typeof data !== "object") return [];
      var entry = data[storageId];
      if (!entry || !Array.isArray(entry.slots)) return [];
      return entry.slots;
    } catch (e) {
      return [];
    }
  }

  function saveSelection(storageId, name, slots) {
    var payload = {};
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) payload = JSON.parse(raw) || {};
    } catch (e) {
      payload = {};
    }
    payload[storageId] = {
      name: name || "",
      slots: slots || [],
      updatedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      return true;
    } catch (e) {
      return false;
    }
  }

  global.StarlingAvailabilityGrid = {
    mount: mount,
    loadSelection: loadSelection,
    saveSelection: saveSelection,
    serialize: serializeSelection,
    deserialize: deserializeSelection,
    STORAGE_KEY: STORAGE_KEY,
    TOTAL_SLOTS: TOTAL_SLOTS,
    SLOTS_PER_HOUR: SLOTS_PER_HOUR,
    HOURS: HOURS,
    parseSlotKey: parseSlotKey,
    slotKey: slotKey,
  };
})(window);
