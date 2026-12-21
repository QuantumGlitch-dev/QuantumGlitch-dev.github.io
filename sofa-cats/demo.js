/* Level 1 of Sofa Cats on the game page: three sofas, "aaaabb", "bbbb", "aa" (game/data/levels.json, c01_01),
   played by the game's rules (docs/levels/data-format.md, Board in game/src/world/board.gd):
   a tap on a sofa picks up its end group of one kind; a tap on another sofa seats as many of them as fit, if that
   sofa is empty or ends with their kind; six of a kind on one sofa snuggle up and float home.
   The page lays the cats out (--row, --seat in index.html); this script moves them and plays the art's frames
   (--f: the column of the cat's strip). A picked-up cat is raised with `translate`, a hop is a `transform`. */
(function () {
  "use strict";
  var board = document.getElementById("board");
  if (!board || !board.animate) return;
  var say = document.getElementById("say");
  var again = document.getElementById("again");
  var rows = Array.prototype.slice.call(board.querySelectorAll(".row"));
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SEATS = 6, ALL = 12, LIFT = .36;
  var F = { sit: 0, blink: 1, lifted: 2, leap: 3, land: 4, curl: 5, happy: 6, yawn: 7 };
  var NAME = { a: "ginger", b: "black" };
  var cats = Array.prototype.slice.call(board.querySelectorAll(".cat")).map(function (el) {
    return { el: el, b: el.firstElementChild, kind: el.classList.contains("a") ? "a" : "b",
             start: [+el.style.getPropertyValue("--row"), +el.style.getPropertyValue("--seat")] };
  });
  var sofas, picked, busy, home, timers = [];

  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function frame(cat, name) { cat.el.style.setProperty("--f", F[name]); }
  function place(cat) { cat.el.style.setProperty("--row", cat.row); cat.el.style.setProperty("--seat", cat.seat); }
  function pitch() { return board.getBoundingClientRect().width / 6.84; }

  function reset() {
    timers.forEach(clearTimeout);
    timers = [];
    sofas = [[], [], []];
    cats.forEach(function (cat) {
      cat.el.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
      cat.el.className = "cat " + cat.kind;
      cat.row = cat.start[0]; cat.seat = cat.start[1];
      cat.busy = cat.home = cat.acting = false;
      frame(cat, "sit");
      place(cat);
      sofas[cat.row][cat.seat] = cat;
    });
    picked = -1; busy = false; home = 0;
    again.hidden = true;
    rows.forEach(function (r) { r.classList.remove("sel"); });
    guide();
  }

  // the end group of a sofa: its last cat and the ones of its kind next to it
  function group(r) {
    var s = sofas[r], i = s.length - 1;
    if (i < 0) return [];
    while (i > 0 && s[i - 1].kind === s[s.length - 1].kind) i--;
    return s.slice(i);
  }
  // how many of r's end group can sit down on t (0: they can't)
  function fits(r, t) {
    var g = group(r), s = sofas[t];
    if (r === t || !g.length || (s.length && s[s.length - 1].kind !== g[0].kind)) return 0;
    return Math.min(g.length, SEATS - s.length);
  }
  // a move that sends six home, from the picked sofa if one is picked
  function best() {
    for (var r = 0; r < 3; r++) for (var t = 0; t < 3; t++)
      if ((picked < 0 || picked === r) && fits(r, t) && sofas[t].length + fits(r, t) === SEATS) return [r, t];
    return null;
  }

  function tell(text) { if (say.textContent !== text) say.textContent = text; }
  function describe() {
    rows.forEach(function (row, r) {
      var s = sofas[r], parts = [], i = 0, j;
      while (i < s.length) {
        for (j = i; j < s.length && s[j].kind === s[i].kind; j++);
        parts.push((j - i) + " " + NAME[s[i].kind]);
        i = j;
      }
      row.setAttribute("aria-label", ["Top", "Middle", "Bottom"][r] + " sofa: " +
        (parts.length ? parts.join(", then ") + (s.length < SEATS ? ", " + (SEATS - s.length) + " free" : ", full") : "empty") +
        (picked === r ? ". Picked up." : ""));
    });
  }
  function guide(text) {
    var hint = home < ALL && best();
    rows.forEach(function (row, r) { row.classList.toggle("hint", !!hint && hint[picked < 0 ? 0 : 1] === r); });
    describe();
    if (text) return tell(text);
    if (picked >= 0) {
      var k = NAME[group(picked)[0].kind];
      tell(hint ? "Now tap the sofa with the other " + k + " cats." : "Now tap a sofa with room: an empty one, or one that ends with " + k + " cats.");
    } else tell(home === 0 ? "Tap the top sofa: its two black cats hop up." : "Now the gingers: tap a sofa with gingers on it.");
  }

  function lift(r, up) {
    group(r).forEach(function (cat) {
      cat.el.classList.toggle("up", up);
      frame(cat, up ? "lifted" : "sit");
    });
    rows[r].classList.toggle("sel", up);
  }

  function squish(r, delay) {
    if (calm) return;
    rows[r].firstElementChild.animate([{ transform: "none" }, { transform: "scale(1.025,.94)", offset: .18 }, { transform: "none" }],
      { duration: 420, delay: Math.max(0, delay), easing: "ease-out" });
  }

  // one cat flies from where it is to (row, seat), starting after `delay`; returns when it lands
  function hop(cat, row, seat, delay) {
    var p = pitch(), time = calm ? 1 : 430;
    cat.busy = true;
    later(function () {
      var from = cat.el.getBoundingClientRect();
      var raised = cat.el.classList.contains("up") ? LIFT * p : 0;
      cat.row = row; cat.seat = seat;
      place(cat);
      cat.el.classList.remove("up");
      cat.el.classList.add("fly");
      frame(cat, "leap");
      var to = cat.el.getBoundingClientRect();
      cat.el.animate([{ transform: "translate(" + (from.left - to.left) + "px," + (from.top - to.top - raised) + "px)" }, { transform: "none" }],
        { duration: time, easing: "cubic-bezier(.4,0,.3,1)" });
      cat.b.animate([{ transform: "none" }, { transform: "translateY(" + (-.9 * p) + "px)" }, { transform: "none" }],
        { duration: time, easing: "ease-in-out" });
    }, delay);
    later(function () {
      cat.el.classList.remove("fly");
      frame(cat, cat.home ? "happy" : "land");
      if (!cat.home) later(function () { frame(cat, "sit"); cat.busy = false; }, calm ? 1 : 160);
    }, delay + time);
    return delay + time;
  }

  // six of a kind: they smile, then float up and away one after another
  function goHome(r, after) {
    var six = sofas[r];
    sofas[r] = [];
    home += SEATS;
    six.forEach(function (cat, i) {
      cat.home = cat.busy = true;
      later(function () { frame(cat, "happy"); }, after);
      later(function () {
        frame(cat, "leap");
        cat.el.classList.add("fly");
        cat.el.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(" + (-5 * pitch()) + "px) scale(.55)", opacity: 0 }],
          { duration: calm ? 1 : 900, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" })
          .onfinish = function () { cat.el.classList.add("gone"); };
      }, after + (calm ? 1 : 650 + i * 70));
    });
    return after + (calm ? 2 : 650 + 5 * 70 + 900);
  }

  function tap(t) {
    if (busy || home === ALL) return;
    if (picked < 0) {
      if (!sofas[t].length) return guide("That sofa is empty: tap one with cats on it.");
      picked = t;
      lift(t, true);
      return guide();
    }
    var r = picked, n = fits(r, t);
    if (t === r || !n) {
      var k = NAME[group(r)[0].kind];
      lift(r, false);
      picked = -1;
      if (t === r) return guide();
      if (!calm) group(r).forEach(function (cat) {
        cat.b.animate([{ transform: "none" }, { transform: "translateX(-4px)" }, { transform: "translateX(4px)" }, { transform: "none" }], { duration: 260 });
      });
      return guide(sofas[t].length < SEATS ? "The " + k + " cats sit only next to their own kind, or on an empty sofa." : "That sofa is full. Pick one with room.");
    }
    var g = group(r), go = g.slice(g.length - n), end = 0;
    rows[r].classList.remove("sel");
    picked = -1;
    busy = true;
    g.slice(0, g.length - n).forEach(function (cat) { cat.el.classList.remove("up"); frame(cat, "sit"); });
    sofas[r].length -= n;
    go.forEach(function (cat, i) {
      var seat = sofas[t].length;
      sofas[t].push(cat);
      end = hop(cat, t, seat, i * (calm ? 0 : 70));
    });
    squish(t, end - 40);
    var six = sofas[t].length === SEATS && sofas[t].every(function (c) { return c.kind === sofas[t][0].kind; });
    if (six) end = goHome(t, end);
    rows.forEach(function (row) { row.classList.remove("hint"); });
    later(function () {
      busy = false;
      if (home === ALL) {
        guide("All home! That was level 1 of 1,000.");
        again.hidden = false;
      } else guide(six ? "Six of a kind snuggle up and float home. Now the gingers!" : null);
    }, end + 60);
  }

  // the cats live a little: they blink, and now and then one yawns or smiles
  function idle() {
    if (!document.hidden) {
      var free = [];
      sofas.forEach(function (s) { s.forEach(function (c) { if (!c.busy && !c.acting && !c.el.classList.contains("up")) free.push(c); }); });
      var cat = free[Math.floor(Math.random() * free.length)];
      if (cat) {
        var roll = Math.random(), name = roll < .7 ? "blink" : roll < .88 ? "yawn" : "happy";
        cat.acting = true;
        frame(cat, name);
        setTimeout(function () {
          cat.acting = false;
          if (!cat.busy && !cat.el.classList.contains("up")) frame(cat, "sit");
        }, name === "blink" ? 140 : name === "yawn" ? 1100 : 800);
      }
    }
    setTimeout(idle, 900 + Math.random() * 1400);
  }

  rows.forEach(function (row, r) { row.addEventListener("click", function () { tap(r); }); });
  again.addEventListener("click", function () { reset(); rows[0].focus(); });
  reset();
  if (!calm) setTimeout(idle, 1500);
})();
