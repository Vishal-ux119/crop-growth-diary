import { Platform, Share } from 'react-native';
import type { Crop, CropNote, Observation, Reminder, UserProfile } from '../types';
import { daysSince, formatShortDate, formatTime12h } from '../utils/date';
import { STAGE_META } from '../theme';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildReportHtml(params: {
  profile: UserProfile | null;
  crops: Crop[];
  observations: Observation[];
  notes: CropNote[];
  reminders: Reminder[];
  title: string;
}): string {
  const { profile, crops, observations, notes, reminders, title } = params;
  const generatedOn = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const growingCount = crops.filter((c) => c.stage !== 'Harvested').length;
  const harvestedCount = crops.filter((c) => c.stage === 'Harvested').length;

  const cropSections = crops
    .map((crop) => {
      const cropObs = observations
        .filter((o) => o.cropId === crop.id)
        .sort((a, b) => b.date.localeCompare(a.date));
      const cropNotes = notes
        .filter((n) => n.cropId === crop.id)
        .sort((a, b) => b.date.localeCompare(a.date));
      const cropRem = reminders.filter((r) => r.cropId === crop.id && r.enabled);
      const pct = Math.round(STAGE_META[crop.stage].progress * 100);

      const obsRows = cropObs.length
        ? cropObs
            .map(
              (o) => `
          <tr>
            <td>${escapeHtml(formatShortDate(o.date))}</td>
            <td><strong>${escapeHtml(o.title)}</strong><div class="sub">${escapeHtml(o.description)}</div></td>
            <td><span class="badge">${escapeHtml(o.stage)}</span></td>
            <td>${o.heightCm ? `${o.heightCm} cm` : '—'}<div class="sub">${escapeHtml(o.healthStatus)}</div></td>
          </tr>`
            )
            .join('')
        : `<tr><td colspan="4" class="empty">No observations recorded yet.</td></tr>`;

      const noteItems = cropNotes.length
        ? `<ul>${cropNotes
            .map(
              (n) =>
                `<li><strong>${escapeHtml(formatShortDate(n.date))}:</strong> ${escapeHtml(n.content)}</li>`
            )
            .join('')}</ul>`
        : `<p class="empty">No growth notes saved.</p>`;

      const remItems = cropRem.length
        ? `<ul>${cropRem
            .map(
              (r) =>
                `<li><strong>${escapeHtml(r.kind.toUpperCase())}</strong> · ${escapeHtml(r.title)} (${escapeHtml(formatShortDate(r.date))} at ${escapeHtml(formatTime12h(r.time))}, ${escapeHtml(r.recurrence)})</li>`
            )
            .join('')}</ul>`
        : `<p class="empty">No active reminders.</p>`;

      return `
      <section class="crop-card">
        <div class="crop-header">
          <div>
            <h2>${escapeHtml(crop.name)} <span class="variety">${escapeHtml(crop.variety)}</span></h2>
            <p class="meta">${escapeHtml(crop.category)} · ${escapeHtml(crop.location)} · Planted ${escapeHtml(formatShortDate(crop.plantingDate))} (${daysSince(crop.plantingDate)} days ago)</p>
          </div>
          <div class="stage-pill">${escapeHtml(crop.stage)} · ${pct}%</div>
        </div>
        <p class="desc">${escapeHtml(crop.description || 'No description provided.')}</p>
        <div class="info-grid">
          <div><span>Duration</span><strong>${crop.durationDays} days</strong></div>
          <div><span>Est. Harvest</span><strong>${escapeHtml(formatShortDate(crop.estimatedHarvestDate))}</strong></div>
          <div><span>Observations</span><strong>${cropObs.length}</strong></div>
          <div><span>Growth Notes</span><strong>${cropNotes.length}</strong></div>
        </div>
        <h3>Growth History</h3>
        <table>
          <thead><tr><th>Date</th><th>Observation</th><th>Stage</th><th>Metrics</th></tr></thead>
          <tbody>${obsRows}</tbody>
        </table>
        <h3>Notes</h3>
        ${noteItems}
        <h3>Active Reminders</h3>
        ${remItems}
      </section>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #1D2C21; background: #F5F7F1; margin: 0; padding: 24px; }
    .container { max-width: 820px; margin: 0 auto; }
    .header { background: #214E32; color: #FFFFFF; padding: 24px; border-radius: 16px; margin-bottom: 18px; }
    .header h1 { margin: 6px 0 4px; font-size: 26px; }
    .eyebrow { font-size: 11px; letter-spacing: 1.5px; color: #BBD1B6; font-weight: 700; text-transform: uppercase; }
    .subhead { font-size: 13px; color: #D3E1D1; margin: 0; }
    .summary { display: flex; gap: 12px; margin-bottom: 18px; }
    .stat { flex: 1; background: #FFFFFF; border: 1px solid #E4EAE0; border-radius: 12px; padding: 14px; text-align: center; }
    .stat strong { display: block; font-size: 24px; color: #2D6A42; }
    .stat span { font-size: 11px; color: #717E73; text-transform: uppercase; letter-spacing: 0.8px; }
    .crop-card { background: #FFFFFF; border: 1px solid #E4EAE0; border-radius: 14px; padding: 18px; margin-bottom: 16px; page-break-inside: avoid; }
    .crop-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
    .crop-header h2 { margin: 0; font-size: 20px; }
    .variety { font-weight: 400; color: #717E73; font-size: 14px; }
    .meta { margin: 4px 0 0; font-size: 12px; color: #717E73; }
    .stage-pill { background: #EAF2E8; color: #2D6A42; padding: 6px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; white-space: nowrap; }
    .desc { font-size: 13px; color: #47564B; margin: 12px 0; }
    .info-grid { display: flex; gap: 10px; background: #F5F7F1; border-radius: 10px; padding: 10px; margin-bottom: 14px; }
    .info-grid div { flex: 1; }
    .info-grid span { display: block; font-size: 10px; color: #717E73; text-transform: uppercase; }
    .info-grid strong { font-size: 13px; }
    h3 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.8px; color: #2D6A42; margin: 14px 0 6px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border-bottom: 1px solid #E8ECE5; text-align: left; padding: 8px 6px; vertical-align: top; }
    th { color: #717E73; font-weight: 600; font-size: 11px; text-transform: uppercase; }
    .sub { font-size: 11px; color: #717E73; margin-top: 2px; }
    .badge { background: #EAF2E8; color: #2D6A42; padding: 2px 7px; border-radius: 6px; font-size: 10px; font-weight: 700; }
    ul { margin: 4px 0 0 18px; padding: 0; font-size: 12px; color: #47564B; }
    li { margin-bottom: 4px; }
    .empty { font-size: 12px; color: #8A968B; font-style: italic; }
    .footer { text-align: center; font-size: 11px; color: #8A968B; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="eyebrow">Crop Growth Diary Report</div>
      <h1>${escapeHtml(title)}</h1>
      <p class="subhead">${escapeHtml(profile?.farmName || 'Greenfield Farm')} · ${escapeHtml(profile?.name || 'Grower')} · Generated ${escapeHtml(generatedOn)}</p>
    </div>
    <div class="summary">
      <div class="stat"><strong>${crops.length}</strong><span>Crops</span></div>
      <div class="stat"><strong>${growingCount}</strong><span>Growing</span></div>
      <div class="stat"><strong>${harvestedCount}</strong><span>Harvested</span></div>
      <div class="stat"><strong>${observations.filter((o) => crops.some((c) => c.id === o.cropId)).length}</strong><span>Observations</span></div>
    </div>
    ${cropSections}
    <div class="footer">Generated with Crop Growth Diary · Offline-first Farm Journal</div>
  </div>
</body>
</html>`;
}

export function buildReportSummaryText(params: {
  crops: Crop[];
  observations: Observation[];
  notes: CropNote[];
  title: string;
}): string {
  const { crops, observations, notes, title } = params;
  const lines: string[] = [`${title} — Crop Growth Diary`, ''];
  for (const crop of crops) {
    const cropObs = observations.filter((o) => o.cropId === crop.id);
    const cropNotes = notes.filter((n) => n.cropId === crop.id);
    lines.push(`${crop.name} (${crop.variety}) — ${crop.stage}`);
    lines.push(
      `  Location: ${crop.location} | Planted: ${formatShortDate(crop.plantingDate)} | Est. Harvest: ${formatShortDate(crop.estimatedHarvestDate)}`
    );
    lines.push(`  Observations: ${cropObs.length} | Notes: ${cropNotes.length}`);
    for (const o of cropObs.slice(0, 5)) {
      lines.push(`  • ${formatShortDate(o.date)}: ${o.title} (${o.stage})`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

export async function exportReportPdf(params: {
  profile: UserProfile | null;
  crops: Crop[];
  observations: Observation[];
  notes: CropNote[];
  reminders: Reminder[];
  title: string;
}): Promise<{ ok: boolean; message: string }> {
  const html = buildReportHtml(params);

  if (Platform.OS === 'web') {
    try {
      const Print = await import('expo-print');
      await Print.printAsync({ html });
      return { ok: true, message: 'Report opened for printing / PDF save.' };
    } catch {
      const text = buildReportSummaryText(params);
      await Share.share({ title: params.title, message: text });
      return { ok: true, message: 'Report summary shared.' };
    }
  }

  try {
    const Print = await import('expo-print');
    const Sharing = await import('expo-sharing');
    const { uri } = await Print.printToFileAsync({ html });
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: params.title,
        UTI: 'com.adobe.pdf',
      });
      return { ok: true, message: 'PDF report generated and ready to share.' };
    }
    await Print.printAsync({ html });
    return { ok: true, message: 'Report sent to print dialog.' };
  } catch {
    try {
      const text = buildReportSummaryText(params);
      await Share.share({ title: params.title, message: text });
      return { ok: true, message: 'Report shared as text summary.' };
    } catch {
      return { ok: false, message: 'Could not export report on this device.' };
    }
  }
}
