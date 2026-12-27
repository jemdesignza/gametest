/* Jude se Plaas – moeilikheid pas vanself aan (soos die ander JEM Play-speletjies).
   - 4 skoon rondtes in 'n ry (hoogstens 1 fout)  → een vlak moeiliker
   - 'n rondte met 3 of meer foute                 → een vlak makliker
   Elke afdeling hou sy eie vlak (1–5); die portaal bewaar dit per kind. */
(function () {
  const JP = window.JP = window.JP || {};
  const MAX = 5;
  JP.adapt = (game) => {
    const st = JP.state;
    st.lv = st.lv || {};
    const s = st.lv[game] = st.lv[game] || { level: 1, streak: 0 };
    return {
      get level() { return s.level; },
      record(mistakes) {
        let up = false, down = false;
        if (mistakes <= 1) { s.streak++; if (s.streak >= 4) { s.streak = 0; if (s.level < MAX) { s.level++; up = true; } } }
        else if (mistakes >= 3) { s.streak = 0; if (s.level > 1) { s.level--; down = true; } }
        else s.streak = 0;
        JP.save();
        return { up, down, level: s.level };
      }
    };
  };
  // vir toetsers: ?vlak=3 begin elke afdeling op vlak 3
  const q = /[?&](?:vlak|level)=(\d)/.exec(location.search);
  JP.forceLevel = q ? Math.max(1, Math.min(MAX, +q[1])) : 0;
})();
