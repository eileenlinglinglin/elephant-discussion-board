import type { CurriculumResource, TrackTag } from '../types/discussion';

export const TRACK_LABELS: Record<TrackTag, string> = {
  k3_empathy: 'K-3 同理心',
  hs_debate: '議題思辨',
  material_qa: '教材提問',
};

export const CURRICULUM_RESOURCES: CurriculumResource[] = [
  {
    id: '04_sanctuary',
    folderCode: '04_TheElephantSanctuary',
    title: '大象庇護所 K–3 課程教案',
    organization: 'The Elephant Sanctuary in Tennessee',
    gradeLevel: 'K–3 年級（基礎同理心）',
    summary: '探討圈養大象在馬戲團與動物園面臨的處境，以及退休大象在自然棲地庇護所的照護與復健歷程。',
    referenceUrl: 'https://www.elephants.com/pdf/elepcurk_3.pdf',
    trackTag: 'k3_empathy',
  },
  {
    id: '05_teachkind',
    folderCode: '05_TeachKind_ShareTheWorld',
    title: 'Share the World 人道教育學習單',
    organization: 'TeachKind / PETA',
    gradeLevel: 'K–2 年級（課堂活動）',
    summary: '以培養同理心與反對圈養野生動物表演為核心，提供課堂引導與思考活動。',
    referenceUrl: 'https://www.teachkind.org/wp-content/uploads/2025/06/STW-Worksheets-Grades-K-2-2024-Online-Print_300.pdf',
    trackTag: 'k3_empathy',
  },
  {
    id: '06_wap',
    folderCode: '06_WorldAnimalProtection',
    title: '觀光大象虐待專題報告（Taken for a Ride）',
    organization: 'World Animal Protection（世界動物保護協會）',
    gradeLevel: '高中／大學（進階思辨）',
    summary: '深入剖析全球觀光產業騎乘大象與動物表演背後的虐待現象與人道替代方案。',
    referenceUrl: 'https://www.worldanimalprotection.org/globalassets/pdfs/reports/english/elephants-not-commodities-taken-for-a-ride-2.pdf',
    trackTag: 'hs_debate',
  },
];
