import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Box,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import HubOutlinedIcon from "@mui/icons-material/HubOutlined";
import ProfileCard from "./ProfileCard";
import { ReusableTypography } from "@components";
import useAuth from "@/hooks/useAuth";
import {
  getActiveNavId,
  getNavItemsForRole,
} from "@/utils/constants/dashboard/dashboardSidebarConfig";

const SIDEBAR_INSET = "10px";

const SideBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const navItems = useMemo(() => getNavItemsForRole(user?.role), [user?.role]);
  const activeNav = useMemo(
    () => getActiveNavId(location.pathname, navItems),
    [location.pathname, navItems],
  );

  const handleNavClick = (item) => {
    if (item.path) {
      navigate(item.path);
      return;
    }
  };

  return (
    <Box
      sx={{
        p: SIDEBAR_INSET,
        flexShrink: 0,
        height: "100%",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        width: 250 + 20,
        maxWidth: 250 + 20,
      }}
    >
      <Box
        component="aside"
        className="dashboard-sidebar"
        sx={{ flex: 1, minHeight: 0 }}
      >
        <Box sx={{ px: 2, pt: 2.5, pb: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
            <Box className="sidebar-brand-icon">
              <HubOutlinedIcon sx={{ fontSize: 20, color: "white" }} />
            </Box>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.25}}>
              <ReusableTypography variant="h6" color="white">
                Academix
              </ReusableTypography>
              <ReusableTypography variant="caption" color="tertiaryBlue">
                Learning Platform
              </ReusableTypography>
            </Box>
          </Box>
        </Box>

        <List
          dense
          sx={{
            flex: 1,
            p: 1.5,
            overflowY: "auto",
            "& .MuiListItemButton-root": {
              borderRadius: "var(--radius-lg)",
              py: 0.75,
              mb: 0.25,
            },
          }}
        >
          {navItems.map((item) => {
            const { id, label, icon: Icon } = item;
            const isActive = activeNav === id;
            return (
              <ListItemButton
                key={id}
                selected={isActive}
                onClick={() => handleNavClick(item)}
                sx={{
                  "&.Mui-selected": {
                    bgcolor: "var(--palette-primary-blue-50)",
                    "&:hover": { bgcolor: "var(--palette-accent-blue-50)" },
                  },
                  "&:hover": { bgcolor: "var(--palette-primary-blue-20)" },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 32,
                    color: isActive ? "var(--color-white)" : "var(--palette-accent-blue)",
                  }}
                >
                  <Icon sx={{ fontSize: 18 }} />
                </ListItemIcon>
                <ListItemText
                  primary={label}
                  slotProps={{
                    primary: {
                      sx: {
                        fontSize: "0.8125rem",
                        fontWeight: isActive ? 600 : 400,
                        color: isActive ? "var(--color-white)" : "var(--palette-accent-blue)",
                      },
                    },
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>

        <Box sx={{ p: 2 }}>
          <ProfileCard />
        </Box>
      </Box>
    </Box>
  );
};

export default SideBar;
