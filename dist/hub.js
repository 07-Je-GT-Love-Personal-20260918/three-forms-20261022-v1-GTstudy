(() => {
  // Shared links from the previous homepage keep their section anchors.
  const followLegacyAnchor = () => {
    if (location.hash && !document.getElementById(location.hash.slice(1))) {
      location.replace('study.html' + location.search + location.hash);
    }
  };
  addEventListener('hashchange', followLegacyAnchor);
  followLegacyAnchor();
})();
