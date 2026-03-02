import { useState } from "react";
import {
    Box,
    TextField,
    Button,
    Typography,
    InputAdornment,
    IconButton,
    Alert,
    CircularProgress,
} from "@mui/material";
import { Visibility, VisibilityOff, CheckCircleOutline } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import api from "../service/api";

const LoginForm = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ mobileNumber: "", password: "" });
    const [errors, setErrors] = useState({ mobileNumber: "", password: "" });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState("");

    const validate = () => {
        let valid = true;
        const newErrors = { mobileNumber: "", password: "" };

        if (!formData.mobileNumber) {
            newErrors.mobileNumber = "Mobile number is required";
            valid = false;
        } else if (!/^\d{10}$/.test(formData.mobileNumber)) {
            newErrors.mobileNumber = "Mobile number must be exactly 10 digits";
            valid = false;
        }

        if (!formData.password) {
            newErrors.password = "Password is required";
            valid = false;
        } else if (formData.password.length < 6) {
            newErrors.password = "Password must be at least 6 characters";
            valid = false;
        }

        setErrors(newErrors);
        return valid;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        // clear error on change
        setErrors((prev) => ({ ...prev, [name]: "" }));
    };

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        if (!validate()) return;
        setLoading(true);
        try {
            const response = await api.post("/user/login", formData);
            if (response.status === 200) {
                localStorage.setItem("accessToken", response.data.accessToken);
                localStorage.setItem("refreshToken", response.data.refreshToken);
                localStorage.setItem("userProfile", JSON.stringify(response.data.user));
                navigate("/dashboard");
            }
        } catch (error: any) {
            setErrors(error.response.message || "Login failed, please try again");
        }
        finally {
            setLoading(false);
        }

    };

    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)",
                fontFamily: "'Sora', sans-serif",
                px: 2,
            }}
        >
            {/* Decorative blurred blobs */}
            <Box sx={{
                position: "fixed", top: "10%", left: "5%",
                width: 300, height: 300, borderRadius: "50%",
                background: "rgba(99,102,241,0.15)", filter: "blur(80px)", pointerEvents: "none"
            }} />
            <Box sx={{
                position: "fixed", bottom: "10%", right: "5%",
                width: 250, height: 250, borderRadius: "50%",
                background: "rgba(168,85,247,0.12)", filter: "blur(80px)", pointerEvents: "none"
            }} />

            <Box
                component="form"
                onSubmit={handleSubmit}
                noValidate
                sx={{
                    width: "100%",
                    maxWidth: 420,
                    background: "rgba(255,255,255,0.04)",
                    backdropFilter: "blur(24px)",
                    border: "1px solid rgba(255,255,255,0.10)",
                    borderRadius: "24px",
                    px: { xs: 3, sm: 5 },
                    py: 5,
                    boxShadow: "0 32px 80px rgba(0,0,0,0.5)",
                    position: "relative",
                    zIndex: 1,
                }}
            >
                {/* Icon */}
                <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
                    <Box sx={{
                        width: 56, height: 56, borderRadius: "16px",
                        background: "linear-gradient(135deg, #6366f1, #a855f7)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        boxShadow: "0 8px 24px rgba(99,102,241,0.4)",
                        fontSize: 26
                    }}>
                        ✓
                    </Box>
                </Box>

                {/* Heading */}
                <Typography
                    variant="h4"
                    align="center"
                    sx={{
                        fontFamily: "'Sora', sans-serif",
                        fontWeight: 700,
                        color: "#fff",
                        mb: 0.5,
                        letterSpacing: "-0.5px",
                    }}
                >
                    TaskFlow
                </Typography>
                <Typography
                    align="center"
                    sx={{
                        color: "rgba(255,255,255,0.45)",
                        fontSize: "0.875rem",
                        mb: 4,
                        fontFamily: "'Sora', sans-serif",
                    }}
                >
                    Sign in to manage your projects & tasks
                </Typography>

                {/* Success Message */}
                {successMsg && (
                    <Alert
                        icon={<CheckCircleOutline />}
                        severity="success"
                        sx={{ mb: 3, borderRadius: "12px", fontFamily: "'Sora', sans-serif" }}
                    >
                        {successMsg}
                    </Alert>
                )}

                {/* Mobile Number */}
                <Typography sx={{ color: "rgba(255,255,255,0.6)", fontSize: "0.8rem", mb: 0.8, fontFamily: "'Sora', sans-serif", fontWeight: 500 }}>
                    Mobile Number
                </Typography>
                <TextField
                    fullWidth
                    name="mobileNumber"
                    placeholder="Enter 10-digit mobile number"
                    value={formData.mobileNumber}
                    onChange={handleChange}
                    error={!!errors.mobileNumber}
                    helperText={errors.mobileNumber}
                    inputProps={{ maxLength: 10 }}
                    sx={inputStyles}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <Typography sx={{ color: "rgba(255,255,255,0.3)", fontSize: "0.9rem" }}>+91</Typography>
                            </InputAdornment>
                        ),
                    }}
                />

                {/* Password */}
                <Typography sx={{ color: "rgba(255,255,255,0.6)", fontSize: "0.8rem", mb: 0.8, mt: 2.5, fontFamily: "'Sora', sans-serif", fontWeight: 500 }}>
                    Password
                </Typography>
                <TextField
                    fullWidth
                    name="password"
                    placeholder="Minimum 6 characters"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleChange}
                    error={!!errors.password}
                    helperText={errors.password}
                    sx={inputStyles}
                    slotProps={{
                        input: {
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton
                                        onClick={() => setShowPassword(!showPassword)}
                                        edge="end"
                                        sx={{ color: "rgba(255,255,255,0.3)" }}
                                    >
                                        {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        },
                        htmlInput: {
                            maxLength: 6,
                        }
                    }}
                />

                {/* Forgot Password */}
                <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
                    <Typography
                        sx={{
                            color: "#a78bfa", fontSize: "0.8rem",
                            cursor: "pointer", fontFamily: "'Sora', sans-serif",
                            "&:hover": { color: "#c4b5fd" }
                        }}
                    >
                        Forgot password?
                    </Typography>
                </Box>

                {/* Submit Button */}
                <Button
                    type="submit"
                    fullWidth
                    disabled={loading}
                    sx={{
                        mt: 3.5,
                        py: 1.6,
                        borderRadius: "14px",
                        background: "linear-gradient(135deg, #6366f1, #a855f7)",
                        color: "#fff",
                        fontFamily: "'Sora', sans-serif",
                        fontWeight: 600,
                        fontSize: "0.95rem",
                        letterSpacing: "0.3px",
                        textTransform: "none",
                        boxShadow: "0 8px 24px rgba(99,102,241,0.35)",
                        transition: "all 0.2s ease",
                        "&:hover": {
                            background: "linear-gradient(135deg, #4f46e5, #9333ea)",
                            boxShadow: "0 12px 32px rgba(99,102,241,0.5)",
                            transform: "translateY(-1px)",
                        },
                        "&:disabled": {
                            background: "rgba(99,102,241,0.4)",
                            color: "rgba(255,255,255,0.5)",
                        }
                    }}
                >
                    {loading ? <CircularProgress size={22} sx={{ color: "#fff" }} /> : "Sign In"}
                </Button>

                {/* Register */}
                <Typography align="center" sx={{ mt: 3, color: "rgba(255,255,255,0.35)", fontSize: "0.82rem", fontFamily: "'Sora', sans-serif" }}>
                    Don't have an account?{" "}
                    <Typography onClick={() => navigate("/register")} role="button" component="span" sx={{ color: "#a78bfa", cursor: "pointer", fontWeight: 600, "&:hover": { color: "#c4b5fd" } }}>
                        Register
                    </Typography>
                </Typography>
            </Box>
        </Box>
    );
};

// Reusable MUI TextField dark styles
const inputStyles = {
    "& .MuiOutlinedInput-root": {
        borderRadius: "12px",
        background: "rgba(255,255,255,0.05)",
        fontFamily: "'Sora', sans-serif",
        color: "#fff",
        fontSize: "0.9rem",
        "& fieldset": { borderColor: "rgba(255,255,255,0.12)" },
        "&:hover fieldset": { borderColor: "rgba(255,255,255,0.25)" },
        "&.Mui-focused fieldset": { borderColor: "#6366f1", borderWidth: "1.5px" },
        "&.Mui-error fieldset": { borderColor: "#f87171" },
    },
    "& .MuiInputBase-input::placeholder": { color: "rgba(255,255,255,0.2)", opacity: 1 },
    "& .MuiFormHelperText-root": { fontFamily: "'Sora', sans-serif", fontSize: "0.75rem", mt: 0.5 },
};

export default LoginForm;