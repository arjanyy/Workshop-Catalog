// Kapitulli 10 – funksione pa varësi nga DOM. Testojini me node --test.
export class Workshop {
  constructor(raw) { Object.assign(this, raw); }
  // TODO 1: Klasa / metodat
  getLabel() {
    /* TODO_1_START */
    return `${this.title} — ${this.hours} orë`;
    /* TODO_1_END */
  }
}

// TODO 2: filter, sort pa ndryshuar array-n origjinale.
export function filterWorkshops(rows, query = '', category = 'all', sortBy = 'hoursDesc') {
  /* TODO_2_START */
  const needle = String(query).trim().toLowerCase();
  // filter() kthen tashmë një array të ri, pra sort() më poshtë nuk e prek origjinalin.
  const result = rows.filter(row =>
    row.title.toLowerCase().includes(needle) &&
    (category === 'all' || row.category === category)
  );
  // Për siguri, renditja bëhet mbi një kopje eksplicite.
  return [...result].sort((a, b) =>
    sortBy === 'titleAsc'
      ? a.title.localeCompare(b.title, 'sq')
      : b.hours - a.hours || a.title.localeCompare(b.title, 'sq')
  );
  /* TODO_2_END */
}

// TODO 3: reduce për statistika; kur array është bosh mesatarja është zero.
export function summarize(rows) {
  /* TODO_3_START */
  const hours = rows.reduce((total, row) => total + row.hours, 0);
  const count = rows.length;
  const average = count === 0 ? 0 : Math.round((hours / count) * 100) / 100;
  return { count, hours, average };
  /* TODO_3_END */
}

// TODO 4: përgatit të dhënat për grafikë (një rresht për kategori).
export function chartData(rows) {
  /* TODO_4_START */
  const totals = rows.reduce((acc, row) => {
    acc[row.category] = (acc[row.category] || 0) + row.hours;
    return acc;
  }, {});
  return Object.entries(totals).map(([category, hours]) => ({ category, hours }));
  /* TODO_4_END */
}
