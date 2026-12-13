import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, Avatar, Box, Divider, Grid, Stack } from "@mui/material";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";

import {
  ReusableButton,
  ReusableChip,
  ReusableDropdown,
  ReusableSwitch,
  ReusableTextField,
  ReusableTypography,
} from "@components";
import useAuth from "@/hooks/useAuth";
import {
  DashboardSectionCard,
  DashboardWelcomeBanner,
} from "@/pages/user-roles/common/dashboard/DashboardWidgets";
import {
  getRoleSettingsConfig,
  getSettingsStorageKey,
} from "./settingsConfig";

const getInitials = (name) => {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
};

const readSavedSettings = (storageKey, defaults) => {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      phone: parsed.phone ?? "",
      department: parsed.department ?? "",
      notifications: {
        ...defaults.notifications,
        ...(parsed.notifications ?? {}),
      },
      preferences: {
        ...defaults.preferences,
        ...(parsed.preferences ?? {}),
      },
    };
  } catch {
    return {
      phone: "",
      department: "",
      notifications: { ...defaults.notifications },
      preferences: { ...defaults.preferences },
    };
  }
};

const SettingToggleRow = ({ label, description, checked, onChange }) => (
  <Stack
    direction="row"
    alignItems="center"
    justifyContent="space-between"
    spacing={2}
    sx={{
      p: 1.5,
      borderRadius: "var(--radius-xl)",
      bgcolor: "var(--palette-primary-blue-5)",
      border: "1px solid var(--palette-primary-blue-20)",
    }}
  >
    <Stack spacing={0.25} sx={{ minWidth: 0, flex: 1 }}>
      <ReusableTypography
        variant="body"
        fontWeight="semibold"
        color="secondaryDark"
      >
        {label}
      </ReusableTypography>
      <ReusableTypography variant="caption" color="tertiaryBlue">
        {description}
      </ReusableTypography>
    </Stack>
    <ReusableSwitch checked={Boolean(checked)} onChange={onChange} />
  </Stack>
);

const Settings = () => {
  const navigate = useNavigate();
  const { user, setUser, logout } = useAuth();

  const role = user?.role ?? "student";
  const config = useMemo(() => getRoleSettingsConfig(role), [role]);
  const storageKey = useMemo(() => getSettingsStorageKey(user), [user]);

  const [fullName, setFullName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState(user?.department ?? "");
  const [notifications, setNotifications] = useState(
    config.defaults.notifications,
  );
  const [preferences, setPreferences] = useState(config.defaults.preferences);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [feedback, setFeedback] = useState(null);
  const [passwordFeedback, setPasswordFeedback] = useState(null);

  useEffect(() => {
    const saved = readSavedSettings(storageKey, config.defaults);
    setFullName(user?.name ?? "");
    setPhone(saved.phone ?? "");
    setDepartment(saved.department || user?.department || "");
    setNotifications(saved.notifications);
    setPreferences(saved.preferences);
  }, [storageKey, config, user?.name, user?.department]);

  const persistAllSettings = (nextState) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(nextState));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleSaveProfileAndPreferences = () => {
    const trimmedName = fullName.trim();
    if (!trimmedName) {
      setFeedback({
        severity: "error",
        message: "Display name cannot be empty.",
      });
      return;
    }

    if (user) {
      setUser({
        ...user,
        name: trimmedName,
        ...(department.trim() ? { department: department.trim() } : {}),
      });
    }

    persistAllSettings({
      phone: phone.trim(),
      department: department.trim(),
      notifications,
      preferences,
    });

    setFeedback({
      severity: "success",
      message: "Your settings and preferences have been saved.",
    });
  };

  const handleNotificationToggle = (key) => (event) => {
    const nextNotifications = {
      ...notifications,
      [key]: event.target.checked,
    };
    setNotifications(nextNotifications);
    persistAllSettings({
      phone: phone.trim(),
      department: department.trim(),
      notifications: nextNotifications,
      preferences,
    });
  };

  const handlePreferenceChange = (key, value) => {
    const nextPreferences = {
      ...preferences,
      [key]: value,
    };
    setPreferences(nextPreferences);
    persistAllSettings({
      phone: phone.trim(),
      department: department.trim(),
      notifications,
      preferences: nextPreferences,
    });
  };

  const handlePasswordSubmit = (event) => {
    event.preventDefault();
    const { currentPassword, newPassword, confirmPassword } = passwordForm;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordFeedback({
        severity: "error",
        message: "Please fill in all password fields.",
      });
      return;
    }

    if (newPassword.length < 8) {
      setPasswordFeedback({
        severity: "error",
        message: "New password must be at least 8 characters long.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordFeedback({
        severity: "error",
        message: "New password and confirmation do not match.",
      });
      return;
    }

    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setPasswordFeedback({
      severity: "success",
      message: "Password updated successfully.",
    });
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const collegeCode =
    user?.collegeCode ?? user?.college_code ?? user?.college?.code ?? null;
  const rollNo = user?.rollNo ?? user?.roll_no ?? null;

  return (
    <Stack spacing={3}>
      <DashboardWelcomeBanner
        roleLabel={config.roleLabel}
        meta={user?.email ?? null}
        title="Settings"
        subtitle={config.subtitle}
        action={
          <ReusableButton
            text="Save changes"
            startIcon={<SaveOutlinedIcon />}
            variant="contained"
            color="var(--palette-primary-blue)"
            onClick={handleSaveProfileAndPreferences}
          />
        }
      />

      {feedback ? (
        <Alert
          severity={feedback.severity}
          icon={
            feedback.severity === "success" ? (
              <CheckCircleOutlinedIcon fontSize="small" />
            ) : undefined
          }
          onClose={() => setFeedback(null)}
          sx={{ borderRadius: "var(--radius-xl)" }}
        >
          {feedback.message}
        </Alert>
      ) : null}

      <Grid container spacing={2.5}>
        {/* Profile & Account Details */}
        <Grid size={{ xs: 12, lg: 7 }}>
          <DashboardSectionCard
            title="Profile & account"
            subtitle="Review your identity details and keep your contact information up to date."
          >
            <Stack spacing={2.5}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                alignItems={{ xs: "flex-start", sm: "center" }}
                sx={{
                  p: 2,
                  borderRadius: "var(--radius-xl)",
                  bgcolor: "var(--palette-primary-blue-10)",
                  border: "1px solid var(--palette-primary-blue-20)",
                }}
              >
                <Avatar
                  src={user?.avatar}
                  alt={fullName || user?.name}
                  sx={{
                    width: 56,
                    height: 56,
                    bgcolor: "var(--palette-primary-blue)",
                    color: "var(--color-white)",
                    fontWeight: 600,
                    fontSize: "1.125rem",
                  }}
                >
                  {getInitials(fullName || user?.name)}
                </Avatar>
                <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    flexWrap="wrap"
                  >
                    <ReusableTypography
                      fontWeight="semibold"
                      color="secondaryDark"
                      sx={{ fontSize: "1.0625rem" }}
                    >
                      {fullName || user?.name || "Academix User"}
                    </ReusableTypography>
                    <ReusableChip label={config.roleLabel} height={24} />
                  </Stack>
                  <ReusableTypography variant="caption" color="tertiaryBlue">
                    {user?.email || "No email on file"}
                  </ReusableTypography>
                </Stack>
              </Stack>

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Stack spacing={0.75}>
                    <ReusableTypography
                      variant="caption"
                      fontWeight="semibold"
                      color="secondaryDark"
                    >
                      Full name
                    </ReusableTypography>
                    <ReusableTextField
                      width="100%"
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      icon={<PersonOutlineOutlinedIcon />}
                    />
                  </Stack>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Stack spacing={0.75}>
                    <ReusableTypography
                      variant="caption"
                      fontWeight="semibold"
                      color="secondaryDark"
                    >
                      Email address
                    </ReusableTypography>
                    <ReusableTextField
                      width="100%"
                      value={user?.email ?? ""}
                      disabled
                      icon={<EmailOutlinedIcon />}
                    />
                  </Stack>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Stack spacing={0.75}>
                    <ReusableTypography
                      variant="caption"
                      fontWeight="semibold"
                      color="secondaryDark"
                    >
                      Phone number
                    </ReusableTypography>
                    <ReusableTextField
                      width="100%"
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      icon={<PhoneOutlinedIcon />}
                    />
                  </Stack>
                </Grid>

                {role !== "super_admin" ? (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Stack spacing={0.75}>
                      <ReusableTypography
                        variant="caption"
                        fontWeight="semibold"
                        color="secondaryDark"
                      >
                        {role === "student" ? "Program / Branch" : "Department"}
                      </ReusableTypography>
                      <ReusableTextField
                        width="100%"
                        placeholder={
                          role === "student"
                            ? "e.g., B.Tech Computer Science"
                            : "e.g., Computer Science"
                        }
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        icon={<SchoolOutlinedIcon />}
                      />
                    </Stack>
                  </Grid>
                ) : null}

                {collegeCode ? (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Stack spacing={0.75}>
                      <ReusableTypography
                        variant="caption"
                        fontWeight="semibold"
                        color="secondaryDark"
                      >
                        College code
                      </ReusableTypography>
                      <ReusableTextField
                        width="100%"
                        value={collegeCode}
                        disabled
                        icon={<SchoolOutlinedIcon />}
                      />
                    </Stack>
                  </Grid>
                ) : null}

                {role === "student" && rollNo ? (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Stack spacing={0.75}>
                      <ReusableTypography
                        variant="caption"
                        fontWeight="semibold"
                        color="secondaryDark"
                      >
                        Roll number
                      </ReusableTypography>
                      <ReusableTextField
                        width="100%"
                        value={rollNo}
                        disabled
                        icon={<BadgeOutlinedIcon />}
                      />
                    </Stack>
                  </Grid>
                ) : null}
              </Grid>

              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <ReusableButton
                  text="Save profile"
                  startIcon={<SaveOutlinedIcon />}
                  variant="contained"
                  color="var(--palette-primary-blue)"
                  onClick={handleSaveProfileAndPreferences}
                />
              </Box>
            </Stack>
          </DashboardSectionCard>
        </Grid>

        {/* Role-Specific Preferences */}
        <Grid size={{ xs: 12, lg: 5 }}>
          <DashboardSectionCard
            title={config.roleSectionTitle}
            subtitle={config.roleSectionSubtitle}
          >
            <Stack spacing={2}>
              {config.preferences.map((pref) => {
                if (pref.type === "select") {
                  return (
                    <Stack key={pref.key} spacing={0.75}>
                      <ReusableTypography
                        variant="caption"
                        fontWeight="semibold"
                        color="secondaryDark"
                      >
                        {pref.label}
                      </ReusableTypography>
                      <ReusableDropdown
                        width="100%"
                        value={preferences[pref.key] ?? ""}
                        options={pref.options}
                        onChange={(e) =>
                          handlePreferenceChange(pref.key, e.target.value)
                        }
                      />
                      <ReusableTypography
                        variant="caption"
                        color="tertiaryBlue"
                      >
                        {pref.description}
                      </ReusableTypography>
                    </Stack>
                  );
                }

                return (
                  <SettingToggleRow
                    key={pref.key}
                    label={pref.label}
                    description={pref.description}
                    checked={preferences[pref.key]}
                    onChange={(e) =>
                      handlePreferenceChange(pref.key, e.target.checked)
                    }
                  />
                );
              })}
            </Stack>
          </DashboardSectionCard>
        </Grid>

        {/* Notifications & Alerts */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <DashboardSectionCard
            title="Notifications & alerts"
            subtitle="Choose which updates and reminders you receive in Academix."
          >
            <Stack spacing={1.5}>
              {config.notifications.map((item) => (
                <SettingToggleRow
                  key={item.key}
                  label={item.label}
                  description={item.description}
                  checked={notifications[item.key]}
                  onChange={handleNotificationToggle(item.key)}
                />
              ))}
            </Stack>
          </DashboardSectionCard>
        </Grid>

        {/* Security & Session */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <DashboardSectionCard
            title="Security & session"
            subtitle="Update your password or sign out of Academix on this device."
          >
            <Stack spacing={2.5}>
              <Box component="form" onSubmit={handlePasswordSubmit}>
                <Stack spacing={1.75}>
                  {passwordFeedback ? (
                    <Alert
                      severity={passwordFeedback.severity}
                      onClose={() => setPasswordFeedback(null)}
                      sx={{ borderRadius: "var(--radius-xl)" }}
                    >
                      {passwordFeedback.message}
                    </Alert>
                  ) : null}

                  <Stack spacing={0.75}>
                    <ReusableTypography
                      variant="caption"
                      fontWeight="semibold"
                      color="secondaryDark"
                    >
                      Current password
                    </ReusableTypography>
                    <ReusableTextField
                      width="100%"
                      type="password"
                      placeholder="Enter current password"
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm((prev) => ({
                          ...prev,
                          currentPassword: e.target.value,
                        }))
                      }
                      icon={<LockOutlinedIcon />}
                    />
                  </Stack>

                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Stack spacing={0.75}>
                        <ReusableTypography
                          variant="caption"
                          fontWeight="semibold"
                          color="secondaryDark"
                        >
                          New password
                        </ReusableTypography>
                        <ReusableTextField
                          width="100%"
                          type="password"
                          placeholder="Min. 8 characters"
                          value={passwordForm.newPassword}
                          onChange={(e) =>
                            setPasswordForm((prev) => ({
                              ...prev,
                              newPassword: e.target.value,
                            }))
                          }
                          icon={<LockOutlinedIcon />}
                        />
                      </Stack>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Stack spacing={0.75}>
                        <ReusableTypography
                          variant="caption"
                          fontWeight="semibold"
                          color="secondaryDark"
                        >
                          Confirm password
                        </ReusableTypography>
                        <ReusableTextField
                          width="100%"
                          type="password"
                          placeholder="Re-enter new password"
                          value={passwordForm.confirmPassword}
                          onChange={(e) =>
                            setPasswordForm((prev) => ({
                              ...prev,
                              confirmPassword: e.target.value,
                            }))
                          }
                          icon={<LockOutlinedIcon />}
                        />
                      </Stack>
                    </Grid>
                  </Grid>

                  <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                    <ReusableButton
                      type="submit"
                      text="Update password"
                      variant="outlined"
                      color="var(--palette-primary-blue)"
                      borderColor="var(--palette-primary-blue)"
                    />
                  </Box>
                </Stack>
              </Box>

              <Divider sx={{ borderColor: "var(--palette-primary-blue-20)" }} />

              <Stack
                direction={{ xs: "column", sm: "row" }}
                alignItems={{ xs: "flex-start", sm: "center" }}
                justifyContent="space-between"
                spacing={2}
                sx={{
                  p: 1.75,
                  borderRadius: "var(--radius-xl)",
                  bgcolor: "var(--palette-error-light)",
                  border: "1px solid rgba(211, 47, 47, 0.2)",
                }}
              >
                <Stack spacing={0.25}>
                  <ReusableTypography
                    variant="body"
                    fontWeight="semibold"
                    color="secondaryDark"
                  >
                    Sign out of Academix
                  </ReusableTypography>
                  <ReusableTypography variant="caption" color="tertiaryBlue">
                    End your current {config.roleLabel.toLowerCase()} session on
                    this device.
                  </ReusableTypography>
                </Stack>
                <ReusableButton
                  text="Log out"
                  startIcon={<LogoutOutlinedIcon />}
                  variant="outlined"
                  color="var(--palette-error)"
                  borderColor="var(--palette-error)"
                  onClick={handleLogout}
                />
              </Stack>
            </Stack>
          </DashboardSectionCard>
        </Grid>
      </Grid>
    </Stack>
  );
};

export default Settings;
