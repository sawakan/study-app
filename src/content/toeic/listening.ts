import type { Part2Item, TalkSet } from '../../types'

type P2 = [string, [string, string, string], number, string, string]

// [質問, 応答3つ, 正解, 訳, 解説]
const P2_RAW: P2[] = [
  ['Where is the meeting room?', ['It’s at the end of the hall.', 'At three o’clock.', 'Yes, I met him.'], 0, '会議室はどこですか。', 'Where（どこ）には場所で答える。B は時間、C は Yes で答えているので不適。meeting と met の音のひっかけに注意。'],
  ['When does the store open?', ['At 9 a.m.', 'Near the station.', 'It’s open to everyone.'], 0, '店はいつ開きますか。', 'When（いつ）には時で答える。C は open を繰り返したひっかけ。'],
  ['Who is in charge of the project?', ['Ms. Tanaka is.', 'It’s free of charge.', 'Next week.'], 0, 'そのプロジェクトの担当は誰ですか。', 'Who（誰）には人で答える。B は charge を繰り返したひっかけ。'],
  ['Why was the flight delayed?', ['Because of the bad weather.', 'Two hours ago.', 'I’ll fly to Paris.'], 0, 'なぜ便は遅れたのですか。', 'Why（なぜ）には理由で答える。Because of で始まる応答が典型。'],
  ['How long will the meeting take?', ['About an hour.', 'In Room B.', 'He is very tall.'], 0, '会議はどのくらいかかりますか。', 'How long（どのくらいの時間）には期間で答える。'],
  ['Would you like some coffee?', ['Yes, please.', 'I like this cup.', 'At the café.'], 0, 'コーヒーはいかがですか。', 'Would you like 〜?（〜はいかがですか）の勧めには Yes, please. / No, thank you.'],
  ['Could you help me carry these boxes?', ['Sure, no problem.', 'They’re in the box.', 'I bought it yesterday.'], 0, 'この箱を運ぶのを手伝ってもらえますか。', 'Could you 〜?（〜してもらえますか）の依頼には Sure. / Of course. など。B は box の繰り返し。'],
  ['Have you finished the report?', ['Not yet, but almost.', 'The reporter is here.', 'Yes, it was fine weather.'], 0, '報告書は終わりましたか。', 'Not yet（まだです）は定番の自然な応答。B は report に似た reporter のひっかけ。'],
  ['Which bus goes to the airport?', ['The number 5.', 'It takes 30 minutes.', 'By plane.'], 0, 'どのバスが空港に行きますか。', 'Which（どれ）には具体的なものを答える。C は airport から連想させるひっかけ。'],
  ['Didn’t you call the client?', ['Yes, this morning.', 'The clients are here.', 'I’ll take a taxi.'], 0, '取引先に電話しなかったのですか。', '否定疑問文でも「電話した」なら Yes。B は client の繰り返し。'],
  ['Shall we take a break?', ['Good idea.', 'It’s broken.', 'I took it.'], 0, '休憩しましょうか。', 'Shall we 〜?（〜しましょうか）の提案には Good idea. / Sure. など。B は break と broken の音のひっかけ。'],
  ['How much is this jacket?', ['It’s 50 dollars.', 'I like it very much.', 'Blue and white.'], 0, 'このジャケットはいくらですか。', 'How much（いくら）には値段。B は much の繰り返し。'],
  ['Is the printer working now?', ['Yes, someone fixed it.', 'I work in sales.', 'Print two copies.'], 0, 'プリンターは今動いていますか。', '「誰かが直した（だから動いている）」と答えている。B・C は working / printer に似た語のひっかけ。'],
  ['Where should I put these files?', ['On my desk, please.', 'Yes, they’re fine.', 'At five.'], 0, 'このファイルはどこに置けばいいですか。', 'Where には場所。'],
  ['Why don’t we order lunch?', ['Sure, let’s do that.', 'Because I was late.', 'In alphabetical order.'], 0, '昼食を注文しませんか。', 'Why don’t we 〜? は「〜しませんか」という提案。理由を答える B はひっかけ。C は order の別の意味（順番）。'],
  ['When is the deadline for the application?', ['This Friday.', 'At the front desk.', 'I applied last year.'], 0, '応募の締め切りはいつですか。', 'When には時。C は application に似た applied のひっかけ。'],
  ['Who will lead the training session?', ['I think Mr. Ito will.', 'It starts at ten.', 'In the training room.'], 0, '研修は誰が担当しますか。', 'Who には人。I think 〜 と推測で答える形もよく出る。'],
  ['Do you want to sit by the window or the door?', ['The window, please.', 'Yes, I do.', 'It’s closed.'], 0, '窓際とドア側のどちらに座りたいですか。', 'A or B の選択疑問文には Yes / No で答えない。どちらかを選ぶ。'],
  ['The copy machine is out of paper.', ['I’ll get some more.', 'It’s a good copy.', 'On the third floor.'], 0, 'コピー機の紙が切れています。', '平叙文（報告）には、対応を申し出る応答が自然。'],
  ['How did you get here today?', ['I drove.', 'Yesterday.', 'Here it is.'], 0, '今日はどうやってここに来ましたか。', 'How（どうやって）には手段。'],
  ['Can I see the menu?', ['Here you are.', 'I can see it.', 'Ten dollars.'], 0, 'メニューを見てもいいですか。', 'Here you are.（はい、どうぞ）と物を渡す応答。'],
  ['What time does the train leave?', ['In ten minutes.', 'From platform 2.', 'I trained hard.'], 0, '列車は何時に出ますか。', '「10分後に」と時で答えている。B は場所、C は train の別の意味。'],
  ['Isn’t the store closed on Sundays?', ['No, it’s open every day.', 'Close the door, please.', 'I bought some clothes.'], 0, 'その店は日曜日は閉まっていませんか。', '「閉まっていない（開いている）」なら No。closed と clothes の音のひっかけにも注意。'],
  ['Who left this umbrella here?', ['I think it’s Mary’s.', 'It’s raining.', 'Here you go.'], 0, 'この傘を置いていったのは誰ですか。', '人（の持ち物）で答えている。B は umbrella から連想させるひっかけ。'],
  ['Where can I buy a ticket?', ['At the machine over there.', 'It costs ten dollars.', 'Yes, I can.'], 0, '切符はどこで買えますか。', 'Where には場所。'],
  ['Where did you put the sales report?', ['It’s on your desk.', 'Sales went up.', 'Yesterday afternoon.'], 0, '売上報告書はどこに置きましたか。', 'Where には場所。B は sales の繰り返し、C は時を答えている。'],
  ['When will the new manager start?', ['Hasn’t it been announced yet?', 'At the main office.', 'He managed it well.'], 0, '新しい部長はいつから来ますか。', '「まだ発表されていないのですか」と質問で返す、間接的な応答。Part2 ではこうした「直接答えない正解」がよく出る。C は manager と managed のひっかけ。'],
  ['Who should I give this package to?', ['Leave it with the receptionist.', 'It’s a big package.', 'By express mail.'], 0, 'この荷物は誰に渡せばいいですか。', '「受付に預けてください」と渡す相手を答えている。B は package の繰り返し。'],
  ['Why is the office so quiet today?', ['Most people are at the conference.', 'Yes, it’s very quiet.', 'Turn it down, please.'], 0, 'なぜ今日は事務所がこんなに静かなのですか。', 'Why に Because を使わずに理由を答えている。疑問詞の疑問文に Yes で答える B は不適。'],
  ['How often does the shuttle bus run?', ['Every fifteen minutes.', 'It’s often late.', 'To the airport.'], 0, '送迎バスはどのくらいの間隔で出ていますか。', 'How often（どのくらいの頻度で）には頻度で答える。B は often の繰り返し。'],
  ['Would you mind closing the window?', ['Not at all.', 'The window seat, please.', 'Yes, it’s close to here.'], 0, '窓を閉めていただけますか。', 'Would you mind 〜ing? は「〜するのは嫌ですか」という意味なので、引き受けるときは Not at all.（いいですよ）。C は close（閉める／近い）の音のひっかけ。'],
  ['Can you send me the file by e-mail?', ['Sure, I’ll do it right away.', 'I filed it last week.', 'At the post office.'], 0, 'そのファイルをメールで送ってもらえますか。', '依頼には Sure. などで引き受ける。B は file と filed のひっかけ。'],
  ['Haven’t you met Ms. Lee before?', ['Yes, at last year’s seminar.', 'Let’s meet at the café.', 'No, it’s not mine.'], 0, 'リーさんに以前会ったことはありませんか。', '否定疑問文でも、会ったことがあれば Yes。B は met と meet のひっかけ。'],
  ['Should we take a taxi or the subway?', ['The subway is faster at this hour.', 'Yes, we should.', 'I took it yesterday.'], 0, 'タクシーと地下鉄、どちらで行きましょうか。', '選択疑問文には Yes / No で答えない。どちらかを理由とともに選んでいる。'],
  ['What’s the topic of today’s meeting?', ['The new budget.', 'In Room 5.', 'For about an hour.'], 0, '今日の会議の議題は何ですか。', 'What（何）に具体的な内容で答えている。B は場所、C は時間の長さ。'],
  ['Whose turn is it to clean the kitchen?', ['I think it’s Bob’s.', 'Turn left at the corner.', 'The kitchen is new.'], 0, '台所の掃除は誰の番ですか。', 'Whose（誰の）に人で答えている。B は turn の別の意味（曲がる）のひっかけ。'],
  ['The printer on the second floor isn’t working.', ['I’ll call the repair service.', 'Print it in color.', 'On the third floor.'], 0, '2階のプリンターが動いていません。', '問題の報告（平叙文）には、対応を申し出る応答が自然。'],
  ['Why don’t you take a day off tomorrow?', ['That’s a good idea.', 'Because it’s off.', 'I took it to the office.'], 0, '明日は休みを取ったらどうですか。', 'Why don’t you 〜? は「〜したらどうですか」という提案。理由を答える B はひっかけ。'],
  ['How many people are coming to the dinner?', ['About twenty.', 'At seven o’clock.', 'It’s at a nice restaurant.'], 0, '夕食会には何人来ますか。', 'How many（いくつ・何人）には数で答える。'],
  ['Is this seat taken?', ['No, go ahead.', 'I’ll take it to go.', 'It takes an hour.'], 0, 'この席は空いていますか（取られていますか）。', '「取られていない＝空いている」ので No, go ahead.（いいえ、どうぞ）。B と C は take の繰り返し。'],
  ['When is the report due?', ['By the end of the week.', 'It’s due to the rain.', 'At the front desk.'], 0, '報告書の締め切りはいつですか。', 'When に時（期限）で答えている。B は due の別の使い方（due to 〜：〜のために）のひっかけ。'],
  ['Do you know where Mr. Park’s office is?', ['It’s next to the elevator.', 'Yes, he’s very kind.', 'He parked over there.'], 0, 'パクさんの事務所がどこか知っていますか。', 'Do you know where 〜? は実質「どこですか」という質問なので、場所を答える。C は Park と parked のひっかけ。'],
  ['Where can I find the user manual?', ['It’s in the top drawer.', 'Manually, please.', 'I found it interesting.'], 0, '取扱説明書はどこにありますか。', 'Where に場所。B は manual と manually、C は find と found のひっかけ。'],
  ['Who’s going to pick up the clients at the airport?', ['Jenny offered to do it.', 'The flight was smooth.', 'Pick any color you like.'], 0, '空港で顧客を迎えるのは誰ですか。', 'Who に人で答えている。C は pick の繰り返し、B は airport から連想させるひっかけ。'],
  ['Why was the event canceled?', ['Not enough people signed up.', 'Yes, it was canceled.', 'At the event hall.'], 0, 'なぜそのイベントは中止になったのですか。', '理由を答えている。Why の疑問文に Yes で答える B は不適。'],
  ['Let’s review the proposal after lunch.', ['OK, how about two o’clock?', 'I had a sandwich.', 'It was a great view.'], 0, '昼食の後に提案書を見直しましょう。', '提案に同意し、時間を提案し返している。C は review と view の音のひっかけ。'],
  ['How do I get to the conference center?', ['Take the number 8 bus.', 'It was a good conference.', 'About three hundred people.'], 0, '会議場へはどうやって行けばいいですか。', 'How（どうやって）に交通手段で答えている。'],
  ['Are you going to the training session or the client meeting?', ['The client meeting.', 'Yes, I am.', 'The train was late.'], 0, '研修と顧客との会議のどちらに行きますか。', '選択疑問文なので、どちらかを答える。C は training と train のひっかけ。'],
  ['Didn’t the shipment arrive this morning?', ['No, it’s been delayed.', 'I arrived at eight.', 'A ship on the ocean.'], 0, '荷物は今朝届かなかったのですか。', '届いていないので No。B は arrive の繰り返し、C は shipment と ship のひっかけ。'],
  ['Has the client signed the contract?', ['She’s still reading it.', 'Sign here, please.', 'They signed up for the class.'], 0, '顧客は契約書に署名しましたか。', '「まだ読んでいるところです（＝まだ署名していない）」と間接的に答えている。B と C は sign の繰り返し。'],
]

export const TOEIC_PART2: Part2Item[] = P2_RAW.map(([question, choices, answer, ja, explanation], i) => ({
  id: `toeic-l2-${i + 1}`,
  question,
  choices,
  answer,
  ja,
  explanation,
}))

type RawTalk = {
  id: string
  part: 3 | 4
  title: string
  lines: [('M' | 'W' | 'N'), string][]
  ja: string
  qs: { q: string; ch: string[]; a: number; e: string }[]
}

const TALK_RAW: RawTalk[] = [
  {
    id: 't1', part: 3, title: '会話：会議の予定変更',
    lines: [
      ['W', 'Hi, Mark. The client called and asked to move tomorrow’s meeting to Thursday.'],
      ['M', 'Thursday? I’m visiting the factory that day. Could we do Friday instead?'],
      ['W', 'I’ll ask them. I’ll send you an e-mail when I hear back.'],
    ],
    ja: '女性：マーク、取引先から電話があって、明日の会議を木曜日に変えてほしいそうです。／男性：木曜日？その日は工場に行くんです。代わりに金曜日にできませんか。／女性：聞いてみます。返事があったらメールしますね。',
    qs: [
      { q: 'What did the client ask to do?', ch: ['Change the meeting date', 'Cancel an order', 'Visit the factory', 'Send an e-mail'], a: 0, e: '"asked to move tomorrow’s meeting to Thursday" → 会議の日を変えたい。' },
      { q: 'Why is Thursday a problem for the man?', ch: ['He will be at the factory', 'He is on vacation', 'He has a doctor’s appointment', 'He is meeting another client'], a: 0, e: '"I’m visiting the factory that day."' },
      { q: 'What will the woman do next?', ch: ['Contact the client', 'Visit the factory', 'Book a room', 'Call the man'], a: 0, e: '"I’ll ask them."（取引先に聞いてみる）。その後メールで連絡する。' },
    ],
  },
  {
    id: 't2', part: 3, title: '会話：店での問い合わせ',
    lines: [
      ['M', 'Excuse me. I bought this printer last week, but it doesn’t print in color.'],
      ['W', 'I’m sorry about that. Do you have your receipt?'],
      ['M', 'Yes, here it is.'],
      ['W', 'Thank you. Since it’s still under warranty, we can exchange it for a new one right now.'],
    ],
    ja: '男性：すみません。先週このプリンターを買ったのですが、カラー印刷ができません。／女性：申し訳ありません。レシートはお持ちですか。／男性：はい、これです。／女性：ありがとうございます。まだ保証期間中ですので、今すぐ新しいものと交換できます。',
    qs: [
      { q: 'What is the man’s problem?', ch: ['A printer does not work properly', 'He lost his receipt', 'A store is closed', 'He was charged twice'], a: 0, e: 'カラー印刷ができない＝正しく動かない。' },
      { q: 'What does the woman ask for?', ch: ['A receipt', 'A credit card', 'A phone number', 'An address'], a: 0, e: '"Do you have your receipt?"' },
      { q: 'What will the woman probably do?', ch: ['Give the man a new printer', 'Repair the printer next week', 'Give the man a refund', 'Call a technician'], a: 0, e: '"we can exchange it for a new one right now"' },
    ],
  },
  {
    id: 't3', part: 3, title: '会話：新入社員の研修',
    lines: [
      ['W', 'Kevin, are the training materials for the new employees ready?'],
      ['M', 'Almost. I just need to make copies. How many people are coming?'],
      ['W', 'Twelve. And the session starts at one, so please bring the copies to Room 3 by twelve thirty.'],
    ],
    ja: '女性：ケビン、新入社員の研修資料はできていますか。／男性：もうすぐです。あとはコピーするだけです。何人来ますか。／女性：12人です。研修は1時からなので、12時半までにコピーを3号室に持ってきてください。',
    qs: [
      { q: 'What are the speakers mainly discussing?', ch: ['Preparing for a training session', 'Hiring new staff', 'Fixing a copy machine', 'Planning a party'], a: 0, e: '新人研修の資料の準備の話。' },
      { q: 'How many people will attend?', ch: ['Twelve', 'Three', 'Thirty', 'One'], a: 0, e: '"Twelve." 数字の聞き取りは頻出。one / twelve thirty / Room 3 との混同に注意。' },
      { q: 'By what time should the man bring the copies?', ch: ['12:30', '1:00', '12:00', '3:00'], a: 0, e: '"by twelve thirty"' },
    ],
  },
  {
    id: 't4', part: 4, title: 'アナウンス：駅の案内',
    lines: [
      ['N', 'Attention, passengers. The 10:15 express train to Boston will depart from platform 6 instead of platform 4. The train is also running about ten minutes late because of a signal problem. We apologize for the delay. Passengers for Boston, please move to platform 6 now.'],
    ],
    ja: '乗客の皆様にお知らせします。10時15分発ボストン行き急行は、4番線ではなく6番線から発車します。また、信号の故障のため約10分遅れています。遅れをおわび申し上げます。ボストン方面のお客様は、今すぐ6番線へお移りください。',
    qs: [
      { q: 'What has changed?', ch: ['The platform number', 'The destination', 'The ticket price', 'The train’s name'], a: 0, e: '"from platform 6 instead of platform 4" → 番線が変わった。' },
      { q: 'What has caused the delay?', ch: ['A signal problem', 'Bad weather', 'An accident', 'Many passengers'], a: 0, e: '"because of a signal problem"' },
      { q: 'What are listeners asked to do?', ch: ['Go to platform 6', 'Buy a new ticket', 'Wait at platform 4', 'Take a bus'], a: 0, e: '"please move to platform 6 now"' },
    ],
  },
  {
    id: 't5', part: 4, title: '留守番電話のメッセージ',
    lines: [
      ['N', 'Hello, this is Sarah from Green Dental Clinic. I’m calling to remind you about your appointment tomorrow at 2 p.m. Please arrive ten minutes early to fill out a form. If you need to reschedule, call us at 555-0134. Thank you.'],
    ],
    ja: 'もしもし、グリーン歯科のサラです。明日午後2時のご予約のお知らせでお電話しました。用紙にご記入いただくため、10分早くお越しください。予約の変更が必要な場合は 555-0134 までお電話ください。',
    qs: [
      { q: 'Why is the speaker calling?', ch: ['To remind the listener of an appointment', 'To cancel an appointment', 'To ask for a payment', 'To offer a job'], a: 0, e: '"I’m calling to remind you about your appointment" — 電話の目的は冒頭で言われることが多い。' },
      { q: 'What is the listener asked to do?', ch: ['Arrive early', 'Bring a friend', 'Pay in advance', 'Send an e-mail'], a: 0, e: '"Please arrive ten minutes early"' },
      { q: 'Why might the listener call the clinic?', ch: ['To change the appointment time', 'To ask for directions', 'To get a refund', 'To order medicine'], a: 0, e: '"If you need to reschedule, call us"' },
    ],
  },
  {
    id: 't6', part: 4, title: '社内アナウンス：システム停止',
    lines: [
      ['N', 'Good morning, everyone. This is a reminder that our computer system will be shut down this Saturday from 8 a.m. to noon for maintenance. During this time, you will not be able to access your e-mail. Please save your work and log off before you leave on Friday. Thank you for your cooperation.'],
    ],
    ja: '皆さん、おはようございます。保守のため、今週土曜日の午前8時から正午までコンピューターシステムを停止しますので、お知らせします。この間はメールを使えません。金曜日に帰る前に作業を保存してログオフしてください。ご協力ありがとうございます。',
    qs: [
      { q: 'What will happen on Saturday?', ch: ['The computer system will be stopped', 'The office will be painted', 'A new system will be sold', 'A meeting will be held'], a: 0, e: '"our computer system will be shut down this Saturday"' },
      { q: 'What will employees be unable to do?', ch: ['Use e-mail', 'Enter the building', 'Park their cars', 'Use the phones'], a: 0, e: '"you will not be able to access your e-mail"' },
      { q: 'What are employees asked to do on Friday?', ch: ['Log off before leaving', 'Come in early', 'Call the IT team', 'Work overtime'], a: 0, e: '"Please save your work and log off before you leave on Friday."' },
    ],
  },
  {
    id: 't7', part: 3, title: '会話：ホテルのチェックイン',
    lines: [
      ['M', 'Hello, I have a reservation under the name David Kim. I know it’s a little early, but can I check in now?'],
      ['W', 'I’m sorry, Mr. Kim. Your room isn’t ready yet. Check-in starts at 3 p.m. But we can keep your luggage at the front desk until then.'],
      ['M', 'That would be great. Then I’ll go and have lunch nearby.'],
      ['W', 'There’s a nice Italian restaurant across the street. Here’s a coupon for ten percent off.'],
    ],
    ja: '男性：こんにちは、デイビッド・キムの名前で予約しています。少し早いのですが、今チェックインできますか。／女性：申し訳ございません、キム様。お部屋の準備がまだです。チェックインは午後3時からです。ただ、それまでお荷物をフロントでお預かりできます。／男性：それは助かります。では近くで昼食をとってきます。／女性：通りの向かいにおいしいイタリア料理店があります。こちらは1割引きのクーポンです。',
    qs: [
      { q: 'What problem does the man have?', ch: ['His room is not ready', 'He lost his luggage', 'His reservation was canceled', 'The hotel is full'], a: 0, e: '"Your room isn’t ready yet."' },
      { q: 'What does the woman offer to do?', ch: ['Keep the man’s luggage', 'Give him a free room', 'Call a taxi', 'Change his reservation'], a: 0, e: '"we can keep your luggage at the front desk"' },
      { q: 'What does the woman give the man?', ch: ['A discount coupon', 'A room key', 'A map', 'A receipt'], a: 0, e: '"Here’s a coupon for ten percent off."' },
    ],
  },
  {
    id: 't8', part: 3, title: '会話：事務用品の注文',
    lines: [
      ['W', 'Jason, we’re almost out of printer paper. Did you order more?'],
      ['M', 'I tried this morning, but our usual supplier’s Web site was down. I’ll call them after lunch.'],
      ['W', 'Thanks. We need it by Thursday for the big mailing to our customers.'],
      ['M', 'OK. I’ll ask them to deliver it by Wednesday, just in case.'],
    ],
    ja: '女性：ジェイソン、プリンター用紙がもうすぐなくなります。追加で注文しましたか。／男性：今朝やろうとしたんですが、いつもの仕入れ先のウェブサイトが止まっていました。昼食の後に電話します。／女性：ありがとう。顧客への大量の郵送のために木曜日までに必要です。／男性：わかりました。念のため水曜日までに届けてもらうよう頼みます。',
    qs: [
      { q: 'What are the speakers discussing?', ch: ['Ordering office supplies', 'Repairing a printer', 'Hiring new staff', 'Planning a lunch'], a: 0, e: 'プリンター用紙の注文の話。printer paper → office supplies と言い換えている。' },
      { q: 'Why couldn’t the man place the order?', ch: ['A Web site was not working', 'He was too busy', 'The price was too high', 'He forgot the password'], a: 0, e: '"our usual supplier’s Web site was down" — down は「止まっている、動いていない」。' },
      { q: 'When does the man want the paper delivered?', ch: ['By Wednesday', 'By Thursday', 'This afternoon', 'Next week'], a: 0, e: '必要なのは木曜日だが、男性は "deliver it by Wednesday, just in case" と言っている。数字や曜日のひっかけに注意。' },
    ],
  },
  {
    id: 't9', part: 3, title: '会話：面接の日程調整',
    lines: [
      ['W', 'Hello, this is Emma Wilson from Bright Software. We’d like to invite you for an interview for the sales position.'],
      ['M', 'Thank you very much! When would that be?'],
      ['W', 'Are you available next Tuesday at 11 a.m.?'],
      ['M', 'I have a class on Tuesday morning. Would the afternoon be possible?'],
      ['W', 'Sure. How about 2 p.m.? Please bring a copy of your certificate.'],
    ],
    ja: '女性：もしもし、ブライト・ソフトウェアのエマ・ウィルソンです。営業職の面接にお越しいただきたくご連絡しました。／男性：ありがとうございます！いつでしょうか。／女性：来週火曜日の午前11時はご都合いかがですか。／男性：火曜日の午前は授業があります。午後は可能でしょうか。／女性：大丈夫です。午後2時はいかがですか。資格証明書のコピーをお持ちください。',
    qs: [
      { q: 'Why is the woman calling?', ch: ['To set up a job interview', 'To sell software', 'To cancel a class', 'To offer a discount'], a: 0, e: '"We’d like to invite you for an interview"' },
      { q: 'Why can’t the man come on Tuesday morning?', ch: ['He has a class', 'He has another interview', 'He will be traveling', 'He works in the morning'], a: 0, e: '"I have a class on Tuesday morning."' },
      { q: 'What is the man asked to bring?', ch: ['A copy of a certificate', 'His résumé', 'A photo', 'A letter of reference'], a: 0, e: '"Please bring a copy of your certificate."' },
    ],
  },
  {
    id: 't10', part: 4, title: 'ツアーガイドの案内',
    lines: [
      ['N', 'Welcome to the City History Museum. My name is Linda, and I’ll be your guide today. The tour will take about one hour. We’ll start on the first floor with the exhibit on the city’s early history, and finish on the third floor, where you can enjoy a view of the river. Please do not take photos inside the exhibit rooms. After the tour, feel free to visit our gift shop near the entrance.'],
    ],
    ja: '市立歴史博物館へようこそ。私はリンダで、本日のガイドを務めます。ツアーは約1時間です。1階の、市の初期の歴史の展示から始まり、川の景色を楽しめる3階で終わります。展示室の中では写真を撮らないでください。ツアーの後は、入口近くのギフトショップにお気軽にお立ち寄りください。',
    qs: [
      { q: 'Who most likely is the speaker?', ch: ['A tour guide', 'A shop clerk', 'A bus driver', 'A museum visitor'], a: 0, e: '"I’ll be your guide today."' },
      { q: 'What does the speaker say about the third floor?', ch: ['It has a view of the river', 'It is closed today', 'It has a café', 'It shows modern art'], a: 0, e: '"finish on the third floor, where you can enjoy a view of the river"' },
      { q: 'What are listeners asked not to do?', ch: ['Take photos in the exhibit rooms', 'Eat in the museum', 'Touch the exhibits', 'Talk loudly'], a: 0, e: '"Please do not take photos inside the exhibit rooms."' },
    ],
  },
  {
    id: 't11', part: 4, title: '店内アナウンス：セールのお知らせ',
    lines: [
      ['N', 'Good afternoon, shoppers. For the next two hours only, all winter jackets are thirty percent off. You can find them on the second floor, next to the shoe department. Also, members of our rewards program will receive double points on all purchases today. If you’re not a member yet, you can sign up at any checkout counter. Thank you for shopping with us.'],
    ],
    ja: 'お客様にご案内いたします。これから2時間限定で、冬物のジャケットすべてが3割引きです。2階の靴売り場の隣にございます。また本日は、ポイントプログラムの会員様はすべてのお買い物でポイントが2倍になります。まだ会員でない方は、どのレジでもご登録いただけます。ご来店ありがとうございます。',
    qs: [
      { q: 'What is on sale?', ch: ['Winter jackets', 'Shoes', 'Bags', 'Summer clothes'], a: 0, e: '"all winter jackets are thirty percent off" — shoe department は売り場の位置の説明なので、ひっかけに注意。' },
      { q: 'How long will the sale last?', ch: ['Two hours', 'One day', 'One week', 'Thirty minutes'], a: 0, e: '"For the next two hours only"' },
      { q: 'How can listeners join the rewards program?', ch: ['At a checkout counter', 'On the Web site', 'By calling the store', 'On the second floor'], a: 0, e: '"you can sign up at any checkout counter"' },
    ],
  },
  {
    id: 't12', part: 4, title: '会議の一部：経費精算の変更',
    lines: [
      ['N', 'Before we finish today’s meeting, I have one more announcement. Starting next month, all expense reports must be submitted online instead of on paper. The new system will make the process faster, and you’ll get your money back within five business days. Kevin from the accounting department will hold a short training session this Friday at 3 p.m. Please make sure to attend if you travel for work.'],
    ],
    ja: '今日の会議を終える前に、もう1つお知らせがあります。来月から、経費報告書はすべて紙ではなくオンラインで提出してください。新しいシステムで手続きが速くなり、5営業日以内に精算されます。今週金曜日の午後3時に、経理部のケビンが短い研修を行います。出張がある方は必ず出席してください。',
    qs: [
      { q: 'What will change next month?', ch: ['How expense reports are submitted', 'The meeting schedule', 'The travel budget', 'The office location'], a: 0, e: '"all expense reports must be submitted online instead of on paper"' },
      { q: 'What is a benefit of the new system?', ch: ['Faster repayment', 'Lower travel costs', 'Fewer meetings', 'More vacation days'], a: 0, e: '"you’ll get your money back within five business days" → 精算（払い戻し）が速くなる。' },
      { q: 'What will happen on Friday?', ch: ['A training session', 'A business trip', 'A system shutdown', 'A job interview'], a: 0, e: '"Kevin … will hold a short training session this Friday"' },
    ],
  },
]

export const TOEIC_TALKS: TalkSet[] = TALK_RAW.map((t) => ({
  id: `toeic-l34-${t.id}`,
  part: t.part,
  title: t.title,
  lines: t.lines.map(([speaker, text]) => ({ speaker, text })),
  ja: t.ja,
  questions: t.qs.map((q, i) => ({
    id: `toeic-l34-${t.id}-${i + 1}`,
    exam: 'toeic',
    category: `Part${t.part}・リスニング`,
    question: q.q,
    choices: q.ch,
    answer: q.a,
    explanation: q.e,
  })),
}))
