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
    Grid,
} from "@mui/material";
import { Visibility, VisibilityOff, CheckCircleOutline } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import api from "../service/api";

interface FormData {
    firstName: string;
    lastName: string;
    mobileNumber: string;
    password: string;
}

interface FormErrors {
    firstName: string;
    lastName: string;
    mobileNumber: string;
    password: string;
}

const RegisterForm = () => {
    const [formData, setFormData] = useState<FormData>({
        firstName: "",
        lastName: "",
        mobileNumber: "",
        password: "",
    });

    const [errors, setErrors] = useState<FormErrors>({
        firstName: "",
        lastName: "",
        mobileNumber: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState("");
    const navigate = useNavigate();

    const validate = (): boolean => {
        let valid = true;
        const newErrors: FormErrors = { firstName: "", lastName: "", mobileNumber: "", password: "" };

        if (!formData.firstName.trim()) {
            newErrors.firstName = "First name is required";
            valid = false;
        } else if (formData.firstName.trim().length < 2) {
            newErrors.firstName = "First name must be at least 2 characters";
            valid = false;
        }

        if (!formData.lastName.trim()) {
            newErrors.lastName = "Last name is required";
            valid = false;
        } else if (formData.lastName.trim().length < 2) {
            newErrors.lastName = "Last name must be at least 2 characters";
            valid = false;
        }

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
        setErrors((prev) => ({ ...prev, [name]: "" }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setLoading(true);
        try {
         const response = await api.post("/user/register", formData);
            if (response.status === 201) {
                setSuccessMsg("Registration successful! Redirecting to login...");
                setTimeout(() => navigate("/"), 4000);
            }
        }
        catch (error: any) {
            console.error("Registration error:", error);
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
                py: 4,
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
                    maxWidth: 460,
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
                        fontSize: 26,
                        color: "#fff",
                        fontWeight: 700,
                    }}>
                        ✦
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
                    Join TaskFlow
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
                    Create your account and start managing tasks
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

                {/* First Name & Last Name side by side */}
                <Grid container spacing={2}>
                    <Grid size={6}>
                        <Typography sx={labelStyles}>First Name</Typography>
                        <TextField
                            fullWidth
                            name="firstName"
                            placeholder="John"
                            value={formData.firstName}
                            onChange={handleChange}
                            error={!!errors.firstName}
                            helperText={errors.firstName}
                            sx={inputStyles}
                        />
                    </Grid>
                    <Grid size={6}>
                        <Typography sx={labelStyles}>Last Name</Typography>
                        <TextField
                            fullWidth
                            name="lastName"
                            placeholder="Doe"
                            value={formData.lastName}
                            onChange={handleChange}
                            error={!!errors.lastName}
                            helperText={errors.lastName}
                            sx={inputStyles}
                        />
                    </Grid>
                </Grid>

                {/* Mobile Number */}
                <Typography sx={{ ...labelStyles, mt: 2.5 }}>Mobile Number</Typography>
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
                                <Typography sx={{ color: "rgba(255,255,255,0.3)", fontSize: "0.9rem" }}>
                                    +91
                                </Typography>
                            </InputAdornment>
                        ),
                    }}
                />

                {/* Password */}
                <Typography sx={{ ...labelStyles, mt: 2.5 }}>Password</Typography>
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
                        input:{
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
                        htmlInput:{
                            maxLength: 6,
                        }
                    }}
                />

                {/* Password strength hint */}
                {formData.password.length > 0 && (
                    <Box sx={{ display: "flex", gap: 0.5, mt: 1 }}>
                        {[1, 2, 3].map((level) => (
                            <Box
                                key={level}
                                sx={{
                                    flex: 1, height: 3, borderRadius: "4px",
                                    background: formData.password.length >= level * 3
                                        ? level === 1 ? "#f87171"
                                        : level === 2 ? "#facc15"
                                        : "#4ade80"
                                        : "rgba(255,255,255,0.1)",
                                    transition: "background 0.3s ease",
                                }}
                            />
                        ))}
                        <Typography sx={{
                            color: formData.password.length < 3 ? "#f87171"
                                : formData.password.length < 6 ? "#facc15" : "#4ade80",
                            fontSize: "0.7rem", fontFamily: "'Sora', sans-serif", ml: 0.5
                        }}>
                            {formData.password.length < 3 ? "Weak" : formData.password.length < 6 ? "Fair" : "Strong"}
                        </Typography>
                    </Box>
                )}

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
                        },
                    }}
                >
                    {loading ? <CircularProgress size={22} sx={{ color: "#fff" }} /> : "Create Account"}
                </Button>

                {/* Login redirect */}
                <Typography
                    align="center"
                    sx={{ mt: 3, color: "rgba(255,255,255,0.35)", fontSize: "0.82rem", fontFamily: "'Sora', sans-serif" }}
                >
                    Already have an account?{" "}
                    <Typography
                        role="button"
                        component="span"
                        onClick={() => navigate("/")}
                        sx={{
                            color: "#a78bfa", cursor: "pointer", fontWeight: 600,
                            "&:hover": { color: "#c4b5fd" },
                        }}
                    >
                        Sign In
                    </Typography>
                </Typography>
            </Box>
        </Box>
    );
};

// Label styles
const labelStyles = {
    color: "rgba(255,255,255,0.6)",
    fontSize: "0.8rem",
    mb: 0.8,
    fontFamily: "'Sora', sans-serif",
    fontWeight: 500,
};

// Input styles — same as LoginForm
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

export default RegisterForm;