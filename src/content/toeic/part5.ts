import type { Mcq } from '../../types'
import { hashId } from '../util'
import { RAW2 } from './part5b'

type Raw = { c: string; q: string; ch: string[]; a: number; e: string }

const RAW: Raw[] = [
  // 品詞
  { c: '品詞', q: 'The new software will make our work more -------.', ch: ['efficient', 'efficiently', 'efficiency', 'efficiencies'], a: 0, e: 'more の後ろで、make O C の C（補語）になるのは形容詞 efficient（効率的な）。efficiently は副詞、efficiency は名詞。' },
  { c: '品詞', q: 'Ms. Chen ------- reviewed the contract before signing it.', ch: ['careful', 'carefully', 'care', 'carefulness'], a: 1, e: '動詞 reviewed を修飾するのは副詞 carefully（注意深く）。主語と動詞の間の空欄は副詞が入ることが多い。' },
  { c: '品詞', q: 'The ------- of the new branch will take place next month.', ch: ['open', 'opened', 'opening', 'opens'], a: 2, e: 'The と of の間は名詞が入る。opening（開店、開業）が名詞。' },
  { c: '品詞', q: 'All employees must wear their ID badges ------- they are in the building.', ch: ['while', 'during', 'between', 'among'], a: 0, e: '後ろに「主語＋動詞」（they are）が続くので接続詞 while（〜の間）。during は前置詞なので後ろは名詞だけ。' },
  { c: '品詞', q: 'We received many positive ------- from customers about the new menu.', ch: ['comment', 'comments', 'commented', 'commenting'], a: 1, e: 'many の後ろは数えられる名詞の複数形。comments が正解。' },
  { c: '品詞', q: 'The museum is ------- located near the central station.', ch: ['convenience', 'convenient', 'conveniently', 'conveniences'], a: 2, e: 'is located（位置している）の間に入り、located を修飾するのは副詞 conveniently（便利に）。' },
  { c: '品詞', q: 'Mr. Kato gave a very ------- presentation at the conference.', ch: ['impress', 'impressive', 'impression', 'impressively'], a: 1, e: 'a very ------- presentation：冠詞と名詞の間で名詞を修飾するのは形容詞 impressive（印象的な）。' },
  { c: '品詞', q: 'Please read the instructions ------- before using the machine.', ch: ['complete', 'completion', 'completely', 'completed'], a: 2, e: '文の要素がそろった後に置いて動詞 read を修飾するのは副詞 completely（完全に）。' },
  { c: '品詞', q: 'The company is looking for an ------- engineer.', ch: ['experience', 'experienced', 'experiencing', 'experiences'], a: 1, e: 'an と engineer の間なので形容詞。experienced（経験豊富な）。' },
  { c: '品詞', q: 'Our ------- to customer service has helped us grow.', ch: ['commit', 'committed', 'commitment', 'commits'], a: 2, e: 'Our（所有格）の後ろは名詞。commitment（取り組み、献身）。' },
  // 動詞の形
  { c: '動詞の形', q: 'The sales report ------- by the manager yesterday.', ch: ['approved', 'was approved', 'approves', 'is approving'], a: 1, e: '報告書は「承認される」側なので受け身。yesterday があるので過去形の受け身 was approved。' },
  { c: '動詞の形', q: 'Mr. Smith ------- for this company since 2015.', ch: ['works', 'worked', 'has worked', 'will work'], a: 2, e: 'since 2015（2015年から今まで）は現在完了形 has worked と一緒に使う。' },
  { c: '動詞の形', q: 'If it rains tomorrow, the outdoor concert ------- canceled.', ch: ['is', 'was', 'will be', 'has been'], a: 2, e: 'if 節（条件）は現在形でも未来を表す。主節は未来なので will be canceled。' },
  { c: '動詞の形', q: 'The manager asked us ------- the report by Friday.', ch: ['finish', 'to finish', 'finishing', 'finished'], a: 1, e: 'ask 人 to do（人に〜するよう頼む）。to finish が正解。' },
  { c: '動詞の形', q: 'Each of the participants ------- a certificate.', ch: ['receive', 'receives', 'are receiving', 'have received'], a: 1, e: 'Each of 〜 は単数扱い。三人称単数の receives。' },
  { c: '動詞の形', q: 'We are looking forward to ------- you at the event.', ch: ['see', 'seeing', 'saw', 'be seen'], a: 1, e: 'look forward to の to は前置詞なので、後ろは動名詞（-ing）。seeing。' },
  { c: '動詞の形', q: 'The new store ------- next Monday.', ch: ['open', 'opened', 'will open', 'has opened'], a: 2, e: 'next Monday（来週の月曜日）なので未来の表現 will open。' },
  { c: '動詞の形', q: 'Customers ------- to keep their receipts.', ch: ['advise', 'advising', 'are advised', 'has advised'], a: 2, e: '客は「勧められる」側なので受け身 are advised。be advised to do（〜するよう勧められる）。' },
  { c: '動詞の形', q: 'The documents ------- on your desk when you arrive.', ch: ['will be placed', 'placing', 'have placed', 'place'], a: 0, e: '書類は「置かれる」側で、when you arrive（あなたが着くとき）は未来。will be placed。' },
  { c: '動詞の形', q: 'Ms. Park suggested ------- the meeting to Thursday.', ch: ['move', 'to move', 'moving', 'moved'], a: 2, e: 'suggest の後ろは動名詞（-ing）。suggest moving（移すことを提案する）。' },
  // 前置詞・接続詞
  { c: '前置詞・接続詞', q: 'The meeting will start ------- 10 a.m.', ch: ['at', 'on', 'in', 'by'], a: 0, e: '時刻の前は at。曜日・日付は on、月・年は in。' },
  { c: '前置詞・接続詞', q: 'The office is closed ------- Sunday.', ch: ['at', 'on', 'in', 'for'], a: 1, e: '曜日の前は on。' },
  { c: '前置詞・接続詞', q: 'Please submit your application ------- May 31.', ch: ['until', 'by', 'during', 'since'], a: 1, e: '「〜までに（期限）」は by。until は「〜までずっと（継続）」。' },
  { c: '前置詞・接続詞', q: 'The event was postponed ------- the heavy rain.', ch: ['because', 'because of', 'although', 'despite'], a: 1, e: '後ろが名詞（the heavy rain）なので前置詞の because of。because は接続詞なので後ろに主語＋動詞が必要。' },
  { c: '前置詞・接続詞', q: '------- the price is high, the product sells well.', ch: ['Although', 'Despite', 'Because of', 'However'], a: 0, e: '後ろに主語＋動詞があり、意味は「〜だけれども」なので接続詞 Although。Despite は前置詞、However は副詞。' },
  { c: '前置詞・接続詞', q: 'You can pay ------- cash or credit card.', ch: ['both', 'either', 'neither', 'not only'], a: 1, e: 'either A or B（AかBのどちらか）。both A and B、neither A nor B の組み合わせも覚える。' },
  { c: '前置詞・接続詞', q: 'The bus was late, ------- many people missed the meeting.', ch: ['so', 'but', 'because', 'or'], a: 0, e: '「バスが遅れた、だから多くの人が会議に間に合わなかった」。結果を表す so。' },
  { c: '前置詞・接続詞', q: 'The workshop will be held ------- the main conference room.', ch: ['in', 'at', 'on', 'to'], a: 0, e: '部屋の中で行われるので in。' },
  { c: '前置詞・接続詞', q: 'The store will stay open ------- 9 p.m. tonight.', ch: ['by', 'until', 'on', 'since'], a: 1, e: '「午後9時までずっと開いている」と継続を表すので until。' },
  { c: '前置詞・接続詞', q: '------- his busy schedule, Mr. Lee attended the party.', ch: ['Although', 'Despite', 'Even', 'Unless'], a: 1, e: '後ろが名詞（his busy schedule）なので前置詞 Despite（〜にもかかわらず）。' },
  // 代名詞・関係詞
  { c: '代名詞・関係詞', q: 'Ms. Brown asked me to send ------- the file.', ch: ['she', 'her', 'hers', 'herself'], a: 1, e: 'send 人 物（人に物を送る）の「人」の位置は目的格。her。' },
  { c: '代名詞・関係詞', q: 'The employees completed the project by -------.', ch: ['them', 'their', 'themselves', 'they'], a: 2, e: 'by oneself（自分たちだけで）。主語が The employees なので themselves。' },
  { c: '代名詞・関係詞', q: 'This is the hotel ------- we stayed last year.', ch: ['which', 'where', 'who', 'what'], a: 1, e: '後ろの文（we stayed）に場所を表す語が欠けているので関係副詞 where。which なら stayed at が必要。' },
  { c: '代名詞・関係詞', q: 'The woman ------- is talking to Mr. Sato is our new manager.', ch: ['who', 'which', 'whose', 'whom'], a: 0, e: '先行詞が人（The woman）で、後ろの文の主語が欠けているので who。' },
  { c: '代名詞・関係詞', q: 'Please check ------- e-mail before the meeting.', ch: ['you', 'your', 'yours', 'yourself'], a: 1, e: '名詞 e-mail の前なので所有格 your。' },
  // 語彙
  { c: '語彙', q: 'Please ------- the attached file for details.', ch: ['refer to', 'look', 'see at', 'watch'], a: 0, e: 'refer to（〜を参照する）。「詳細は添付ファイルをご参照ください」。' },
  { c: '語彙', q: 'The hotel offers ------- breakfast to all guests.', ch: ['complimentary', 'expensive', 'previous', 'temporary'], a: 0, e: 'complimentary（無料の）。TOEIC 頻出の語。' },
  { c: '語彙', q: 'The flight was ------- because of the snowstorm.', ch: ['delayed', 'delivered', 'decided', 'designed'], a: 0, e: 'delayed（遅れた）。「吹雪のため便が遅れた」。' },
  { c: '語彙', q: 'Applicants must have at least three years of -------.', ch: ['experience', 'expense', 'exchange', 'example'], a: 0, e: 'experience（経験）。expense は費用、exchange は交換。' },
  { c: '語彙', q: 'The ------- for the report is next Friday.', ch: ['deadline', 'headline', 'guideline', 'timeline'], a: 0, e: 'deadline（締め切り）。' },
  { c: '語彙', q: 'Our sales ------- by 20 percent last year.', ch: ['increased', 'included', 'invited', 'installed'], a: 0, e: 'increased（増えた）。by 20 percent（20%分）とよく一緒に使う。' },
  { c: '語彙', q: 'The ticket is ------- for one year from the date of purchase.', ch: ['valid', 'vacant', 'various', 'visible'], a: 0, e: 'valid（有効な）。vacant は空いている、visible は見える。' },
]

export const TOEIC_PART5: Mcq[] = [...RAW, ...RAW2].map((r) => ({
  id: `toeic-p5-${hashId(r.q)}`,
  exam: 'toeic',
  category: `Part5・${r.c}`,
  question: r.q,
  choices: r.ch,
  answer: r.a,
  explanation: r.e,
}))
