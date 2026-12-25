// Zotero 11 can have multiple library tabs, or only reader tabs, in one window.
type WindowPane = _ZoteroTypes.MainWindow["ZoteroPane"];
type View = { loaded?: boolean; itemsView?: WindowPane["itemsView"] };

export function selectedItems(win: _ZoteroTypes.MainWindow): Zotero.Item[] {
  const pane = win.ZoteroPane;
  return pane?.itemsView ? pane.getSelectedItems() : [];
}

export function refreshLibraryViews(): void {
  for (const win of Zotero.getMainWindows()) {
    if (win.closed) continue;
    const pane = win.ZoteroPane as WindowPane & { libraryViews?: View[] };
    if (!pane) continue;
    // Zotero 7–10 exposes a single itemsView directly on the pane.
    const views: View[] = pane.libraryViews ?? [pane];
    for (const view of views) {
      if (view.loaded === false || !view.itemsView) continue;
      void refreshTree(view.itemsView);
    }
  }
}

async function refreshTree(tree: _ZoteroTypes.ItemTree): Promise<void> {
  try {
    await tree.refreshAndMaintainSelection();
  } catch (error) {
    // A tab may close during refresh. Other views must still update.
    Zotero.debug("[CCF] Failed to refresh item tree: " + String(error));
  }
}
