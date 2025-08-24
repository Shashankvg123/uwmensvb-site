(function () {
    // Helpers
    function parseStartDateTime(evt) {
      const [y, m, d] = evt.date.split('-').map(Number);
      let hours = 0, minutes = 0;
  
      if (evt.time && evt.time.toLowerCase() !== 'all day') {
        const startStr = evt.time.split(/[-–—]/)[0].trim(); // take part before dash
        const match = startStr.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
        if (match) {
          let h = parseInt(match[1], 10);
          const mins = match[2] ? parseInt(match[2], 10) : 0;
          const ampm = match[3].toUpperCase();
          if (ampm === 'PM' && h !== 12) h += 12;
          if (ampm === 'AM' && h === 12) h = 0;
          hours = h; minutes = mins;
        }
      }
      return new Date(y, (m - 1), d, hours, minutes, 0, 0);
    }
  
    function getNextUpcomingEvent(list) {
      const now = new Date();
      return list
        .map(e => ({ ...e, start: parseStartDateTime(e) }))
        .filter(e => !isNaN(e.start) && e.start >= now)
        .sort((a, b) => a.start - b.start)[0] || null;
    }
  
    function renderNextEvent() {
      const card = document.getElementById('nextEventCard');
      if (!card) return;
  
      const events = (window.EVENTS || []);
      if (!events.length) {
        card.innerHTML = `<h3>No upcoming events</h3>
          <div class="meta">Check back soon, or see the <a href="schedule.html">full schedule</a>.</div>`;
        return;
      }
  
      const evt = getNextUpcomingEvent(events);
      if (!evt) {
        card.innerHTML = `<h3>No upcoming events</h3>
          <div class="meta">Check back soon, or see the <a href="schedule.html">full schedule</a>.</div>`;
        return;
      }
  
      const dateStr = evt.start.toLocaleDateString(undefined, {
        weekday: 'short', month: 'short', day: 'numeric'
      });
  
      card.innerHTML = `
        <h3>${evt.title}</h3>
        <div class="meta">
          <strong>${dateStr}</strong>
          ${evt.time ? ' &middot; ' + evt.time : ''}
          ${evt.location ? ' &middot; ' + evt.location : ''}
          ${evt.teams ? ' &middot; ' + evt.teams : ''}
        </div>
        <p style="margin:.5rem 0 0 0;">
          <a href="schedule.html" aria-label="See full schedule">See full schedule →</a>
        </p>
      `;
    }
  
    document.addEventListener('DOMContentLoaded', renderNextEvent);
  })();
  