import { Box, Avatar, Stack } from "@mui/material";
import { ReusableTypography } from "@components";
import useAuth from "@/hooks/useAuth";

const formatRoleLabel = (role) => {
  if (!role) {
    return "User";
  }
  return role
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
};

const ProfileCard = () => {
  const { user } = useAuth();
  return (
    <Box className="dashboard-profile-card">
      <Avatar src={user?.avatar} alt={user?.name} />
      <Stack direction="column" spacing={0.5}>
        <ReusableTypography variant="caption" color="white">{user?.name}</ReusableTypography>
        <ReusableTypography variant="caption" color="white">
          {formatRoleLabel(user?.role)}
        </ReusableTypography>
      </Stack>
    </Box>
  );
};

export default ProfileCard;
