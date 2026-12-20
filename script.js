// Лабораторна робота №3, варіант 1.
// Пошук найбільш спекотного дня у таблиці метеоданих (стовпець TMPMAX).
// Автор: Муленко Станіслав, КІУКІу-25-1.

"use strict";

// Повертає номер стовпця за назвою заголовка (перший збіг)
function findColumn(table, name) {
  const headers = table.rows[0].cells;
  for (let i = 0; i < headers.length; i++) {
    if (headers[i].textContent.trim() === name) {
      return i;
    }
  }
  return -1;
}

// Перетворює дату з формату РРРР-ММ-ДД у ДД.ММ.РРРР
function formatDate(iso) {
  const parts = iso.split("-");
  return parts[2] + "." + parts[1] + "." + parts[0];
}

// Збирає всі рядки з коректною максимальною температурою
function collectDays(table) {
  const dateCol = findColumn(table, "DATE_OBS");
  const tmaxCol = findColumn(table, "TMPMAX");
  const days = [];

  for (let i = 1; i < table.rows.length; i++) {
    const row = table.rows[i];
    const text = row.cells[tmaxCol].textContent.trim();
    if (text === "") {
      continue; // немає даних за цей день
    }
    const value = parseFloat(text); // ".4" та "-.2" також коректно розпізнаються
    if (isNaN(value)) {
      continue;
    }
    days.push({ row: row, date: row.cells[dateCol].textContent.trim(), temp: value });
  }
  return days;
}

let highlighted = [];

function showHottest() {
  const table = document.getElementById("meteo");
  const result = document.getElementById("result");
  const count = parseInt(document.getElementById("top-count").value, 10);

  // зняти попереднє підсвічування
  highlighted.forEach(function (row) {
    row.classList.remove("hot", "hottest");
  });

  const days = collectDays(table);
  if (days.length === 0) {
    result.textContent = "У таблиці немає даних про температуру.";
    return;
  }

  // пошук максимуму одним проходом
  let max = days[0].temp;
  for (const day of days) {
    if (day.temp > max) {
      max = day.temp;
    }
  }
  const hottest = days.filter(function (day) {
    return day.temp === max;
  });

  // топ-N найспекотніших днів (сортування копії масиву за спаданням)
  const top = days.slice().sort(function (a, b) {
    return b.temp - a.temp;
  }).slice(0, count);

  let html = "<p class=\"answer\">Найбільш спекотний день: <b>" +
    hottest.map(function (d) { return formatDate(d.date); }).join(", ") +
    "</b>, температура <b>" + max.toFixed(1) + " °C</b>.</p>" +
    "<p>Проаналізовано днів з даними: " + days.length + " із " + (table.rows.length - 1) + ".</p>";

  if (count > 1) {
    html += "<ol class=\"top\">";
    top.forEach(function (d) {
      html += "<li><a href=\"#\" data-date=\"" + d.date + "\">" + formatDate(d.date) +
        "</a> – " + d.temp.toFixed(1) + " °C</li>";
    });
    html += "</ol>";
  }
  result.innerHTML = html;

  top.forEach(function (d) {
    d.row.classList.add("hot");
  });
  hottest.forEach(function (d) {
    d.row.classList.add("hottest");
  });
  highlighted = top.map(function (d) { return d.row; }).concat(hottest.map(function (d) { return d.row; }));

  // перехід до рядка таблиці при кліку на дату у списку
  result.querySelectorAll("a[data-date]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      const day = top.find(function (d) { return d.date === link.dataset.date; });
      day.row.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });
}

document.getElementById("find-btn").addEventListener("click", showHottest);
