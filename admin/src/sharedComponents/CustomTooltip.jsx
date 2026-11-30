import Tooltip from "@mui/material/Tooltip";
import { styled } from "@mui/material/styles";

const CustomTooltip = styled(
  ({ className, arrow, placement, sx, ...props }) => (
    <Tooltip
      {...props}
      classes={{ popper: className }}
      arrow={arrow ?? false}
      placement={placement ?? "right"}
      sx={sx}
    />
  )
)(({ theme, sx }) => ({
  "& .MuiTooltip-tooltip": {
    backgroundColor: sx?.backgroundColor || "#F6F8FA",
    color: sx?.color || "black",
    padding: sx?.padding || "0",
    maxWidth: "none",
    borderRadius: sx?.borderRadius || "8px",
    boxShadow: sx?.boxShadow || "0px 4px 12px rgba(0, 0, 0, 0.3)",
  },
  "& .MuiTooltip-arrow": {
    color: sx?.backgroundColor || "#F6F8FA",
  },
}));

export default CustomTooltip;
