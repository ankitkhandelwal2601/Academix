import { Box } from "@mui/material";
import { ReusableTypography } from "@components";
import { registerUserRoles } from "@/utils/constants/user-login/register-form/registerUserRoles";

const UserRolesCard = ({ onRoleSelect }) => {
  const handleKeyDown = (event, role) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onRoleSelect?.(role);
    }
  };

  return (
    <Box sx={{ marginTop: 4, width: "100%" }}>
      <ReusableTypography variant="body" color="secondaryDark" fontWeight="medium">
        Select your role
      </ReusableTypography>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          marginTop: 2,
        }}
      >
        {registerUserRoles.map((role) => (
          <Box
            key={role.value}
            role="button"
            tabIndex={0}
            onClick={() => onRoleSelect?.(role)}
            onKeyDown={(event) => handleKeyDown(event, role)}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 3,
              backgroundColor: "var(--palette-dusty-rose-50)",
              borderRadius: "var(--radius-xl)",
              padding: 3,
              cursor: "pointer",
              border: "1px solid transparent",
              transition: "border-color 0.2s ease, box-shadow 0.2s ease",
              "&:hover": {
                borderColor: "var(--palette-primary-blue-30)",
                boxShadow: "var(--shadow-sm)",
              },
              "&:focus-visible": {
                outline: "2px solid var(--palette-primary-blue)",
                outlineOffset: 2,
              },
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 40,
                height: 40,
                flexShrink: 0,
                borderRadius: "50%",
                backgroundColor: "var(--color-background-neutral)",
                color: "var(--palette-secondary-dark)",
                "& .MuiSvgIcon-root": {
                  fontSize: 22,
                },
              }}
            >
              {role.Icon ? <role.Icon /> : null}
            </Box>
            <ReusableTypography fontWeight="medium" color="secondaryDark">
              {role.name}
            </ReusableTypography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default UserRolesCard;