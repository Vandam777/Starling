import { initMapSearch } from "./map-search.js";

initMapSearch({
  storageKey: "joinArbitrationMapProfile",
  mapId: "joinArbitrationMap",
  searchId: "joinArbitrationSearch",
  searchResultsId: "joinArbitrationSearchResults",
  monitoringListId: "joinArbitrationMonitoringList",
  monitoringEmptyId: "joinArbitrationMonitoringEmpty",
  mapHintId: "joinArbitrationMapHint",
  findCommunityId: "joinArbitrationFindCommunity",
  scopeRoot: ".join-arbitration-map-panel",
  monitoringHeading: "Searching in:",
  monitoringEmptyText: 'No areas selected yet. Search above or use "Find my community."',
});
