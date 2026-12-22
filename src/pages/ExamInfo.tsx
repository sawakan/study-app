import { Link } from 'react-router-dom'

/** 試験の内容。IPA「試験要綱 Ver.2.1.0」（2026年12月22日公開）などによる */
export function ExamInfo() {
  return (
    <div className="stack">
      <h2>試験の内容</h2>
      <p className="muted small-text">IPA が2026年12月22日に公開した試験要綱 Ver.2.1.0 をもとにまとめています。申し込みの前に、必ず IPA のページで最新の情報を確認してください。</p>

      <section className="card stack">
        <h3>高度情報技術データ・AI試験（DA）</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>科目</th>
                <th>時間</th>
                <th>問題数</th>
                <th>内容</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>A-1</td>
                <td>90分</td>
                <td>60問（4択）</td>
                <td>共通知識</td>
              </tr>
              <tr>
                <td>A-2</td>
                <td rowSpan={2}>あわせて120分</td>
                <td>23問（4択）</td>
                <td>専門知識</td>
              </tr>
              <tr>
                <td>B</td>
                <td>12問（組合せなどの選択式）</td>
                <td>事例・SQL・擬似言語</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="small-text">
          「A-1」と「A-2・B」の両方で基準点以上を取ると合格です。A-1 で基準点以上を取るか、高度情報技術試験・支援士試験に合格すると、その後2年間は A-1 が免除されます。
        </p>
        <p className="small-text">
          科目B の範囲：①データマネジメント ②データ・AIの活用 ③データ基盤の構築 ④データ処理とアルゴリズム（SQL と擬似言語）
        </p>
      </section>

      <section className="card stack">
        <h3>データマネジメント試験（DM）</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>科目</th>
                <th>時間</th>
                <th>問題数</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>A</td>
                <td rowSpan={2}>あわせて100分</td>
                <td>40問（4択）</td>
              </tr>
              <tr>
                <td>B</td>
                <td>10問（組合せなどの選択式）</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="small-text">科目A・B を合わせた総合点が基準点以上なら合格です。ビジネスパーソン向けの基本レベルで、範囲の多くが DA と重なります。SQL・アルゴリズム・クラウドの設計は、DM の科目B の範囲に挙がっていません。</p>
      </section>

      <section className="card stack">
        <h3>まだ決まっていないこと</h3>
        <ul className="small-text">
          <li>実施日と期間（DA・DM とも「2027年秋以降」）</li>
          <li>配点、基準点、採点の方法</li>
          <li>
            令和7年度（春期・秋期）と令和8年度（前期・後期）の試験の合格者などにも科目A-1 の免除を適用し、新試験の開始時期に応じて免除の期間を延ばす経過措置（経済産業省で検討中）
          </li>
        </ul>
      </section>

      <section className="card stack">
        <h3>おすすめの進め方</h3>
        <ol className="small-text">
          <li>
            <Link to="/quiz?cat=データマネジメント">データマネジメント</Link>の用語と4択から始める（DA と DM の両方で中心になる分野）
          </li>
          <li>
            <Link to="/passage">科目B の DM 本番形式</Link>10問で、組合せ問題の解き方に慣れる
          </li>
          <li>
            データ基盤・AI・統計の4択と、<Link to="/sql">SQL</Link>・<Link to="/quiz?cat=アルゴリズム">アルゴリズム</Link>を進める
          </li>
          <li>
            <Link to="/passage">科目B の DA 本番形式</Link>12問を、1問7分で解く
          </li>
          <li>
            <Link to="/mock">模擬試験</Link>で時間の配分を確かめる
          </li>
          <li>
            A-1 の免除がない場合は、<Link to="/quiz?scope=a1">科目A-1</Link>の確認用の問題と、応用情報技術者試験の午前の過去問で仕上げる
          </li>
        </ol>
      </section>

      <section className="card stack">
        <h3>公式の情報（IPA）</h3>
        <ul className="small-text">
          <li>
            <a href="https://www.ipa.go.jp/shiken/minaoshi/index.html" target="_blank" rel="noreferrer">
              試験制度の見直し（最新のお知らせ）
            </a>
          </li>
          <li>
            <a href="https://www.ipa.go.jp/shiken/syllabus/henkou/2026/20261222.html" target="_blank" rel="noreferrer">
              試験要綱・シラバスの改訂（2026年12月22日）
            </a>
          </li>
          <li>
            <a href="https://www.ipa.go.jp/shiken/syllabus/henkou/2026/20260622.html" target="_blank" rel="noreferrer">
              サンプル問題
            </a>
          </li>
        </ul>
        <p className="muted small-text">このアプリの問題はすべてオリジナルで、IPA の過去問やサンプル問題ではありません。</p>
      </section>
    </div>
  )
}
