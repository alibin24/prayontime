export type LearnSection = {
  id: string;
  title: string;
  arabicTitle?: string;
  body: string;
};

// This file is the single source of truth for the Learn tab. Edit text here
// without touching any UI code. Keep content as plain text — the renderer
// preserves paragraph breaks (blank line separates paragraphs).
//
// TODO: Farha will provide the actual educational content for each section.

export const learnSections: LearnSection[] = [
  {
    id: 'pillars',
    title: 'Pillars of Prayer',
    arabicTitle: 'أركان الصلاة',
    body:
      'TODO: Farha will provide content.\n\n' +
      'Cover the fundamental pillars (arkan) without which salah is invalid — ' +
      'e.g., takbir al-ihram, standing (qiyam), Surah al-Fatihah, ruku, sujood, ' +
      'final sitting, tashahhud, and the closing salams.',
  },
  {
    id: 'conditions',
    title: 'Conditions of Prayer',
    arabicTitle: 'شروط الصلاة',
    body:
      'TODO: Farha will provide content.\n\n' +
      'Explain the conditions (shuroot) that must be met before entering prayer — ' +
      'purification (tahara), covering of awrah, facing qibla, entry of prayer time, ' +
      'and intention (niyyah).',
  },
  {
    id: 'obligatory',
    title: 'Obligatory Acts',
    arabicTitle: 'واجبات الصلاة',
    body:
      'TODO: Farha will provide content.\n\n' +
      'List the wajibat — acts that make prayer incomplete if omitted but do not ' +
      'necessarily invalidate it. Sujood as-sahw (prostration of forgetfulness) ' +
      'compensates for unintentional omissions.',
  },
  {
    id: 'nullifiers',
    title: 'Things that Nullify Prayer',
    arabicTitle: 'مبطلات الصلاة',
    body:
      'TODO: Farha will provide content.\n\n' +
      'Describe actions that break prayer and require restarting — speaking, ' +
      'excessive movement, loss of wudu, laughing aloud, etc.',
  },
  {
    id: 'wudu',
    title: 'How to Perform Wudu',
    arabicTitle: 'الوضوء',
    body:
      'TODO: Farha will provide content.\n\n' +
      'Step by step: intention, bismillah, washing hands three times, rinsing the ' +
      'mouth and nose, washing the face, washing arms to elbows, wiping the head ' +
      'and ears, washing feet to ankles — in order.',
  },
  {
    id: 'ghusl',
    title: 'How to Perform Ghusl',
    arabicTitle: 'الغسل',
    body:
      'TODO: Farha will provide content.\n\n' +
      'Explain the full ritual bath: intention, washing private parts, performing ' +
      'wudu, pouring water over the head three times, then washing the rest of the ' +
      'body — ensuring every part is wetted.',
  },
  {
    id: 'dhikr',
    title: "Short Dhikr & Du'as After Salah",
    arabicTitle: 'الأذكار بعد الصلاة',
    body:
      'TODO: Farha will provide content.\n\n' +
      'Include Astaghfirullah (x3), Allahumma anta as-salaam, tasbih (33 ' +
      'Subhanallah / 33 Alhamdulillah / 33-34 Allahu Akbar), Ayat al-Kursi, and ' +
      'the three Quls — with short English translations.',
  },
];
