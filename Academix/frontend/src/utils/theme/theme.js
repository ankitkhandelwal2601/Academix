import { createTheme } from '@mui/material/styles'
import { muiButtonOverrides } from './muiButtonOverrides'
import { muiTextFieldOverrides } from './muiTextFieldOverrides'
import { muiTypographyOverrides } from './muiTypographyOverrides'
import { muiSelectOverrides } from './muiSelectOverrides'
import { muiCheckboxOverrides } from './muiCheckboxOverrides'
import { muiSwitchOverrides } from './muiSwitchOverrides'
import { muiMenuOverrides } from './muiMenuOverrides'
import { muiPickersTextFieldOverrides } from './muiPickersTextFieldOverrides'

const theme = createTheme({
  typography: muiTypographyOverrides,
  components: {
    ...muiButtonOverrides,
    ...muiTextFieldOverrides,
    ...muiSelectOverrides,
    ...muiCheckboxOverrides,
    ...muiSwitchOverrides,
    ...muiMenuOverrides,
    ...muiPickersTextFieldOverrides,
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: 'var(--color-background-secondary)',
        },
      },
    },
  },
})

export default theme