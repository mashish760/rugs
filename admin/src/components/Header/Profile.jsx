import { Logout, VerifiedUser } from "@mui/icons-material";
import { useState, useRef, useEffect } from "react";

const ProfileComp = () => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null); // To detect outside clicks

  const profiles = [
    {
      id: 1,
      initials: "LO",
      name: "Logout",
      bgColor: "#ffffff",
      textColor: "rgb(0, 0, 0)",
    },
  ];

  // Handle outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false); // Close dropdown if clicked outside
      }
    };

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    // Cleanup
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.isAuthenticated = false;
    window.location.href = "/login";
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        className="gap-2 flex justify-center items-center hover:bg-[#373737] p-1 transition-colors"
        onClick={() => setOpen(!open)}
        style={{ color: "#19fc00" }}
      >
        <div
          className="w-[28px] h-[28px] flex items-center justify-center"
        >
          <VerifiedUser />
        </div>
        <p className="text-white text-[12px] font-bold hidden sm:block">
          Logged in
        </p>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-white text-black shadow-lg rounded-lg p-2 z-40">
          {profiles.map((profile) => (
            <button
              key={profile.id}
              className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-200 transition-colors"
              onClick={handleLogout}
            >
              <div
                className="w-[28px] h-[28px] rounded-lg flex items-center justify-center"
                style={{ backgroundColor: profile.bgColor }}
              >
                <span
                  className="text-[12px] font-bold"
                  style={{ color: profile.textColor }}
                >
                  <Logout/>
                </span>
              </div>
              <p className="text-[12px] font-bold">{profile.name}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProfileComp;
