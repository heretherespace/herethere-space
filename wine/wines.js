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
     photo     path to the photo, e.g. "../images/wine-mille-beaute-merlot.jpg" (portrait 4:5). "" = grey box.
     stripe    the wine's Stripe Payment Link (https://buy.stripe.com/...). "" until it exists.
     soldOut   true shows "Sold out" instead of the button

   STRIPE — Payment Links, no server needed:
   1. One bottle: for each wine, a Payment Link at its full price. Paste it into that wine's "stripe" field.
      After payment, redirect to:  https://herethere.space/wine/?paid=CODE
   2. Bundles (2 or more bottles, BUNDLE_OFF % off): one Payment Link per combination, listed in BUNDLES below.
      Simplest in Stripe: add a product for the bundle (e.g. "Mille Beauté Merlot + Cuvée Papilles Merlot") priced at the
      bundle total the page shows (already BUNDLE_OFF % off), then make a Payment Link for it.
      After payment, redirect to:  https://herethere.space/wine/?paid=CODE1,CODE2
   The page then opens with a thank-you note naming what was bought.
   ============================================================ */

/* true = a wine without a Stripe link opens the checkout mockup (for reviewing only). Keep false on the live site. */
var MOCK_CHECKOUT = false;

/* Bundle discount, in %, when a guest selects 2 or more bottles. 0 = no bundle offer. */
var BUNDLE_OFF = 15;

/* Payment methods listed under the buttons — keep in step with what is switched on in Stripe. */
var PAY_WITH = ["Card", "Apple Pay", "Google Pay", "Link", "Amazon Pay"];

var WINES = [
  {
    code: "mille-beaute-merlot",
    name: "Mille Beauté Merlot",
    jp: "ミリ ボーテ メルロー",
    meta: "Red · Merlot · 2025 · Nagano",
    metaJa: "赤 · メルロー · 2025 · 長野",
    text: "From a former teacher's vineyard in Komoro, below Mt Asama; the dog on the label is his. Wild yeast, old French oak, nothing added. Silky, a little smoky, with bright mountain acidity.",
    textJa: "元高校教師の中根さんが、浅間山のふもと・小諸の畑で育てたメルロー。ラベルの犬は中根さんの愛犬です。野生酵母で発酵、古樽で熟成、無添加・無濾過。シルキーでほのかにスモーキー、高原らしい澄んだ酸。",
    price: 7800,
    photo: "../images/wine-mille-beaute-merlot.jpg",
    stripe: "",
    soldOut: false
  },
  {
    code: "fujimaru-papilles-merlot",
    name: "Cuvée Papilles Merlot",
    jp: "キュベ パピーユ メルロー",
    meta: "Red · Merlot · 2024 · Osaka",
    metaJa: "赤 · メルロー · 2024 · 大阪",
    text: "An Osaka special! From Fujimaru's own vines in Kashiwara & aged 17 months in clay kvevri. Soft and supple, good with grilled or braised red meat. Unfiltered, so a little sediment is natural.",
    textJa: "大阪ならではの一本！島之内フジマル醸造所が柏原の自社畑で育て、クヴェヴリ（素焼きの甕）で17か月熟成。やわらかく、しなやかな口当たり。赤身肉のグリルや煮込みに。無濾過のため、澱が出ることがあります。",
    price: 6600,
    photo: "../images/wine-fujimaru-papilles-merlot.jpg",
    stripe: "",
    soldOut: false
  },
  {
    code: "hanatomoe-mizumoto",
    name: "Hanatomoe Mizumoto",
    jp: "花巴 水もと×水もと",
    meta: "Sake · Mizumoto · 2024 · Nara",
    metaJa: "日本酒 · 水もと · 2024 · 奈良",
    text: "From Miyoshino Jozo in Yoshino, brewed by mizumoto, an old Nara method, with no added yeast.\n\nLively acidity and a full, juicy body; good chilled or at room temperature.",
    textJa: "吉野の美吉野醸造が、奈良に伝わる古い製法「水もと」で、酵母を加えずに醸した一本。\n\nいきいきとした酸と、ふくよかでジューシーな味わい。冷やしても、常温でも。",
    price: 4800,
    photo: "../images/sake-hanatomoe-mizumoto.jpg",
    stripe: "",
    soldOut: false
  }];

/* Stripe Payment Links for each bundle. The key is the wines' codes, in the order of the list above, joined by commas.
   Leave "" until the link exists (the Buy button then shows "Coming soon"). */
var BUNDLES = {
  "mille-beaute-merlot,fujimaru-papilles-merlot": "",
  "mille-beaute-merlot,hanatomoe-mizumoto": "",
  "fujimaru-papilles-merlot,hanatomoe-mizumoto": "",
  "mille-beaute-merlot,fujimaru-papilles-merlot,hanatomoe-mizumoto": ""
};
