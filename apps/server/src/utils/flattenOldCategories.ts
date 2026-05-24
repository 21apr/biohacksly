export const flattenOldCategories = (obj: any, prefix = "") => {
  let results: any[] = [];

  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const currentSlug = prefix ? `${prefix}.${key}` : key;

      if (typeof obj[key] === "object" && obj[key] !== null && !("value" in obj[key])) {
        results = results.concat(flattenOldCategories(obj[key], currentSlug));
      } else {
        const hasNote = obj[key] && typeof obj[key] === "object" && "value" in obj[key];

        results.push({
          slug: currentSlug,
          value: hasNote ? obj[key].value : obj[key],
          note: hasNote ? obj[key].note || "" : "",
        });
      }
    }
  }
  return results;
};
