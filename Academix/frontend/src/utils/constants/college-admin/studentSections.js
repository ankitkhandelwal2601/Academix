export const STUDENT_SECTION_OPTIONS = [
  { label: "B.Tech III-A", value: "btech-3a" },
  { label: "B.Tech III-B", value: "btech-3b" },
  { label: "BCA II-A", value: "bca-2a" },
  { label: "BCA II-B", value: "bca-2b" },
  { label: "MCA I-A", value: "mca-1a" },
  { label: "MCA II-A", value: "mca-2a" },
  { label: "MCA III-A", value: "mca-3a" },
  { label: "MCA III-B", value: "mca-3b" },
  { label: "B.Sc. I-A", value: "bsc-1a" },
  { label: "MBA I-A", value: "mba-1a" },
];

/** Section values use `{programme}-{section}` (e.g. mca-3a). */
const PROGRAMME_SECTION_PREFIXES = {
  be: ["btech", "be"],
};

const sectionProgrammePrefix = (sectionValue) =>
  String(sectionValue ?? "")
    .trim()
    .toLowerCase()
    .split("-")[0] ?? "";

export const getProgrammeSectionPrefixes = (programme) => {
  const key = String(programme ?? "")
    .trim()
    .toLowerCase();
  if (!key) {
    return [];
  }
  return PROGRAMME_SECTION_PREFIXES[key] ?? [key];
};

export const sectionMatchesProgramme = (sectionValue, programme) => {
  if (!sectionValue || !programme) {
    return false;
  }
  const prefixes = getProgrammeSectionPrefixes(programme);
  return prefixes.includes(sectionProgrammePrefix(sectionValue));
};

export const getStudentSectionsForProgramme = (programme) => {
  const prefixes = getProgrammeSectionPrefixes(programme);
  if (!prefixes.length) {
    return [];
  }
  return STUDENT_SECTION_OPTIONS.filter((option) =>
    prefixes.includes(sectionProgrammePrefix(option.value)),
  );
};