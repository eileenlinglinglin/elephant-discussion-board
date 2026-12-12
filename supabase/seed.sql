-- seed.sql
-- 範例種子資料說明：
-- 在 Supabase 中，posts.author_id 參照 auth.users / public.profiles。
-- 請先透過 Supabase Auth 建立教師與學生帳號（或註冊後），再將下方佔位 UUID 替換為實際使用者 UUID 執行。

-- 範例：將特定帳號升級為教師權限（請替換為實際 Email）
-- update public.profiles
-- set role = 'teacher', display_name = '林老師'
-- where id = (select id from auth.users where email = 'teacher@example.com');

-- 範例討論貼文（請替換 <TEACHER_UUID> 與 <STUDENT_UUID>）
/*
insert into public.posts (author_id, track_tag, title, content, source_ref, is_pinned) values
(
  '<TEACHER_UUID>',
  'k3_empathy',
  '【置頂公告】歡迎來到大象保護與人道教育互動討論版！',
  '請同學先閱讀左側教材導讀卡片中的三個核心資源，並選擇一個你有感觸的主題發起討論或回覆同學的想法。',
  '04_TheElephantSanctuary (K-3)',
  true
),
(
  '<STUDENT_UUID>',
  'k3_empathy',
  '大象在庇護所和馬戲團的生活有什麼不同？',
  '看了 The Elephant Sanctuary 的教材後，我發現大象在自然棲地庇護所可以自由社交、在泥巴裡玩耍，不需要被鍊住或表演特技。大家覺得還有哪些動物也需要這樣的照顧？',
  '04_TheElephantSanctuary (K-3)',
  false
),
(
  '<STUDENT_UUID>',
  'hs_debate',
  '觀光業「騎乘大象」背後的人道替代方案有哪些？',
  'World Animal Protection 的報告指出，許多觀光大象從小經歷殘酷訓練。如果旅遊業要轉型為「不騎乘、純觀察」的生態旅遊，當地社區與遊客可以怎麼配合？',
  '06_WorldAnimalProtection (高中/大學)',
  false
);
*/
