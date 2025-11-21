import { Temporal } from '@js-temporal/polyfill';

export default function(eleventyConfig, options = {}) {
  const defaultOptions = {
    collections: ['posts'],
    calendarClass: 'publishing-calendar',
    dayClass: 'calendar-day',
    postClass: 'calendar-post',
    navClass: 'calendar-nav',
    colors: {
      header: '#f0f0f0',
      today: '#e0f7fa',
      past: '#f5f5f5',
      future: '#fff'
    },
    layout: 'grid'
  };

  const opts = { ...defaultOptions, ...options };

  eleventyConfig.addShortcode('publishingCalendar', function(month, year) {
    const currentDate = Temporal.Now.plainDateISO();
    const targetMonth = month ? Temporal.PlainYearMonth.from({ year: parseInt(year), month: parseInt(month) }) : Temporal.PlainYearMonth.from(currentDate);
    const startOfMonth = targetMonth.toPlainDate({ day: 1 });
    const endOfMonth = targetMonth.toPlainDate({ day: targetMonth.daysInMonth });
    const startOfWeek = startOfMonth.subtract({ days: startOfMonth.dayOfWeek - 1 }); // Monday start
    const endOfWeek = endOfMonth.add({ days: 7 - endOfMonth.dayOfWeek });

    // Collect posts
    const allPosts = [];
    opts.collections.forEach(collectionName => {
      if (this.ctx.collections[collectionName]) {
        allPosts.push(...this.ctx.collections[collectionName]);
      }
    });

    // Group posts by date
    const postsByDate = {};
    allPosts.forEach(post => {
      if (post.date) {
        const postDate = Temporal.PlainDate.from(post.date);
        const dateKey = postDate.toString();
        if (!postsByDate[dateKey]) postsByDate[dateKey] = [];
        postsByDate[dateKey].push(post);
      }
    });

    // Generate calendar HTML
    let html = `<div class="${opts.calendarClass}">`;
    html += `<div class="${opts.navClass}">`;
    const prevMonth = targetMonth.subtract({ months: 1 });
    const nextMonth = targetMonth.add({ months: 1 });
    html += `<a href="?month=${prevMonth.month}&year=${prevMonth.year}">Previous</a>`;
    html += `<h2>${targetMonth.toLocaleString('en', { month: 'long', year: 'numeric' })}</h2>`;
    html += `<a href="?month=${nextMonth.month}&year=${nextMonth.year}">Next</a>`;
    html += `</div>`;

    html += `<div class="calendar-grid">`;
    const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    daysOfWeek.forEach(day => {
      html += `<div class="calendar-header">${day}</div>`;
    });

    let date = startOfWeek;
    while (Temporal.PlainDate.compare(date, endOfWeek) <= 0) {
      const dateKey = date.toString();
      const isCurrentMonth = date.month === targetMonth.month;
      const isToday = Temporal.PlainDate.compare(date, currentDate) === 0;
      const isPast = Temporal.PlainDate.compare(date, currentDate) < 0;
      let dayClass = opts.dayClass;
      if (!isCurrentMonth) dayClass += ' other-month';
      if (isToday) dayClass += ' today';
      if (isPast) dayClass += ' past';
      else dayClass += ' future';

      html += `<div class="${dayClass}" style="background-color: ${isToday ? opts.colors.today : isPast ? opts.colors.past : opts.colors.future};">`;
      html += `<div class="day-number">${date.day}</div>`;
      if (postsByDate[dateKey]) {
        postsByDate[dateKey].forEach(post => {
          const fileName = post.inputPath.split('/').pop();
          const contentType = post.data?.contentType || 'post';
          html += `<div class="${opts.postClass} ${contentType}">`;
          html += `<a href="${post.url}">${post.data.title}</a>`;
          html += `<span class="filename">(${fileName})</span>`;
          html += `</div>`;
        });
      }
      html += `</div>`;
      date = date.add({ days: 1 });
    }
    html += `</div>`;
    html += `</div>`;

    // Add some basic CSS
    const css = `
      <style>
        .${opts.calendarClass} { font-family: Arial, sans-serif; }
        .calendar-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 1px; }
        .calendar-header { background-color: ${opts.colors.header}; padding: 10px; text-align: center; font-weight: bold; }
        .${opts.dayClass} { min-height: 100px; padding: 5px; border: 1px solid #ccc; }
        .other-month { opacity: 0.5; }
        .${opts.postClass} { margin: 2px 0; font-size: 0.8em; }
        .filename { font-size: 0.7em; color: #666; }
        .${opts.navClass} { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
      </style>
    `;

    return css + html;
  });
};