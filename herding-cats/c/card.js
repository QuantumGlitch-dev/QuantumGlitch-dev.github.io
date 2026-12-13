/* Card pages (D-781). A card the player shares from Herding Cats links here:
     /herding-cats/c/<card>/?c=<kind>#<CODE>      kind: print, ask, thanks (a card's code) or box (a cat's visit code)
     /herding-cats/gift/<series>/?c=gift#<CODE>   a box given to one friend
   The code is after "#", so it never leaves the browser: no server, log or link preview sees it. The page shows it with
   «Copy code», and its store buttons copy it before they open the store. Google Play also gets it in the install
   referrer (hc=…), which the game reads once on its first start. The links carry the share's kind for the stores'
   own campaign counts (App Store ct, Google Play utm_campaign and utm_content): there is no analytics here. Apple
   shows a campaign only once 5 different accounts have downloaded through it, so the kinds share two campaigns:
   card (a print, an ask, thanks) and card_box (a box's card, a gift).
   STORE has the same addresses as /herding-cats/index.html: change both together. PT is the App Store
   provider token (App Store Connect: Analytics, Acquisition, Campaigns; one for the developer account, in every
   campaign link, not a secret); "" gives the plain store link. */
(function () {
  var STORE = { ios: "https://apps.apple.com/app/id6838739323", android: "", pc: "" };
  var APPLE_ID = "6838739323";
  var PT = "129860369";
  var KINDS = ["print", "ask", "thanks", "box", "gift"];

  var page = document.getElementById("card");
  if (!page) return;
  var name = page.getAttribute("data-name") || "";
  var allowed = (page.getAttribute("data-kinds") || "print").split(" ");
  var kind = (location.search.match(/[?&]c=([a-z]+)/) || [])[1] || "";
  if (allowed.indexOf(kind) < 0) kind = allowed[0];

  // the code: "#7G2K-M9QX-4TB" (also "#k=…" or "?k=…"), Crockford's letters in groups of three or four
  // (VisitCode.group); I and L read as 1 and O as 0, as the game reads them
  var raw = location.hash.replace(/^#(k=)?/, "") || (location.search.match(/[?&]k=([^&#]+)/) || [])[1] || "";
  try { raw = decodeURIComponent(raw); } catch (e) { raw = ""; }
  raw = raw.toUpperCase().replace(/[IL]/g, "1").replace(/O/g, "0").replace(/[\s_]+/g, "-").replace(/[^0-9A-Z-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "");
  var code = /^[0-9A-HJKMNP-TV-Z]{3,4}(-[0-9A-HJKMNP-TV-Z]{3,4}){1,9}$/.test(raw) ? raw : "";

  var ua = navigator.userAgent || "";
  var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var android = !ios && /Android/i.test(ua);
  var pc = !ios && !android;

  function q(s) { return "“" + s + "”"; }
  var it = name ? q(name) : "this card";
  // the words for each kind: [kicker, lead, the code's label, [what to do, …]]; a step is text and {b: bold} parts
  var B = function (s) { return { b: s }; };
  var WORDS = {
    print: ["A card for you", "A friend sends you a copy of " + it + " from their album in Herding Cats.", "Card code", [
      [B("Already playing?"), " Open the Album, tap ", B("A friend’s code"), " and paste the code. The card goes into your album."],
      [B("New to Herding Cats?"), " It’s free to try. The store button copies the code: paste it when the game asks, or later in the Album."]]],
    ask: ["A friend is looking for this card", "Your friend has an empty pocket for " + it + " in their album. Have it? Send them a copy, and yours stays in your album.", "Card code", [
      [B("Have it?"), " In Herding Cats, open the Album, tap ", B("A friend’s code"), ", paste the code and send the copy."],
      [B("Don’t have it yet?"), " Paste the code anyway. The game keeps your friend’s wish and reminds you when you find the card, so you can send the copy."],
      [B("Not playing yet?"), " Herding Cats is free to try, and the bakery’s cards come in film and envelopes as you play."]]],
    thanks: ["Thank you!", "Your friend got the copy of " + it + " you sent them, and says thank you.", "Card code", [
      ["Open the Album in Herding Cats, tap ", B("A friend’s code"), " and paste the code to read the thanks. It can bring you an envelope of cards."]]],
    box: ["From the bakery’s box", "Croissant, Bun and Baguette come home in the bakery’s box in Herding Cats, and this card comes with them.", "Visit code", [
      ["Type the visit code in Herding Cats (the Album, ", B("A friend’s code"), ") and your friend’s cat comes to visit you for a day."],
      ["The box waits in the Album’s Shop."]]],
    gift: ["A gift for you", "A friend got you the bakery’s box in Herding Cats: Croissant, Bun and Baguette come home in it, with the Croissant Hat.", "Gift code", [
      ["Open Herding Cats on the phone you play on, go to the Album, tap ", B("A friend’s code"), " and paste the code."],
      ["The code is made for your album only and opens the box once."]]]
  };
  var w = WORDS[kind];
  function set(id, text) { var el = document.getElementById(id); if (el && text) el.textContent = text; }
  set("kick", w[0]);
  set("lead", w[1]);
  var how = document.getElementById("how");
  if (how) {
    how.textContent = "";
    w[3].forEach(function (step, i) {
      if (!code && kind === "box" && i === 0) return;   // a box card shared without a cat: no visit to type
      var li = document.createElement("li");
      step.forEach(function (p) {
        if (typeof p === "string") li.appendChild(document.createTextNode(p));
        else { var b = document.createElement("b"); b.textContent = p.b; li.appendChild(b); }
      });
      how.appendChild(li);
    });
  }

  // the code, big, with «Copy code»
  var box = document.getElementById("code");
  var said = document.getElementById("copied");
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, no) {
      var t = document.createElement("textarea");
      t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select();
      var done = false;
      try { done = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(t);
      if (done) ok(); else no();
    });
  }
  if (code && box) {
    set("codeL", w[2]);
    set("codeV", code);
    box.hidden = false;
    // the code stays on one line (a code with a cat is up to 26 letters and dashes): smaller until it fits
    var v = document.getElementById("codeV");
    var fit = function () {
      v.style.fontSize = "";
      var size = parseFloat(getComputedStyle(v).fontSize);
      while (v.scrollWidth > v.clientWidth + 1 && size > 12) { size -= 1; v.style.fontSize = size + "px"; }
    };
    fit();
    window.addEventListener("resize", fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    var btn = document.getElementById("copy");
    var timer = 0;
    var label = btn.textContent;
    // the button says it copied (the screen reader hears the whole line); only a failed copy shows a line
    btn.addEventListener("click", function () {
      btn.style.minWidth = btn.offsetWidth + "px";
      copy(code).then(function () {
        btn.textContent = "Copied";
        said.className = "copied";
        said.textContent = "Copied. Paste it in Herding Cats.";
      }, function () {
        said.className = "copied show";
        said.textContent = "Couldn’t copy here: press and hold the code to copy it.";
      });
      clearTimeout(timer);
      timer = setTimeout(function () { btn.textContent = label; said.className = "copied"; said.textContent = ""; }, 4000);
    });
  }

  // the stores: the share's kind in their own campaign counts, the code in Google Play's install referrer
  var tag = { print: "card", ask: "card", thanks: "card", box: "card_box", gift: "card_box" }[kind] || "card";
  var apple = PT ? "https://apps.apple.com/app/apple-store/id" + APPLE_ID + "?pt=" + encodeURIComponent(PT) + "&ct=" + tag + "&mt=8" : STORE.ios;
  var play = "";
  if (STORE.android) {
    var ref = "utm_source=quantumglitch.eu&utm_medium=card&utm_campaign=" + tag + "&utm_content=" + kind + (code ? "&hc=" + code : "");
    play = STORE.android + (STORE.android.indexOf("?") < 0 ? "?" : "&") + "referrer=" + encodeURIComponent(ref);
  }
  var aIos = document.getElementById("toIos"), aPlay = document.getElementById("toPlay");
  if (aIos) aIos.href = apple;
  if (aPlay && play) { aPlay.href = play; aPlay.hidden = false; }
  var pillPlay = document.getElementById("on-android"), pillPc = document.getElementById("on-pc");
  if (play && pillPlay) pillPlay.hidden = true;
  if (STORE.pc && pillPc) pillPc.hidden = true;
  var plats = document.getElementById("plats");
  if (plats && (!pillPlay || pillPlay.hidden) && (!pillPc || pillPc.hidden)) plats.hidden = true;

  // a store button copies the code first, then opens the store
  [aIos, aPlay].forEach(function (a) {
    if (!a || !code) return;
    a.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { copy(code); return; }
      e.preventDefault();
      var to = a.href, gone = false;
      function go() { if (!gone) { gone = true; location.href = to; } }
      copy(code).then(go, go);
      setTimeout(go, 700);
    });
  });

  // what this visitor's device means for them
  var note = document.getElementById("note"), say = "";
  if (ios) say = code ? "The App Store button copies the code first, so you can paste it in the game." : "";
  else if (android && play) say = code ? "The code comes along with the install. The button copies it too, just in case." : "";
  else if (android) {
    say = "Herding Cats is coming to Google Play." + (code ? " Keep the code: it still works the day the game is out." : "");
    if (pillPlay) pillPlay.classList.add("you");
  } else if (pc) {
    say = code ? "On a computer? Open this page on your phone to get the game with the code." : "";
    if (pillPc && !pillPc.hidden) pillPc.classList.add("you");
  }
  if (note && say) { note.textContent = say; note.hidden = false; }
})();
