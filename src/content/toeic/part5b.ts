// Part5（追加分）。選択肢は表示時にシャッフルされる。
export type RawP5 = { c: string; q: string; ch: string[]; a: number; e: string }

export const RAW2: RawP5[] = [
  // 品詞
  { c: '品詞', q: 'The hotel staff responded ------- to our complaint.', ch: ['quick', 'quickly', 'quickness', 'quicker'], a: 1, e: '自動詞 responded（対応した）を後ろから修飾するのは副詞 quickly（すばやく）。' },
  { c: '品詞', q: 'We need to find a ------- solution to this problem.', ch: ['practice', 'practical', 'practically', 'practiced'], a: 1, e: 'a と名詞 solution の間で名詞を修飾するのは形容詞 practical（実用的な）。' },
  { c: '品詞', q: 'The ------- of the meeting is to discuss the budget.', ch: ['purpose', 'purposeful', 'purposely', 'purposed'], a: 0, e: 'The と of の間は名詞。purpose（目的）。' },
  { c: '品詞', q: 'The new printer is ------- faster than the old one.', ch: ['significant', 'significance', 'significantly', 'signify'], a: 2, e: '比較級 faster を強めるのは副詞。significantly（かなり、著しく）。much や far も同じ働き。' },
  { c: '品詞', q: 'Mr. Tanaka is ------- for the success of the campaign.', ch: ['responsibility', 'responsible', 'responsibly', 'respond'], a: 1, e: 'be 動詞 is の後ろで、主語を説明する補語になるのは形容詞 responsible（責任がある）。be responsible for 〜 で「〜に責任がある」。' },
  { c: '品詞', q: 'Please make a ------- before visiting the clinic.', ch: ['reserve', 'reserved', 'reservation', 'reserving'], a: 2, e: '冠詞 a の後ろで、make の目的語になるのは名詞 reservation（予約）。make a reservation で「予約する」。' },
  { c: '品詞', q: 'The instructions were written ------- so that everyone could understand them.', ch: ['clear', 'clearly', 'clearness', 'clearer'], a: 1, e: '受け身の動詞 were written を修飾するのは副詞 clearly（わかりやすく）。' },
  { c: '品詞', q: 'Customer ------- is our highest priority.', ch: ['satisfy', 'satisfied', 'satisfaction', 'satisfying'], a: 2, e: 'Customer satisfaction（顧客満足）で1つの名詞のかたまり。主語になるのは名詞。' },

  // 動詞の形
  { c: '動詞の形', q: 'The new factory ------- next year.', ch: ['completed', 'will be completed', 'has completed', 'completing'], a: 1, e: '工場は「完成させられる」側なので受け身。next year があるので未来の受け身 will be completed。' },
  { c: '動詞の形', q: 'Ms. Lopez ------- the report when the phone rang.', ch: ['writes', 'was writing', 'has written', 'will write'], a: 1, e: '電話が鳴った（過去のある時点）に「書いている最中だった」ので過去進行形 was writing。' },
  { c: '動詞の形', q: 'All visitors are required ------- at the front desk.', ch: ['register', 'to register', 'registering', 'registered'], a: 1, e: 'be required to do で「〜することが求められる」。to 不定詞を使う。' },
  { c: '動詞の形', q: 'By the time we arrived, the meeting -------.', ch: ['already started', 'had already started', 'has already started', 'will already start'], a: 1, e: '「着いた（過去）」より前に始まっていたので過去完了形 had started。By the time 〜（〜するまでには）がヒント。' },
  { c: '動詞の形', q: 'The manager had the technician ------- the copier.', ch: ['repair', 'to repair', 'repaired', 'repairs'], a: 0, e: 'have＋人＋動詞の原形 で「人に〜してもらう（させる）」。to は付けない。' },
  { c: '動詞の形', q: 'Mr. Wilson is used to ------- long hours.', ch: ['work', 'working', 'worked', 'works'], a: 1, e: 'be used to 〜ing で「〜することに慣れている」。この to は前置詞なので後ろは動名詞。used to do（以前は〜した）と区別する。' },
  { c: '動詞の形', q: 'The price of the tickets ------- on the Web site.', ch: ['lists', 'is listed', 'listing', 'have listed'], a: 1, e: '価格は「載せられている」側なので受け身。主語の中心は The price（単数）なので is listed。' },
  { c: '動詞の形', q: 'Neither the manager nor the employees ------- about the change.', ch: ['knows', 'know', 'knowing', 'has known'], a: 1, e: 'Neither A nor B の動詞は B に合わせる。B は the employees（複数）なので know。' },

  // 前置詞・接続詞
  { c: '前置詞・接続詞', q: 'The package will arrive ------- three business days.', ch: ['within', 'since', 'among', 'along'], a: 0, e: 'within＋期間 で「〜以内に」。since は「〜以来」、among は「（3つ以上）の間で」。' },
  { c: '前置詞・接続詞', q: 'Please turn off the lights ------- you leave the office.', ch: ['before', 'during', 'until', 'by'], a: 0, e: '後ろに主語＋動詞（you leave）が続くので接続詞。「出る前に」で before。during と by は前置詞として使う。' },
  { c: '前置詞・接続詞', q: '------- the bad weather, the event was a great success.', ch: ['Despite', 'Although', 'Because', 'Unless'], a: 0, e: '後ろが名詞（the bad weather）だけなので前置詞の Despite（〜にもかかわらず）。Although は接続詞なので主語＋動詞が必要。' },
  { c: '前置詞・接続詞', q: 'The seminar is open to members ------- non-members.', ch: ['as well as', 'as soon as', 'so that', 'even if'], a: 0, e: 'A as well as B で「B だけでなく A も」。後ろに名詞が続く。as soon as（〜するとすぐ）や so that は接続詞。' },
  { c: '前置詞・接続詞', q: 'We will not ship the order ------- we receive your payment.', ch: ['until', 'by', 'during', 'within'], a: 0, e: 'not 〜 until …（…するまで〜しない）。後ろに主語＋動詞があるので接続詞の until。' },
  { c: '前置詞・接続詞', q: 'The restaurant is located ------- the bank and the post office.', ch: ['between', 'among', 'through', 'across'], a: 0, e: 'between A and B で「A と B の間に」。among は3つ以上のものの間。' },
  { c: '前置詞・接続詞', q: 'Ms. Kim will lead the meeting ------- Mr. Davis is on vacation.', ch: ['while', 'during', 'despite', 'because of'], a: 0, e: '後ろに主語＋動詞（Mr. Davis is）があるので接続詞の while（〜の間）。during・despite・because of は前置詞の働き。' },
  { c: '前置詞・接続詞', q: 'Questions ------- the new policy should be sent to Human Resources.', ch: ['regarding', 'whether', 'although', 'unless'], a: 0, e: 'regarding（〜に関する）は前置詞で、後ろに名詞をとる。「新しい方針に関する質問」。' },

  // 代名詞・関係詞
  { c: '代名詞・関係詞', q: 'Mr. Ito prepared the presentation by -------.', ch: ['he', 'his', 'him', 'himself'], a: 3, e: 'by oneself で「自分ひとりで」。主語 Mr. Ito に合わせて himself。' },
  { c: '代名詞・関係詞', q: 'The company ------- products are sold worldwide is based in Tokyo.', ch: ['who', 'whose', 'which', 'whom'], a: 1, e: '空欄の後ろに名詞 products が続き、「その会社の製品」という所有の関係なので whose。' },
  { c: '代名詞・関係詞', q: 'This is the report ------- Ms. Garcia wrote last week.', ch: ['which', 'who', 'whose', 'where'], a: 0, e: '先行詞 the report は「もの」で、wrote の目的語が欠けているので関係代名詞 which（that も可）。' },
  { c: '代名詞・関係詞', q: 'Our office is near the station, so ------- is easy to visit.', ch: ['it', 'they', 'its', 'them'], a: 0, e: '単数の Our office を受け、主語になる代名詞は it。its は所有格。' },
  { c: '代名詞・関係詞', q: 'Employees ------- want to attend the training should contact Ms. Lee.', ch: ['who', 'which', 'whose', 'whom'], a: 0, e: '先行詞は人（Employees）で、want の主語が欠けているので主格の who。' },
  { c: '代名詞・関係詞', q: 'If you have lost your password, you can create a new -------.', ch: ['one', 'it', 'them', 'other'], a: 0, e: '同じ種類のもの（a password）を指す one。it は「その（なくした）パスワード」そのものを指すので不自然。' },
  { c: '代名詞・関係詞', q: 'Two candidates applied. One is from Canada, and ------- is from Brazil.', ch: ['the other', 'another', 'other', 'others'], a: 0, e: '2人のうち1人を one、残りの1人を the other という。another は「（3つ以上の中の）別のもう1つ」。' },
  { c: '代名詞・関係詞', q: 'Please return the form to ------- by Friday.', ch: ['I', 'my', 'me', 'mine'], a: 2, e: '前置詞 to の後ろは目的格。me。' },

  // 語彙
  { c: '語彙', q: 'Please ------- that all windows are closed before you leave.', ch: ['ensure', 'remind', 'inform', 'attend'], a: 0, e: 'ensure that 〜 で「〜であることを確実にする」。remind と inform は「人」を目的語にとる（remind 人 that 〜）。' },
  { c: '語彙', q: 'The museum is ------- closed for renovation.', ch: ['temporarily', 'previously', 'nearly', 'exactly'], a: 0, e: '改装のため「一時的に」閉館している。temporarily。previously は「以前に」。' },
  { c: '語彙', q: 'Our sales team ------- its target for the third quarter.', ch: ['exceeded', 'excused', 'expected', 'expired'], a: 0, e: 'exceed the target で「目標を上回る」。expire は「期限が切れる」。' },
  { c: '語彙', q: 'Ms. Allen has been ------- to sales manager.', ch: ['promoted', 'produced', 'proposed', 'provided'], a: 0, e: 'be promoted to 〜 で「〜に昇進する」。' },
  { c: '語彙', q: 'Please keep your receipt as ------- of purchase.', ch: ['proof', 'profit', 'process', 'product'], a: 0, e: 'proof of purchase で「購入の証明」。返品や保証の場面でよく出る。' },
  { c: '語彙', q: 'The hotel is within walking ------- of the beach.', ch: ['distance', 'direction', 'difference', 'department'], a: 0, e: 'within walking distance of 〜 で「〜から歩いて行ける距離に」。' },
  { c: '語彙', q: 'The workshop is designed for employees who are ------- with the software.', ch: ['unfamiliar', 'unavailable', 'unlikely', 'uncertain'], a: 0, e: 'be unfamiliar with 〜 で「〜に不慣れだ」。with と結び付くのは familiar / unfamiliar。' },
  { c: '語彙', q: 'Ms. Patel will ------- the guests at the entrance.', ch: ['greet', 'grant', 'gain', 'graduate'], a: 0, e: 'greet（出迎える、あいさつする）。grant は「与える、認める」、gain は「得る」、graduate は「卒業する」。' },
  { c: '語彙', q: 'The company plans to ------- its business into Asia.', ch: ['expand', 'explain', 'export', 'expect'], a: 0, e: 'expand A into B で「A を B に拡大する」。export は「輸出する」で、目的語は製品など。' },
  { c: '語彙', q: 'A ------- of the conference will be sent to all participants.', ch: ['summary', 'symptom', 'signature', 'salary'], a: 0, e: 'summary（要約、まとめ）。会議のまとめを参加者に送る。' },
]
