# velvet 法絨|品牌形象網站

「法絨 Velvet Patisserie」法式手工甜點的一頁式品牌形象網站(第一版)。純靜態網頁,不需要任何建置工具,直接用瀏覽器打開 `index.html` 就能看。

文字內容(品牌故事、禮盒系列、門市資訊、社群連結、公司資訊)與 LOGO、照片,都取自現有官網 <https://www.velvet.com.tw/>(2026-12-09 取得);線上訂購仍導向官網。

> 目前尚未上線、尚未推到 GitHub。

## 檔案結構

```
velvet/
├── index.html        網頁本體(所有文字內容都在這裡)
├── css/
│   └── style.css     版面與配色(顏色集中在最上方 :root)
├── js/
│   └── main.js       手機選單、捲動式 banner、捲動淡入、頁尾年份
├── docs/             其他說明(AI 生成 banner 圖片的提示詞)
├── images/           LOGO 與照片(見下方「圖片」)
├── README.md         本說明
└── CLAUDE.md         給 Claude 的專案工作準則
```

## 網頁區塊

1. **頁首**:照官網 www.velvet.com.tw 的頁首——最上方公告列(輪播)、左邊「繁體中文」、中間 LOGO、右邊會員 / 購物車 / 聯絡 / 找商品,下面是和官網相同的主選單與子選單(都連到官網)。往下捲後 LOGO 列會縮小;1024px 以下改成中間 LOGO、右邊購物車與漢堡選單。
2. **主視覺(捲動式 banner,共 11 幕)**:往下捲動時畫面固定,捲完才接到下一個區塊。
   - 開場置中:標題是法絨的品牌標誌(`images/logo-wordmark.webp`:HANDMADE WEDDING GIFT / velvet / pâtisserie / ESTD 2016),從品牌主視覺描下來、背景透明,不是用字型拼的;下方短句與官網的咖啡色長方形按鈕(顏色在 `:root` 的 `--brand-btn`、`--logo-brown`)。開場那一幕中間有一圈奶油色光暈(`--logo-veil`),讓咖啡色字清楚。
   - 開場文字的動態:剛打開頁面時,標誌先柔柔浮現、短句一行一行出來、最後是按鈕(`css/style.css` 的 `hero-in`)。往下捲時是**分層視差 + 景深失焦**:按鈕最先離開、往上移得最多,短句其次,標誌最後、移得最少,同時一邊模糊、微微縮小,像鏡頭的對焦點從文字移到門市;光暈跟著標誌一起淡掉。各層的時間點與移動距離在 `js/main.js` 的 `introLayers`,模糊程度是 `INTRO_BLUR`(手機的移動距離是桌機的 7 成)。
   - 第 1~7 幕:從門市外觀一路走近門口、推門進入(台北門市)、往右轉看見沙發與展示台、走到拱形展示牆。
   - 第 8~11 幕:**店內半空中旋轉的 3D 禮盒**,一幕一款(花續 → 純白婚禮 → 嫣紅誓約 → 2027 新年禮盒)。背景是清楚的展示牆(不打霧),禮盒像真的浮在店裡;往下捲時舊的放大衝過去、新的從遠處由小變大浮過來;旁邊有該款的商品介紹卡(官網實拍照、名稱)。
   - 往下捲,每張圖都持續放大(走近的感覺);禮盒幕的背景也接著展示牆繼續慢慢放大。
   - 捲動節奏「忽快忽慢」:每一幕停留時慢慢往前推近(說明文字在這時出現),接著換到下一幕;帶動態模糊與慣性,有往前走的感覺。開場文字消失後,第一張會多停一下(`FIRST_HOLD`)。
   - 照片之間用**視窗轉場**:畫面像一扇視窗在整張照片上移動,不是整張圖滑走。第 1~4 幕、店內全景 → 拱形展示牆是「往前走」:視窗朝焦點推近,推得最快、最模糊時交棒給下一張,下一張接著往前推;台北門市 → 沙發 → 店內全景是連續兩次「往右轉」(下一點)。
   - 台北門市 → 沙發與展示台:走進台北門市那一幕後往右轉:畫面像一扇視窗在整張照片上往右移(照片看起來往左移,露出右邊的紗簾與沙發,不會露出照片邊緣),轉到一半在水平動態模糊中交棒給下一張,下一張再從它的左側(紗簾)往右看到定位;在沙發這一幕停一下後,再用同樣的方式往右轉到店內全景。
   - 3D 禮盒依官網照片製作:盒子比例、配色照實物,正面是把官網照片拉正的貼圖;會自己慢慢轉、上下浮動,往下捲會再多轉。
3. **品牌故事**(`#story`):主廚 Vicky 的故事 + 嚴選食材(日本麵粉、法國奶油、台灣在地風味)+ 招牌甜點兩張大圖(法式手工甜點、得獎達克瓦茲)
4. **禮盒系列**(`#products`):喜餅、彌月、新年三張卡片 + 喜餅系列(花約、花續、純白婚禮、嫣紅誓約)+ 企業合作橫條
5. **門市資訊**(`#contact`):台北、高雄門市各 3 張照片、地址、營業時間、電話、Google 地圖連結,以及 IG / FB / LINE
6. **頁尾**:照官網的頁尾——Company / Service / Contact 三欄(連結到官網)、公司與兩間門市資料、FB / IG / LINE、版權文字與底部色條。官網頁尾的付款方式圖示與幣別選單屬於購物功能,本站沒有放。

> 官網上的公告、選單、頁尾連結、門市營業時間、禮盒系列若有變動,記得同步修改 `index.html`。頁首、頁尾的配色在 `css/style.css` 的 `:root`(`--nav-*`、`--announce-*`、`--footer-*`)。

## 圖片

除了 banner 第 1~7 幕,全部取自官網,已裁掉橫幅上的文字與按鈕,並壓縮成 WebP。

banner 第 1~7 幕(門市外觀到店內)是用 ChatGPT 生成的**示意圖**,不是門市實拍;禮盒幕的背景也沿用拱形展示牆那一幕。3D 禮盒貼圖與蛋糕、達克瓦茲是官網照片。

| 檔名 | 用途 | 尺寸 |
| --- | --- | --- |
| `logo.png` | LOGO | 461×600 |
| `logo-wordmark.webp` | 品牌標誌字(首頁開場標題;從品牌主視覺描下來,透明背景) | 1192×711 |
| `favicon.png` | 瀏覽器分頁小圖示、手機主畫面圖示 | 180×180 |
| `walk/01.webp`~`walk/06.webp`、`walk/04b.webp` | banner 走進店內的 7 幕(桌機手機共用;AI 示意圖;04b 是台北門市往右轉後看到的沙發與展示台) | 1920×1080 |
| `sweet-cake.webp`、`sweet-dacquoise.webp` | 招牌甜點:旅人蛋糕、達克瓦茲(官網實拍) | 1920×1080 |
| `story.webp` | 品牌故事(食材) | 1200×900 |
| `wedding.webp`、`baby.webp`、`newyear.webp` | 喜餅 / 彌月 / 新年禮盒卡片 | 800×600 |
| `wedding-huayue.webp`、`wedding-huaxu.webp`、`wedding-white.webp`、`wedding-vows.webp` | 喜餅系列 | 800×600 |
| `store-taipei-1~3.webp`、`store-kaohsiung-1~3.webp` | 門市照片(第 1 張為大圖) | 1200×800 / 600×600 |
| `gift-white-front.webp`、`gift-vows-front.webp`、`gift-huaxu-front.webp`、`gift-newyear-front.webp` | 3D 禮盒正面貼圖(官網純白婚禮 / 嫣紅誓約 / 花續 / 新年禮盒照片拉正) | 約 700~1000 寬 |
| `og-image.jpg` | 社群分享預覽圖 | 1200×630 |

### 捲動式 banner 換圖或增加幕數

- 每一幕是 `index.html` 裡的一個 `<figure class="walk-scene">`,照順序排列;圖用 16:9,桌機手機共用(手機只顯示中間一段,視窗轉場時左右才有內容可以移,所以不另做直式圖)。
- 增加或減少幕數時,要同步修改 `css/style.css` 裡 `.walk` 的 `--scenes`。
- `--fx` / `--fy`(手機版是 `--mx` / `--my`)是畫面放大時要「往哪裡推進」的位置。
- 快慢節奏在 `js/main.js` 調整:`RHYTHM`(0 = 等速,越接近 1 快慢差越大,不可 ≥ 1)、`SMOOTH`(慣性,越小越滑)、`ZOOM`(停留時推近多少)、`FLY`(穿越時再放大多少)、`BLUR`(穿越時的動態模糊)、`CHAIN_ZOOM`(禮盒幕背景每幕再放大多少)。
- figure 上的 `data-zoom` 可個別調整該幕推近幅度。
- figure 加上 `data-enter="forward"`,從上一幕換到這一幕時是「往前走」的視窗轉場:上一幕朝焦點再推近 `FWD_ZOOM`,推到一半在模糊(`FWD_BLUR`)中交棒;轉場長度是 `PAN_SPAN`。沒寫 `data-enter` 的幕則是「放大穿越」(`FLY`)。
- figure 加上 `data-enter="turn"`,從上一幕換到這一幕時就改成「往右轉」,不放大穿越;轉的速度是 `TURN_SPAN`(越大越慢)、水平模糊是 `PAN_BLUR`、轉頭時照片多放大多少是 `TURN_ZOOM`(越大,視窗在照片上能移動的距離越長)。轉頭是移動照片的焦點(`object-position` 與 `transform-origin`),不是移動整張圖,所以照片邊緣不會露出來。(`data-enter="pan"` 是同樣的往右移,但用比較短的 `PAN_SPAN`。)
- figure 加上 `data-pass`,這一幕不停留、等速直接走過去,捲動長度只佔 `PASS_WEIGHT` 幕。
- 相鄰幾幕用同一張背景圖時(展示牆 → 禮盒幕),背景會接續放大、不會跳,焦點 `--fx` / `--fy` 要設成一樣。
- 3D 禮盒:
  - 旋轉速度在 `js/main.js` 的 `GIFT_AUTO`(每秒幾度)、`GIFT_SCROLL`。
  - 每款的比例、配色、緞帶位置在 `css/style.css` 的 `.gift--款式`(例如 `.gift--white`),顏色在 `:root` 的 `--box-*`。
  - 想增加一款:複製一整個禮盒 `<figure class="walk-scene walk-gift">`,換掉商品卡內容,新增一個 `.gift--新款式` 設定與正面貼圖(把官網照片的禮盒正面拉正成平面圖),再把 `--scenes` 加 1。
  - 彌月「星語」禮盒在官網照片中被其他盒子擋住,無法拉出完整正面,目前沒做;有正面清楚的照片就能補上。
- 電腦或手機開啟了「減少動態效果」時,banner 仍照常播放放大、轉場與禮盒自轉(依品牌需求決定)。想改回「開了就只淡入淡出」,把 `js/main.js` 的 `RESPECT_REDUCE` 改成 `true`(禮盒仍會慢慢自轉)。
- 想要更像真的走進店裡,需要更多張連續的畫面,用 AI 生成的提示詞與注意事項見 [docs/hero-banner-提示詞.md](docs/hero-banner-提示詞.md)。

### 換照片

把新照片放進 `images/`(建議沿用同樣的檔名與比例),再到 `index.html` 改對應 `<img>` 的 `src` 與 `alt`。
照片建議先壓縮(例如用 [Squoosh](https://squoosh.app/)),單張控制在 300 KB 以內,手機開起來比較快。

## 本機預覽

直接雙擊 `index.html` 用瀏覽器打開即可。

## 如何上線(GitHub Pages,免費)

> 尚未執行,等確定要上線時再做。

1. 在 GitHub 建立一個新的 repository(例如 `velvet`)。
2. 在本資料夾執行(把網址換成自己的 repo):

   ```powershell
   git remote add origin https://github.com/<帳號>/velvet.git
   ```

   ```powershell
   git push -u origin main
   ```

3. 到 repo 的 **Settings → Pages**,Source 選 **Deploy from a branch**,Branch 選 `main`、資料夾選 `/ (root)`,按 Save。
4. 約一兩分鐘後,網站會出現在 `https://<帳號>.github.io/velvet/`。
   上線後把 `index.html` 裡 `og:image` 改成完整網址(例如 `https://<帳號>.github.io/velvet/images/og-image.jpg`),FB / LINE 分享才會顯示預覽圖。
5. 若之後要綁自己的網域,在同一頁的 **Custom domain** 填入網域,並到網域商設定 DNS。

之後只要修改檔案、commit、`git push`,網站就會自動更新。
