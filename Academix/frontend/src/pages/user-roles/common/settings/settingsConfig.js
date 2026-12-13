export const ROLE_SETTINGS_META = {
  super_admin: {
    roleLabel: "Super Admin",
    subtitle:
      "Configure platform-wide governance, onboarding policies, security, and your admin account.",
    roleSectionTitle: "Platform configuration",
    roleSectionSubtitle:
      "Control global onboarding, risk analytics engine, and compliance defaults across all colleges.",
    notifications: [
      {
        key: "newCollegeRequests",
        label: "New college onboarding requests",
        description: "Receive alerts when a new institution requests platform access.",
      },
      {
        key: "systemHealthAlerts",
        label: "System health & anomaly alerts",
        description: "Get notified about API latency spikes or background job failures.",
      },
      {
        key: "weeklyPlatformDigest",
        label: "Weekly platform summary",
        description: "Receive a Monday digest of active colleges, users, and risk trends.",
      },
    ],
    preferences: [
      {
        key: "onboardingPolicy",
        type: "select",
        label: "College onboarding policy",
        description: "Choose how new institution registrations are approved.",
        options: [
          { value: "manual", label: "Manual Super Admin review" },
          { value: "domain_verified", label: "Auto-approve verified .edu domains" },
        ],
      },
      {
        key: "auditRetention",
        type: "select",
        label: "Audit log retention",
        description: "Duration to retain administrative activity logs.",
        options: [
          { value: "30d", label: "30 days" },
          { value: "90d", label: "90 days" },
          { value: "180d", label: "180 days" },
          { value: "365d", label: "1 year" },
        ],
      },
      {
        key: "globalRiskEngine",
        type: "switch",
        label: "Enable global AI risk prediction engine",
        description: "Allow colleges to run automated student risk scoring models.",
      },
      {
        key: "maintenanceBanner",
        type: "switch",
        label: "Show scheduled maintenance banner",
        description: "Display an informational notice across all user dashboards.",
      },
    ],
    defaults: {
      notifications: {
        newCollegeRequests: true,
        systemHealthAlerts: true,
        weeklyPlatformDigest: true,
      },
      preferences: {
        onboardingPolicy: "manual",
        auditRetention: "90d",
        globalRiskEngine: true,
        maintenanceBanner: false,
      },
    },
  },
  college_admin: {
    roleLabel: "College Admin",
    subtitle:
      "Manage institution preferences, approval workflows, risk notifications, and your account.",
    roleSectionTitle: "Institution preferences",
    roleSectionSubtitle:
      "Configure signup approvals, academic term structure, and risk visibility for your college.",
    notifications: [
      {
        key: "pendingSignups",
        label: "Pending faculty & student signups",
        description: "Get notified when new users await college approval.",
      },
      {
        key: "highRiskEscalations",
        label: "High-risk student escalations",
        description: "Alert when a student crosses the high-risk prediction threshold.",
      },
      {
        key: "weeklyCollegeReport",
        label: "Weekly institution report",
        description: "Summary of enrollment, faculty activity, and academic metrics.",
      },
    ],
    preferences: [
      {
        key: "signupApprovalMode",
        type: "select",
        label: "Signup approval workflow",
        description: "Define who can approve incoming student registration requests.",
        options: [
          { value: "admin_only", label: "College Admin only" },
          { value: "faculty_and_admin", label: "Faculty & College Admin" },
        ],
      },
      {
        key: "academicTerm",
        type: "select",
        label: "Academic term structure",
        description: "Default grading cycle used across reports and marks entry.",
        options: [
          { value: "semester", label: "Semester system" },
          { value: "trimester", label: "Trimester system" },
          { value: "annual", label: "Annual system" },
        ],
      },
      {
        key: "autoNotifyFaculty",
        type: "switch",
        label: "Auto-notify faculty on high-risk flags",
        description: "Send automatic alerts to assigned faculty when risk scores spike.",
      },
      {
        key: "studentRiskVisibility",
        type: "switch",
        label: "Allow students to view risk breakdown",
        description: "Show contributing factors and AI guidance in student profiles.",
      },
    ],
    defaults: {
      notifications: {
        pendingSignups: true,
        highRiskEscalations: true,
        weeklyCollegeReport: true,
      },
      preferences: {
        signupApprovalMode: "faculty_and_admin",
        academicTerm: "semester",
        autoNotifyFaculty: true,
        studentRiskVisibility: true,
      },
    },
  },
  faculty: {
    roleLabel: "Faculty",
    subtitle:
      "Customize your teaching workflow, marks entry defaults, student risk alerts, and account.",
    roleSectionTitle: "Teaching & assessment preferences",
    roleSectionSubtitle:
      "Tailor attendance thresholds, marks entry behavior, and student monitoring tools.",
    notifications: [
      {
        key: "studentSignupRequests",
        label: "Student signup requests",
        description: "Notify when students in your department request account approval.",
      },
      {
        key: "atRiskAlerts",
        label: "At-risk student alerts",
        description: "Receive alerts when a student's risk level moves to Medium or High.",
      },
      {
        key: "marksReminder",
        label: "Assessment & marks reminders",
        description: "Remind before internal assessment submission deadlines.",
      },
    ],
    preferences: [
      {
        key: "marksEntryMode",
        type: "select",
        label: "Default marks entry mode",
        description: "Preferred layout when recording student assessment scores.",
        options: [
          { value: "drawer", label: "Quick side drawer" },
          { value: "table", label: "Inline table view" },
        ],
      },
      {
        key: "attendanceThreshold",
        type: "select",
        label: "Low attendance warning threshold",
        description: "Flag students automatically when attendance drops below this percentage.",
        options: [
          { value: "65", label: "Below 65%" },
          { value: "75", label: "Below 75%" },
          { value: "80", label: "Below 80%" },
        ],
      },
      {
        key: "weeklyRiskDigest",
        type: "switch",
        label: "Weekly at-risk student digest",
        description: "Get a consolidated list of students needing intervention each week.",
      },
      {
        key: "autoShareRecommendations",
        type: "switch",
        label: "Auto-share AI study plans",
        description: "Automatically surface generated learning plans to flagged students.",
      },
    ],
    defaults: {
      notifications: {
        studentSignupRequests: true,
        atRiskAlerts: true,
        marksReminder: false,
      },
      preferences: {
        marksEntryMode: "drawer",
        attendanceThreshold: "75",
        weeklyRiskDigest: true,
        autoShareRecommendations: true,
      },
    },
  },
  student: {
    roleLabel: "Student",
    subtitle:
      "Personalize your learning goals, study reminders, dashboard insights, and account details.",
    roleSectionTitle: "Learning & study preferences",
    roleSectionSubtitle:
      "Set your daily study targets and control how AI recommendations appear on your dashboard.",
    notifications: [
      {
        key: "studyReminders",
        label: "Daily study plan reminders",
        description: "Get gentle nudges to stay on track with your learning path.",
      },
      {
        key: "marksPublished",
        label: "Marks & assessment updates",
        description: "Notify as soon as faculty publish new internal or exam scores.",
      },
      {
        key: "weeklyProgress",
        label: "Weekly progress summary",
        description: "Receive a recap of completed topics and weak-area improvements.",
      },
    ],
    preferences: [
      {
        key: "dailyStudyGoal",
        type: "select",
        label: "Daily study goal",
        description: "Target study duration used to pace your AI learning plan.",
        options: [
          { value: "1h", label: "1 hour / day" },
          { value: "2h", label: "2 hours / day" },
          { value: "3h", label: "3 hours / day" },
          { value: "4h", label: "4+ hours / day" },
        ],
      },
      {
        key: "preferredStudyTime",
        type: "select",
        label: "Preferred study time",
        description: "Best window for scheduling your study reminders.",
        options: [
          { value: "morning", label: "Morning (6 AM – 11 AM)" },
          { value: "afternoon", label: "Afternoon (12 PM – 5 PM)" },
          { value: "evening", label: "Evening (5 PM – 9 PM)" },
          { value: "night", label: "Night (9 PM – 12 AM)" },
        ],
      },
      {
        key: "aiRecommendations",
        type: "switch",
        label: "AI learning recommendations",
        description: "Generate personalized study tasks based on your academic performance.",
      },
      {
        key: "showRiskInsights",
        type: "switch",
        label: "Show risk insights on overview",
        description: "Display your current academic risk tier and key factors on your home screen.",
      },
    ],
    defaults: {
      notifications: {
        studyReminders: true,
        marksPublished: true,
        weeklyProgress: true,
      },
      preferences: {
        dailyStudyGoal: "2h",
        preferredStudyTime: "evening",
        aiRecommendations: true,
        showRiskInsights: true,
      },
    },
  },
};

export const getRoleSettingsConfig = (role) =>
  ROLE_SETTINGS_META[role] ?? ROLE_SETTINGS_META.student;

export const getSettingsStorageKey = (user) => {
  const role = user?.role ?? "guest";
  const identifier = user?.id ?? user?.email ?? "default";
  return `academix_settings_${role}_${identifier}`;
};
