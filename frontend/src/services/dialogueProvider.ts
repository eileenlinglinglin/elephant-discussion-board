import type { DialogueSession, LearningUnit } from '../types/dialogue';

interface LocalUnit extends LearningUnit {
  followups: [string, string];
}

const LOCAL_UNITS: LocalUnit[] = [
  {
    id: 'unit_04_sanctuary',
    track_id: 'k3_empathy',
    title: '大象庇護所與自然棲地（K–3）',
    summary:
      '認識圈養大象在馬戲團與動物園面臨的處境，以及退休大象在自然棲地庇護所的照護與復健歷程。',
    initial_question:
      '如果一隻大象原本每天被鐵鍊拴在馬戲團裡，突然來到寬廣的森林庇護所，你覺得牠最想做的第一件事是什麼？為什麼？',
    followups: [
      '在自由的庇護所裡，大象可以和同伴用鼻子打招呼、一起在泥巴裡洗澡。為什麼「同伴」和「自由活動」對大象這麼重要？',
      '如果我們看到有動物被關在狹小的空間表演特技，你覺得我們可以用什麼實際行動來幫助牠們？',
    ],
    source_org: 'The Elephant Sanctuary in Tennessee',
    source_url: 'https://www.elephants.com/pdf/elepcurk_3.pdf',
  },
  {
    id: 'unit_05_share_the_world',
    track_id: 'k3_empathy',
    title: 'Share the World：將心比心的選擇（K–2）',
    summary:
      '透過 TeachKind 人道教育學習單，思考野生動物與人類共享地球的權利，反對強迫動物表演。',
    initial_question:
      '當你看到動物在舞台上騎腳踏車或頂球時，牠們看起來像是在玩，還是其實很害怕？你怎麼判斷的？',
    followups: [
      '大象本來就不需要為了人類的娛樂而學特技。如果是你的好朋友被逼著做不喜歡的事，你會怎麼幫他發聲？',
      '下次跟家人出去玩，如果遇到有動物表演的園區，你會怎麼跟家人溝通你的想法？',
    ],
    source_org: 'TeachKind / PETA',
    source_url:
      'https://www.teachkind.org/wp-content/uploads/2025/06/STW-Worksheets-Grades-K-2-2024-Online-Print_300.pdf',
  },
  {
    id: 'unit_06_tourism_debate',
    track_id: 'hs_debate',
    title: '觀光大象騎乘與人道替代方案（高中／大學）',
    summary:
      '剖析全球觀光產業騎乘大象背後的「馴象（Phajaan）」傷害，並探討生態觀察旅遊的可行性。',
    initial_question:
      '許多遊客騎乘大象是因為「看起來很溫馴」或「想親近自然」。你認為觀光客的消費選擇，與大象所受的訓練虐待之間有什麼關聯？',
    followups: [
      '若當地象夫與旅遊業者依賴騎乘大象維生，單純禁止騎乘可能衝擊生計。你認為「不騎乘、純觀察」的生態旅遊要如何設計才能達成雙贏？',
      '身為未來的公民或旅人，你可以透過哪些具體指標或社群倡議，辨別並支持真正友善動物的旅遊行程？',
    ],
    source_org: 'World Animal Protection',
    source_url:
      'https://www.worldanimalprotection.org/globalassets/pdfs/reports/english/elephants-not-commodities-taken-for-a-ride-2.pdf',
  },
];

const localSessions = new Map<string, DialogueSession>();

function getApiBaseUrl(): string | null {
  const raw = import.meta.env.VITE_API_BASE_URL?.trim();
  return raw ? raw.replace(/\/+$/, '') : null;
}

export async function fetchLearningUnits(): Promise<LearningUnit[]> {
  const base = getApiBaseUrl();
  if (base) {
    const res = await fetch(`${base}/api/v1/units`);
    if (res.ok) return (await res.json()) as LearningUnit[];
  }
  return LOCAL_UNITS;
}

export async function startGuidedDialogue(
  unitId: string,
  learnerName: string,
): Promise<DialogueSession> {
  const base = getApiBaseUrl();
  if (base) {
    const res = await fetch(`${base}/api/v1/dialogue/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ unit_id: unitId, learner_name: learnerName }),
    });
    if (!res.ok) throw new Error('無法啟動引導式對話工作階段。');
    return (await res.json()) as DialogueSession;
  }

  const unit = LOCAL_UNITS.find((u) => u.id === unitId);
  if (!unit) throw new Error('找不到指定的學習單元。');

  const session: DialogueSession = {
    session_id: `local-${Date.now()}`,
    unit_id: unit.id,
    unit_title: unit.title,
    learner_name: learnerName.trim() || '學習者',
    followup_count: 0,
    min_followups: 2,
    current_question_number: 1,
    total_required_questions: 3,
    is_completed: false,
    summary_feedback: null,
    turns: [{ turn_index: 1, speaker: 'system', content: unit.initial_question }],
  };
  localSessions.set(session.session_id, session);
  return structuredClone(session);
}

export async function submitDialogueAnswer(
  sessionId: string,
  answer: string,
): Promise<DialogueSession> {
  const trimmed = answer.trim();
  if (!trimmed) throw new Error('回答內容不可為空白。');

  const base = getApiBaseUrl();
  if (base) {
    const res = await fetch(`${base}/api/v1/dialogue/${sessionId}/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer: trimmed }),
    });
    if (!res.ok) {
      const errBody = (await res.json().catch(() => ({}))) as { detail?: string };
      throw new Error(errBody.detail || '送出回答失敗。');
    }
    return (await res.json()) as DialogueSession;
  }

  const session = localSessions.get(sessionId);
  if (!session) throw new Error('找不到對應的對話工作階段。');
  if (session.is_completed) throw new Error('此引導對話已完成。');

  const unit = LOCAL_UNITS.find((u) => u.id === session.unit_id)!;
  const nextIdx = session.turns.length + 1;
  session.turns.push({ turn_index: nextIdx, speaker: 'student', content: trimmed });

  const snippet = trimmed.length > 36 ? `${trimmed.slice(0, 36)}...` : trimmed;

  if (session.followup_count < session.min_followups) {
    const fIdx = session.followup_count;
    const followText =
      fIdx === 0
        ? `謝謝你的分享！你提到「${snippet}」，這觀察很有溫度。\n【追問第 1 題】針對《${unit.title}》，想再請你進一步想想：${unit.followups[0]}`
        : `很棒的延伸思考！你剛才說「${snippet}」，已經抓住核心了。\n【追問第 2 題】最後再深入一步：${unit.followups[1]}`;

    session.followup_count += 1;
    session.current_question_number = 1 + session.followup_count;
    session.turns.push({
      turn_index: nextIdx + 1,
      speaker: 'system',
      content: followText,
    });
  } else {
    const summary =
      `恭喜你完成了《${unit.title}》的引導式對話學習（共完成 1 題主提問與 2 題深度追問）！` +
      `透過這三輪思考，你從動物的感受與人類的責任出發，展現了很棒的同理心與思辨力。（教材來源：${unit.source_org}）`;
    session.is_completed = true;
    session.summary_feedback = summary;
    session.turns.push({
      turn_index: nextIdx + 1,
      speaker: 'system',
      content: summary,
    });
  }

  return structuredClone(session);
}
