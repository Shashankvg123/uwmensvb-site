// ==== EVENTS (edit here) ====
// Dates in YYYY-MM-DD. Times shown in the list below the calendar.
// Using 2025 for the provided Sept/Oct dates.
const EVENTS = [
  // Open Gyms
  { date: '2025-09-23', title: 'Open Gym', time: '8:30 PM – 10:30 PM', location: 'IMA Gym C', teams: 'All' },
  { date: '2025-09-25', title: 'Open Gym', time: '8:30 PM – 10:30 PM', location: 'IMA Gym C', teams: 'All' },
  { date: '2025-09-28', title: 'Open Gym', time: '4:00 PM – 6:00 PM',   location: 'IMA Gym C', teams: 'All' },

  // Tryouts
  { date: '2025-09-30', title: 'Tryouts',  time: '8:30 PM – 10:30 PM', location: 'IMA Gym C', teams: 'All' },
  { date: '2025-10-02', title: 'Tryouts',  time: '8:30 PM – 10:30 PM', location: 'IMA Gym C', teams: 'All' },
  { date: '2025-10-05', title: 'Tryouts',  time: '4:00 PM – 6:00 PM',   location: 'IMA Gym C', teams: 'All' },
  { date: '2025-10-07', title: 'Tryouts',  time: '8:30 PM – 10:30 PM', location: 'IMA Gym C', teams: 'All' },
];
// ==== END EVENTS ====

document.addEventListener('DOMContentLoaded', () => {
  const monthEl = document.getElementById('monthLabel');
  const gridEl  = document.getElementById('calGrid');
  const listEl  = document.getElementById('eventList');
  const prevBtn = document.getElementById('prevMonth');
  const nextBtn = document.getElementById('nextMonth');
  const todayBtn= document.getElementById('todayBtn');

  if (!monthEl || !gridEl || !listEl) {
    console.error('Calendar elements not found. Check IDs in schedule.html.');
    return;
  }

  function ymdToDate(ymd) {
    const [y, m, d] = ymd.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  function sameDay(a, b) {
    return a.getFullYear() === b.getFullYear() &&
           a.getMonth() === b.getMonth() &&
           a.getDate() === b.getDate();
  }
  function labelFor(date) {
    return new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(date);
  }
  function eventsForDay(date) {
    return EVENTS.filter(e => sameDay(ymdToDate(e.date), date));
  }
  function eventsForMonth(year, monthIndex) {
    return EVENTS.filter(e => {
      const d = ymdToDate(e.date);
      return d.getFullYear() === year && d.getMonth() === monthIndex;
    }).sort((a,b) => ymdToDate(a.date) - ymdToDate(b.date));
  }

  let viewDate = new Date(); // current month
  viewDate.setDate(1);

  function render() {
    const first = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
    monthEl.textContent = labelFor(first);

    // Start grid on the Sunday on/before the 1st
    const start = new Date(first);
    start.setDate(first.getDate() - first.getDay());

    gridEl.innerHTML = '';
    const today = new Date();

    for (let i = 0; i < 42; i++) {
      const cellDate = new Date(start);
      cellDate.setDate(start.getDate() + i);

      const cell = document.createElement('div');
      cell.className = 'cal-cell' +
        (cellDate.getMonth() !== viewDate.getMonth() ? ' muted' : '') +
        (sameDay(cellDate, today) ? ' today' : '');

      const dateLabel = document.createElement('div');
      dateLabel.className = 'date';
      dateLabel.textContent = cellDate.getDate();
      cell.appendChild(dateLabel);

      const dayEvents = eventsForDay(cellDate);
      if (dayEvents.length) {
        const items = document.createElement('div');
        items.className = 'items';
        dayEvents.forEach(e => {
          const line = document.createElement('div');
          line.innerHTML = '<span class="dot"></span>' + e.title;
          items.appendChild(line);
        });
        cell.appendChild(items);
      }

      gridEl.appendChild(cell);
    }

    // List for the visible month
    const monthEvents = eventsForMonth(viewDate.getFullYear(), viewDate.getMonth());
    listEl.innerHTML = '';
    if (!monthEvents.length) {
      const none = document.createElement('div');
      none.className = 'event-card';
      none.innerHTML = '<h3>No events this month</h3><div class="meta">Check back soon.</div>';
      listEl.appendChild(none);
    } else {
      monthEvents.forEach(e => {
        const d = ymdToDate(e.date);
        const card = document.createElement('div');
        card.className = 'event-card';
        card.innerHTML = `
          <h3>${e.title}</h3>
          <div class="meta">
            <strong>${d.toLocaleDateString()}</strong>
            ${e.time ? '&middot; ' + e.time : ''}
            ${e.location ? '&middot; ' + e.location : ''}
            ${e.teams ? '&middot; ' + e.teams : ''}
          </div>
        `;
        listEl.appendChild(card);
      });
    }
  }

  // Navigation
  prevBtn?.addEventListener('click', () => {
    viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1);
    render();
  });
  nextBtn?.addEventListener('click', () => {
    viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1);
    render();
  });
  todayBtn?.addEventListener('click', () => {
    viewDate = new Date();
    viewDate.setDate(1);
    render();
  });

  render();
});
