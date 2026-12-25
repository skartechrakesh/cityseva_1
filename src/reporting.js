const closed = 'Verified & Closed';
const duplicate = 'Rejected as Duplicate';

export function localDay(time = Date.now()) {
  const date = new Date(time);
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}

export function isActive(row) {
  return row.status !== closed && row.status !== duplicate;
}

export function isOverdue(row, today = localDay()) {
  return isActive(row) && Boolean(row.targetDate) && row.targetDate < today;
}

export function selectReports(rows, filters, today) {
  return rows.filter(row => {
    if (filters.ward && filters.ward !== row.ward) return false;
    if (filters.category && filters.category !== row.category) return false;
    if (filters.status && filters.status !== row.status) return false;
    if (filters.overdue && !isOverdue(row,today)) return false;
    if (!filters.from && !filters.to) return true;
    if (!Number.isFinite(row.createdAt)) return false;
    const day = localDay(row.createdAt);
    return (!filters.from || day >= filters.from) && (!filters.to || day <= filters.to);
  });
}

export function deadlineCounts(rows,today) {
  const totals = {active:0,overdue:0,dueToday:0,unscheduled:0};
  for (const row of rows) {
    if (!isActive(row)) continue;
    totals.active++;
    if (!row.targetDate) totals.unscheduled++;
    else if (row.targetDate === today) totals.dueToday++;
    else if (isOverdue(row,today)) totals.overdue++;
  }
  return totals;
}

// Only operational fields belong in downloads. Never spread private ticket data.
function csvCell(value) {
  const text = String(value ?? '');
  const prefix = /^\s*[=+@-]|^[\t\r\n]/.test(text) ? "'" : '';
  return '"' + prefix + text.replaceAll('"','""') + '"';
}

export function reportCsv(rows,today) {
  const header = ['Reference','Reported (local date)','Ward','Category','Status','Department','Team','Priority','Target date','Overdue'];
  const data = rows.map(row => [
    row.refNumber,Number.isFinite(row.createdAt) ? localDay(row.createdAt) : '',
    row.ward,row.category,row.status,row.department,row.assignedTeam,row.priority,row.targetDate,
    isOverdue(row,today) ? 'Yes' : 'No'
  ]);
  return [header,...data].map(row=>row.map(csvCell).join(',')).join('\r\n')+'\r\n';
}
