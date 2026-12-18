# Bizarre Physics Lab — 奇妙な3D物理実験室

くだらなくて、精巧で、なぜかやめられない——WebGL2リアルタイム影レンダリング・物理演算・ゲームフィール・Web Audioプロシージャル音響を**外部ライブラリ一切なし（Zero-Dependency）**で実装した全11作品の3Dブラウザゲーム集です。

## 収録作品（全11作）

### 自由探索・フリーローム3D
- **CASE 06: 柴犬・夕暮れの商店街大暴走** (`games/shiba-town-chaos.html`)
  - 夕焼けの昭和レトロ商店街を柴犬で自由に駆け回る3Dオープンサンドボックス。加速減速＋逆入力2倍ブレーキ・コヨーテタイム・先行入力・スクワッシュ＆ストレッチ・ヒットストップ・Trauma²カメラシェイク・ステアリングNPC・自販機体当たり・24連ドミノ＆6つのいたずらリスト搭載。
- **CASE 07: 湾岸3D・ドリフト＆スタントドライブ** (`games/bayside-drift.html`)
  - 広大な湾岸アイランドをスポーツカーで自由爆走！Space横滑りドリフト＆Shiftニトロ噴射（動的FOV演出）、4基の巨大ジャンプランプ、全12個の黄金スタントリング収集＆ガレージ強化・塗装変更（`localStorage`自動セーブ）。

- **CASE 08: 社長椅子ロケット・高層オフィス大暴走** (`games/office-jet-derby.html`)
  - CO2噴射の社長椅子で高層オフィスを暴走するフリーローム物理アクション。
- **CASE 09: 転がせ！重力異常・なんでも吸着ミュージアム** (`games/katamari-museum.html`)
  - なんでも吸着する球を転がして美術館の展示物を巻き込み、大きく育てていく収集アクション。

### ステルス・バランスアクション
- **CASE 10: 怪盗・レーザー美術館からの脱出** (`games/museum-heist.html`)
  - レーザー警備網をかいくぐってお宝を盗み出すステルス・パズル。
- **CASE 11: 超高層・バランス配達員** (`games/skyline-delivery.html`)
  - 超高層ビルの屋上を荷物のバランスを取りながら渡り歩く配達アクション。

### 物理破壊・バランス・リズム（CASES 01〜05）
- **CASE 01: 絶対に倒してはいけないシャンパンタワー** (`games/champagne-tower.html`)
- **CASE 02: 絶対に抜いてはいけない精密木製タワー** (`games/sacred-jenga.html`)
- **CASE 03: 絶対に押してはいけないロケット発射管制室** (`games/forbidden-launch.html`)
- **CASE 04: 厳粛なオーケストラ・シンバル乱入バトル** (`games/orchestra-cymbal.html`)
- **CASE 05: 物理3D・無限お寿司タワーバランス** (`games/sushi-tower.html`)

公開サイト: https://porunnga1234.github.io/bizarre-physics-lab/

## ローカルでの起動

```bash
python3 -m http.server 8000
# http://localhost:8000/ をブラウザで開く
```
