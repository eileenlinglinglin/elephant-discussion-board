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
    disagreeChallenge:
      "Many facilities market themselves as 'ethical sanctuaries' while still exploiting animals for profit. How can ordinary tourists reliably tell genuine conservation apart from greenwashing?",
    nuancedChallenge:
      'Where exactly should we draw the ethical line between acceptable wildlife observation and unacceptable captivity?',
    tradeoffPrompt:
      'If you had to design a single global standard for animal tourism, what strict rule would protect animal welfare without cutting off conservation funding?',
    deepeningPrompt:
      'Could virtual reality or wild-only buffer zones ever replace physical wildlife encounters in building public empathy?',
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
    disagreeChallenge:
      'When laws only target local operators in poorer regions, demand from wealthy tourists keeps the industry alive. Without penalties on buyers, how can demand ever be stopped?',
    nuancedChallenge:
      'Should legal consequences depend on whether the tourist knew about the abuse, or should strict liability apply to all wildlife entertainment?',
    tradeoffPrompt:
      'Compare legal punishment (fines/arrests) against public education and travel-platform bans: which mechanism changes tourist behavior faster and more fairly?',
    deepeningPrompt:
      'How would a home country gather reliable evidence of what a tourist paid for thousands of miles away?',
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
    disagreeChallenge:
      'Studies show that viral selfies with wild animals fuel the exotic pet trade and normalize direct contact. Do platforms bear moral responsibility for the harm their algorithms amplify?',
    nuancedChallenge:
      "If platforms shouldn't ban all wildlife photos, how can automated moderation distinguish a staged tourist selfie from a scientific documentary?",
    tradeoffPrompt:
      'Would warning labels and demonetization work better than outright account bans, or do algorithms still reward sensational wildlife content?',
    deepeningPrompt:
      'Should viewers who like and share wildlife selfies share any ethical responsibility with the influencers?',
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
    disagreeChallenge:
      'Endangered species like elephants are part of global biodiversity, and wealthy nations historically consumed far more global resources. Why should poorer nations bear the full cost of protecting them alone?',
    nuancedChallenge:
      'Who should control how a Wildlife Tax is spent—international NGOs, local national governments, or indigenous/rural communities?',
    tradeoffPrompt:
      'How can international funding be structured so it directly compensates farmers losing crops to wildlife while preventing misuse?',
    deepeningPrompt:
      'What if citizens in rich countries refuse to pay higher taxes for wildlife in distant nations?',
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
    disagreeChallenge:
      'Poachers often know the terrain and animal behavior better than anyone else, and most poach out of poverty. If you exclude them from conservation jobs, how do you stop them from returning to poaching?',
    nuancedChallenge:
      'What conditions—such as background checks, community accountability, or probation—would make hiring former poachers ethically acceptable?',
    tradeoffPrompt:
      'Should conservation budgets prioritize rewarding lifelong honest rangers, or converting active threats into protectors even if it feels unfair?',
    deepeningPrompt:
      'How would you explain this policy to a local ranger who never broke the law and earns less?',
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
    disagreeChallenge:
      "Even if bathing looks gentle, elephants must still be controlled with fear or hooks behind the scenes to remain 'safe' around strangers. Does a tourist's good intention justify keeping an elephant under constant control?",
    nuancedChallenge:
      'Is there a meaningful difference between hands-off observation and guided feeding, or does any tourist interaction inevitably commercialize the animal?',
    tradeoffPrompt:
      'If bathing and feeding were eliminated overnight, how could genuine sanctuaries attract enough visitors to cover high daily food and veterinary costs?',
    deepeningPrompt:
      'Why do humans feel the need to touch wild animals in order to care about them?',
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
    disagreeChallenge:
      "During border closures like the pandemic, thousands of captive elephants actually faced severe hunger when tourism vanished. What immediate alternative exists when sanctuary donations aren't enough?",
    nuancedChallenge:
      'How can we prevent existing captive elephants from starving today without encouraging camps to breed or capture new ones for tomorrow?',
    tradeoffPrompt:
      'What does a realistic 10-year transition plan look like that feeds current captive elephants while banning new captive breeding?',
    deepeningPrompt:
      'Who holds the primary duty to feed retired working elephants: camp owners, the state, or international charities?',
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
    disagreeChallenge:
      "Mahouts are often low-wage workers trapped in generational debt, while camp owners collect most of the profit and tourists fund the system. Isn't blaming the mahout ignoring who holds real power?",
    nuancedChallenge:
      'How should moral and legal blame be divided among the person holding the bullhook, the business owner profiting from it, and the tourist paying for the ticket?',
    tradeoffPrompt:
      "If your goal is to end abuse permanently, should reform target mahouts' wages and training, camp owners' licenses, or tourist demand first?",
    deepeningPrompt:
      'Can traditional mahout culture survive in a cruelty-free, observation-only sanctuary model?',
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
    disagreeChallenge:
      "In the smartphone era, information about elephant training abuse is one search away. When people refuse to check before booking, isn't that convenient willful ignorance?",
    nuancedChallenge:
      "At what point does 'not knowing' become a moral failure to ask basic questions before spending money?",
    tradeoffPrompt:
      'If tourists are mainly driven by vacation fun, how can conservationists make ethical observation feel just as memorable and rewarding?',
    deepeningPrompt:
      'Why do people apply stricter animal-cruelty standards to pets at home than to wildlife on vacation?',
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
    disagreeChallenge:
      "With wild habitats shrinking rapidly, if captive-funded programs genuinely protect wild populations from extinction, isn't refusing that compromise putting purity above survival?",
    nuancedChallenge:
      'What proof would you require to believe that money from captive elephants actually reaches wild conservation rather than private pockets?',
    tradeoffPrompt:
      'Could non-captive revenue models—like carbon credits, eco-lodges, or wildlife bonds—save wild elephants without keeping thousands in captivity?',
    deepeningPrompt:
      "Is a species truly 'saved' if its survival depends on keeping thousands of its members in lifelong captivity?",
  },
];
