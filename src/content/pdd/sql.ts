import type { SqlTask } from '../../types'

export const SCHEMA_SQL = `
CREATE TABLE 部署 (部署コード TEXT PRIMARY KEY, 部署名 TEXT NOT NULL, 所在地 TEXT);
CREATE TABLE 社員 (社員番号 INTEGER PRIMARY KEY, 氏名 TEXT NOT NULL, 部署コード TEXT REFERENCES 部署(部署コード), 役職 TEXT, 給与 INTEGER, 入社日 TEXT, 上司番号 INTEGER REFERENCES 社員(社員番号));
CREATE TABLE 顧客 (顧客番号 INTEGER PRIMARY KEY, 顧客名 TEXT NOT NULL, 都道府県 TEXT, 会員ランク TEXT, 登録日 TEXT);
CREATE TABLE 商品 (商品コード TEXT PRIMARY KEY, 商品名 TEXT NOT NULL, 分類 TEXT, 単価 INTEGER);
CREATE TABLE 注文 (注文番号 INTEGER PRIMARY KEY, 顧客番号 INTEGER REFERENCES 顧客(顧客番号), 注文日 TEXT, 担当社員番号 INTEGER REFERENCES 社員(社員番号));
CREATE TABLE 注文明細 (注文番号 INTEGER REFERENCES 注文(注文番号), 商品コード TEXT REFERENCES 商品(商品コード), 数量 INTEGER, PRIMARY KEY (注文番号, 商品コード));

INSERT INTO 部署 VALUES ('D01','営業部','東京'),('D02','開発部','大阪'),('D03','経理部','東京'),('D04','マーケティング部','福岡'),('D05','人事部','東京');

INSERT INTO 社員 VALUES
 (1,'佐藤','D01','部長',650000,'2010-04-01',NULL),
 (2,'鈴木','D01','課長',520000,'2014-04-01',1),
 (3,'高橋','D01','一般',350000,'2020-04-01',2),
 (4,'田中','D01','一般',330000,'2022-04-01',2),
 (5,'伊藤','D02','部長',680000,'2008-04-01',NULL),
 (6,'渡辺','D02','一般',420000,'2018-10-01',5),
 (7,'山本','D02','一般',420000,'2019-04-01',5),
 (8,'中村','D02','一般',380000,'2023-04-01',5),
 (9,'小林','D03','課長',500000,'2012-04-01',NULL),
 (10,'加藤','D03','一般',340000,'2021-04-01',9),
 (11,'吉田','D04','一般',360000,'2024-04-01',NULL),
 (12,'山田',NULL,'一般',300000,'2026-04-01',NULL);

INSERT INTO 顧客 VALUES
 (101,'青木商店','東京','ゴールド','2023-01-15'),
 (102,'石川工業','大阪','シルバー','2023-03-02'),
 (103,'上野食品','東京','ゴールド','2023-05-20'),
 (104,'江藤書房','福岡','ブロンズ','2024-02-11'),
 (105,'大野電機','愛知','シルバー','2024-06-30'),
 (106,'岡本建設','大阪',NULL,'2025-01-08'),
 (107,'片山薬局','東京','ブロンズ','2025-04-01'),
 (108,'木村農園','北海道','ブロンズ','2025-09-12');

INSERT INTO 商品 VALUES
 ('P01','ノートPC','PC',120000),
 ('P02','デスクトップPC','PC',150000),
 ('P03','モニター','周辺機器',30000),
 ('P04','キーボード','周辺機器',5000),
 ('P05','マウス','周辺機器',3000),
 ('P06','会計ソフト','ソフトウェア',40000),
 ('P07','セキュリティソフト','ソフトウェア',8000),
 ('P08','プリンター','周辺機器',25000);

INSERT INTO 注文 VALUES
 (1001,101,'2026-01-10',3),(1002,102,'2026-01-15',4),(1003,101,'2026-02-03',3),
 (1004,103,'2026-02-14',2),(1005,104,'2026-03-01',4),(1006,105,'2026-03-05',3),
 (1007,101,'2026-03-20',2),(1008,103,'2026-04-02',3),(1009,102,'2026-04-18',4),
 (1010,105,'2026-05-09',NULL),(1011,107,'2026-05-21',3),(1012,103,'2026-06-11',2);

INSERT INTO 注文明細 VALUES
 (1001,'P01',2),(1001,'P05',2),(1002,'P02',5),(1002,'P03',5),(1003,'P04',10),
 (1004,'P01',3),(1004,'P06',1),(1004,'P07',3),(1005,'P08',1),(1006,'P03',2),
 (1006,'P05',4),(1007,'P01',1),(1007,'P07',1),(1008,'P02',2),(1008,'P03',4),
 (1009,'P06',2),(1010,'P04',3),(1010,'P05',3),(1011,'P07',5),(1012,'P01',4),(1012,'P08',2);
`

export const TABLE_INFO: { name: string; cols: string[] }[] = [
  { name: '部署', cols: ['部署コード', '部署名', '所在地'] },
  { name: '社員', cols: ['社員番号', '氏名', '部署コード', '役職', '給与', '入社日', '上司番号'] },
  { name: '顧客', cols: ['顧客番号', '顧客名', '都道府県', '会員ランク', '登録日'] },
  { name: '商品', cols: ['商品コード', '商品名', '分類', '単価'] },
  { name: '注文', cols: ['注文番号', '顧客番号', '注文日', '担当社員番号'] },
  { name: '注文明細', cols: ['注文番号', '商品コード', '数量'] },
]

export const SQL_TASKS: SqlTask[] = [
  {
    id: 'sql-01', title: '基本の SELECT',
    prompt: '給与が400,000円以上の社員の **氏名と給与** を取り出してください。',
    answerSql: 'SELECT 氏名, 給与 FROM 社員 WHERE 給与 >= 400000;',
    hint: 'WHERE 句で条件を書きます。',
    explanation: 'WHERE で行を絞り込み、SELECT で列を選びます。',
  },
  {
    id: 'sql-02', title: '並べ替え',
    prompt: '商品の **商品名と単価** を、単価の高い順に並べてください。',
    answerSql: 'SELECT 商品名, 単価 FROM 商品 ORDER BY 単価 DESC;',
    hint: 'ORDER BY 列名 DESC で降順になります。', ordered: true,
    explanation: 'ORDER BY の既定は昇順（ASC）。降順は DESC を付けます。',
  },
  {
    id: 'sql-03', title: 'NULL の判定',
    prompt: '部署に所属していない（部署コードが NULL の）社員の **氏名** を取り出してください。',
    answerSql: 'SELECT 氏名 FROM 社員 WHERE 部署コード IS NULL;',
    hint: '= NULL ではうまくいきません。',
    explanation: 'NULL との比較は「不明」になり真になりません。IS NULL を使います。',
  },
  {
    id: 'sql-04', title: '集約と GROUP BY',
    prompt: '部署コードごとの **部署コード、人数、平均給与** を求めてください（部署コードが NULL の社員は除く）。',
    answerSql: 'SELECT 部署コード, COUNT(*), AVG(給与) FROM 社員 WHERE 部署コード IS NOT NULL GROUP BY 部署コード;',
    hint: 'WHERE で NULL を除いてから GROUP BY します。',
    explanation: 'WHERE は集約の前に行を絞り込みます。COUNT(*) は行数、AVG は平均です。',
  },
  {
    id: 'sql-05', title: 'HAVING',
    prompt: '社員が **3人以上** いる部署の **部署コードと人数** を求めてください。',
    answerSql: 'SELECT 部署コード, COUNT(*) FROM 社員 GROUP BY 部署コード HAVING COUNT(*) >= 3;',
    hint: '集約した結果への条件は HAVING に書きます。',
    explanation: 'HAVING はグループに対する条件。WHERE COUNT(*) >= 3 とは書けません。',
  },
  {
    id: 'sql-06', title: '内部結合',
    prompt: '社員の **氏名と部署名** の一覧を作ってください（部署に所属している社員だけ）。',
    answerSql: 'SELECT e.氏名, d.部署名 FROM 社員 e JOIN 部署 d ON e.部署コード = d.部署コード;',
    hint: 'JOIN … ON で結合条件を書きます。表に別名を付けると短く書けます。',
    explanation: '内部結合（INNER JOIN）は両方の表に対応がある行だけを返します。山田さんは部署コードが NULL なので出ません。',
  },
  {
    id: 'sql-07', title: '外部結合',
    prompt: '**すべての社員** の **氏名と部署名** を出してください。部署に所属していない社員は部署名を NULL にします。',
    answerSql: 'SELECT e.氏名, d.部署名 FROM 社員 e LEFT JOIN 部署 d ON e.部署コード = d.部署コード;',
    hint: '左側の表の行をすべて残すのは LEFT JOIN です。',
    explanation: 'LEFT JOIN は左の表の行を必ず残し、右に対応がなければ右の列を NULL にします。',
  },
  {
    id: 'sql-08', title: '社員がいない部署',
    prompt: '社員が **1人もいない部署** の **部署名** を求めてください。',
    answerSql: 'SELECT 部署名 FROM 部署 d WHERE NOT EXISTS (SELECT 1 FROM 社員 e WHERE e.部署コード = d.部署コード);',
    hint: 'NOT EXISTS か、LEFT JOIN して右側が NULL の行を探します。',
    explanation: '「存在しない」ものを探すのは NOT EXISTS の定番。LEFT JOIN … WHERE e.社員番号 IS NULL でも同じ結果になります。',
  },
  {
    id: 'sql-09', title: '注文と顧客の結合',
    prompt: '注文ごとの **注文番号、顧客名、注文日** を出してください。',
    answerSql: 'SELECT o.注文番号, c.顧客名, o.注文日 FROM 注文 o JOIN 顧客 c ON o.顧客番号 = c.顧客番号;',
    hint: '注文と顧客を顧客番号で結合します。',
    explanation: '外部キー（注文.顧客番号）と主キー（顧客.顧客番号）で結合します。',
  },
  {
    id: 'sql-10', title: '売上金額の計算',
    prompt: '注文番号ごとの **注文番号と合計金額（単価×数量の合計）** を求め、注文番号の順に並べてください。',
    answerSql: 'SELECT m.注文番号, SUM(p.単価 * m.数量) FROM 注文明細 m JOIN 商品 p ON m.商品コード = p.商品コード GROUP BY m.注文番号 ORDER BY m.注文番号;',
    hint: '注文明細と商品を結合し、単価 * 数量 を SUM します。', ordered: true,
    explanation: '明細の行ごとに金額を計算してから、注文番号でまとめて合計します。',
  },
  {
    id: 'sql-11', title: '顧客別の売上ランキング',
    prompt: '顧客ごとの **顧客名と売上合計** を、売上合計の高い順に並べてください（注文のない顧客は除く）。',
    answerSql: 'SELECT c.顧客名, SUM(p.単価 * m.数量) AS 売上 FROM 顧客 c JOIN 注文 o ON c.顧客番号 = o.顧客番号 JOIN 注文明細 m ON o.注文番号 = m.注文番号 JOIN 商品 p ON m.商品コード = p.商品コード GROUP BY c.顧客番号, c.顧客名 ORDER BY 売上 DESC;',
    hint: '顧客→注文→注文明細→商品 と4つの表を結合します。', ordered: true,
    explanation: '結合を重ねてから顧客でまとめます。ORDER BY では SELECT で付けた別名が使えます。',
  },
  {
    id: 'sql-12', title: '一度も注文していない顧客',
    prompt: '一度も注文していない顧客の **顧客名** を求めてください。',
    answerSql: 'SELECT 顧客名 FROM 顧客 c WHERE NOT EXISTS (SELECT 1 FROM 注文 o WHERE o.顧客番号 = c.顧客番号);',
    hint: 'sql-08 と同じ考え方です。',
    explanation: 'NOT EXISTS の相関サブクエリ。NOT IN は、サブクエリの結果に NULL があると全体が空になる落とし穴があります。',
  },
  {
    id: 'sql-13', title: '平均より高い給与',
    prompt: '全社員の平均給与より給与が高い社員の **氏名と給与** を求めてください。',
    answerSql: 'SELECT 氏名, 給与 FROM 社員 WHERE 給与 > (SELECT AVG(給与) FROM 社員);',
    hint: 'WHERE の中に、平均を求めるサブクエリを書きます。',
    explanation: '1つの値を返すサブクエリ（スカラサブクエリ）は比較演算子の右辺に置けます。',
  },
  {
    id: 'sql-14', title: '部署内で平均より高い給与',
    prompt: '**自分の部署の平均給与** より給与が高い社員の **氏名、部署コード、給与** を求めてください。',
    answerSql: 'SELECT 氏名, 部署コード, 給与 FROM 社員 e WHERE 給与 > (SELECT AVG(給与) FROM 社員 x WHERE x.部署コード = e.部署コード);',
    hint: 'サブクエリの中で、外側の行の部署コードを参照します（相関サブクエリ）。',
    explanation: '外側の行ごとにサブクエリが評価されます。部署コードが NULL の社員は比較が不明になり、結果に出ません。',
  },
  {
    id: 'sql-15', title: '自己結合',
    prompt: '上司がいる社員について、**社員の氏名と上司の氏名** を出してください。',
    answerSql: 'SELECT e.氏名, b.氏名 FROM 社員 e JOIN 社員 b ON e.上司番号 = b.社員番号;',
    hint: '同じ社員表に別の別名を付けて2回使います。',
    explanation: '自己結合（セルフジョイン）。上司番号が社員番号を参照する、自分自身への外部キーです。',
  },
  {
    id: 'sql-16', title: 'ウィンドウ関数（順位）',
    prompt: '社員の **氏名、部署コード、給与、部署内での給与の順位**（高い順、同額は同順位）を出してください（部署コードが NULL の社員は除く）。',
    answerSql: 'SELECT 氏名, 部署コード, 給与, RANK() OVER (PARTITION BY 部署コード ORDER BY 給与 DESC) FROM 社員 WHERE 部署コード IS NOT NULL;',
    hint: 'RANK() OVER (PARTITION BY … ORDER BY …) を使います。',
    explanation: 'PARTITION BY でグループを分け、その中で順位を付けます。GROUP BY と違い、行はまとめられずに残ります。',
  },
  {
    id: 'sql-17', title: 'ウィンドウ関数（累計）',
    prompt: '注文を注文日の順に並べ、**注文番号、注文日、その注文日までの注文件数の累計** を出してください。',
    answerSql: 'SELECT 注文番号, 注文日, COUNT(*) OVER (ORDER BY 注文日) FROM 注文 ORDER BY 注文日;',
    hint: '集約関数に OVER (ORDER BY …) を付けると累計になります。', ordered: true,
    explanation: 'ORDER BY を付けたウィンドウは、先頭から現在の行までが集計範囲になります（累計）。範囲を指定しない場合、並べ替えの値が同じ行はまとめて集計に入ります。1行ずつ累計したいときは ROWS UNBOUNDED PRECEDING を付けます。',
  },
  {
    id: 'sql-18', title: 'CASE 式',
    prompt: '商品の **商品名と価格帯** を出してください。価格帯は単価が 50,000円以上なら「高」、10,000円以上なら「中」、それ以外は「低」とします。',
    answerSql: "SELECT 商品名, CASE WHEN 単価 >= 50000 THEN '高' WHEN 単価 >= 10000 THEN '中' ELSE '低' END FROM 商品;",
    hint: "CASE WHEN 条件 THEN 値 … ELSE 値 END",
    explanation: 'CASE 式は上から順に条件を調べ、最初に当てはまった値を返します。',
  },
  {
    id: 'sql-19', title: '分類別の集計',
    prompt: '商品の分類ごとに、**分類と販売数量の合計** を求め、数量の多い順に並べてください。',
    answerSql: 'SELECT p.分類, SUM(m.数量) AS 数量 FROM 注文明細 m JOIN 商品 p ON m.商品コード = p.商品コード GROUP BY p.分類 ORDER BY 数量 DESC;',
    hint: '注文明細と商品を結合し、分類でまとめます。', ordered: true,
    explanation: 'ディメンション（商品の分類）でファクト（数量）を集計する、分析SQLの基本形です。',
  },
  {
    id: 'sql-20', title: 'WITH 句（共通表式）',
    prompt: '顧客ごとの売上合計を求め、**売上合計が 500,000円以上の顧客の顧客番号と売上合計** を出してください。WITH 句を使って書いてみましょう。',
    answerSql: 'WITH 売上 AS (SELECT o.顧客番号, SUM(p.単価 * m.数量) AS 合計 FROM 注文 o JOIN 注文明細 m ON o.注文番号 = m.注文番号 JOIN 商品 p ON m.商品コード = p.商品コード GROUP BY o.顧客番号) SELECT 顧客番号, 合計 FROM 売上 WHERE 合計 >= 500000;',
    hint: 'WITH 名前 AS (SELECT …) SELECT … FROM 名前',
    explanation: 'WITH 句で途中結果に名前を付けると、複雑な SQL を段階的に読みやすく書けます。HAVING でも同じ結果になります。',
  },
  {
    id: 'sql-21', title: 'あいまい検索（LIKE）',
    prompt: '商品名が「PC」で **終わる** 商品の **商品名と単価** を出してください。',
    answerSql: "SELECT 商品名, 単価 FROM 商品 WHERE 商品名 LIKE '%PC';",
    hint: "% は「0文字以上の任意の文字列」、_ は「任意の1文字」を表します。",
    explanation: "LIKE '%PC' は末尾一致、'PC%' は先頭一致、'%PC%' は部分一致です。先頭が % の検索は、通常のインデックスが効きにくい点に注意しましょう。",
  },
  {
    id: 'sql-22', title: '期間の指定（BETWEEN）',
    prompt: '2026年3月（3月1日〜3月31日）の注文の **注文番号と注文日** を出してください。',
    answerSql: "SELECT 注文番号, 注文日 FROM 注文 WHERE 注文日 BETWEEN '2026-03-01' AND '2026-03-31';",
    hint: 'BETWEEN A AND B は「A 以上 B 以下」です。',
    explanation: 'BETWEEN は両端を含みます。日時（時刻付き）の列では「3月31日 10:00」が範囲外になるため、注文日 >= \'2026-03-01\' AND 注文日 < \'2026-04-01\' と書くほうが安全です。',
  },
  {
    id: 'sql-23', title: '複数の値のどれか（IN）',
    prompt: '都道府県が **東京または大阪** の顧客の **顧客名と都道府県** を出してください。',
    answerSql: "SELECT 顧客名, 都道府県 FROM 顧客 WHERE 都道府県 IN ('東京', '大阪');",
    hint: "IN ('値1', '値2') は OR をまとめて書いたものです。",
    explanation: "都道府県 = '東京' OR 都道府県 = '大阪' と同じ意味です。値が多いときは IN のほうが読みやすくなります。",
  },
  {
    id: 'sql-24', title: 'NULL の置き換え（COALESCE）',
    prompt: '顧客の **顧客名と会員ランク** を出してください。ただし会員ランクが NULL の場合は「未設定」と表示します。',
    answerSql: "SELECT 顧客名, COALESCE(会員ランク, '未設定') FROM 顧客;",
    hint: 'COALESCE(値1, 値2, …) は、最初の NULL でない値を返します。',
    explanation: 'COALESCE は NULL を別の値に置き換える定番の関数です。CASE WHEN 会員ランク IS NULL THEN \'未設定\' ELSE 会員ランク END でも同じ結果になります。',
  },
  {
    id: 'sql-25', title: '重複を除いて数える',
    prompt: '一度でも注文したことのある **顧客の人数** を求めてください。',
    answerSql: 'SELECT COUNT(DISTINCT 顧客番号) FROM 注文;',
    hint: '同じ顧客が何度も注文しているので、重複を除いてから数えます。',
    explanation: 'COUNT(DISTINCT 列) で重複を除いた件数が求まります。COUNT(*) だと注文の件数（12件）になってしまいます。',
  },
  {
    id: 'sql-26', title: '月別の集計',
    prompt: '注文日の **年月（例：2026-01）ごとの注文件数** を、年月の古い順に出してください。',
    answerSql: 'SELECT SUBSTR(注文日, 1, 7) AS 年月, COUNT(*) FROM 注文 GROUP BY SUBSTR(注文日, 1, 7) ORDER BY 年月;',
    hint: 'SUBSTR(文字列, 開始位置, 文字数) で、注文日の先頭7文字を取り出します。', ordered: true,
    explanation: '日付を「年月」などの単位に丸めてから GROUP BY するのは、時系列の集計の基本です。DBMS によっては DATE_TRUNC や EXTRACT などの日付関数を使います。',
  },
  {
    id: 'sql-27', title: '0件も含めて数える',
    prompt: '営業部（部署コード D01）の社員について、**氏名と担当した注文の件数** を出してください。担当した注文が0件の社員も、0件として表示します。',
    answerSql: "SELECT e.氏名, COUNT(o.注文番号) FROM 社員 e LEFT JOIN 注文 o ON e.社員番号 = o.担当社員番号 WHERE e.部署コード = 'D01' GROUP BY e.社員番号, e.氏名;",
    hint: '外部結合（LEFT JOIN）で、注文のない社員も残します。数えるのは COUNT(*) ではなく注文側の列です。',
    explanation: 'LEFT JOIN で相手がいない行は注文側の列が NULL になります。COUNT(o.注文番号) は NULL を数えないので0件になりますが、COUNT(*) だと1件と数えてしまいます。',
  },
  {
    id: 'sql-28', title: '前の行を参照（LAG）',
    prompt: '注文ごとに **顧客番号、注文日、同じ顧客の1つ前の注文日** を出してください（最初の注文は NULL）。顧客番号・注文日の順に並べます。',
    answerSql: 'SELECT 顧客番号, 注文日, LAG(注文日) OVER (PARTITION BY 顧客番号 ORDER BY 注文日) FROM 注文 ORDER BY 顧客番号, 注文日;',
    hint: 'LAG(列) OVER (PARTITION BY … ORDER BY …) で、グループ内の1つ前の行の値を取れます。', ordered: true,
    explanation: 'LAG は前の行、LEAD は次の行の値を返すウィンドウ関数です。購入の間隔の分析（リピートの周期など）でよく使います。',
  },
  {
    id: 'sql-29', title: '売上の上位3件',
    prompt: '商品ごとの売上金額（単価×数量の合計）を求め、**売上金額の多い上位3商品の商品名と売上金額** を出してください。',
    answerSql: 'SELECT p.商品名, SUM(p.単価 * m.数量) AS 売上 FROM 注文明細 m JOIN 商品 p ON m.商品コード = p.商品コード GROUP BY p.商品コード, p.商品名 ORDER BY 売上 DESC LIMIT 3;',
    hint: 'ORDER BY で並べてから LIMIT 3 で先頭の3行に絞ります。', ordered: true,
    explanation: 'LIMIT（標準SQLでは FETCH FIRST 3 ROWS ONLY）は並べ替えの後に適用されます。同額の商品がある場合も考えるなら、RANK() で順位を付けて3位以内を取り出す方法もあります。',
  },
  {
    id: 'sql-30', title: '両方を買った顧客',
    prompt: 'ノートPC（P01）と モニター（P03）の **両方** を購入したことのある顧客の **顧客名** を出してください。',
    answerSql: "SELECT 顧客名 FROM 顧客 c WHERE EXISTS (SELECT 1 FROM 注文 o JOIN 注文明細 m ON o.注文番号 = m.注文番号 WHERE o.顧客番号 = c.顧客番号 AND m.商品コード = 'P01') AND EXISTS (SELECT 1 FROM 注文 o JOIN 注文明細 m ON o.注文番号 = m.注文番号 WHERE o.顧客番号 = c.顧客番号 AND m.商品コード = 'P03');",
    hint: "「P01を買った」と「P03を買った」の2つの条件を EXISTS で並べます。商品コード IN ('P01','P03') だと「どちらか」になってしまいます。",
    explanation: '同じ注文で両方を買ったとは限らないので、顧客単位で2つの EXISTS を AND でつなぎます。INTERSECT（積集合）や、WHERE で商品コードを P01 と P03 に絞ってから GROUP BY 顧客 HAVING COUNT(DISTINCT 商品コード) = 2 とする方法でも書けます。',
  },
]
