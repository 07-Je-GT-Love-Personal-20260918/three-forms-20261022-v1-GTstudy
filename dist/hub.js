(() => {
  // Shared links from the previous homepage keep their section anchors.
  if (location.hash && location.hash !== '#home' && location.hash !== '#pageEnd' &&
      location.hash !== '#reading-paths') {
    location.replace('study.html' + location.search + location.hash);
  }
})();
