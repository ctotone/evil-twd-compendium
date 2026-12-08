const pendingImports = new Map();

export async function openWorldRollTable(packId, tableId) {
  if (!game.user.isGM) return;

  const sourceUuid = `Compendium.${packId}.RollTable.${tableId}`;
  const legacyUuid = `Compendium.${packId}.${tableId}`;
  let table = game.tables.find(candidate => {
    const source = candidate._stats?.compendiumSource ?? candidate.getFlag("core", "sourceId");
    return source === sourceUuid || source === legacyUuid;
  });

  if (!table) {
    let pending = pendingImports.get(sourceUuid);
    if (!pending) {
      const pack = game.packs.get(packId);
      if (!pack) throw new Error(`Compendium introuvable : ${packId}`);
      pending = game.tables.importFromCompendium(pack, tableId, {}, { renderSheet: false })
        .finally(() => pendingImports.delete(sourceUuid));
      pendingImports.set(sourceUuid, pending);
    }
    table = await pending;
  }

  if (!table?.sheet) throw new Error(`Table du monde introuvable : ${tableId}`);
  if (game.user.isGM) await table.sheet.render({ force: true });
}
