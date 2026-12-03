// SIL-Berechnung nach EN 61508-2 (Route 1H, Tabellen 2/3) und den vereinfachten PFD-Formeln (Low Demand).
(function (root) {
  // HFT je Architektur (MooN: HFT = N - M)
  const HFT = { "1oo1": 0, "1oo2": 1, "1oo3": 2, "2oo2": 0, "2oo3": 1 };

  // Zeilen: SFF <60 | 60-<90 | 90-<99 | >=99 ; Spalten: HFT 0,1,2 ; 0 = nicht erlaubt
  const ARCH = {
    A: [[1, 2, 3], [2, 3, 4], [3, 4, 4], [3, 4, 4]],
    B: [[0, 1, 2], [1, 2, 3], [2, 3, 4], [3, 4, 4]],
  };

  function sffRow(sff) {
    return sff < 60 ? 0 : sff < 90 ? 1 : sff < 99 ? 2 : 3;
  }

  // max. erreichbarer SIL aus Architektur (0 = nicht erlaubt)
  function archSil(type, sff, arch) {
    return ARCH[type][sffRow(sff)][HFT[arch]];
  }

  // Formeln (9)-(12); p = PFD eines Kanals (1oo1), b = Beta-Faktor
  function pfdArch(arch, p, b) {
    switch (arch) {
      case "1oo1": return p;
      case "1oo2": return (4 / 3) * p * p + b * p;
      case "1oo3": return 2 * p ** 3 + 0.5 * b * p;
      case "2oo2": return 2 * p;
      case "2oo3": return 4 * p * p + 1.5 * b * p;
    }
    throw new Error("Unbekannte Architektur: " + arch);
  }

  // SIL aus PFDavg (Low Demand); 0 = kein SIL erreicht
  function pfdSil(pfd) {
    return pfd < 1e-4 ? 4 : pfd < 1e-3 ? 3 : pfd < 1e-2 ? 2 : pfd < 1e-1 ? 1 : 0;
  }

  // Mindest-HFT nach EN 61511-1:2016, 11.4.5 (Tabelle 6) für den Ziel-SIL
  function minHft61511(sil) {
    return sil >= 4 ? 2 : sil === 3 ? 1 : 0;
  }

  // subsystems: [{name, type:'A'|'B', sff:%, arch, pfd1:PFD 1oo1}], Kreis = Reihenschaltung
  function evaluate(subsystems, beta) {
    const subs = subsystems.map((s) => {
      const pfd = pfdArch(s.arch, s.pfd1, beta);
      return { ...s, hft: HFT[s.arch], pfd, silPfd: pfdSil(pfd), silArch: archSil(s.type, s.sff, s.arch) };
    });
    const pfd = subs.reduce((a, s) => a + s.pfd, 0);
    const silPfd = pfdSil(pfd);
    const silArch = Math.min(...subs.map((s) => s.silArch));
    return { subs, pfd, silPfd, silArch, sil: Math.min(silPfd, silArch) };
  }

  const api = { HFT, archSil, pfdArch, pfdSil, minHft61511, evaluate };
  if (typeof module !== "undefined") module.exports = api;
  else root.SIL = api;
})(this);
