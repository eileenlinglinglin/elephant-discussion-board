import type { DebateTopic } from '../types/debate';

export const DEBATE_TOPICS: DebateTopic[] = [
  {
    id: 'topic_01',
    number: 1,
    proposition:
      'All animal tourism—including zoos, safaris, and "ethical" sanctuaries—should be completely banned.',
    propositionZh:
      '所有動物觀光——包含動物園、野生動物獵遊與「道德」庇護所——都應全面禁止。',
    theme: 'Total Abolition vs. Conservation Funding',
    themeZh: '全面禁止 vs. 保育經費',
    agreeChallenge:
      'If every zoo and sanctuary were banned tomorrow, who would fund habitat protection and care for rescued animals that can no longer survive in the wild?',
    agreeChallengeZh:
      '如果明天全面禁止所有動物園與庇護所，誰來資助棲地保護，以及照顧那些已無法在野外生存的獲救動物？',
    disagreeChallenge:
      "Many facilities market themselves as 'ethical sanctuaries' while still exploiting animals for profit. How can ordinary tourists reliably tell genuine conservation apart from greenwashing?",
    disagreeChallengeZh:
      '許多場所自稱「道德庇護所」，實際上仍以動物牟利。一般觀光客要如何可靠地分辨真正的保育與「漂綠」商業包裝？',
    nuancedChallenge:
      'Where exactly should we draw the ethical line between acceptable wildlife observation and unacceptable captivity?',
    nuancedChallengeZh:
      '我們究竟應該把「可接受的野生動物觀察」與「不可接受的圈養剝削」之間的倫理界線畫在哪裡？',
    tradeoffPrompt:
      'If you had to design a single global standard for animal tourism, what strict rule would protect animal welfare without cutting off conservation funding?',
    tradeoffPromptZh:
      '如果必須設計一套全球通用的動物觀光標準，什麼樣的嚴格規範能在不中斷保育經費的前提下保護動物福利？',
    deepeningPrompt:
      'Could virtual reality or wild-only buffer zones ever replace physical wildlife encounters in building public empathy?',
    deepeningPromptZh:
      '虛擬實境或純野生緩衝區觀察，是否真的能取代近距離接觸動物所帶來的公眾同理心？',
  },
  {
    id: 'topic_02',
    number: 2,
    proposition:
      'Tourists who pay to ride elephants or watch animal shows should be fined or arrested when they return home.',
    propositionZh:
      '付費騎乘大象或觀看動物表演的觀光客，回國後應處以罰款或逮捕。',
    theme: 'Extraterritorial Law & Tourist Accountability',
    themeZh: '域外法律與觀光客責任',
    agreeChallenge:
      'Many tourists are genuinely misled by travel agencies into believing elephant camps are rescue centers. Is it fair to criminally punish someone who acted out of ignorance rather than malice?',
    agreeChallengeZh:
      '許多觀光客其實是被旅行社誤導，以為大象營區是救援中心。對「出於不知情而非惡意」的旅客課以刑罰，這樣公平嗎？',
    disagreeChallenge:
      'When laws only target local operators in poorer regions, demand from wealthy tourists keeps the industry alive. Without penalties on buyers, how can demand ever be stopped?',
    disagreeChallengeZh:
      '若法律只處罰較貧窮地區的業者，來自富裕觀光客的需求仍會讓產業繼續存在。如果不懲罰消費者，要如何真正遏止需求？',
    nuancedChallenge:
      'Should legal consequences depend on whether the tourist knew about the abuse, or should strict liability apply to all wildlife entertainment?',
    nuancedChallengeZh:
      '法律責任應該取決於觀光客是否「知情」，還是所有野生動物娛樂消費都應適用無過失的嚴格責任？',
    tradeoffPrompt:
      'Compare legal punishment (fines/arrests) against public education and travel-platform bans: which mechanism changes tourist behavior faster and more fairly?',
    tradeoffPromptZh:
      '比較「法律懲罰（罰款／逮捕）」與「公眾教育及旅遊平台下架」：哪一種機制能更快且更公平地改變觀光客行為？',
    deepeningPrompt:
      'How would a home country gather reliable evidence of what a tourist paid for thousands of miles away?',
    deepeningPromptZh:
      '本國政府要如何跨越數千英里，蒐集觀光客在海外消費的可靠證據？',
  },
  {
    id: 'topic_03',
    number: 3,
    proposition:
      'Social media apps should ban influencers who post photos with wild animals.',
    propositionZh: '社群媒體應用程式應封鎖張貼與野生動物合照的網紅。',
    theme: 'Platform Censorship vs. Awareness',
    themeZh: '平台審查 vs. 保育宣導',
    agreeChallenge:
      "Some wildlife researchers and rescue sanctuaries rely on social media photos to raise awareness and donations. Wouldn't a blanket ban silence legitimate conservationists too?",
    agreeChallengeZh:
      '部分野生動物研究人員與救援庇護所仰賴社群照片提高關注度與募款。全面封鎖會不會也連帶噤聲了正當的保育工作者？',
    disagreeChallenge:
      'Studies show that viral selfies with wild animals fuel the exotic pet trade and normalize direct contact. Do platforms bear moral responsibility for the harm their algorithms amplify?',
    disagreeChallengeZh:
      '研究顯示與野生動物的爆紅自拍會助長異國寵物貿易並讓不當接觸常態化。社群平台是否該對演算法放大的傷害負起道德責任？',
    nuancedChallenge:
      "If platforms shouldn't ban all wildlife photos, how can automated moderation distinguish a staged tourist selfie from a scientific documentary?",
    nuancedChallengeZh:
      '如果平台不該封鎖所有野生動物照片，系統審核要如何區分「擺拍觀光自拍」與「科學紀錄片」？',
    tradeoffPrompt:
      'Would warning labels and demonetization work better than outright account bans, or do algorithms still reward sensational wildlife content?',
    tradeoffPromptZh:
      '「警語標籤與取消營利」是否比直接封鎖帳號更好，還是演算法依然會推播這類吸睛內容？',
    deepeningPrompt:
      'Should viewers who like and share wildlife selfies share any ethical responsibility with the influencers?',
    deepeningPromptZh:
      '按讚與分享這類野生動物自拍的觀眾，是否也應該與網紅共同承擔一部分倫理責任？',
  },
  {
    id: 'topic_04',
    number: 4,
    proposition:
      'Rich countries should pay a mandatory "Wildlife Tax" to help poorer countries protect endangered animals.',
    propositionZh:
      '富裕國家應繳納強制性的「野生動物稅」，協助較貧窮國家保護瀕危動物。',
    theme: 'Global Climate & Conservation Justice',
    themeZh: '全球保育正義與資源分配',
    agreeChallenge:
      'Wealthy nations often demand that developing countries preserve biodiversity, yet what if corrupt governments divert a mandatory Wildlife Tax away from local communities?',
    agreeChallengeZh:
      '富裕國家常要求開發中國家保留生物多樣性，但如果部分政府將強制性的野生動物稅挪作他用、未能真正落實到當地社區怎麼辦？',
    disagreeChallenge:
      'Endangered species like elephants are part of global biodiversity, and wealthy nations historically consumed far more global resources. Why should poorer nations bear the full cost of protecting them alone?',
    disagreeChallengeZh:
      '大象等瀕危物種屬於全人類的生物多樣性，且富裕國家歷史上消耗了更多全球資源。為什麼要讓較貧窮國家獨自承擔全部保育成本？',
    nuancedChallenge:
      'Who should control how a Wildlife Tax is spent—international NGOs, local national governments, or indigenous/rural communities?',
    nuancedChallengeZh:
      '野生動物稅的經費應該由誰主導分配——國際非政府組織、當地政府，還是原住民與農村社區？',
    tradeoffPrompt:
      'How can international funding be structured so it directly compensates farmers losing crops to wildlife while preventing misuse?',
    tradeoffPromptZh:
      '國際保育基金要如何設計制度，才能直接補償因野生動物受損的農民，同時防止經費遭到濫用？',
    deepeningPrompt:
      'What if citizens in rich countries refuse to pay higher taxes for wildlife in distant nations?',
    deepeningPromptZh:
      '如果富裕國家的公民拒絕為了遙遠國家的野生動物多繳稅，該怎麼辦？',
  },
  {
    id: 'topic_05',
    number: 5,
    proposition:
      'Former animal abusers and poachers should be hired as the highest-paid wildlife protectors.',
    propositionZh: '過去曾虐待動物或盜獵者，應被聘為最高薪的野生動物保育員。',
    theme: 'Restorative Justice vs. Moral Hazard',
    themeZh: '修復式正義 vs. 道德風險',
    agreeChallenge:
      'Paying former poachers top salaries might create a perverse incentive—could it encourage new people to start poaching just to qualify for a high-paying ranger job?',
    agreeChallengeZh:
      '給予前盜獵者最高薪資可能會產生反效果——會不會反而誘使其他人先去盜獵，只為了取得高薪巡守員的資格？',
    disagreeChallenge:
      'Poachers often know the terrain and animal behavior better than anyone else, and most poach out of poverty. If you exclude them from conservation jobs, how do you stop them from returning to poaching?',
    disagreeChallengeZh:
      '盜獵者往往比任何人都熟悉地形與動物習性，且多數是因貧窮才盜獵。若排除他們參與保育工作，要如何防止他們重操舊業？',
    nuancedChallenge:
      'What conditions—such as background checks, community accountability, or probation—would make hiring former poachers ethically acceptable?',
    nuancedChallengeZh:
      '需要具備哪些條件（例如背景審查、社區監督或試用觀察期），才能讓聘用前盜獵者在倫理上被社會接受？',
    tradeoffPrompt:
      'Should conservation budgets prioritize rewarding lifelong honest rangers, or converting active threats into protectors even if it feels unfair?',
    tradeoffPromptZh:
      '保育預算應該優先獎勵一生守法的巡守員，還是把原本的威脅轉化為保護者（即使看起來不太公平）？',
    deepeningPrompt:
      'How would you explain this policy to a local ranger who never broke the law and earns less?',
    deepeningPromptZh:
      '你會如何向一位從未違法、但薪水卻比較低的當地巡守員解釋這項政策？',
  },
  {
    id: 'topic_06',
    number: 6,
    proposition:
      'Good intentions do not erase harm: Paying to bathe or feed a captive elephant is still animal abuse.',
    propositionZh:
      '善意無法抹除傷害：付費幫圈養大象洗澡或餵食，本質上仍是動物虐待。',
    theme: "Intent vs. Impact in 'Hands-On' Tourism",
    themeZh: '接觸式觀光的善意與傷害',
    agreeChallenge:
      'Some sanctuaries argue that supervised feeding funds medical care for elderly elephants that cannot survive in the wild. Is zero physical contact always better than imperfect rescue funding?',
    agreeChallengeZh:
      '部分庇護所主張，受監督的餵食體驗能為無法野放的高齡大象籌措醫療費。「完全零接觸」真的永遠比「不完美的救援募款」更好嗎？',
    disagreeChallenge:
      "Even if bathing looks gentle, elephants must still be controlled with fear or hooks behind the scenes to remain 'safe' around strangers. Does a tourist's good intention justify keeping an elephant under constant control?",
    disagreeChallengeZh:
      '即使洗澡看起來很溫和，大象在幕後仍須透過恐懼或象鉤被控制，才能確保在陌生人身邊「安全」。觀光客的善意能合理化這種長期控制嗎？',
    nuancedChallenge:
      'Is there a meaningful difference between hands-off observation and guided feeding, or does any tourist interaction inevitably commercialize the animal?',
    nuancedChallengeZh:
      '「不接觸純觀察」與「導覽員陪同餵食」之間有實質差別嗎，還是任何觀光互動最終都會將動物商品化？',
    tradeoffPrompt:
      'If bathing and feeding were eliminated overnight, how could genuine sanctuaries attract enough visitors to cover high daily food and veterinary costs?',
    tradeoffPromptZh:
      '如果一夕之間取消所有洗澡與餵食活動，真正的庇護所要如何吸引足夠訪客來支付每日龐大的食物與醫療開銷？',
    deepeningPrompt:
      'Why do humans feel the need to touch wild animals in order to care about them?',
    deepeningPromptZh:
      '為什麼人類常常覺得「必須親手觸摸」野生動物，才能對牠們產生關心與連結？',
  },
  {
    id: 'topic_07',
    number: 7,
    proposition:
      'Because elephants cost a lot of money to feed, working in tourism is better than letting them starve.',
    propositionZh: '因為飼養大象的成本極高，讓牠們在觀光業工作總比挨餓好。',
    theme: 'Pragmatic Survival vs. Structural Reform',
    themeZh: '現實生存 vs. 結構改革',
    agreeChallenge:
      "When camps justify forced labor by saying 'otherwise they starve,' doesn't that lock elephants into permanent exploitation instead of phasing out captivity?",
    agreeChallengeZh:
      '當營區以「不工作就會餓死」為強迫勞動辯護時，這難道不會讓大象永遠被鎖在剝削循環中，而無法逐步淘汰圈養嗎？',
    disagreeChallenge:
      "During border closures like the pandemic, thousands of captive elephants actually faced severe hunger when tourism vanished. What immediate alternative exists when sanctuary donations aren't enough?",
    disagreeChallengeZh:
      '在疫情封鎖期間，觀光歸零確實導致數千頭圈養大象面臨嚴重飢餓。當庇護所捐款不足時，當下有什麼立即可行的替代方案？',
    nuancedChallenge:
      'How can we prevent existing captive elephants from starving today without encouraging camps to breed or capture new ones for tomorrow?',
    nuancedChallengeZh:
      '我們要如何在「不鼓勵營區繼續繁殖或捕捉新大象」的前提下，確保現有的圈養大象今天不會挨餓？',
    tradeoffPrompt:
      'What does a realistic 10-year transition plan look like that feeds current captive elephants while banning new captive breeding?',
    tradeoffPromptZh:
      '一個兼顧「餵飽現有圈養大象」與「禁止新增圈養繁殖」的務實十年轉型計畫，應該長什麼樣子？',
    deepeningPrompt:
      'Who holds the primary duty to feed retired working elephants: camp owners, the state, or international charities?',
    deepeningPromptZh:
      '誰應該負起餵養退休工作象的首要責任：營區老闆、國家政府，還是國際慈善機構？',
  },
  {
    id: 'topic_08',
    number: 8,
    proposition:
      'Wealthy camp owners and foreign tourists are more to blame for elephant abuse than the poor trainers (mahouts).',
    propositionZh:
      '比起貧窮的馴象師（象夫），富有的營區老闆與外國觀光客更應為大象受虐負責。',
    theme: 'Systemic Power vs. Individual Agency',
    themeZh: '系統權力結構 vs. 個人責任',
    agreeChallenge:
      'Even when living in poverty, a mahout is the person physically inflicting pain during training or daily control. Does economic pressure completely remove individual moral responsibility?',
    agreeChallengeZh:
      '即使身處貧窮，象夫依然是訓練與日常控制中實際施加痛苦的人。經濟壓力能完全免除個人的道德責任嗎？',
    disagreeChallenge:
      "Mahouts are often low-wage workers trapped in generational debt, while camp owners collect most of the profit and tourists fund the system. Isn't blaming the mahout ignoring who holds real power?",
    disagreeChallengeZh:
      '象夫往往是陷入世代債務的低薪勞工，而營區老闆賺走絕大多數利潤、觀光客提供資金。只責怪象夫豈不是忽略了真正掌握權力的人？',
    nuancedChallenge:
      'How should moral and legal blame be divided among the person holding the bullhook, the business owner profiting from it, and the tourist paying for the ticket?',
    nuancedChallengeZh:
      '在「手持象鉤的象夫」、「從中獲利的營區老闆」與「付費買票的觀光客」之間，道德與法律責任該如何分配？',
    tradeoffPrompt:
      "If your goal is to end abuse permanently, should reform target mahouts' wages and training, camp owners' licenses, or tourist demand first?",
    tradeoffPromptZh:
      '如果目標是永久終結虐待，改革應該優先鎖定「象夫薪資與轉型」、「營區執照管制」，還是「觀光客需求」？',
    deepeningPrompt:
      'Can traditional mahout culture survive in a cruelty-free, observation-only sanctuary model?',
    deepeningPromptZh:
      '傳統的象夫文化，有可能在無虐待、純觀察的庇護所模式中轉型並延續下去嗎？',
  },
  {
    id: 'topic_09',
    number: 9,
    proposition:
      'Tourists choose to ignore the cruel training (phajaan) because they only care about having a fun vacation.',
    propositionZh:
      '觀光客選擇忽略殘酷的馴象過程（Phajaan），因為他們只在乎自己玩得開心。',
    theme: 'Willful Ignorance vs. Industry Deception',
    themeZh: '刻意忽視 vs. 產業包裝欺瞞',
    agreeChallenge:
      "Travel brochures rarely mention phajaan—they show smiling families and 'rescued' elephants. Are tourists willfully ignoring cruelty, or are they victims of sophisticated marketing deception?",
    agreeChallengeZh:
      '旅遊廣告很少提到殘酷馴象（Phajaan），只展現微笑的家庭與「獲救」大象。觀光客是刻意忽視殘忍，還是精密行銷話術下的受害者？',
    disagreeChallenge:
      "In the smartphone era, information about elephant training abuse is one search away. When people refuse to check before booking, isn't that convenient willful ignorance?",
    disagreeChallengeZh:
      '在智慧型手機時代，搜尋大象訓練虐待只需幾秒鐘。當人們預訂前不願查證，這難道不是一種方便的「刻意裝作不知道」嗎？',
    nuancedChallenge:
      "At what point does 'not knowing' become a moral failure to ask basic questions before spending money?",
    nuancedChallengeZh:
      '在消費前，「不知情」究竟在什麼情況下會轉變成「怠於查證的道德失職」？',
    tradeoffPrompt:
      'If tourists are mainly driven by vacation fun, how can conservationists make ethical observation feel just as memorable and rewarding?',
    tradeoffPromptZh:
      '如果多數觀光客追求的是假期樂趣，保育團體要如何讓「道德純觀察」同樣充滿記憶點與成就感？',
    deepeningPrompt:
      'Why do people apply stricter animal-cruelty standards to pets at home than to wildlife on vacation?',
    deepeningPromptZh:
      '為什麼人們對待家裡的寵物有極高的動物福利標準，出國度假時對野生動物卻往往寬鬆許多？',
  },
  {
    id: 'topic_10',
    number: 10,
    proposition:
      'It is okay to keep a few thousand elephants in captivity if the money helps save wild elephants from extinction.',
    propositionZh:
      '如果賺取的經費能幫助拯救野生大象免於滅絕，圈養幾千頭大象是可以接受的。',
    theme: 'Utilitarian Trade-Off vs. Individual Rights',
    themeZh: '功利權衡 vs. 個體動物權利',
    agreeChallenge:
      'Using a few thousand captive individuals as a revenue engine sounds utilitarian—but does sacrificing individual sentient beings ever justify saving a species?',
    agreeChallengeZh:
      '把幾千頭圈養大象當作籌資引擎聽起來很功利——為了拯救整個物種，犧牲具備感知能力的個體生命在倫理上正當嗎？',
    disagreeChallenge:
      "With wild habitats shrinking rapidly, if captive-funded programs genuinely protect wild populations from extinction, isn't refusing that compromise putting purity above survival?",
    disagreeChallengeZh:
      '隨著野生棲地快速萎縮，如果圈養帶來的經費真的能保護野外族群免於滅絕，拒絕妥協難道不是把道德潔癖置於物種存亡之上嗎？',
    nuancedChallenge:
      'What proof would you require to believe that money from captive elephants actually reaches wild conservation rather than private pockets?',
    nuancedChallengeZh:
      '你需要看到什麼樣的實質證據，才會相信圈養大象賺來的錢真的流向野外保育，而不是進了私人腰包？',
    tradeoffPrompt:
      'Could non-captive revenue models—like carbon credits, eco-lodges, or wildlife bonds—save wild elephants without keeping thousands in captivity?',
    tradeoffPromptZh:
      '非圈養的籌資模式（例如碳權交易、生態旅宿或野生動物債券），是否能在不圈養數千頭大象的情況下拯救野象？',
    deepeningPrompt:
      "Is a species truly 'saved' if its survival depends on keeping thousands of its members in lifelong captivity?",
    deepeningPromptZh:
      '如果一個物種的存續必須靠數千名成員終身被圈養來維持，這個物種算真正「被拯救」了嗎？',
  },
];
