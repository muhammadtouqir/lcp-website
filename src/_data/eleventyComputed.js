export default {
  // The address used for canonical links and structured data is always the live one.
  canonical: (data) => (data.page.url ? data.site.origin + data.page.url : ''),
};
