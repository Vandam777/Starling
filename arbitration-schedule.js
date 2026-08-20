(function (global) {
  var SCHEDULE_MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  var SCHEDULE_WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  var getTeam = null;
  var saveTeam = null;
  var escapeHtml = null;

  var el = {
    calendar: null,
  };

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function dateToKey(year, monthIndex, day) {
    return year + "-" + pad2(monthIndex + 1) + "-" + pad2(day);
  }

  function parseDateKey(key) {
    var parts = String(key || "").split("-");
    if (parts.length !== 3) return null;
    var y = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10) - 1;
    var d = parseInt(parts[2], 10);
    if (isNaN(y) || isNaN(m) || isNaN(d)) return null;
    return { year: y, month: m, day: d };
  }

  function todayKey() {
    var t = new Date();
    return dateToKey(t.getFullYear(), t.getMonth(), t.getDate());
  }

  function isUserCreatedTeam(team) {
    return !!(
      team &&
      window.StarlingArbitrationRooms &&
      window.StarlingArbitrationRooms.isUserCreatedTeam &&
      window.StarlingArbitrationRooms.isUserCreatedTeam(team)
    );
  }

  function emptyScheduleData() {
    var now = new Date();
    return {
      viewYear: now.getFullYear(),
      viewMonth: now.getMonth(),
      selectedDate: todayKey(),
      tasks: {},
    };
  }

  function defaultScheduleData() {
    var tasks = {};
    var eventDays = [12, 13, 14, 16, 18, 19, 20, 21, 22, 25, 26, 27, 28, 29, 31];
    eventDays.forEach(function (day) {
      tasks[dateToKey(2026, 4, day)] = [];
    });
    return {
      viewYear: 2026,
      viewMonth: 4,
      selectedDate: "2026-05-29",
      tasks: tasks,
    };
  }

  function scheduleHasRealTasks(schedule) {
    if (!schedule || !schedule.tasks) return false;
    return Object.keys(schedule.tasks).some(function (key) {
      var tasks = schedule.tasks[key];
      return Array.isArray(tasks) && tasks.length > 0;
    });
  }

  function isDemoSchedulePollution(schedule) {
    if (!schedule || !schedule.tasks) return false;
    if (scheduleHasRealTasks(schedule)) return false;
    var keys = Object.keys(schedule.tasks);
    if (!keys.length) return false;
    var allEmpty = keys.every(function (key) {
      return Array.isArray(schedule.tasks[key]) && schedule.tasks[key].length === 0;
    });
    if (!allEmpty) return false;
    if (schedule.selectedDate === "2026-05-29") return true;
    if (schedule.viewYear === 2026 && schedule.viewMonth === 4) return true;
    return keys.indexOf("2026-05-12") !== -1;
  }

  function ensureSchedule() {
    var team = getTeam();
    if (!team) return null;
    if (isUserCreatedTeam(team)) {
      if (
        !team.schedule ||
        !team.schedule.tasks ||
        isDemoSchedulePollution(team.schedule)
      ) {
        team.schedule = emptyScheduleData();
        saveTeam();
      }
    } else if (!team.schedule || !team.schedule.tasks) {
      team.schedule = defaultScheduleData();
      saveTeam();
    }
    if (!team.schedule.selectedDate) {
      team.schedule.selectedDate = todayKey();
    }
    if (typeof team.schedule.viewYear !== "number") {
      var sel = parseDateKey(team.schedule.selectedDate);
      var now = new Date();
      team.schedule.viewYear = sel ? sel.year : now.getFullYear();
      team.schedule.viewMonth = sel ? sel.month : now.getMonth();
    }
    if (typeof team.schedule.viewMonth !== "number") {
      team.schedule.viewMonth = new Date().getMonth();
    }
    if (!team.schedule.tasks) team.schedule.tasks = {};
    return team.schedule;
  }

  function scheduleHasEvents(dateKey) {
    var team = getTeam();
    if (!team || !team.schedule || !team.schedule.tasks) return false;
    var tasks = team.schedule.tasks[dateKey];
    return Array.isArray(tasks) && tasks.length > 0;
  }

  function setScheduleSelectedDate(dateKey) {
    var schedule = ensureSchedule();
    if (!schedule) return;
    schedule.selectedDate = dateKey;
    var parsed = parseDateKey(dateKey);
    if (parsed) {
      schedule.viewYear = parsed.year;
      schedule.viewMonth = parsed.month;
    }
    saveTeam();
    renderScheduleCalendar();
  }

  function shiftScheduleMonth(delta) {
    var schedule = ensureSchedule();
    if (!schedule) return;
    var m = schedule.viewMonth + delta;
    var y = schedule.viewYear;
    if (m < 0) {
      m = 11;
      y -= 1;
    } else if (m > 11) {
      m = 0;
      y += 1;
    }
    schedule.viewMonth = m;
    schedule.viewYear = y;
    saveTeam();
    renderScheduleCalendar();
  }

  function renderScheduleCalendar() {
    if (!el.calendar || !getTeam()) return;
    var schedule = ensureSchedule();
    if (!schedule) return;

    var year = schedule.viewYear;
    var month = schedule.viewMonth;
    var first = new Date(year, month, 1);
    var startOffset = first.getDay();
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    var daysInPrev = new Date(year, month, 0).getDate();
    var selectedKey = schedule.selectedDate || todayKey();
    var today = todayKey();

    var html =
      '<div class="team-schedule-cal-header">' +
      '<button type="button" class="team-schedule-cal-nav" data-schedule-nav="prev" aria-label="Previous month">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>' +
      "</button>" +
      '<h3 class="team-schedule-cal-title">' +
      escapeHtml(SCHEDULE_MONTHS[month] + " " + year) +
      "</h3>" +
      '<button type="button" class="team-schedule-cal-nav" data-schedule-nav="next" aria-label="Next month">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>' +
      "</button>" +
      "</div>" +
      '<div class="team-schedule-weekdays">';

    SCHEDULE_WEEKDAYS.forEach(function (label) {
      html += '<span class="team-schedule-weekday">' + label + "</span>";
    });
    html += '</div><div class="team-schedule-days">';

    var totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
    if (totalCells < 42) totalCells = 42;

    for (var i = 0; i < totalCells; i++) {
      var dayNum;
      var cellYear = year;
      var cellMonth = month;
      var outside = false;

      if (i < startOffset) {
        dayNum = daysInPrev - startOffset + i + 1;
        cellMonth = month - 1;
        outside = true;
        if (cellMonth < 0) {
          cellMonth = 11;
          cellYear -= 1;
        }
      } else if (i >= startOffset + daysInMonth) {
        dayNum = i - startOffset - daysInMonth + 1;
        cellMonth = month + 1;
        outside = true;
        if (cellMonth > 11) {
          cellMonth = 0;
          cellYear += 1;
        }
      } else {
        dayNum = i - startOffset + 1;
      }

      var key = dateToKey(cellYear, cellMonth, dayNum);
      var classes = ["team-schedule-day"];
      if (outside) classes.push("team-schedule-day--outside");
      if (key === selectedKey) classes.push("team-schedule-day--selected");
      if (key === today) classes.push("team-schedule-day--today");
      var hasDot = scheduleHasEvents(key);

      html +=
        '<button type="button" class="' +
        classes.join(" ") +
        '" data-schedule-date="' +
        escapeHtml(key) +
        '">' +
        escapeHtml(String(dayNum)) +
        (hasDot ? '<span class="team-schedule-day-dot" aria-hidden="true"></span>' : "") +
        "</button>";
    }

    html += "</div>";
    el.calendar.innerHTML = html;
  }

  function handleScheduleCalendarClick(event) {
    var btn = event.target.closest("[data-schedule-date]");
    if (!btn) return;
    setScheduleSelectedDate(btn.getAttribute("data-schedule-date"));
  }

  function handleScheduleCalendarNav(event) {
    var nav = event.target.closest("[data-schedule-nav]");
    if (!nav) return;
    shiftScheduleMonth(nav.getAttribute("data-schedule-nav") === "next" ? 1 : -1);
  }

  function bindSchedule() {
    if (!el.calendar) return;
    el.calendar.addEventListener("click", function (event) {
      if (event.target.closest("[data-schedule-nav]")) {
        handleScheduleCalendarNav(event);
        return;
      }
      handleScheduleCalendarClick(event);
    });
  }

  function init(options) {
    if (!options || typeof options.getTeam !== "function") return;
    getTeam = options.getTeam;
    saveTeam = options.saveTeam || function () {};
    escapeHtml =
      options.escapeHtml ||
      function (str) {
        var div = document.createElement("div");
        div.textContent = str;
        return div.innerHTML;
      };

    el.calendar = document.getElementById("team-schedule-calendar");
    if (!el.calendar) return;

    ensureSchedule();
    renderScheduleCalendar();
    bindSchedule();
  }

  global.StarlingTeamSchedule = {
    init: init,
    render: renderScheduleCalendar,
  };
})(window);
