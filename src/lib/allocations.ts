// Per-feature values from the studio's PDF schedules, not the grouped homepage categories.
export type Allocation = [string, number];
export const webScope: Allocation[][] = [
  [
    ['1–5 page website', 30],
    ['Responsive design', 20],
    ['Basic UI design', 20],
    ['Contact & inquiry forms', 15],
    ['1 month of technical support', 15],
  ],
  [
    ['Multi-page website (1–10)', 22.5],
    ['Basic admin dashboard', 15],
    ['Contact & inquiry forms', 7.5],
    ['Custom design & branding', 20],
    ['WhatsApp + map integration', 7.5],
    ['SEO optimisation', 17.5],
    ['1 month of technical support', 10],
  ],
  [
    ['Fully custom website', 24.07],
    ['Advanced admin panel', 14.82],
    ['Authentication system', 9.26],
    ['1 year of hosting + .IN domain', 9.26],
    ['Firebase backend integration', 14.82],
    ['Advanced animations & UI', 9.26],
    ['SEO setup', 11.11],
    ['2 months of technical support', 7.41],
  ],
];
export const appScope: Allocation[][] = [
  [
    ['Single-screen app', 30],
    ['Responsive design', 15],
    ['Basic UI design', 20],
    ['Contact form integration', 20],
    ['1 month of support', 15],
  ],
  [
    ['Multi-screen app (1–10)', 25],
    ['Basic admin dashboard', 15],
    ['Contact & inquiry forms', 8],
    ['Custom design & branding', 17],
    ['WhatsApp + map integration', 10],
    ['App store optimisation', 10],
    ['1 month of support', 15],
  ],
  [
    ['Fully custom app', 24],
    ['Advanced admin panel', 13],
    ['Authentication system', 10],
    ['Play Store / App Store setup', 8],
    ['Firebase backend integration', 15],
    ['Advanced animations & UI', 10],
    ['Push notifications', 8],
    ['2 months of technical support', 12],
  ],
];
