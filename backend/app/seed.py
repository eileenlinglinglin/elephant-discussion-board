import json
from .db import get_conn, init_db


def seed_data() -> None:
    """Idempotently populate learning tracks and curriculum units from 04-06 materials."""
    init_db()

    tracks = [
        (
            "k3_empathy",
            "基礎同理心探索（K–3）",
            "K–3 年級",
            "結合 The Elephant Sanctuary 與 TeachKind 教材，從大象的自然需求出發，培養對動物的同理心。",
        ),
        (
            "hs_debate",
            "議題深度思辨（高中／大學）",
            "高中／大學",
            "結合 World Animal Protection 專題報告，剖析觀光騎乘產業背後的虐待與人道替代方案。",
        ),
    ]

    units = [
        (
            "unit_04_sanctuary",
            "k3_empathy",
            "大象庇護所與自然棲地",
            "認識圈養大象在馬戲團與動物園面臨的處境，以及退休大象在自然棲地庇護所的照護與復健歷程。",
            "如果一隻大象原本每天被鐵鍊拴在馬戲團裡，突然來到寬廣的森林庇護所，你覺得牠最想做的第一件事是什麼？為什麼？",
            json.dumps(
                [
                    "在自由的庇護所裡，大象可以和同伴用鼻子打招呼、一起在泥巴裡洗澡。為什麼「同伴」和「自由活動」對大象這麼重要？",
                    "如果我們看到有動物被關在狹小的空間表演特技，我們可以用什麼實際行動來幫助牠們？",
                ],
                ensure_ascii=False,
            ),
            "The Elephant Sanctuary in Tennessee",
            "https://www.elephants.com/pdf/elepcurk_3.pdf",
        ),
        (
            "unit_05_share_the_world",
            "k3_empathy",
            "Share the World：將心比心的選擇",
            "透過 TeachKind 人道教育學習單，思考野生動物與人類共享地球的權利，反對強迫動物表演。",
            "當你看到動物在舞台上騎腳踏車或頂球時，牠們看起來像是在玩，還是其實很害怕？你怎麼判斷的？",
            json.dumps(
                [
                    "大象本來就不需要為了人類的娛樂而學特技。如果是你的好朋友被逼著做不喜歡的事，你會怎麼幫他發聲？",
                    "下次跟家人出去玩，如果遇到有動物表演的園區，你會怎麼跟家人溝通你的想法？",
                ],
                ensure_ascii=False,
            ),
            "TeachKind / PETA",
            "https://www.teachkind.org/wp-content/uploads/2025/06/STW-Worksheets-Grades-K-2-2024-Online-Print_300.pdf",
        ),
        (
            "unit_06_tourism_debate",
            "hs_debate",
            "觀光大象騎乘與人道替代方案",
            "剖析全球觀光產業騎乘大象背後的「馴象（Phajaan）」傷害，並探討生態觀察旅遊的可行性。",
            "許多遊客騎乘大象是因為「看起來很溫馴」或「想親近自然」。你認為觀光客的消費選擇，與大象所受的訓練虐待之間有什麼關聯？",
            json.dumps(
                [
                    "若當地象夫與旅遊業者依賴騎乘大象維生，單純禁止騎乘可能衝擊生計。你認為「不騎乘、純觀察」的生態旅遊要如何設計才能達成雙贏？",
                    "身為未來的公民或旅人，你可以透過哪些具體指標或社群倡議，辨別並支持真正友善動物的旅遊行程？",
                ],
                ensure_ascii=False,
            ),
            "World Animal Protection",
            "https://www.worldanimalprotection.org/globalassets/pdfs/reports/english/elephants-not-commodities-taken-for-a-ride-2.pdf",
        ),
    ]

    with get_conn() as conn:
        conn.executemany(
            """
            INSERT OR REPLACE INTO tracks (id, title, grade_level, description)
            VALUES (?, ?, ?, ?)
            """,
            tracks,
        )
        conn.executemany(
            """
            INSERT OR REPLACE INTO units (
                id, track_id, title, summary, initial_question,
                followup_prompts_json, source_org, source_url
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            units,
        )


if __name__ == "__main__":
    seed_data()
    print("Seeded tracks and units successfully.")
