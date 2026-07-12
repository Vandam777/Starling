import { initMapSearch } from "./map-search.js";

initMapSearch({
  storageKey: "issuesMapProfile",
  mapId: "issuesMap",
  searchId: "communitySearch",
  searchResultsId: "searchResults",
  monitoringListId: "monitoringList",
  monitoringEmptyId: "monitoringEmpty",
  mapHintId: "mapHint",
  findCommunityId: "findCommunity",
  scopeRoot: ".issues-map-panel",
  monitoringHeading: "Monitoring:",
  monitoringEmptyText: 'No communities selected yet. Search above or use "Find my community."',
});
