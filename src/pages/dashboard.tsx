import { useEffect, useState } from "react";
import {
    Box, Typography, Button, TextField, Dialog, DialogTitle,
    DialogContent, DialogActions, IconButton, Chip, Table,
    TableBody, TableCell, TableContainer, TableHead, TableRow,
    Collapse, Tooltip, Avatar, Badge,
    Select,
    MenuItem,
    Pagination,
    TablePagination,
} from "@mui/material";
import {
    Add, ExpandMore, ExpandLess, Close, FolderSpecial,
    Assignment, CheckCircle, RadioButtonUnchecked, Schedule,
    Logout, Dashboard as DashIcon,
} from "@mui/icons-material";
import api from "../service/api";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import ProfileMenu from "../component/profile-update";

// ─── Types ─────────────────────────────────────────────────────────────────────
interface Task {
    _id: string;
    taskTitle: string;
    taskDescription: string;
    taskStatus: "pending" | "inprogress" | "completed";
    createdAt: string;
    dueDate?: Date;
}

interface Project {
    _id: string;
    projectName: string;
    tasks: Task[];
    createdAt: string;
    tasksCount: number;
}


// ─── Status config ─────────────────────────────────────────────────────────────
const statusConfig = {
    pending: { label: "Pending", color: "#94a3b8", bg: "rgba(148,163,184,0.12)", icon: <RadioButtonUnchecked sx={{ fontSize: 14 }} /> },
    inprogress: { label: "In Progress", color: "#f59e0b", bg: "rgba(245,158,11,0.12)", icon: <Schedule sx={{ fontSize: 14 }} /> },
    completed: { label: "Done", color: "#4ade80", bg: "rgba(74,222,128,0.12)", icon: <CheckCircle sx={{ fontSize: 14 }} /> },
};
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
        "&.Mui-error fieldset": { borderColor: "#f87171" },
    },
    "& .MuiInputBase-input::placeholder": { color: "rgba(255,255,255,0.2)", opacity: 1 },
    "& .MuiFormHelperText-root": { fontFamily: "'Sora', sans-serif", fontSize: "0.75rem" },
    "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.4)", fontFamily: "'Sora', sans-serif" },
    "& .MuiInputLabel-root.Mui-focused": { color: "#a78bfa" },
};

const dialogStyles = {
    "& .MuiDialog-paper": {
        background: "linear-gradient(145deg, #1a1730, #12101f)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "20px",
        boxShadow: "0 32px 80px rgba(0,0,0,0.6)",
        fontFamily: "'Sora', sans-serif",
        minWidth: { xs: "90vw", sm: 440 },
    },
};

const fieldLabelStyles = {
    color: "rgba(255,255,255,0.6)",
    fontSize: "0.8rem",
    mb: 0.8,
    fontFamily: "'Sora', sans-serif",
    fontWeight: 500,
};

const Dashboard = () => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [expandedProjects, setExpandedProjects] = useState<string[]>(["p1"]);

    const [projectDialogOpen, setProjectDialogOpen] = useState(false);
    const [projectTitle, setProjectTitle] = useState("");
    const [projectError, setProjectError] = useState("");

    const [taskDialogOpen, setTaskDialogOpen] = useState(false);
    const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
    const [taskForm, setTaskForm] = useState({ title: "", description: "", dueDate: null });
    const [taskErrors, setTaskErrors] = useState({ title: "", description: "", dueDate: null });
    const [filterState, setFilterState] = useState<{ [projectId: string]: { statusFilter: "pending" | "inprogress" | "completed" } }>({});
    const [searchTerm, setSearchTerm] = useState<{ [projectId: string]: string }>({});
    const [pageNumber, setPageNumber] = useState<{ [projectId: string]: number }>({});

    const toggleProject = (id: string) => {
        setExpandedProjects((prev) =>
            prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
        );
    };

    const handleCreateProject = async () => {
        if (!projectTitle.trim()) {
            setProjectError("Project title is required");
            return;
        }
        try {
            const response = await api.post("/project/create", { projectName: projectTitle });
            if (response?.status === 201) {
                console.log("Project created successfully:", response);
                const newProject = {
                    ...response.data.project,
                    tasks: response.data.project.tasks || []
                };
                setProjects((prev) => [newProject, ...prev]);
                setExpandedProjects((prev) => [newProject._id, ...prev]);
                setProjectTitle("");
                setProjectError("");
                setProjectDialogOpen(false);
            }
        }
        catch (error) {
            console.error("Error creating project:", error);
        }
    };

    const openAddTask = (projectId: string) => {
        setActiveProjectId(projectId);
        setTaskForm({ title: "", description: "", dueDate: null });
        setTaskErrors({ title: "", description: "", dueDate: null });
        setTaskDialogOpen(true);
    };

    const handleCreateTask = async () => {
        const errors = { title: "", description: "", dueDate: null };
        let valid = true;
        if (!taskForm.title.trim()) { errors.title = "Task title is required"; valid = false; }
        if (!taskForm.description.trim()) { errors.description = "Task description is required"; valid = false; }
        setTaskErrors(errors);
        if (!valid) return;
        const payload = {
            taskTitle: taskForm.title.trim(),
            taskDescription: taskForm.description.trim(),
            projectId: activeProjectId,
            dueDate: taskForm.dueDate ? dayjs(taskForm.dueDate).toISOString() : null,
        }
        try {
            const response = await api.post("/task/create", payload);
            if (response.status === 201) {
                console.log("Task created successfully:", response);
                const newTask = response.data.task;
                setProjects((prev) =>
                    prev.map((p) =>
                        p._id === activeProjectId ? { ...p, tasks: [...p.tasks, newTask] } : p
                    )
                );
                setTaskDialogOpen(false);
            }
        } catch (error) {
            console.error("Error creating task:", error);
        }
    };

    const getProjectDetails = async (searchTerm?: string) => {
        try {
            const projectIdKey = activeProjectId ?? "";
            const response = await api.get(`project/details?status=${filterState[projectIdKey]?.statusFilter || ""}&searchTerm=${searchTerm || ""}&projectId=${projectIdKey}&limit=6&page=${pageNumber[projectIdKey] || 1}`);
            if (response.status === 200) {
                console.log("Project details fetched successfully:", response);
                if (activeProjectId) {
                    console.log("Updating tasks for project:", activeProjectId);
                    setProjects((prev) =>
                        prev?.map((p) => {
                            if (p?._id === activeProjectId) {
                                const updatedProject = response?.data?.projects?.find(
                                    (proj: any) => proj._id === activeProjectId
                                );
                                return { ...p, tasks: updatedProject?.tasks || [] };
                            }
                            return p;
                        })
                    );
                } else {
                    setProjects(response.data.projects);
                    setExpandedProjects(response.data.projects.map((p: any) => p._id));
                }

            }
        } catch (error) {
            console.error("Error fetching project details:", error);
        }
    }

    const handleSearch = (e: any, projectId: string) => {
        setActiveProjectId(projectId);
        const { value } = e.target;
        setSearchTerm((prev) => ({ ...prev, [projectId]: value }));
        if (value.length >= 3) {
            getProjectDetails(value);
        }
        if (value === "") {
            getProjectDetails(value);
        }
        console.log("Search term updated:", searchTerm);
    }

    useEffect(() => {
        getProjectDetails();
    }, [filterState, pageNumber])

    useEffect(() => {
        console.log("Projects updated:", projects);
    }, [projects])
    return (
        <Box sx={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)",
            fontFamily: "'Sora', sans-serif",
            display: "flex",
        }}>

            <Box sx={{ flex: 1, px: { xs: 2, sm: 4 }, py: 4, overflowY: "auto" }}>
                <ProfileMenu />
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 4, flexWrap: "wrap", gap: 2 }}>
                    <Box>
                        <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: "0.8rem", fontFamily: "'Sora', sans-serif", mb: 0.3 }}>
                            Good morning 👋
                        </Typography>
                        <Typography variant="h5" sx={{ color: "#fff", fontWeight: 700, fontFamily: "'Sora', sans-serif", letterSpacing: "-0.3px" }}>
                            My Dashboard
                        </Typography>
                    </Box>
                    <Button
                        onClick={() => { setProjectTitle(""); setProjectError(""); setProjectDialogOpen(true); }}
                        startIcon={<Add />}
                        sx={{
                            background: "linear-gradient(135deg, #6366f1, #a855f7)",
                            color: "#fff", borderRadius: "12px", px: 2.5, py: 1.1,
                            fontFamily: "'Sora', sans-serif", fontWeight: 600, fontSize: "0.875rem",
                            textTransform: "none", boxShadow: "0 8px 24px rgba(99,102,241,0.35)",
                            "&:hover": { background: "linear-gradient(135deg, #4f46e5, #9333ea)", transform: "translateY(-1px)", boxShadow: "0 12px 28px rgba(99,102,241,0.45)" },
                            transition: "all 0.2s ease",
                        }}
                    >
                        New Project
                    </Button>
                </Box>


                {projects.length === 0 ? (
                    <Box sx={{
                        textAlign: "center", py: 10,
                        background: "rgba(255,255,255,0.03)",
                        border: "1px dashed rgba(255,255,255,0.1)",
                        borderRadius: "20px",
                    }}>
                        <FolderSpecial sx={{ fontSize: 48, color: "rgba(255,255,255,0.15)", mb: 2 }} />
                        <Typography sx={{ color: "rgba(255,255,255,0.4)", fontFamily: "'Sora', sans-serif" }}>
                            No projects yet. Create your first one!
                        </Typography>
                    </Box>
                ) : (
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                        {projects?.map((project) => {
                            const isExpanded = project._id && expandedProjects.includes(project._id);
                            return (
                                <Box key={project?._id} sx={{
                                    background: "rgba(255,255,255,0.04)",
                                    border: "1px solid rgba(255,255,255,0.08)",
                                    borderRadius: "20px",
                                    backdropFilter: "blur(12px)",
                                    overflow: "hidden",
                                    transition: "border-color 0.2s ease",
                                    "&:hover": { borderColor: "rgba(99,102,241,0.3)" },
                                }}>
                                    {/* Project Header */}
                                    <Box sx={{
                                        display: "flex", alignItems: "center",
                                        justifyContent: "space-between",
                                        px: 3, py: 2.5, cursor: "pointer",
                                        flexWrap: "wrap", gap: 2,
                                    }}
                                    >
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                                            <Box sx={{
                                                width: 40, height: 40, borderRadius: "12px",
                                                background: "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(168,85,247,0.3))",
                                                border: "1px solid rgba(99,102,241,0.3)",
                                                display: "flex", alignItems: "center", justifyContent: "center",
                                            }}>
                                                <FolderSpecial sx={{ color: "#a78bfa", fontSize: 20 }} />
                                            </Box>
                                            <Box>
                                                <Typography sx={{ color: "#fff", fontWeight: 600, fontFamily: "'Sora', sans-serif", fontSize: "1rem" }}>
                                                    {project?.projectName}
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                                            <Select
                                                value={filterState?.[project._id]?.statusFilter || "pending"}
                                                onChange={(e) => {
                                                    setActiveProjectId(project._id);
                                                    setFilterState(prev => ({
                                                        ...prev,
                                                        [project._id]: { statusFilter: e.target.value }
                                                    }))
                                                }}
                                                sx={{ borderRadius: "12px", background: "rgba(255,255,255,0.04)", color: "#fff", fontFamily: "'Sora', sans-serif", fontSize: "0.82rem", minWidth: 155, "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.12)" }, "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.25)" }, "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#6366f1" }, "& .MuiSvgIcon-root": { color: "rgba(255,255,255,0.4)" } }}
                                                MenuProps={{ PaperProps: { sx: { background: "linear-gradient(145deg, #1a1730, #12101f)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px", boxShadow: "0 16px 40px rgba(0,0,0,0.5)", mt: 0.5 } } }}>
                                                {[{ value: "pending", label: "Pending" }, { value: "inprogress", label: "In Progress" }, { value: "completed", label: "Done" }].map((opt) => (
                                                    <MenuItem key={opt.value} value={opt.value} sx={{ color: "rgba(255,255,255,0.8)", fontFamily: "'Sora', sans-serif", fontSize: "0.82rem", borderRadius: "8px", mx: 0.5, "&:hover": { background: "rgba(99,102,241,0.2)" }, "&.Mui-selected": { background: "rgba(99,102,241,0.25) !important", color: "#fff" } }}>
                                                        {opt.label}
                                                    </MenuItem>
                                                ))}
                                            </Select>

                                            <TextField size="small" placeholder="Search tasks by name..."
                                                onChange={(e) => handleSearch(e, project._id)}
                                                value={searchTerm[project._id] || ""}
                                                sx={{ flex: 1, zIndex: 9999, minWidth: 180, ...inputStyles, "& .MuiOutlinedInput-root": { ...inputStyles["& .MuiOutlinedInput-root"], fontSize: "0.82rem" } }}
                                            />
                                            <Badge badgeContent={project.tasks.length} color="primary" sx={{ "& .MuiBadge-badge": { background: "rgba(99,102,241,0.8)", fontFamily: "'Sora', sans-serif", fontSize: "0.7rem" } }}>
                                                <Box sx={{ width: 8 }} />
                                            </Badge>

                                            <Button
                                                size="small"
                                                startIcon={<Add />}
                                                onClick={(e) => { e.stopPropagation(); openAddTask(project._id); }}
                                                sx={{
                                                    color: "#a78bfa", border: "1px solid rgba(99,102,241,0.3)",
                                                    borderRadius: "10px", px: 1.5, py: 0.6,
                                                    fontFamily: "'Sora', sans-serif", fontSize: "0.78rem",
                                                    textTransform: "none", fontWeight: 500,
                                                    "&:hover": { background: "rgba(99,102,241,0.15)", borderColor: "#a78bfa" },
                                                }}
                                            >
                                                Add Task
                                            </Button>

                                            <IconButton size="small" sx={{ color: "rgba(255,255,255,0.4)" }} onClick={() => toggleProject(project._id)}>
                                                {isExpanded ? <ExpandLess /> : <ExpandMore />}
                                            </IconButton>
                                        </Box>
                                    </Box>
                                    <Collapse in={isExpanded || false}>
                                        <Box sx={{ px: 3, pb: 2.5 }}>
                                            {project.tasks.length === 0 ? (
                                                <Box sx={{
                                                    textAlign: "center", py: 4,
                                                    border: "1px dashed rgba(255,255,255,0.07)",
                                                    borderRadius: "12px",
                                                }}>
                                                    <Assignment sx={{ fontSize: 32, color: "rgba(255,255,255,0.12)", mb: 1 }} />
                                                    <Typography sx={{ color: "rgba(255,255,255,0.3)", fontSize: "0.85rem", fontFamily: "'Sora', sans-serif" }}>
                                                        No tasks yet — add your first task!
                                                    </Typography>
                                                </Box>
                                            ) : (
                                                <TableContainer sx={{
                                                    borderRadius: "14px",
                                                    border: "1px solid rgba(255,255,255,0.07)",
                                                    overflow: "hidden",
                                                }}>
                                                    <Table size="small">
                                                        <TableHead>
                                                            <TableRow sx={{ background: "rgba(255,255,255,0.04)" }}>
                                                                {["#", "Task Title", "Description", "Status", "Due Date"].map((col) => (
                                                                    <TableCell key={col} sx={{
                                                                        color: "rgba(255,255,255,0.4)", fontSize: "0.72rem",
                                                                        fontFamily: "'Sora', sans-serif", fontWeight: 600,
                                                                        borderBottom: "1px solid rgba(255,255,255,0.07)",
                                                                        textTransform: "uppercase", letterSpacing: "0.5px",
                                                                        py: 1.5,
                                                                    }}>
                                                                        {col}
                                                                    </TableCell>
                                                                ))}
                                                            </TableRow>
                                                        </TableHead>
                                                        <TableBody>
                                                            {project?.tasks.map((task, idx) => (
                                                                <TableRow key={task?._id} sx={{
                                                                    "&:hover": { background: "rgba(255,255,255,0.03)" },
                                                                    "&:last-child td": { borderBottom: "none" },
                                                                }}>
                                                                    <TableCell sx={{ color: "rgba(255,255,255,0.25)", fontSize: "0.8rem", fontFamily: "'Sora', sans-serif", borderBottom: "1px solid rgba(255,255,255,0.05)", py: 1.8, width: 40 }}>
                                                                        {idx + 1}
                                                                    </TableCell>
                                                                    <TableCell sx={{ color: "#fff", fontSize: "0.875rem", fontFamily: "'Sora', sans-serif", fontWeight: 500, borderBottom: "1px solid rgba(255,255,255,0.05)", py: 1.8, maxWidth: 160 }}>
                                                                        {task.taskTitle}
                                                                    </TableCell>
                                                                    <TableCell sx={{ color: "rgba(255,255,255,0.45)", fontSize: "0.82rem", fontFamily: "'Sora', sans-serif", borderBottom: "1px solid rgba(255,255,255,0.05)", py: 1.8, maxWidth: 240 }}>
                                                                        <Tooltip title={task.taskDescription} arrow>
                                                                            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "block", maxWidth: 220 }}>
                                                                                {task.taskDescription}
                                                                            </span>
                                                                        </Tooltip>
                                                                    </TableCell>
                                                                    <TableCell sx={{ borderBottom: "1px solid rgba(255,255,255,0.05)", py: 1.8 }}>
                                                                        <Chip
                                                                            icon={statusConfig[task?.taskStatus]?.icon}
                                                                            label={statusConfig[task?.taskStatus]?.label}
                                                                            size="small"
                                                                            sx={{
                                                                                background: statusConfig[task?.taskStatus]?.bg,
                                                                                color: statusConfig[task?.taskStatus]?.color,
                                                                                border: `1px solid ${statusConfig[task.taskStatus].color}30`,
                                                                                fontFamily: "'Sora', sans-serif",
                                                                                fontSize: "0.72rem", fontWeight: 600,
                                                                                "& .MuiChip-icon": { color: statusConfig[task.taskStatus].color },
                                                                            }}
                                                                        />
                                                                    </TableCell>
                                                                    <TableCell sx={{ color: "rgba(255,255,255,0.3)", fontSize: "0.78rem", fontFamily: "'Sora', sans-serif", borderBottom: "1px solid rgba(255,255,255,0.05)", py: 1.8 }}>
                                                                        {task?.dueDate ? dayjs(task.dueDate).format("MMM D, YYYY") : "No due date"}
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))}
                                                        </TableBody>
                                                    </Table>
                                                    <TablePagination
                                                        component="div"
                                                        count={project.tasksCount}
                                                        page={(pageNumber[project._id] || 1) - 1}
                                                        rowsPerPage={6}
                                                        rowsPerPageOptions={[]}
                                                        onPageChange={(_, newPage) => {
                                                            const maxPage = Math.max(1, Math.ceil(project.tasksCount / 6));
                                                            setActiveProjectId(project._id);
                                                            setPageNumber(prev => ({
                                                                ...prev,
                                                                [project._id]: Math.min(newPage + 1, maxPage)
                                                            }));
                                                        }}
                                                        sx={{
                                                            color: "rgba(255,255,255,0.4)",
                                                            borderTop: "1px solid rgba(255,255,255,0.06)",
                                                            "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": {
                                                                fontFamily: "'Sora', sans-serif",
                                                                fontSize: "0.78rem",
                                                                color: "rgba(255,255,255,0.4)"
                                                            },
                                                            "& .MuiTablePagination-select": {
                                                                color: "rgba(255,255,255,0.7)",
                                                                fontFamily: "'Sora', sans-serif"
                                                            },
                                                            "& .MuiTablePagination-actions button": {
                                                                color: "rgba(255,255,255,0.5)",
                                                                "&:hover": {
                                                                    color: "#a78bfa",
                                                                    background: "rgba(99,102,241,0.15)",
                                                                    borderRadius: "8px"
                                                                },
                                                                "&.Mui-disabled": { color: "rgba(255,255,255,0.15)" }
                                                            },
                                                            "& .MuiSvgIcon-root": { color: "rgba(255,255,255,0.4)" }
                                                        }}
                                                    />
                                                </TableContainer>
                                            )}
                                        </Box>
                                    </Collapse>
                                </Box>
                            );
                        })}
                    </Box>
                )}
            </Box>

            {/* ── Create Project Dialog ── */}
            <Dialog open={projectDialogOpen} onClose={() => setProjectDialogOpen(false)} sx={dialogStyles}>
                <DialogTitle sx={{ pb: 1, pt: 3, px: 3 }}>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <Box>
                            <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: "1.1rem", fontFamily: "'Sora', sans-serif" }}>
                                New Project
                            </Typography>
                            <Typography sx={{ color: "rgba(255,255,255,0.35)", fontSize: "0.8rem", fontFamily: "'Sora', sans-serif" }}>
                                Give your project a name to get started
                            </Typography>
                        </Box>
                        <IconButton onClick={() => setProjectDialogOpen(false)} sx={{ color: "rgba(255,255,255,0.3)", "&:hover": { color: "#fff" } }}>
                            <Close fontSize="small" />
                        </IconButton>
                    </Box>
                </DialogTitle>
                <DialogContent sx={{ px: 3, py: 2 }}>
                    <Typography sx={{ color: "rgba(255,255,255,0.6)", fontSize: "0.8rem", mb: 0.8, fontFamily: "'Sora', sans-serif", fontWeight: 500 }}>
                        Project Title
                    </Typography>
                    <TextField
                        fullWidth autoFocus
                        placeholder="e.g. E-commerce Platform"
                        value={projectTitle}
                        onChange={(e) => { setProjectTitle(e.target.value); setProjectError(""); }}
                        error={!!projectError}
                        helperText={projectError}
                        onKeyDown={(e) => e.key === "Enter" && handleCreateProject()}
                        sx={inputStyles}
                    />
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
                    <Button onClick={() => setProjectDialogOpen(false)} sx={{ color: "rgba(255,255,255,0.4)", fontFamily: "'Sora', sans-serif", textTransform: "none", borderRadius: "10px" }}>
                        Cancel
                    </Button>
                    <Button onClick={handleCreateProject} sx={{
                        background: "linear-gradient(135deg, #6366f1, #a855f7)", color: "#fff",
                        borderRadius: "10px", px: 3, fontFamily: "'Sora', sans-serif",
                        fontWeight: 600, textTransform: "none",
                        "&:hover": { background: "linear-gradient(135deg, #4f46e5, #9333ea)" },
                    }}>
                        Create Project
                    </Button>
                </DialogActions>
            </Dialog>

            <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Dialog open={taskDialogOpen} onClose={() => setTaskDialogOpen(false)} sx={dialogStyles}>
                    <DialogTitle sx={{ pb: 1, pt: 3, px: 3 }}>
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <Box>
                                <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: "1.1rem", fontFamily: "'Sora', sans-serif" }}>
                                    Add Task
                                </Typography>
                                <Typography sx={{ color: "rgba(255,255,255,0.35)", fontSize: "0.8rem", fontFamily: "'Sora', sans-serif" }}>
                                    {projects.find((p) => p._id === activeProjectId)?.projectName}
                                </Typography>
                            </Box>
                            <IconButton onClick={() => setTaskDialogOpen(false)} sx={{ color: "rgba(255,255,255,0.3)", "&:hover": { color: "#fff" } }}>
                                <Close fontSize="small" />
                            </IconButton>
                        </Box>
                    </DialogTitle>

                    <DialogContent sx={{ px: 3, py: 2, display: "flex", flexDirection: "column", gap: 2.5 }}>

                        {/* Task Title */}
                        <Box>
                            <Typography sx={fieldLabelStyles}>Task Title</Typography>
                            <TextField
                                fullWidth autoFocus
                                placeholder="e.g. Design landing page"
                                value={taskForm.title}
                                onChange={(e) => { setTaskForm((p) => ({ ...p, title: e.target.value })); setTaskErrors((p) => ({ ...p, title: "" })); }}
                                error={!!taskErrors.title}
                                helperText={taskErrors.title}
                                sx={inputStyles}
                            />
                        </Box>

                        {/* Task Description */}
                        <Box>
                            <Typography sx={fieldLabelStyles}>Task Description</Typography>
                            <TextField
                                fullWidth multiline rows={3}
                                placeholder="Describe what needs to be done..."
                                value={taskForm.description}
                                onChange={(e) => { setTaskForm((p) => ({ ...p, description: e.target.value })); setTaskErrors((p) => ({ ...p, description: "" })); }}
                                error={!!taskErrors.description}
                                helperText={taskErrors.description}
                                sx={inputStyles}
                            />
                        </Box>

                        {/* Due Date */}
                        <Box>
                            <Typography sx={fieldLabelStyles}>Due Date</Typography>
                            <DatePicker
                                value={taskForm?.dueDate}
                                onChange={(newDate) => {
                                    setTaskForm((p: any) => ({ ...p, dueDate: newDate }));
                                    setTaskErrors((p: any) => ({ ...p, dueDate: "" }));
                                }}
                                disablePast // 🔒 disables all past dates
                                slotProps={{
                                    textField: {
                                        fullWidth: true,
                                        placeholder: "Select due date",
                                        error: !!taskErrors?.dueDate,
                                        helperText: taskErrors?.dueDate,
                                        sx: {
                                            ...inputStyles,
                                            // Calendar icon color
                                            "& .MuiIconButton-root": {
                                                color: "rgba(255,255,255,0.3)",
                                                "&:hover": { color: "#a78bfa" },
                                            },
                                        },
                                    },
                                    // Style the calendar popup itself
                                    popper: {
                                        sx: {
                                            "& .MuiPaper-root": {
                                                background: "linear-gradient(145deg, #1a1730, #12101f)",
                                                border: "1px solid rgba(255,255,255,0.08)",
                                                borderRadius: "16px",
                                                boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
                                                fontFamily: "'Sora', sans-serif",
                                            },
                                            // Header (month/year navigation)
                                            "& .MuiPickersCalendarHeader-root": {
                                                color: "#fff",
                                            },
                                            "& .MuiPickersArrowSwitcher-button": {
                                                color: "rgba(255,255,255,0.5)",
                                                "&:hover": { color: "#a78bfa", background: "rgba(99,102,241,0.15)" },
                                            },
                                            "& .MuiPickersCalendarHeader-label": {
                                                color: "#fff",
                                                fontFamily: "'Sora', sans-serif",
                                                fontWeight: 600,
                                                fontSize: "0.9rem",
                                            },
                                            // Day labels (Sun, Mon...)
                                            "& .MuiDayCalendar-weekDayLabel": {
                                                color: "rgba(255,255,255,0.3)",
                                                fontFamily: "'Sora', sans-serif",
                                                fontSize: "0.75rem",
                                            },
                                            // All day numbers
                                            "& .MuiPickersDay-root": {
                                                color: "rgba(255,255,255,0.8)",
                                                fontFamily: "'Sora', sans-serif",
                                                fontSize: "0.82rem",
                                                borderRadius: "10px",
                                                "&:hover": {
                                                    background: "rgba(99,102,241,0.2)",
                                                    color: "#fff",
                                                },
                                            },
                                            // Selected day
                                            "& .MuiPickersDay-root.Mui-selected": {
                                                background: "linear-gradient(135deg, #6366f1, #a855f7) !important",
                                                color: "#fff !important",
                                                fontWeight: 700,
                                                boxShadow: "0 4px 12px rgba(99,102,241,0.4)",
                                            },
                                            // Today's date highlight
                                            "& .MuiPickersDay-today": {
                                                border: "1px solid rgba(99,102,241,0.5) !important",
                                                color: "#a78bfa",
                                            },
                                            // Disabled (past) dates
                                            "& .MuiPickersDay-root.Mui-disabled": {
                                                color: "rgba(255,255,255,0.15) !important",
                                            },
                                            // Year/month switcher view
                                            "& .MuiPickersYear-yearButton": {
                                                color: "rgba(255,255,255,0.7)",
                                                fontFamily: "'Sora', sans-serif",
                                                borderRadius: "10px",
                                                "&:hover": { background: "rgba(99,102,241,0.2)" },
                                                "&.Mui-selected": {
                                                    background: "linear-gradient(135deg, #6366f1, #a855f7) !important",
                                                    color: "#fff !important",
                                                },
                                            },
                                        },
                                    },
                                }}
                            />
                        </Box>

                    </DialogContent>

                    <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
                        <Button
                            onClick={() => setTaskDialogOpen(false)}
                            sx={{ color: "rgba(255,255,255,0.4)", fontFamily: "'Sora', sans-serif", textTransform: "none", borderRadius: "10px" }}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleCreateTask}
                            sx={{
                                background: "linear-gradient(135deg, #6366f1, #a855f7)", color: "#fff",
                                borderRadius: "10px", px: 3, fontFamily: "'Sora', sans-serif",
                                fontWeight: 600, textTransform: "none",
                                "&:hover": { background: "linear-gradient(135deg, #4f46e5, #9333ea)" },
                            }}
                        >
                            Add Task
                        </Button>
                    </DialogActions>
                </Dialog>
            </LocalizationProvider>
        </Box>
    );
};

export default Dashboard;