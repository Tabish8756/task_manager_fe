import { useState } from "react";
import {
    Avatar, Menu, MenuItem, ListItemIcon, ListItemText,
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, TextField, Typography, Box, IconButton, Divider,
    CircularProgress,
} from "@mui/material";
import { Edit, DeleteOutline, Close, Person, Logout } from "@mui/icons-material";
import api from "../service/api";
import { useNavigate } from "react-router-dom";


interface UserProfile {
    firstName: string;
    lastName: string;
    mobileNumber: string;
}


const inputStyles = {
    "& .MuiOutlinedInput-root": {
        borderRadius: "12px",
        background: "rgba(255,255,255,0.04)",
        fontFamily: "'Sora', sans-serif",
        color: "#fff",
        fontSize: "0.9rem",
        "& fieldset": { borderColor: "rgba(255,255,255,0.12)" },
        "&:hover fieldset": { borderColor: "rgba(255,255,255,0.25)" },
        "&.Mui-focused fieldset": { borderColor: "#6366f1", borderWidth: "1.5px" },
    },
    "& .MuiInputBase-input::placeholder": { color: "rgba(255,255,255,0.2)", opacity: 1 },
    "& .MuiFormHelperText-root": { fontFamily: "'Sora', sans-serif", fontSize: "0.75rem" },
};

const dialogStyles = {
    "& .MuiDialog-paper": {
        background: "linear-gradient(145deg, #1a1730, #12101f)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "20px",
        boxShadow: "0 32px 80px rgba(0,0,0,0.6)",
        fontFamily: "'Sora', sans-serif",
        minWidth: { xs: "90vw", sm: 420 },
    },
};

const labelStyles = {
    color: "rgba(255,255,255,0.6)",
    fontSize: "0.8rem",
    mb: 0.8,
    fontFamily: "'Sora', sans-serif",
    fontWeight: 500,
};

// ─── Component ─────────────────────────────────────────────────────────────────
const ProfileMenu = () => {
    // Mock user — replace with your auth context/store
    const [user, setUser] = useState<UserProfile>(() => {
        const storedUser = localStorage.getItem("userProfile");
        return storedUser ? JSON.parse(storedUser) : { firstName: "", lastName: "", mobileNumber: "" };
    });

    // Menu anchor
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const menuOpen = Boolean(anchorEl);
    const navigate = useNavigate();

    // Update dialog
    const [updateOpen, setUpdateOpen] = useState(false);
    const [updateForm, setUpdateForm] = useState<UserProfile>({ ...user });
    const [updateErrors, setUpdateErrors] = useState({ firstName: "", lastName: "", mobileNumber: "" });
    const [updateLoading, setUpdateLoading] = useState(false);

    // Delete confirm dialog
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleteLoading, setDeleteLoading] = useState(false);

    // ── Menu open/close ──
    const handleAvatarClick = (e: React.MouseEvent<HTMLElement>) => setAnchorEl(e.currentTarget);
    const handleMenuClose = () => setAnchorEl(null);

    // ── Open update dialog ──
    const handleOpenUpdate = () => {
        setUpdateForm({ ...user });
        setUpdateErrors({ firstName: "", lastName: "", mobileNumber: "" });
        handleMenuClose();
        setUpdateOpen(true);
    };

    // ── Validate update form ──
    const validateUpdate = () => {
        const errors = { firstName: "", lastName: "", mobileNumber: "" };
        let valid = true;
        if (!updateForm.firstName.trim()) { errors.firstName = "First name is required"; valid = false; }
        if (!updateForm.lastName.trim()) { errors.lastName = "Last name is required"; valid = false; }
        if (!/^\d{10}$/.test(updateForm.mobileNumber)) { errors.mobileNumber = "Enter a valid 10-digit number"; valid = false; }
        setUpdateErrors(errors);
        return valid;
    };

    // ── Submit update ──
    const handleUpdateSubmit = async () => {
        if (!validateUpdate()) return;
        setUpdateLoading(true);
        try {
            // ── Find only changed fields ──
            const changedFields: Partial<UserProfile> = {};

            (Object.keys(updateForm) as (keyof UserProfile)[]).forEach((key) => {
                if (updateForm[key] !== user[key]) {
                    changedFields[key] = updateForm[key];
                }
            });

            // ── Nothing changed ──
            if (Object.keys(changedFields).length === 0) {
                setUpdateOpen(false);
                setUpdateLoading(false);
                return;
            }

            // ── Send only changed fields (PATCH) ──
            const response = await api.patch("/user/update-profile", changedFields);
            if (response.status === 200) {
                setUser((prev) => ({ ...prev, ...changedFields }));
                localStorage.setItem("userProfile", JSON.stringify({ ...user, ...changedFields }));
                setUpdateOpen(false);
            }

            // Update local state
        } catch (error) {
            console.error("Update failed:", error);
        }

    }

    // ── Submit delete ──
    const handleDeleteSubmit = async () => {
        setDeleteLoading(true);
        try {
            const response = await api.delete("/user/remove-account");
            if (response.status === 200) {
                setDeleteOpen(false);
                localStorage.removeItem("userProfile");
                localStorage.removeItem("accessToken");
                localStorage.removeItem("refreshToken");
                navigate("/");
            }
        } catch (error) {
            console.error("Delete failed:", error);
        } finally {
            setDeleteLoading(false);
        }
    };

    const initials = `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();

    return (
        <>
            <Box
                onClick={handleAvatarClick}
                sx={{
                    display: "inline-flex", alignItems: "center", gap: 1.5,
                    cursor: "pointer", borderRadius: "40px",
                    padding: "5px 12px 5px 5px",
                    border: menuOpen
                        ? "1px solid rgba(99,102,241,0.5)"
                        : "1px solid rgba(255,255,255,0.1)",
                    background: menuOpen
                        ? "rgba(99,102,241,0.1)"
                        : "rgba(255,255,255,0.04)",
                    backdropFilter: "blur(12px)",
                    transition: "all 0.2s ease",
                    "&:hover": {
                        borderColor: "rgba(99,102,241,0.4)",
                        background: "rgba(99,102,241,0.08)",
                    },
                }}
            >
                <Avatar sx={{
                    width: 34, height: 34,
                    background: "linear-gradient(135deg, #6366f1, #a855f7)",
                    fontSize: "0.8rem", fontFamily: "'Sora', sans-serif",
                    fontWeight: 700, boxShadow: "0 4px 12px rgba(99,102,241,0.4)",
                }}>
                    {initials}
                </Avatar>
                <Box sx={{ display: { xs: "none", sm: "block" } }}>
                    <Typography sx={{ color: "#fff", fontSize: "0.82rem", fontWeight: 600, fontFamily: "'Sora', sans-serif", lineHeight: 1.2 }}>
                        {user.firstName} {user.lastName}
                    </Typography>
                    <Typography sx={{ color: "rgba(255,255,255,0.35)", fontSize: "0.7rem", fontFamily: "'Sora', sans-serif" }}>
                        +91 {user.mobileNumber}
                    </Typography>
                </Box>
            </Box>

            <Menu
                anchorEl={anchorEl}
                open={menuOpen}
                onClose={handleMenuClose}
                transformOrigin={{ horizontal: "right", vertical: "top" }}
                anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                PaperProps={{
                    sx: {
                        mt: 1,
                        background: "linear-gradient(145deg, #1e1b35, #13111f)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        borderRadius: "16px",
                        boxShadow: "0 16px 48px rgba(0,0,0,0.5)",
                        minWidth: 200,
                        overflow: "visible",
                        "&::before": {
                            content: '""',
                            position: "absolute",
                            top: -6, right: 18,
                            width: 12, height: 12,
                            background: "#1e1b35",
                            border: "1px solid rgba(255,255,255,0.08)",
                            borderBottom: "none", borderRight: "none",
                            transform: "rotate(45deg)",
                        },
                    },
                }}
            >
                {/* User info inside menu */}
                <Box sx={{ px: 2, py: 1.5 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Avatar sx={{
                            width: 38, height: 38,
                            background: "linear-gradient(135deg, #6366f1, #a855f7)",
                            fontSize: "0.85rem", fontFamily: "'Sora', sans-serif", fontWeight: 700,
                        }}>
                            {initials}
                        </Avatar>
                        <Box>
                            <Typography sx={{ color: "#fff", fontSize: "0.85rem", fontWeight: 600, fontFamily: "'Sora', sans-serif" }}>
                                {user.firstName} {user.lastName}
                            </Typography>
                            <Typography sx={{ color: "rgba(255,255,255,0.35)", fontSize: "0.72rem", fontFamily: "'Sora', sans-serif" }}>
                                +91 {user.mobileNumber}
                            </Typography>
                        </Box>
                    </Box>
                </Box>

                <Divider sx={{ borderColor: "rgba(255,255,255,0.07)", mx: 1 }} />

                {/* Update Profile */}
                <MenuItem
                    onClick={handleOpenUpdate}
                    sx={{
                        mx: 1, my: 0.5, borderRadius: "10px",
                        color: "rgba(255,255,255,0.7)",
                        fontFamily: "'Sora', sans-serif", fontSize: "0.85rem",
                        "&:hover": { background: "rgba(99,102,241,0.15)", color: "#fff" },
                        py: 1.2,
                    }}
                >
                    <ListItemIcon sx={{ minWidth: 34 }}>
                        <Edit sx={{ fontSize: 17, color: "#a78bfa" }} />
                    </ListItemIcon>
                    <ListItemText primaryTypographyProps={{ fontFamily: "'Sora', sans-serif", fontSize: "0.85rem" }}>
                        Update Profile
                    </ListItemText>
                </MenuItem>

                {/* Delete Profile */}
                <MenuItem
                    onClick={() => { handleMenuClose(); setDeleteOpen(true); }}
                    sx={{
                        mx: 1, my: 0.5, borderRadius: "10px",
                        color: "rgba(255,255,255,0.7)",
                        fontFamily: "'Sora', sans-serif", fontSize: "0.85rem",
                        "&:hover": { background: "rgba(248,113,113,0.1)", color: "#f87171" },
                        py: 1.2,
                    }}
                >
                    <ListItemIcon sx={{ minWidth: 34 }}>
                        <DeleteOutline sx={{ fontSize: 17, color: "#f87171" }} />
                    </ListItemIcon>
                    <ListItemText primaryTypographyProps={{ fontFamily: "'Sora', sans-serif", fontSize: "0.85rem" }}>
                        Delete Profile
                    </ListItemText>
                </MenuItem>

                <Divider sx={{ borderColor: "rgba(255,255,255,0.07)", mx: 1 }} />

                {/* Logout */}
                <MenuItem
                    onClick={handleMenuClose}
                    sx={{
                        mx: 1, my: 0.5, mb: 1, borderRadius: "10px",
                        color: "rgba(255,255,255,0.4)",
                        fontFamily: "'Sora', sans-serif", fontSize: "0.85rem",
                        "&:hover": { background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.7)" },
                        py: 1.2,
                    }}
                >
                    <ListItemIcon sx={{ minWidth: 34 }}>
                        <Logout sx={{ fontSize: 17, color: "rgba(255,255,255,0.3)" }} />
                    </ListItemIcon>
                    <ListItemText primaryTypographyProps={{ fontFamily: "'Sora', sans-serif", fontSize: "0.85rem" }}>
                        Logout
                    </ListItemText>
                </MenuItem>
            </Menu>

            <Dialog open={updateOpen} onClose={() => !updateLoading && setUpdateOpen(false)} sx={dialogStyles}>
                <DialogTitle sx={{ pb: 1, pt: 3, px: 3 }}>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                            <Box sx={{
                                width: 38, height: 38, borderRadius: "10px",
                                background: "rgba(99,102,241,0.15)",
                                border: "1px solid rgba(99,102,241,0.3)",
                                display: "flex", alignItems: "center", justifyContent: "center",
                            }}>
                                <Person sx={{ color: "#a78bfa", fontSize: 20 }} />
                            </Box>
                            <Box>
                                <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: "1rem", fontFamily: "'Sora', sans-serif" }}>
                                    Update Profile
                                </Typography>
                                <Typography sx={{ color: "rgba(255,255,255,0.35)", fontSize: "0.75rem", fontFamily: "'Sora', sans-serif" }}>
                                    Edit your personal details
                                </Typography>
                            </Box>
                        </Box>
                        <IconButton onClick={() => setUpdateOpen(false)} disabled={updateLoading} sx={{ color: "rgba(255,255,255,0.3)", "&:hover": { color: "#fff" } }}>
                            <Close fontSize="small" />
                        </IconButton>
                    </Box>
                </DialogTitle>

                <DialogContent sx={{ px: 3, py: 2, display: "flex", flexDirection: "column", gap: 2.5 }}>
                    {/* First + Last name side by side */}
                    <Box sx={{ display: "flex", gap: 2 }}>
                        <Box sx={{ flex: 1 }}>
                            <Typography sx={labelStyles}>First Name</Typography>
                            <TextField
                                fullWidth size="small"
                                value={updateForm.firstName}
                                onChange={(e) => { setUpdateForm((p) => ({ ...p, firstName: e.target.value })); setUpdateErrors((p) => ({ ...p, firstName: "" })); }}
                                error={!!updateErrors.firstName}
                                helperText={updateErrors.firstName}
                                sx={inputStyles}
                            />
                        </Box>
                        <Box sx={{ flex: 1 }}>
                            <Typography sx={labelStyles}>Last Name</Typography>
                            <TextField
                                fullWidth size="small"
                                value={updateForm.lastName}
                                onChange={(e) => { setUpdateForm((p) => ({ ...p, lastName: e.target.value })); setUpdateErrors((p) => ({ ...p, lastName: "" })); }}
                                error={!!updateErrors.lastName}
                                helperText={updateErrors.lastName}
                                sx={inputStyles}
                            />
                        </Box>
                    </Box>

                    <Box>
                        <Typography sx={labelStyles}>Mobile Number</Typography>
                        <TextField
                            fullWidth size="small"
                            value={updateForm.mobileNumber}
                            inputProps={{ maxLength: 10 }}
                            onChange={(e) => { setUpdateForm((p) => ({ ...p, mobileNumber: e.target.value })); setUpdateErrors((p) => ({ ...p, mobileNumber: "" })); }}
                            error={!!updateErrors.mobileNumber}
                            helperText={updateErrors.mobileNumber}
                            sx={inputStyles}
                        />
                    </Box>
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
                    <Button onClick={() => setUpdateOpen(false)} disabled={updateLoading} sx={{ color: "rgba(255,255,255,0.4)", fontFamily: "'Sora', sans-serif", textTransform: "none", borderRadius: "10px" }}>
                        Cancel
                    </Button>
                    <Button onClick={handleUpdateSubmit} disabled={updateLoading} sx={{
                        background: "linear-gradient(135deg, #6366f1, #a855f7)", color: "#fff",
                        borderRadius: "10px", px: 3, fontFamily: "'Sora', sans-serif",
                        fontWeight: 600, textTransform: "none", minWidth: 110,
                        "&:hover": { background: "linear-gradient(135deg, #4f46e5, #9333ea)" },
                        "&:disabled": { background: "rgba(99,102,241,0.4)", color: "rgba(255,255,255,0.4)" },
                    }}>
                        {updateLoading ? <CircularProgress size={18} sx={{ color: "#fff" }} /> : "Save Changes"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* ── Delete Confirm Dialog ── */}
            <Dialog open={deleteOpen} onClose={() => !deleteLoading && setDeleteOpen(false)} sx={dialogStyles}>
                <DialogTitle sx={{ pb: 1, pt: 3, px: 3 }}>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                            <Box sx={{
                                width: 38, height: 38, borderRadius: "10px",
                                background: "rgba(248,113,113,0.1)",
                                border: "1px solid rgba(248,113,113,0.25)",
                                display: "flex", alignItems: "center", justifyContent: "center",
                            }}>
                                <DeleteOutline sx={{ color: "#f87171", fontSize: 20 }} />
                            </Box>
                            <Box>
                                <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: "1rem", fontFamily: "'Sora', sans-serif" }}>
                                    Delete Profile
                                </Typography>
                                <Typography sx={{ color: "rgba(255,255,255,0.35)", fontSize: "0.75rem", fontFamily: "'Sora', sans-serif" }}>
                                    This action cannot be undone
                                </Typography>
                            </Box>
                        </Box>
                        <IconButton onClick={() => setDeleteOpen(false)} disabled={deleteLoading} sx={{ color: "rgba(255,255,255,0.3)", "&:hover": { color: "#fff" } }}>
                            <Close fontSize="small" />
                        </IconButton>
                    </Box>
                </DialogTitle>

                <DialogContent sx={{ px: 3, py: 2 }}>
                    <Box sx={{
                        background: "rgba(248,113,113,0.06)",
                        border: "1px solid rgba(248,113,113,0.15)",
                        borderRadius: "12px", p: 2,
                    }}>
                        <Typography sx={{ color: "rgba(255,255,255,0.6)", fontSize: "0.875rem", fontFamily: "'Sora', sans-serif", lineHeight: 1.7 }}>
                            Are you sure you want to delete your account? All your <Typography component="span" sx={{ color: "#f87171", fontWeight: 600 }}>projects and tasks</Typography> will be permanently removed and cannot be recovered.
                        </Typography>
                    </Box>
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
                    <Button onClick={() => setDeleteOpen(false)} disabled={deleteLoading} sx={{ color: "rgba(255,255,255,0.4)", fontFamily: "'Sora', sans-serif", textTransform: "none", borderRadius: "10px" }}>
                        Cancel
                    </Button>
                    <Button onClick={handleDeleteSubmit} disabled={deleteLoading} sx={{
                        background: "linear-gradient(135deg, #ef4444, #dc2626)", color: "#fff",
                        borderRadius: "10px", px: 3, fontFamily: "'Sora', sans-serif",
                        fontWeight: 600, textTransform: "none", minWidth: 130,
                        boxShadow: "0 4px 16px rgba(239,68,68,0.3)",
                        "&:hover": { background: "linear-gradient(135deg, #dc2626, #b91c1c)", boxShadow: "0 6px 20px rgba(239,68,68,0.4)" },
                        "&:disabled": { background: "rgba(239,68,68,0.3)", color: "rgba(255,255,255,0.4)" },
                    }}>
                        {deleteLoading ? <CircularProgress size={18} sx={{ color: "#fff" }} /> : "Yes, Delete Account"}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default ProfileMenu