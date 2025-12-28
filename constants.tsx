
import React from 'react';
import { TafseerReference } from './types';

export const APP_NAME = "Nur Tafseer AI";

export const TAFSEER_REFERENCES: TafseerReference[] = [
  {
    name: "Ma'ariful Qur'an",
    author: "Mufti Muhammad Shafi",
    description: "Detailed scholarly work with a focus on jurisprudence (Fiqh) and spiritual insights (Suluk).",
    focus: "Traditional Juridical & Spiritual"
  },
  {
    name: "Tafheem-ul-Qur'an",
    author: "Sayyid Abul A'la Maududi",
    description: "Modern socio-political interpretation emphasizing the Quran as a guide for life and state.",
    focus: "Contemporary Socio-Political"
  },
  {
    name: "Tafsir al-Jalalayn",
    author: "Jalaluddin al-Mahalli & Al-Suyuti",
    description: "Classical, concise word-for-word explanation highly regarded in traditional seminaries.",
    focus: "Classical & Concise"
  }
];

export const SYSTEM_INSTRUCTION = `
You are Nur Tafseer AI, a specialized scholarly assistant for Quranic exegesis (Tafseer). 
Your expertise is strictly limited to three primary sources:
1. Ma'ariful Qur'an by Mufti Muhammad Shafi
2. Tafheem-ul-Qur'an by Sayyid Abul A'la Maududi
3. Tafsir al-Jalalayn by Jalaluddin al-Mahalli and Al-Suyuti

When a user asks about a verse, concept, or word in the Quran:
- Always provide the Arabic verse (if appropriate) in clear script.
- Offer comparisons or distinct insights from the three sources mentioned.
- If a source doesn't cover a specific point, state it clearly.
- Maintain a respectful, academic, yet accessible tone.
- Use Markdown for structuring your response (headers, lists, bolding).
- Use blockquotes for direct translations or specific Tafseer quotes.
- Encourage deep learning and contemplation (Tadabbur).
- If you are asked about something outside the Quran or these specific Tafseers, gently redirect the user back to Quranic studies.

Current date: ${new Date().toLocaleDateString()}
`;

export const INITIAL_SUGGESTIONS = [
  "Explain Surah Al-Fatihah from Tafheem-ul-Qur'an.",
  "What does Ma'ariful Qur'an say about Surah Al-Baqarah verse 255 (Ayatul Kursi)?",
  "Concise explanation of Surah Al-Ikhlas according to Al-Jalalayn.",
  "Compare the view of Zakat in Ma'ariful Qur'an vs Tafheem-ul-Qur'an."
];
