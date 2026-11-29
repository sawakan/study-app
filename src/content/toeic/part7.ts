import type { Passage } from '../../types'

type RawQ = { q: string; ch: string[]; a: number; e: string }
type RawP = { id: string; title: string; minutes: number; body: string; qs: RawQ[] }

const RAW: RawP[] = [
  {
    id: 'r1',
    title: 'お知らせ（Notice）',
    minutes: 3,
    body: `**NOTICE TO ALL TENANTS**

The elevators in the east wing of Harper Tower will be closed for maintenance from Monday, June 8, to Wednesday, June 10. During this time, please use the elevators in the west wing.

We also ask that deliveries be made through the loading area on Pine Street. If you have any questions, please contact the building office at extension 100.

We apologize for any inconvenience.

Harper Tower Management`,
    qs: [
      { q: 'What is the purpose of the notice?', ch: ['To announce a temporary closure', 'To introduce a new manager', 'To advertise office space', 'To explain a price change'], a: 0, e: 'エレベーターが点検のため一時的に閉鎖されることを知らせている。temporary closure（一時的な閉鎖）。' },
      { q: 'What are tenants asked to do?', ch: ['Use the west wing elevators', 'Move to a new office', 'Pay a maintenance fee', 'Stay home on June 8'], a: 0, e: '"please use the elevators in the west wing" とある。' },
      { q: 'How can tenants get more information?', ch: ['By calling the building office', 'By visiting a Web site', 'By sending a letter', 'By going to Pine Street'], a: 0, e: '"please contact the building office at extension 100" とある。' },
    ],
  },
  {
    id: 'r2',
    title: 'メール（E-mail）',
    minutes: 4,
    body: `**To:** Kenji Mori
**From:** Laura Diaz
**Date:** April 3
**Subject:** Your order #4521

Dear Mr. Mori,

Thank you for your order of 50 office chairs. Unfortunately, the gray model you selected is currently out of stock. We expect to receive more on April 20.

If you need the chairs sooner, we can send the same model in black by April 10 at no additional charge. Please let me know which option you prefer by replying to this e-mail.

Best regards,
Laura Diaz
Customer Service, OfficeMax Supplies`,
    qs: [
      { q: 'Why is Ms. Diaz writing to Mr. Mori?', ch: ['To report a problem with an order', 'To ask for a payment', 'To offer him a job', 'To invite him to an event'], a: 0, e: '注文した灰色の椅子が在庫切れだと知らせている。注文の問題の報告。' },
      { q: 'What is suggested about the black chairs?', ch: ['They can be delivered earlier', 'They are more expensive', 'They are out of stock', 'They are a different model'], a: 0, e: '黒なら4月10日までに追加料金なしで送れるとある。灰色（4月20日入荷）より早い。' },
      { q: 'What is Mr. Mori asked to do?', ch: ['Reply with his choice', 'Call the store', 'Cancel his order', 'Visit the warehouse'], a: 0, e: '"Please let me know which option you prefer by replying to this e-mail." とある。' },
      { q: 'The word "charge" in paragraph 2 is closest in meaning to', ch: ['fee', 'attack', 'duty', 'battery'], a: 0, e: 'at no additional charge（追加料金なしで）の charge は「料金」なので fee。' },
    ],
  },
  {
    id: 'r3',
    title: '求人広告（Advertisement）',
    minutes: 4,
    body: `**Bayside Hotel is hiring!**

We are looking for a full-time front desk clerk to join our friendly team.

**Responsibilities:**
- Checking guests in and out
- Answering phone calls and e-mails
- Handling reservations

**Requirements:**
- At least one year of experience in customer service
- Good communication skills
- Ability to work weekends

Benefits include free meals during shifts and a discount on hotel rooms. To apply, send your résumé to hr@baysidehotel.com by May 15. Only selected candidates will be contacted for an interview.`,
    qs: [
      { q: 'What position is being advertised?', ch: ['Front desk clerk', 'Hotel manager', 'Chef', 'Driver'], a: 0, e: '"a full-time front desk clerk" とある。' },
      { q: 'What is a requirement for the job?', ch: ['Being able to work on weekends', 'A university degree', 'Speaking three languages', 'Owning a car'], a: 0, e: 'Requirements に "Ability to work weekends" とある。' },
      { q: 'What is NOT mentioned as a benefit?', ch: ['A higher salary', 'Free meals', 'A discount on rooms'], a: 0, e: 'NOT 問題。福利厚生として書かれているのは無料の食事と客室の割引。高い給料は書かれていない。' },
    ],
  },
  {
    id: 'r4',
    title: 'チャット（Text message chain）',
    minutes: 3,
    body: `**Tom Clark [9:02 A.M.]** Hi Amy. Are you at the office yet? The client from Sydney is arriving at 10.
**Amy Wong [9:04 A.M.]** I'm on the train. There was an accident, so it's running about 20 minutes late.
**Tom Clark [9:05 A.M.]** OK. Could you send me the presentation file? I'll set up the projector.
**Amy Wong [9:06 A.M.]** Sure. I'll e-mail it now.
**Tom Clark [9:15 A.M.]** Got it. Thanks!
**Amy Wong [9:16 A.M.]** I should be there by 9:50.`,
    qs: [
      { q: 'Why is Ms. Wong late?', ch: ['Her train is delayed', 'She overslept', 'She went to the airport', 'She is sick'], a: 0, e: '事故で電車が約20分遅れていると言っている。' },
      { q: 'At 9:15 A.M., what does Mr. Clark mean when he writes, "Got it"?', ch: ['He has received the file', 'He understands the schedule', 'He found the projector', 'He met the client'], a: 0, e: '直前に Ms. Wong が「今メールで送る」と言っているので、「（ファイルを）受け取った」の意味。意図問題は前後の流れで判断する。' },
    ],
  },
  {
    id: 'r5',
    title: 'ウェブページ（Web page）',
    minutes: 3,
    body: `**Sunrise Fitness — Membership Plans**

| Plan | Price | What's included |
|---|---|---|
| Basic | $30 / month | Gym access (6 A.M. – 10 P.M.) |
| Standard | $45 / month | Gym access + group classes (yoga, dance) |
| Premium | $60 / month | Everything in Standard + swimming pool + one personal training session per month |

**Special offer:** Sign up before March 31 and get your first month free!

Students receive 10% off any plan. A valid student ID is required.`,
    qs: [
      { q: 'How much is a plan that includes group classes but not the pool?', ch: ['$45 per month', '$30 per month', '$60 per month', '$40 per month'], a: 0, e: 'グループクラスが含まれ、プールが含まれないのは Standard（月45ドル）。表の問題は、条件に合う行を正確に探す。' },
      { q: 'What is offered to people who sign up before March 31?', ch: ['One free month', 'A free T-shirt', 'A personal trainer', 'A 10% discount'], a: 0, e: '"get your first month free" とある。10%割引は学生向けの特典なのでひっかけ。' },
      { q: 'What must students show to get a discount?', ch: ['A student ID', 'A bank card', 'A membership card', 'A driver’s license'], a: 0, e: '"A valid student ID is required."' },
    ],
  },
  {
    id: 'r6',
    title: '記事（Article）',
    minutes: 4,
    body: `**Local Bakery Expands**

OAKVILLE (June 2) — Golden Crust Bakery will open its third location on Main Street in July. The bakery was founded in 2015 by Maria Santos, and its two current shops are known for their fresh bread.

Unlike the other two shops, the new store will have seating for 40 people and will serve sandwiches and coffee as well as bread. "Our customers kept asking for a place to sit and relax," said Ms. Santos.

The bakery plans to hire 15 new employees for the Main Street store. Applications are being accepted on its Web site until June 20.`,
    qs: [
      { q: 'What is the article mainly about?', ch: ['A business opening a new store', 'A new bread recipe', 'A cooking contest', 'The history of Oakville'], a: 0, e: '見出しと第1段落から、パン屋の新店舗の開店についての記事。' },
      { q: 'What will be different about the new location?', ch: ['Customers will be able to eat there', 'It will sell only bread', 'It will be open 24 hours', 'It will be the largest in the country'], a: 0, e: '"Unlike the other two shops, the new store will have seating for 40 people" → 店内で食べられる。' },
      { q: 'How many shops does the bakery have now?', ch: ['Two', 'One', 'Three', 'Fifteen'], a: 0, e: '新店舗が「3店舗目」で、"its two current shops" とある。15は採用人数のひっかけ。' },
      { q: 'The word "kept" in paragraph 2 is closest in meaning to', ch: ['continued', 'saved', 'stored', 'held'], a: 0, e: 'keep 〜ing で「〜し続ける」。customers kept asking は「客が何度も頼み続けた」なので continued。' },
    ],
  },
  {
    id: 'r7',
    title: '請求書（Invoice）',
    minutes: 3,
    body: `**Greenleaf Office Supplies — INVOICE #8812**

**Date:** October 2
**Bill to:** Rita Gomez, Harbor Design Inc.

| Item | Quantity | Unit price | Amount |
|---|---|---|---|
| Copy paper (box) | 10 | $25.00 | $250.00 |
| Ink cartridge | 4 | $30.00 | $120.00 |
| Desk lamp | 2 | $45.00 | $90.00 |
| | | **Subtotal** | $460.00 |
| | | **Shipping** | $0.00 |
| | | **Total** | $460.00 |

Shipping is free for orders over $400. Payment is due by October 31.

*Note: The desk lamps are currently out of stock and will be shipped separately on October 10.*`,
    qs: [
      { q: 'How much does Harbor Design have to pay?', ch: ['$460.00', '$400.00', '$250.00', '$370.00'], a: 0, e: 'Total は $460.00。送料は0ドル。' },
      { q: 'Why was there no shipping charge?', ch: ['The order was over $400', 'Ms. Gomez is a new customer', 'The items were picked up', 'There was a special sale'], a: 0, e: '"Shipping is free for orders over $400."' },
      { q: 'What is indicated about the desk lamps?', ch: ['They will arrive later than the other items', 'They were canceled', 'They are free of charge', 'They will be delivered on October 2'], a: 0, e: '在庫切れのため、10月10日に別に発送される。other items より後に届く。' },
    ],
  },
  {
    id: 'r8',
    title: 'お知らせ＋メール（ダブルパッセージ）',
    minutes: 6,
    body: `**FREE WORKSHOP: Writing Better Business E-mails**

Riverside Public Library
Saturday, November 8, 10:00 A.M. – 12:00 P.M., Room 2

Learn how to write clear and polite e-mails at work. Space is limited to 20 people. To register, send an e-mail to events@riversidelib.org with your name and phone number by November 5. Participants should bring a laptop or tablet.

---

**To:** events@riversidelib.org
**From:** Kenji Sato
**Date:** November 3
**Subject:** Workshop registration

Hello,

I would like to sign up for the workshop on November 8. My phone number is 555-0198.

I don't have a laptop. Is it possible to borrow one from the library on the day of the workshop? Also, my coworker, Ms. Lin, is interested in attending. Could I register her, too?

Thank you,
Kenji Sato`,
    qs: [
      { q: 'What is the purpose of the notice?', ch: ['To announce a free class', 'To advertise a new library', 'To sell laptops', 'To hire a teacher'], a: 0, e: '無料のワークショップ（講習）の案内。' },
      { q: 'What problem does Mr. Sato mention?', ch: ['He does not have a device to bring', 'He cannot come on Saturday', 'He lost his library card', 'He does not know where Room 2 is'], a: 0, e: 'お知らせには「ノートパソコンかタブレットを持参」とあるが、彼は "I don’t have a laptop." と書いている。2つの文書を照らし合わせる問題。' },
      { q: 'What does Mr. Sato ask about?', ch: ['Whether a colleague can also register', 'The price of the workshop', 'Parking at the library', 'The name of the instructor'], a: 0, e: '"Could I register her, too?" — coworker（同僚）を colleague と言い換えている。' },
      { q: 'What is true about Mr. Sato’s e-mail?', ch: ['It was sent before the registration deadline', 'It was sent after the workshop', 'It was sent to the wrong address', 'It does not include his phone number'], a: 0, e: 'メールの日付は11月3日で、申込期限は11月5日。期限の前に送っている。電話番号も書かれている。' },
    ],
  },
]

export const TOEIC_PART7: Passage[] = RAW.map((p) => ({
  id: `toeic-p7-${p.id}`,
  exam: 'toeic',
  category: 'Part7・長文読解',
  title: p.title,
  body: p.body,
  minutes: p.minutes,
  questions: p.qs.map((q, i) => ({
    id: `toeic-p7-${p.id}-${i + 1}`,
    exam: 'toeic',
    category: 'Part7・長文読解',
    question: q.q,
    choices: q.ch,
    answer: q.a,
    explanation: q.e,
  })),
}))
