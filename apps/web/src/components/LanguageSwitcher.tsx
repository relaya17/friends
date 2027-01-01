import { useState } from "react";
import { Button, Menu, MenuItem } from "@mui/material";
import {
  supportedLocales,
  type SupportedLocaleCode
} from "@friends/localization";

export default function LanguageSwitcher({
  locale,
  label,
  onChange
}: {
  readonly locale: SupportedLocaleCode;
  readonly label: string;
  readonly onChange: (locale: SupportedLocaleCode) => void;
}) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);

  return (
    <>
      <Button
        onClick={(event) => setAnchorEl(event.currentTarget)}
        color="inherit"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        sx={{
          fontWeight: 700,
          minWidth: 44,
          width: 44,
          height: 44,
          borderRadius: "50%",
          fontSize: 23,
          color: "#7156B5",
          border: "1px solid #D9CDEE",
          "&:hover": { bgcolor: "rgba(113,86,181,0.08)" }
        }}
      >
        <span aria-hidden="true" style={{ color: "#7156B5", filter: "drop-shadow(1px 1px 0 #F5A65B)" }}>🌐</span>
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={() => setAnchorEl(null)}
      >
        {supportedLocales.map(({ code, name }) => (
          <MenuItem
            key={code}
            selected={locale === code}
            onClick={() => {
              onChange(code);
              setAnchorEl(null);
            }}
          >
            {name}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
