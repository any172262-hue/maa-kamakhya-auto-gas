(function() {
  var base = '/maa-kamakhya-auto-gas/';
  var path = window.location.pathname || '';
  if (path.indexOf(base) === 0) {
    var segment = path.slice(base.length);
    if (segment.endsWith('/')) segment = segment.slice(0, -1);
    var safeSegment = segment.replace(/[^a-zA-Z0-9/_-]/g, '');
    if (safeSegment && safeSegment.indexOf('.') === -1) {
      window.location.replace(base + '#/' + safeSegment);
    }
  }
})();
