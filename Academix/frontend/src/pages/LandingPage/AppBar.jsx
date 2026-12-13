import { Link as RouterLink } from 'react-router-dom'
import { Box, Stack } from '@mui/material'

import ReusableButton from '@components/ReusableButton'
import ReusableTypography from '@components/ReusableTypography'

const AppBar = () => {
  return (
    <Box
      sx={{
        backgroundColor: "var(--color-background-primary)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "11px",
      }}
    >
      <ReusableTypography variant="body" color="white">
        Academix
      </ReusableTypography>
      <Stack direction="row" spacing={2}>
        <ReusableButton
          component={RouterLink}
          to="/login"
          variant="contained"
          text="Login"
        />
        <ReusableButton
          component={RouterLink}
          to="/register"
          variant="contained"
          text="Register"
          color="var(--palette-accent-blue)"
        />
      </Stack>
    </Box>
  );
};

export default AppBar;
