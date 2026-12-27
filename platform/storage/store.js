/* Lokale opslag (IndexedDB) en automatisch bewaren. */
(function (root) {
  "use strict";
  class ConflictError extends Error {}
  const P = () => root.GikProject;

  function idbStore(name = "games-in-de-klas") {
    let db = null;
    const open = () => new Promise((ok, no) => {
      if (db) return ok(db);
      const r = indexedDB.open(name, 1);
      r.onupgradeneeded = () => r.result.createObjectStore("projects", { keyPath: "projectId" });
      r.onsuccess = () => { db = r.result; db.onversionchange = () => { db.close(); db = null; }; db.onclose = () => { db = null; }; ok(db); };
      r.onerror = () => no(r.error); r.onblocked = () => no(new Error("blocked"));
    });
    const run = async (mode, work) => { const base = await open(); return new Promise((ok, no) => {
      let result, reason; const tx = base.transaction("projects", mode, { durability: "strict" });
      tx.oncomplete = () => ok(result); tx.onabort = tx.onerror = () => no(reason || tx.error || new Error("afgebroken"));
      work(tx.objectStore("projects"), v => { result = v; }, e => { reason = e; tx.abort(); });
    }); };
    return {
      list: () => run("readonly", (s, done) => { const r = s.getAll(); r.onsuccess = () => done(r.result.map(({ projectId, title, updatedAt, revision, exportedRevision, workspace, exercise }) => ({ projectId, title, updatedAt, revision, exportedRevision, workspace, exercise })).sort((a, b) => b.updatedAt - a.updatedAt)); }),
      get: id => run("readonly", (s, done) => { const r = s.get(id); r.onsuccess = () => done(r.result || null); }),
      // Lezen en schrijven in één transactie: een ander venster kan er niet tussen komen.
      put: (project, expected) => run("readwrite", (s, done, abort) => { const r = s.get(project.projectId); r.onsuccess = () => { if (r.result && r.result.revision !== expected) return abort(new ConflictError()); try { s.put(project); } catch (e) { abort(e); } }; }),
      remove: id => run("readwrite", s => { s.delete(id); })
    };
  }

  const copyTitle = t => { const base = t.trim() || "Naamloze game"; return base.slice(0, 72) + " (kopie)"; };
  function asCopy(project) { const p = structuredClone(project); return Object.assign(p, { projectId: P().newId(), revision: 0, title: copyTitle(p.title), exports: [], exportedRevision: null }); }

  /* Bewaart wijzigingen na een korte pauze. `edits` telt wijzigingen; enkel een schrijfbeurt die de laatste
     wijziging bevat, geeft de status "saved". Een trage schrijfbeurt kan nieuwer werk dus nooit als bewaard tonen. */
  function session(store, project, { onStatus = () => {}, delay = 400, now = Date.now, stored = false } = {}) {
    let edits = stored ? 0 : 1, saved = 0, timer = null, busy = null, closed = false, state = { name: stored ? "saved" : "pending", at: stored ? project.updatedAt : null };
    const set = (name, extra = {}) => { state = { name, at: state.at, ...extra }; if (!closed) onStatus(self.status()); };
    async function write() {
      while (saved < edits) {
        const mark = edits, base = project.revision, record = structuredClone(project);
        record.revision = base + 1; record.updatedAt = now();
        set("saving");
        try { await store.put(record, base); }
        catch (error) {
          if (error instanceof ConflictError) { Object.assign(project, (({ projectId, revision, title, exports, exportedRevision }) => ({ projectId, revision, title, exports, exportedRevision }))(asCopy(project))); self.copied = true; edits++; continue; }
          set("failed", { error: String(error?.name || error) }); return false;
        }
        project.revision = record.revision; project.updatedAt = record.updatedAt; saved = mark; state.at = record.updatedAt;
        if (saved < edits) set("pending");
      }
      set("saved"); return true;
    }
    const self = {
      project, copied: false,
      status: () => ({ ...state, unsaved: saved < edits, downloaded: project.exportedRevision !== null, newer: project.exportedRevision !== null && (saved < edits || project.revision !== project.exportedRevision), copied: self.copied }),
      edit(change) { change(project); edits++; if (!busy) set("pending"); else onStatus(self.status()); clearTimeout(timer); timer = setTimeout(() => self.flush(), delay); },
      flush() { clearTimeout(timer); if (!busy) busy = write().finally(() => { busy = null; }); return busy; },
      // Het bestand krijgt een eigen stempel. Daarmee herkent een ander toestel later dat dit bestand nieuwer is.
      async download() {
        await self.flush();
        project.exports = [...project.exports, P().newId()].slice(-50); edits++;
        const target = project.revision + 1; project.exportedRevision = target;
        const file = structuredClone(project); file.revision = target; file.updatedAt = now();
        const bytes = root.GikFile.pack(file); await self.flush(); return { bytes, name: root.GikFile.filename(project) };
      },
      close() { closed = true; clearTimeout(timer); }
    };
    return self;
  }

  /* Zet een ingelezen project klaar zonder lokaal werk te overschrijven.
     updated: het bestand bouwt verder op de laatste download en hier veranderde sindsdien niets. */
  async function adopt(store, incoming) {
    const local = await store.get(incoming.projectId);
    if (!local) { const project = structuredClone(incoming); await store.put(project, 0); return { action: "new", project }; }
    if (P().content(local) === P().content(incoming)) return { action: "same", project: local };
    const untouched = local.exportedRevision !== null && local.revision === local.exportedRevision;
    if (untouched && incoming.exports.length > local.exports.length && incoming.exports.includes(local.exports.at(-1))) {
      const project = structuredClone(incoming); project.revision = Math.max(local.revision, incoming.revision) + 1; project.exportedRevision = project.revision;
      await store.put(project, local.revision); return { action: "updated", project };
    }
    const project = asCopy(incoming); project.revision = 1; await store.put(project, 0); return { action: "copy", project };
  }
  root.GikStore = { idbStore, session, adopt, ConflictError };
})(globalThis);
