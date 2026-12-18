/* ============================================================
   HERE Senbonkita — the wine & sake list. EDIT THIS FILE to change the wines.
   The QR code on every bottle points to the same page: https://herethere.space/wine/
   That page shows every wine below, in this order.

   For each wine:
     code      short, lowercase, no spaces (used in links), e.g. "mille-beaute-merlot"
     name      name in English              jp        name in Japanese
     meta      details line in English      metaJa    details line in Japanese
     text      description in English       textJa    description in Japanese
     price     in yen, tax included, number only (e.g. 7800)
     photo     path to the photo, e.g. "images/wine-mille-beaute-merlot.jpg" (portrait 4:5). "" = grey box.
     soldOut   true shows "Sold out" instead of the button

   STRIPE — checkout runs through the Cloudflare Worker (CHECKOUT_URL below). No Payment Links needed.
   To add or change a wine:
   1. Add it below (new code, price, photo).
   2. In Stripe: Product catalog → add the product, one-off price in JPY (tax incl.), same price as here.
      Under the price's advanced options, set "Lookup key" to exactly the wine's code (wine1, wine2, ...).
   3. To remove a wine: delete it here and archive its product in Stripe.
   Bundles are automatic: 2+ bottles get the Stripe coupon set in the Worker (keep its % equal to BUNDLE_OFF).
   After payment Stripe returns to https://herethere.space/wine/?paid=CODE1,CODE2 and the page shows a thank-you note.
   ============================================================ */

/* The Cloudflare Worker address, e.g. "https://herethere-wine.yourname.workers.dev/". "" = not set up yet. */
var CHECKOUT_URL = "https://wine.thth.sg/";

/* true = with no CHECKOUT_URL, Buy opens the checkout mockup (for reviewing only). Keep false on the live site. */
var MOCK_CHECKOUT = false;

/* Bundle discount, in %, when a guest selects 2 or more bottles. 0 = no bundle offer. */
var BUNDLE_OFF = 10;

/* Bigger discount, in %, when a guest selects 3 or more bottles. 0 = off. Keep equal to the BUNDLE_COUPON_3 coupon in Stripe. */
var BUNDLE_OFF_3 = 0;

/* After a 2-bottle order, the thank-you note offers this promotion code for the next bottle. "" = no offer.
   Create it in Stripe as a promotion code with NEXT_OFF % off. */
var NEXT_CODE = "THIRD15";
var NEXT_OFF = 15;

/* Payment methods listed under the buttons — keep in step with what is switched on in Stripe. */
var PAY_WITH = ["Card", "Apple Pay", "Google Pay", "Link", "Amazon Pay"];

var WINES = [
  {
    code: "wine3",
    name: "Mille Beauté Merlot",
    jp: "ミリ ボーテ メルロー",
    meta: "Red · Merlot · 2025 · Nagano",
    metaJa: "赤 · メルロー · 2025 · 長野",
    text: "From a former teacher's vineyard in Komoro, below Mt Asama; the dog on the label is his. Wild yeast, old French oak, nothing added. Silky, a little smoky, with bright mountain acidity.",
    textJa: "元高校教師の中根さんが、浅間山のふもと・小諸の畑で育てたメルロー。ラベルの犬は中根さんの愛犬です。野生酵母で発酵、古樽で熟成、無添加・無濾過。シルキーでほのかにスモーキー、高原らしい澄んだ酸。",
    price: 7800,
    photo: "../images/wine-mille-beaute-merlot.jpg",
    soldOut: false
  },
  {
    code: "wine2",
    name: "Cuvée Papilles Merlot",
    jp: "キュベ パピーユ メルロー",
    meta: "Red · Merlot · 2024 · Osaka",
    metaJa: "赤 · メルロー · 2024 · 大阪",
    text: "An Osaka special! From Fujimaru's own vines in Kashiwara & aged 17 months in clay kvevri. Soft and supple, good with grilled or braised red meat. Unfiltered, so a little sediment is natural.",
    textJa: "大阪ならではの一本！島之内フジマル醸造所が柏原の自社畑で育て、クヴェヴリ（素焼きの甕）で17か月熟成。やわらかく、しなやかな口当たり。赤身肉のグリルや煮込みに。無濾過のため、澱が出ることがあります。",
    price: 6600,
    photo: "../images/wine-fujimaru-papilles-merlot.jpg",
    soldOut: false
  },
  {
    code: "wine1",
    name: "Hanatomoe Mizumoto",
    jp: "花巴 水もと×水もと",
    meta: "Sake · Mizumoto · 2024 · Nara",
    metaJa: "日本酒 · 水もと · 2024 · 奈良",
    text: "From Miyoshino Jozo in Yoshino, brewed by mizumoto, an old Nara method, with no added yeast.\n\nLively acidity and a full, juicy body; good chilled or at room temperature.",
    textJa: "吉野の美吉野醸造が、奈良に伝わる古い製法「水もと」で、酵母を加えずに醸した一本。\n\nいきいきとした酸と、ふくよかでジューシーな味わい。冷やしても、常温でも。",
    price: 4800,
    photo: "../images/sake-hanatomoe-mizumoto.jpg",
    soldOut: false
  }];

/* ============================================================
   OBJECTS — the second tab (https://herethere.space/wine/#objects). Same fields as the wines.
   In Stripe, give each object's price the lookup key = its code (obj1, obj2, ...), JPY, tax incl.
   Objects never get the bottle bundle discount and don't need the age tick.
   ============================================================ */
var OBJECTS = [
  {
    code: "obj1",
    name: "Ab Ovo Aroma Diffuser",
    jp: "アブ・オーヴォ アロマディフューザー",
    meta: "Aroma diffuser · Ceramic stone, wood · ode",
    metaJa: "アロマディフューザー · セラミックストーン、木 · ode",
    text: "From the beginning, formed in the shape of an egg. Ab Ovo draws on that as a form of origin and containment, holding fragrance within porous stone and a wooden box before releasing it slowly into the space.\n\nComes with 1 × 30ml ode Hearth Hour scent.",
    textJa: "「はじまり」をかたどった、卵のかたち。Ab Ovoは起源と包むことをテーマに、香りを多孔質の石と木箱に閉じ込め、空間へゆっくりと放ちます。\n\node「Hearth Hour」の香り（30ml）1本付き。",
    price: 17500,
    photo: "https://cdn.shopify.com/s/files/1/0743/0484/8057/files/01_AbOvoAromaDifusser.png?v=1785742229&width=900",
    soldOut: false
  },
  {
    code: "obj2",
    name: "Spīra Incense Holder",
    jp: "スピーラ インセンスホルダー",
    meta: "Incense holder · Stainless steel · ode",
    metaJa: "インセンスホルダー · ステンレス · ode",
    text: "Ten circles, formed as a continuum. Spīra holds several kinds of incense, and with a backflow cone draws the smoke into a slow spiral. Turn it over and it becomes a candle stand.",
    textJa: "ひと続きにつながる、10の円。さまざまなお香に対応し、倒流香を使えば煙がゆるやかな螺旋を描きます。裏返せばキャンドルスタンドにも。",
    price: 20500,
    photo: "https://cdn.shopify.com/s/files/1/0743/0484/8057/files/01_SpiraIncenseHolder.png?v=1785742151&width=900",
    soldOut: false
  }];
