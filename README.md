# velvet 法絨|品牌形象網站

「法絨 Velvet Patisserie」法式手工甜點的一頁式品牌形象網站(第一版)。純靜態網頁,不需要任何建置工具,直接用瀏覽器打開 `index.html` 就能看。

文字內容(品牌故事、禮盒系列、門市資訊、社群連結、公司資訊)依現有官網 <https://www.velvet.com.tw/> 整理;線上訂購仍導向官網。

> 目前尚未上線、尚未推到 GitHub。

## 檔案結構

```
velvet/
├── index.html        網頁本體(所有文字內容都在這裡)
├── css/
│   └── style.css     版面與配色(顏色集中在最上方 :root)
├── js/
│   └── main.js       手機選單、捲動效果、頁尾年份
├── images/
│   └── favicon.svg   暫用的網站小圖示
├── README.md         本說明
└── CLAUDE.md         給 Claude 的專案工作準則
```

## 網頁區塊

1. **頁首導覽**:文字標誌 + 選單 + 「線上訂購」(連到官網;手機版為漢堡選單)
2. **主視覺**:品牌名稱、標語、兩顆按鈕、主視覺照片
3. **品牌故事**(`#story`):主廚 Vicky 的故事 + 嚴選食材(日本麵粉、法國奶油、台灣在地風味)
4. **禮盒系列**(`#products`):喜餅、彌月、新年三張卡片 + 企業合作橫條
5. **門市資訊**(`#contact`):台北、高雄門市的地址、營業時間、電話、Google 地圖連結,以及 IG / FB / LINE
6. **頁尾**:公司名稱、統一編號、食品業者登錄字號

> 官網上的門市營業時間、禮盒系列若有變動,記得同步修改 `index.html`。

## 待補內容

目前只剩**照片與 LOGO** 還沒有素材,都用 **【待補:…】** 標記(淺橘底色、虛線框),很容易看出來。
上線前請在 `index.html` 搜尋 `【待補`,逐一換掉:

| 項目 | 位置 |
| --- | --- |
| 主視覺照片 | 主視覺 |
| 品牌故事照片 | 品牌故事 |
| 喜餅 / 彌月 / 新年禮盒照片 | 禮盒系列 |
| 社群分享預覽圖 | `<head>` 的 `og:image`(目前是註解) |
| LOGO | 頁首(目前是文字標誌) |

### 換上照片

1. 把照片放進 `images/`,建議檔名與尺寸:

   | 檔名 | 用途 | 建議尺寸 |
   | --- | --- | --- |
   | `hero.jpg` | 主視覺 | 1200×1500 直式 |
   | `story.jpg` | 品牌故事 | 1200×900 橫式 |
   | `wedding.jpg`、`baby.jpg`、`newyear.jpg` | 喜餅 / 彌月 / 新年禮盒卡片 | 800×800 正方形 |
   | `og-image.jpg` | 社群分享預覽圖 | 1200×630 |
   | `logo.svg` 或 `logo.png` | LOGO | 依設計 |

2. 在 `index.html` 找到對應的 `<div class="placeholder ...">`,照它上方註解寫的 `<img ...>` 整段替換即可。
3. 照片建議先壓縮(例如用 [Squoosh](https://squoosh.app/)),單張控制在 300 KB 以內,手機開起來比較快。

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
5. 若之後要綁自己的網域,在同一頁的 **Custom domain** 填入網域,並到網域商設定 DNS。

之後只要修改檔案、commit、`git push`,網站就會自動更新。
