import { Badge } from "@mui/material";
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';

const Notifications = () => {
  return (
    <button
      className="shadow-md  rounded-full flex justify-center items-center"
      style={{
        // boxShadow: `inset 0 0 8px rgba(128, 128, 128, 0.3), /* Inner shadow */
        // 0 0 8px rgba(128, 128, 128, 0.3) /* Outer shadow */`,
        // backgroundColor: "#fff",
      }}
    >
      <Badge
        badgeContent={4}
        sx={{
          // "& .MuiBadge-badge": {
          //   backgroundColor: "#4C84ED",
            color: "#FFFFFF",
          //   borderRadius: "100%",
          //   height: "18px",
          //   width: "12px",
          //   fontSize: "14px",
          //   left: 4,
          //   top: 6,
          // },
        }}
      >
        <NotificationsNoneIcon sx={{ fontSize: "25px", color: "White" }} />
      </Badge>
    </button>
  );
};
export default Notifications;
