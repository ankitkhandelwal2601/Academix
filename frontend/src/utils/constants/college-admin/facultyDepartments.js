export const FACULTY_DEPARTMENT_GROUPS = [
  {
    group: "Engineering and Technology",
    options: [
      { label: "Computer Science and Engineering", value: "eng-cse" },
      { label: "Information Technology", value: "eng-it" },
      { label: "Electronics and Communication Engineering", value: "eng-ece" },
      { label: "Electrical and Electronics Engineering", value: "eng-eee" },
      { label: "Mechanical Engineering", value: "eng-me" },
      { label: "Civil Engineering", value: "eng-ce" },
      { label: "Chemical Engineering", value: "eng-chemical" },
      { label: "Biotechnology", value: "eng-biotech" },
      { label: "Food Technology", value: "eng-food-tech" },
      { label: "Textile Engineering", value: "eng-textile" },
      { label: "Fashion Technology", value: "eng-fashion-tech" },
      { label: "Jewellery Design and Technology", value: "eng-jewellery" },
      { label: "Fashion Design and Technology", value: "eng-fashion-design" },
    ],
  },
  {
    group: "Science",
    options: [
      { label: "BioTechnology", value: "sci-biotech" },
      { label: "Biochemistry", value: "sci-biochemistry" },
      { label: "Biology", value: "sci-biology" },
      { label: "Chemistry", value: "sci-chemistry" },
      { label: "Physics", value: "sci-physics" },
      { label: "Mathematics", value: "sci-mathematics" },
      { label: "Statistics", value: "sci-statistics" },
      { label: "Economics", value: "sci-economics" },
      { label: "Political Science", value: "sci-political-science" },
    ],
  },
  {
    group: "Business and Management",
    options: [
      { label: "Business Administration", value: "biz-ba" },
      { label: "Marketing", value: "biz-marketing" },
      { label: "Finance", value: "biz-finance" },
      { label: "Accounting", value: "biz-accounting" },
      { label: "Human Resources", value: "biz-hr" },
      { label: "International Business", value: "biz-ib" },
      { label: "Logistics and Supply Chain Management", value: "biz-lscm" },
    ],
  },
  {
    group: "Law",
    options: [
      { label: "Law", value: "law-general" },
      { label: "Criminal Law", value: "law-criminal" },
      { label: "Civil Law", value: "law-civil" },
      { label: "Constitutional Law", value: "law-constitutional" },
      { label: "International Law", value: "law-international" },
      { label: "Tax Law", value: "law-tax" },
    ],
  },
  {
    group: "Education",
    options: [
      { label: "Education", value: "edu-general" },
      { label: "Teaching", value: "edu-teaching" },
      { label: "Learning and Development", value: "edu-ld" },
      { label: "Curriculum Development", value: "edu-cd" },
      { label: "Educational Technology", value: "edu-et" },
      { label: "Educational Psychology", value: "edu-ep" },
    ],
  },
  {
    group: "Arts and Humanities",
    options: [
      { label: "English", value: "arts-english" },
      { label: "Hindi", value: "arts-hindi" },
      { label: "History", value: "arts-history" },
      { label: "Political Science", value: "arts-political-science" },
      { label: "Economics", value: "arts-economics" },
      { label: "Philosophy", value: "arts-philosophy" },
    ],
  },
  {
    group: "Social Sciences",
    options: [
      { label: "Sociology", value: "ss-sociology" },
      { label: "Psychology", value: "ss-psychology" },
      { label: "Anthropology", value: "ss-anthropology" },
      { label: "Economics", value: "ss-economics" },
      { label: "Political Science", value: "ss-political-science" },
      { label: "Philosophy", value: "ss-philosophy" },
    ],
  },
  {
    group: "Health and Wellness",
    options: [
      { label: "Medicine", value: "health-medicine" },
      { label: "Nursing", value: "health-nursing" },
      { label: "Pharmacy", value: "health-pharmacy" },
      { label: "Physiotherapy", value: "health-physiotherapy" },
      { label: "Nutrition and Dietetics", value: "health-nd" },
      { label: "Public Health", value: "health-ph" },
    ],
  },
];

export const FACULTY_DEPARTMENT_OPTIONS = FACULTY_DEPARTMENT_GROUPS.flatMap(
  ({ options }) => options,
);