import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "@/components/Logo";
import { LogOut, Briefcase, Plus, BarChart3, Users, Settings, Bell, Mail, Heart } from "lucide-react";

interface Mentee {
  id: string;
  name: string;
  email: string;
  activeProjects: number;
}

interface Project {
  id: string;
  menteeId: string;
  title: string;
  goal: string;
  expectedResults: string;
  projectStatus: "pending" | "under_review" | "redo" | "completed";
  mentorComments?: string;
  menteeThoughtProcess?: string;
  menteeResult?: string;
  employerRecommendation?: "beginner" | "intermediate" | "advanced";
}

const sampleMentees: Mentee[] = [
  {
    id: "1",
    name: "Alex Thompson",
    email: "alex@example.com",
    activeProjects: 1,
  },
  {
    id: "2",
    name: "Maya Patel",
    email: "maya@example.com",
    activeProjects: 1,
  },
  {
    id: "3",
    name: "Liam Murphy",
    email: "liam@example.com",
    activeProjects: 1,
  },
];

const sampleProjects: Project[] = [
  {
    id: "1",
    menteeId: "1",
    title: "Build ML Pipeline",
    goal: "Create end-to-end ML pipeline for data analysis",
    expectedResults:
      "Functional pipeline that processes 1000+ records with 95% accuracy",
    projectStatus: "pending",
    menteeThoughtProcess: "I decided to use TensorFlow for the pipeline as it provides excellent support for data preprocessing and model training. I followed an iterative approach starting with data exploration, then feature engineering, and finally model selection.",
    menteeResult: "https://github.com/example/ml-pipeline",
  },
  {
    id: "2",
    menteeId: "2",
    title: "Web Scraper",
    goal: "Extract data from multiple websites",
    expectedResults:
      "Scraper handling 10+ sites with error handling and data validation",
    projectStatus: "under_review",
    mentorComments: "Good implementation with proper error handling",
    menteeThoughtProcess: "I used BeautifulSoup for HTML parsing and implemented retry logic with exponential backoff. I also added rate limiting to respect the websites' terms of service and prevent blocking.",
    menteeResult: "https://github.com/example/web-scraper",
  },
  {
    id: "3",
    menteeId: "3",
    title: "API Development",
    goal: "Build RESTful API for ecommerce platform",
    expectedResults:
      "Complete API with authentication, 20+ endpoints, and 90% test coverage",
    projectStatus: "pending",
    menteeThoughtProcess: "I designed the API using Express.js following REST principles. I implemented JWT authentication, created comprehensive route handlers, and wrote unit tests for critical paths.",
    menteeResult: "https://github.com/example/ecommerce-api",
  },
];

type Tab = "mentees" | "projects" | "analytics" | "settings" | "community";

export default function MentorDashboard() {
  const navigate = useNavigate();

  // Redirect to admin dashboard if the user is an admin
  useEffect(() => {
    const role = localStorage.getItem("userRole");
    const email = localStorage.getItem("userEmail");
    if (role === "admin" || (email && email.toLowerCase().includes("admin"))) {
      navigate("/admin/dashboard");
    }
  }, [navigate]);

  const [activeTab, setActiveTab] = useState<Tab>("mentees");
  const [mentees] = useState<Mentee[]>(sampleMentees);
  const [projects, setProjects] = useState<Project[]>(sampleProjects);
  const [selectedMentee, setSelectedMentee] = useState<Mentee | null>(null);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [projectForm, setProjectForm] = useState({
    title: "",
    goal: "",
    expectedResults: "",
    menteeId: "",
  });
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedProjectForReview, setSelectedProjectForReview] = useState<Project | null>(null);
  const [mentorComments, setMentorComments] = useState("");
  const [menteeSearch, setMenteeSearch] = useState("");
  const [projectSearch, setProjectSearch] = useState("");
  const [showResultContent, setShowResultContent] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [employerRecommendation, setEmployerRecommendation] = useState<"beginner" | "intermediate" | "advanced" | "">("");
  const [projectStatus, setProjectStatus] = useState<"pending" | "under_review" | "redo" | "completed" | "">("") ;

  const handleLogout = () => {
    localStorage.removeItem("userRole");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("authToken");
    navigate("/login");
  };

  const menteeProjects = selectedMentee
    ? projects.filter((p) => p.menteeId === selectedMentee.id)
    : [];

  const totalProjects = projects.length;
  const completedProjects = projects.filter((p) => p.projectStatus === "completed")
    .length;

  const handleCreateProject = () => {
    if (
      projectForm.title &&
      projectForm.goal &&
      projectForm.expectedResults &&
      projectForm.menteeId
    ) {
      const newProject: Project = {
        id: (projects.length + 1).toString(),
        menteeId: projectForm.menteeId,
        title: projectForm.title,
        goal: projectForm.goal,
        expectedResults: projectForm.expectedResults,
        projectStatus: "pending",
      };
      setProjects([...projects, newProject]);
      setProjectForm({ title: "", goal: "", expectedResults: "", menteeId: "" });
      setShowProjectModal(false);
    }
  };

  const handleChangeProjectStatus = (projectId: string, newStatus: "pending" | "under_review" | "redo" | "completed") => {
    const updatedProjects = projects.map((p) =>
      p.id === projectId
        ? { ...p, projectStatus: newStatus }
        : p
    );
    setProjects(updatedProjects);
  };

  const handleSaveComments = () => {
    if (selectedProjectForReview && projectStatus) {
      const updatedProjects = projects.map((p) =>
        p.id === selectedProjectForReview.id
          ? {
              ...p,
              mentorComments,
              employerRecommendation: employerRecommendation || undefined,
              projectStatus: projectStatus as "pending" | "under_review" | "redo" | "completed",
            }
          : p
      );
      setProjects(updatedProjects);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
      setTimeout(() => {
        setShowReviewModal(false);
        setSelectedProjectForReview(null);
        setMentorComments("");
        setShowResultContent(false);
        setEmployerRecommendation("");
        setProjectStatus("");
      }, 1500);
    }
  };

  const handleOpenGmail = () => {
    window.open('https://mail.google.com/mail/u/0/#inbox?compose=new', '_blank');
  };

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="sticky top-0 z-40 skillgo-header">
        <div className="container flex h-20 items-center justify-between">
          <Logo size="lg" />
        </div>
      </header>

      <div className="container py-8 px-4 max-w-[1600px]">
        {/* Tabs */}
        <div className="flex mb-8 border-b border-border items-center">
          <div className="flex gap-6">
          <button
            onClick={() => {
              setActiveTab("mentees");
              setSelectedMentee(null);
            }}
            className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === "mentees"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              Mentees
            </div>
          </button>
          <button
            onClick={() => setActiveTab("projects")}
            className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === "projects"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <div className="flex items-center gap-1">
              <Briefcase className="h-4 w-4" />
              Projects
            </div>
          </button>
          <button
            onClick={() => setActiveTab("analytics")}
            className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === "analytics"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <div className="flex items-center gap-1">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </div>
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === "settings"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <div className="flex items-center gap-1">
              <Settings className="h-4 w-4" />
              Settings
            </div>
          </button>
          <button
            onClick={() => setActiveTab("community")}
            className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === "community"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <div className="flex items-center gap-1">
              <Heart className="h-4 w-4" />
              Community
            </div>
          </button>
          </div>
          <div className="flex gap-2 ml-auto">
            <button
              onClick={handleOpenGmail}
              className="flex items-center gap-2 px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors relative border-b-2 border-transparent"
              title="Send Email"
            >
              <Mail className="h-5 w-5" />
            </button>
            <button
              className="flex items-center gap-2 px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors relative border-b-2 border-transparent"
              title="Notifications"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full"></span>
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-6 py-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors border-b-2 border-transparent"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === "mentees" && (
          <>
            {selectedMentee ? (
              // Mentee Details View
              <div className="bg-background rounded-lg border-2 border-primary/15 p-8 shadow-sm" style={{ background: "linear-gradient(135deg, hsl(0 0% 100%) 0%, hsla(215, 30%, 96%) 100%)" }}>
                <button
                  onClick={() => setSelectedMentee(null)}
                  className="mb-6 text-sm text-primary hover:text-primary/80 transition-colors"
                >
                  ← Back to My Mentees
                </button>

                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-foreground mb-2">
                    {selectedMentee.name}
                  </h2>
                  <p className="text-muted-foreground mb-6">
                    {selectedMentee.email}
                  </p>

                </div>

                {/* Projects List */}
                <div>
                  <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                    <Briefcase className="h-5 w-5" />
                    Active Projects
                  </h3>
                  <div className="space-y-4">
                    {menteeProjects.length > 0 ? (
                      menteeProjects.map((project, index) => (
                        <div
                          key={project.id || `mentee-project-${index}`}
                          className="p-6 rounded-lg border border-border bg-muted/30 hover:border-primary/50 transition-colors"
                        >
                          <h4 className="font-bold text-foreground mb-3">
                            {project.title}
                          </h4>

                          <div className="space-y-4">
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">
                                Goal
                              </p>
                              <p className="text-sm text-foreground">
                                {project.goal}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">
                                Expected Results
                              </p>
                              <p className="text-sm text-foreground">
                                {project.expectedResults}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-muted-foreground text-sm">
                        No active projects. Go to Projects tab to assign one.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              // Mentees List View
              <>
                <div className="mb-6">
                  <div className="flex gap-4 items-center mb-4">
                    <input
                      type="text"
                      placeholder="Search mentees by name or email..."
                      value={menteeSearch}
                      onChange={(e) => setMenteeSearch(e.target.value)}
                      className="flex-1 px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Showing{" "}
                    <span className="font-bold text-foreground">
                      {mentees.filter((m) =>
                        m.name.toLowerCase().includes(menteeSearch.toLowerCase()) ||
                        m.email.toLowerCase().includes(menteeSearch.toLowerCase())
                      ).length}
                    </span>{" "}
                    of{" "}
                    <span className="font-bold text-foreground">
                      {mentees.length}
                    </span>{" "}
                    my mentees
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {mentees
                    .filter((m) =>
                      m.name.toLowerCase().includes(menteeSearch.toLowerCase()) ||
                      m.email.toLowerCase().includes(menteeSearch.toLowerCase())
                    )
                    .map((mentee) => (
                    <div
                      key={mentee.id}
                      onClick={() => setSelectedMentee(mentee)}
                      className="skillgo-card p-6 cursor-pointer flex flex-col text-center"
                    >
                      <h3 className="text-xl font-bold text-primary mb-2">
                        {mentee.name}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        {mentee.email}
                      </p>
                      <div className="flex-1 mb-4">
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedMentee(mentee);
                        }}
                        className="w-full px-4 py-2 text-sm font-semibold bg-primary text-white rounded hover:bg-primary/90 transition-colors"
                      >
                        View Details
                      </button>
                    </div>
                  ))}
                </div>
                {mentees.filter((m) =>
                  m.name.toLowerCase().includes(menteeSearch.toLowerCase()) ||
                  m.email.toLowerCase().includes(menteeSearch.toLowerCase())
                ).length === 0 && (
                  <p className="text-muted-foreground text-sm">No mentees found matching your search.</p>
                )}
              </>
            )}
          </>
        )}

        {activeTab === "projects" && (
          <div>
            <div className="mb-8">
              <div className="flex gap-4 items-center">
                <input
                  type="text"
                  placeholder="Search projects by title or mentee name..."
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  className="flex-1 px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                  onClick={() => setShowProjectModal(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-accent text-accent-foreground font-medium rounded-lg hover:bg-accent/90 transition-colors"
                >
                  <Plus className="h-5 w-5" />
                  Assign Project
                </button>
              </div>
            </div>

            {/* Kanban Board with Status Columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Pending Column */}
              <div className="bg-muted/50 rounded-lg p-3 border border-border flex flex-col min-w-0">
                <h3 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
                  <span className="text-accent text-[10px]">●</span> Waiting Review
                </h3>
                <div className="space-y-3">
                  {projects
                    .filter((p) => p.projectStatus === "pending")
                    .filter((p) => {
                      const mentee = mentees.find((m) => m.id === p.menteeId);
                      return (
                        p.title.toLowerCase().includes(projectSearch.toLowerCase()) ||
                        mentee?.name.toLowerCase().includes(projectSearch.toLowerCase())
                      );
                    })
                    .map((project, index) => {
                      const mentee = mentees.find((m) => m.id === project.menteeId);
                      return (
                        <div
                          key={project.id || `pending-${index}`}
                          className="bg-background rounded-lg border-2 border-accent/30 p-4 hover:shadow-lg hover:border-accent/50 transition-all duration-200 flex flex-col text-center"
                          style={{ background: "linear-gradient(135deg, hsl(0 0% 100%) 0%, hsla(44, 88%, 95%) 100%)" }}
                        >
                          <h4 className="font-bold text-primary mb-2 text-xs line-clamp-2 leading-tight">
                            {project.title}
                          </h4>
                          <p className="text-[10px] text-accent font-semibold mb-3">
                            {mentee?.name}
                          </p>

                          {/* Status Dropdown */}
                          <div className="mb-3">
                            <select
                              value={project.projectStatus}
                              onChange={(e) =>
                                handleChangeProjectStatus(
                                  project.id,
                                  e.target.value as "pending" | "under_review" | "redo" | "completed"
                                )
                              }
                              className="w-full px-2 py-1.5 rounded-lg border border-border bg-background text-[10px] focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer font-medium text-center"
                            >
                              <option value="pending">Waiting Review</option>
                              <option value="under_review">Under Review</option>
                              <option value="redo">Redo</option>
                              <option value="completed">Completed</option>
                            </select>
                          </div>

                          <button
                            onClick={() => {
                              setSelectedProjectForReview(project);
                              setMentorComments(project.mentorComments || "");
                              setEmployerRecommendation(project.employerRecommendation || "");
                              setProjectStatus(project.projectStatus);
                              setShowReviewModal(true);
                            }}
                            className="w-full px-3 py-1.5 text-[10px] font-semibold bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors shadow-sm hover:shadow-md"
                          >
                            Comments
                          </button>
                        </div>
                      );
                    })}
                  {projects.filter((p) => p.projectStatus === "pending").length === 0 && (
                    <p className="text-muted-foreground text-[10px] text-center py-6">No projects waiting</p>
                  )}
                </div>
              </div>

              {/* Under Review Column */}
              <div className="bg-muted/50 rounded-lg p-3 border border-border flex flex-col min-w-0">
                <h3 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
                  <span className="text-primary text-[10px]">●</span> Under Review
                </h3>
                <div className="space-y-3">
                  {projects
                    .filter((p) => p.projectStatus === "under_review")
                    .filter((p) => {
                      const mentee = mentees.find((m) => m.id === p.menteeId);
                      return (
                        p.title.toLowerCase().includes(projectSearch.toLowerCase()) ||
                        mentee?.name.toLowerCase().includes(projectSearch.toLowerCase())
                      );
                    })
                    .map((project, index) => {
                      const mentee = mentees.find((m) => m.id === project.menteeId);
                      return (
                        <div
                          key={project.id || `review-${index}`}
                          className="bg-background rounded-lg border-2 border-primary/30 p-4 hover:shadow-lg hover:border-primary/50 transition-all duration-200 flex flex-col text-center"
                          style={{ background: "linear-gradient(135deg, hsl(0 0% 100%) 0%, hsla(215, 30%, 97%) 100%)" }}
                        >
                          <h4 className="font-bold text-primary mb-2 text-xs line-clamp-2 leading-tight">
                            {project.title}
                          </h4>
                          <p className="text-[10px] text-accent font-semibold mb-3">
                            {mentee?.name}
                          </p>

                          {/* Status Dropdown */}
                          <div className="mb-3">
                            <select
                              value={project.projectStatus}
                              onChange={(e) =>
                                handleChangeProjectStatus(
                                  project.id,
                                  e.target.value as "pending" | "under_review" | "redo" | "completed"
                                )
                              }
                              className="w-full px-2 py-1.5 rounded-lg border border-border bg-background text-[10px] focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer font-medium text-center"
                            >
                              <option value="pending">Waiting Review</option>
                              <option value="under_review">Under Review</option>
                              <option value="redo">Redo</option>
                              <option value="completed">Completed</option>
                            </select>
                          </div>

                          <button
                            onClick={() => {
                              setSelectedProjectForReview(project);
                              setMentorComments(project.mentorComments || "");
                              setEmployerRecommendation(project.employerRecommendation || "");
                              setProjectStatus(project.projectStatus);
                              setShowReviewModal(true);
                            }}
                            className="w-full px-3 py-1.5 text-[10px] font-semibold bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors shadow-sm hover:shadow-md"
                          >
                            Comments
                          </button>
                        </div>
                      );
                    })}
                  {projects.filter((p) => p.projectStatus === "under_review").length === 0 && (
                    <p className="text-muted-foreground text-[10px] text-center py-6">No projects in review</p>
                  )}
                </div>
              </div>

              {/* Redo Column */}
              <div className="bg-muted/50 rounded-lg p-3 border border-border flex flex-col min-w-0">
                <h3 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
                  <span className="text-orange-500 text-[10px]">●</span> Redo
                </h3>
                <div className="space-y-3">
                  {projects
                    .filter((p) => p.projectStatus === "redo")
                    .filter((p) => {
                      const mentee = mentees.find((m) => m.id === p.menteeId);
                      return (
                        p.title.toLowerCase().includes(projectSearch.toLowerCase()) ||
                        mentee?.name.toLowerCase().includes(projectSearch.toLowerCase())
                      );
                    })
                    .map((project, index) => {
                      const mentee = mentees.find((m) => m.id === project.menteeId);
                      return (
                        <div
                          key={project.id || `redo-${index}`}
                          className="bg-background rounded-lg border-2 border-orange-300 p-4 hover:shadow-lg hover:border-orange-500 transition-all duration-200 flex flex-col text-center"
                          style={{ background: "linear-gradient(135deg, hsl(0 0% 100%) 0%, hsla(30, 100%, 97%) 100%)" }}
                        >
                          <h4 className="font-bold text-primary mb-2 text-xs line-clamp-2 leading-tight">
                            {project.title}
                          </h4>
                          <p className="text-[10px] text-accent font-semibold mb-3">
                            {mentee?.name}
                          </p>

                          {/* Status Dropdown */}
                          <div className="mb-3">
                            <select
                              value={project.projectStatus}
                              onChange={(e) =>
                                handleChangeProjectStatus(
                                  project.id,
                                  e.target.value as "pending" | "under_review" | "redo" | "completed"
                                )
                              }
                              className="w-full px-2 py-1.5 rounded-lg border border-border bg-background text-[10px] focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer font-medium text-center"
                            >
                              <option value="pending">Waiting Review</option>
                              <option value="under_review">Under Review</option>
                              <option value="redo">Redo</option>
                              <option value="completed">Completed</option>
                            </select>
                          </div>

                          <button
                            onClick={() => {
                              setSelectedProjectForReview(project);
                              setMentorComments(project.mentorComments || "");
                              setEmployerRecommendation(project.employerRecommendation || "");
                              setProjectStatus(project.projectStatus);
                              setShowReviewModal(true);
                            }}
                            className="w-full px-3 py-1.5 text-[10px] font-semibold bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors shadow-sm hover:shadow-md"
                          >
                            Comments
                          </button>
                        </div>
                      );
                    })}
                  {projects.filter((p) => p.projectStatus === "redo").length === 0 && (
                    <p className="text-muted-foreground text-[10px] text-center py-6">No projects for redo</p>
                  )}
                </div>
              </div>

              {/* Completed Column */}
              <div className="bg-muted/50 rounded-lg p-3 border border-border flex flex-col min-w-0">
                <h3 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
                  <span className="text-primary text-[10px]">●</span> Completed
                </h3>
                <div className="space-y-3">
                  {projects
                    .filter((p) => p.projectStatus === "completed")
                    .filter((p) => {
                      const mentee = mentees.find((m) => m.id === p.menteeId);
                      return (
                        p.title.toLowerCase().includes(projectSearch.toLowerCase()) ||
                        mentee?.name.toLowerCase().includes(projectSearch.toLowerCase())
                      );
                    })
                    .map((project, index) => {
                      const mentee = mentees.find((m) => m.id === project.menteeId);
                      return (
                        <div
                          key={project.id || `completed-${index}`}
                          className="bg-background rounded-lg border-2 border-primary/30 p-4 hover:shadow-lg hover:border-primary/50 transition-all duration-200 flex flex-col text-center"
                          style={{ background: "linear-gradient(135deg, hsl(0 0% 100%) 0%, hsla(215, 30%, 97%) 100%)" }}
                        >
                          <h4 className="font-bold text-primary mb-2 text-xs line-clamp-2 leading-tight">
                            {project.title}
                          </h4>
                          <p className="text-[10px] text-accent font-semibold mb-3">
                            {mentee?.name}
                          </p>

                          {/* Status Dropdown */}
                          <div className="mb-3">
                            <select
                              value={project.projectStatus}
                              onChange={(e) =>
                                handleChangeProjectStatus(
                                  project.id,
                                  e.target.value as "pending" | "under_review" | "redo" | "completed"
                                )
                              }
                              className="w-full px-2 py-1.5 rounded-lg border border-border bg-background text-[10px] focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer font-medium text-center"
                            >
                              <option value="pending">Waiting Review</option>
                              <option value="under_review">Under Review</option>
                              <option value="redo">Redo</option>
                              <option value="completed">Completed</option>
                            </select>
                          </div>

                          <button
                            onClick={() => {
                              setSelectedProjectForReview(project);
                              setMentorComments(project.mentorComments || "");
                              setEmployerRecommendation(project.employerRecommendation || "");
                              setProjectStatus(project.projectStatus);
                              setShowReviewModal(true);
                            }}
                            className="w-full px-3 py-1.5 text-[10px] font-semibold bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors shadow-sm hover:shadow-md"
                          >
                            Comments
                          </button>
                        </div>
                      );
                    })}
                  {projects.filter((p) => p.projectStatus === "completed").length === 0 && (
                    <p className="text-muted-foreground text-[10px] text-center py-6">No completed projects</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "analytics" && (
          <div className="bg-background rounded-lg border-2 border-primary/15 p-8 shadow-sm" style={{ background: "linear-gradient(135deg, hsl(0 0% 100%) 0%, hsla(215, 30%, 96%) 100%)" }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 rounded-lg bg-primary/10 border-2 border-primary/30 text-center">
                <p className="text-sm font-semibold text-muted-foreground mb-3">
                  My Mentees
                </p>
                <p className="text-5xl font-bold text-primary">
                  {mentees.length}
                </p>
              </div>
              <div className="p-6 rounded-lg bg-accent/10 border-2 border-accent/30 text-center">
                <p className="text-sm font-semibold text-muted-foreground mb-3">
                  Total Projects
                </p>
                <p className="text-5xl font-bold text-accent">
                  {totalProjects}
                </p>
              </div>
              <div className="p-6 rounded-lg bg-primary/10 border-2 border-primary/30 text-center">
                <p className="text-sm font-semibold text-muted-foreground mb-3">
                  Completed Projects
                </p>
                <p className="text-5xl font-bold text-primary">
                  {completedProjects}
                </p>
              </div>
              <div className="p-6 rounded-lg bg-primary/10 border-2 border-primary/30 text-center">
                <p className="text-sm font-semibold text-muted-foreground mb-3">
                  Projects In Review
                </p>
                <p className="text-5xl font-bold text-primary">
                  {projects.filter((p) => p.projectStatus === "under_review").length}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="bg-background rounded-lg border-2 border-primary/15 p-8 shadow-sm" style={{ background: "linear-gradient(135deg, hsl(0 0% 100%) 0%, hsla(215, 30%, 96%) 100%)" }}>
            <h2 className="text-2xl font-bold text-foreground mb-8">
              Settings
            </h2>
            <div className="space-y-6 max-w-2xl">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Display Name
                </label>
                <input
                  type="text"
                  defaultValue="Mentor Name"
                  className="w-full px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary text-xs"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Email
                </label>
                <input
                  type="email"
                  defaultValue="mentor@skillgo.com"
                  className="w-full px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary text-xs"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Specialization
                </label>
                <input
                  type="text"
                  defaultValue="AI & Machine Learning"
                  className="w-full px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary text-xs"
                />
              </div>
              <button className="skillgo-button-primary px-6 py-3 font-medium rounded-lg">
                Save Settings
              </button>
            </div>
          </div>
        )}

        {activeTab === "community" && (
          <div className="bg-background rounded-lg border-2 border-primary/15 p-12 shadow-sm flex flex-col items-center justify-center min-h-96" style={{ background: "linear-gradient(135deg, hsl(0 0% 100%) 0%, hsla(215, 30%, 96%) 100%)" }}>
            <Heart className="h-16 w-16 text-accent mb-6" />
            <h2 className="text-3xl font-bold text-foreground mb-4 text-center">
              Join Our WhatsApp Community
            </h2>
            <p className="text-muted-foreground text-center mb-8 max-w-md">
              Connect with fellow mentors, share experiences, ask questions, and grow together in our exclusive WhatsApp group.
            </p>
            <a
              href="https://chat.whatsapp.com/your-group-link"
              target="_blank"
              rel="noopener noreferrer"
              className="skillgo-button-primary px-8 py-3 text-lg font-semibold rounded-lg inline-flex items-center gap-2"
            >
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.67-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421-7.403h-.004a9.87 9.87 0 00-5.031 1.378c-1.52.92-2.747 2.237-3.573 3.905-.951 1.9-1.447 3.993-1.502 6.146-.026 1.06.104 2.113.306 3.155.339 1.84 1.487 3.633 3.228 4.996 1.741 1.362 3.902 2.054 6.08 2.054.505 0 1.01-.025 1.512-.074 1.872-.159 3.598-.881 4.946-2.045 1.348-1.164 2.34-2.77 2.924-4.5.464-1.383.73-2.86.730-4.37 0-1.893-.342-3.77-1.018-5.546-.681-1.793-1.686-3.446-3.01-4.804-1.324-1.358-2.904-2.407-4.675-3.05-1.77-.64-3.67-.96-5.677-.96zm11.772-5.928h1.414L2.026 22.828H.612L28.783.244z"/>
              </svg>
              Join WhatsApp Community
            </a>
          </div>
        )}

        {/* Assign Project Modal */}
        {showProjectModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-background rounded-lg border border-border p-8 max-w-md w-full">
              <h2 className="text-xl font-bold text-foreground mb-6">
                Assign Project
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Select Mentee
                  </label>
                  <select
                    value={projectForm.menteeId || ""}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, menteeId: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="">Choose a mentee...</option>
                    {mentees.map((mentee, index) => (
                      <option key={mentee.id || `select-mentee-${index}`} value={mentee.id}>
                        {mentee.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Project Name
                  </label>
                  <input
                    type="text"
                    value={projectForm.title}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, title: e.target.value })
                    }
                    placeholder="e.g. Build ML Pipeline"
                    className="w-full px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Goal
                  </label>
                  <textarea
                    value={projectForm.goal}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, goal: e.target.value })
                    }
                    placeholder="What should they accomplish?"
                    rows={3}
                    className="w-full px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary resize-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Expected Results
                  </label>
                  <textarea
                    value={projectForm.expectedResults}
                    onChange={(e) =>
                      setProjectForm({
                        ...projectForm,
                        expectedResults: e.target.value,
                      })
                    }
                    placeholder="What are the expected outcomes and deliverables?"
                    rows={3}
                    className="w-full px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary resize-none text-sm"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setShowProjectModal(false)}
                    className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateProject}
                    className="flex-1 px-4 py-2 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-colors"
                  >
                    Assign
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mentor Comments Modal */}
        {showReviewModal && selectedProjectForReview && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-background rounded-lg border border-border max-w-7xl w-full h-[95vh] flex flex-col">
              {/* Header */}
              <div className="px-6 py-4 border-b border-border flex-shrink-0 flex items-center justify-between">
                <div className="min-w-0">
                  <h2 className="text-xl font-bold text-foreground">
                    {selectedProjectForReview.title}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-1">
                    {mentees.find((m) => m.id === selectedProjectForReview.menteeId)?.name} • {selectedProjectForReview.goal}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowReviewModal(false);
                    setSelectedProjectForReview(null);
                    setMentorComments("");
                    setShowResultContent(false);
                    setEmployerRecommendation("");
                    setProjectStatus("");
                  }}
                  className="p-2 text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-muted flex-shrink-0"
                  aria-label="Close modal"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto px-6 py-4">
                <div className="space-y-4 flex flex-col">
                  {/* Result and Thought Process - Always Side by Side */}
                  <div className="grid grid-cols-2 gap-4 flex-1 min-h-96">
                    {/* Mentee Result */}
                    {selectedProjectForReview.menteeResult && (
                      <div className="bg-accent/5 rounded-lg border border-accent/20 flex flex-col min-h-0">
                        <label className="px-4 py-3 text-sm font-semibold text-foreground border-b border-accent/20 flex-shrink-0">
                          Mentee Result
                        </label>
                        <div className="flex-1 p-4 overflow-y-auto">
                          <div className="bg-foreground/5 rounded p-4 font-mono text-sm overflow-y-auto">
                            <p className="text-muted-foreground break-all">{selectedProjectForReview.menteeResult}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Mentee Thought Process */}
                    {selectedProjectForReview.menteeThoughtProcess && (
                      <div className="bg-primary/5 rounded-lg border border-primary/20 flex flex-col min-h-0">
                        <label className="px-4 py-3 text-sm font-semibold text-foreground border-b border-primary/20 flex-shrink-0">
                          Mentee Thought Process
                        </label>
                        <div className="flex-1 p-4 overflow-y-auto">
                          <div className="space-y-3">
                            {/* The Proof */}
                            <div className="bg-muted/50 rounded-lg p-3 border border-border">
                              <h4 className="text-xs font-semibold text-foreground mb-2 uppercase tracking-wide">1. The Proof (Verified Evidence)</h4>
                              <div className="space-y-2">
                                <div>
                                  <p className="text-xs font-medium text-primary mb-1">Result</p>
                                  <p className="text-sm text-foreground">View GitHub Repository</p>
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-primary mb-1">Trust Score</p>
                                  <p className="text-sm text-foreground">High (The AI Agent confirms 85% of code was written during active session time, not uploaded from external sources).</p>
                                </div>
                              </div>
                            </div>

                            {/* The Logic */}
                            <div className="bg-muted/50 rounded-lg p-3 border border-border">
                              <h4 className="text-xs font-semibold text-foreground mb-2 uppercase tracking-wide">2. The Logic (The Strategy)</h4>
                              <div className="space-y-2">
                                <div>
                                  <p className="text-xs font-medium text-primary mb-1">Architecture</p>
                                  <p className="text-sm text-foreground">TensorFlow (Modular design for cloud deployment).</p>
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-primary mb-1">Pivot</p>
                                  <p className="text-sm text-foreground">Switched from a Linear to a Non-Linear model after the AI Agent flagged high variance in initial tests.</p>
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-primary mb-1">Outcome</p>
                                  <p className="text-sm text-foreground">15% faster inference time through custom layer optimization.</p>
                                </div>
                              </div>
                            </div>

                            {/* Collaborative Intelligence */}
                            <div className="bg-muted/50 rounded-lg p-3 border border-border">
                              <h4 className="text-xs font-semibold text-foreground mb-2 uppercase tracking-wide">3. The Different Merit: CQ</h4>
                              <div className="space-y-2">
                                <div>
                                  <p className="text-xs font-medium text-primary mb-1">Prompt Maturity</p>
                                  <p className="text-sm text-foreground">Advanced (Used "Chain-of-Thought" prompting to debug complex data ingestion errors).</p>
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-primary mb-1">Audit Independence</p>
                                  <p className="text-sm text-foreground">Student caught and corrected 2 AI-generated hallucinations in the preprocessing script.</p>
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-primary mb-1">Human Edge</p>
                                  <p className="text-sm text-foreground">Infused the model with "Domain Logic" (Kenyan market data context) that the base AI model lacked.</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Mentor Comments */}
              <div className="px-6 py-4 border-t border-border flex-shrink-0">
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Your Comments & Recommendations
                </label>
                <textarea
                  value={mentorComments}
                  onChange={(e) => setMentorComments(e.target.value)}
                  placeholder="Share your detailed feedback and recommendations..."
                  rows={4}
                  className="w-full px-4 py-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary resize-none text-sm"
                />
              </div>

              {/* Footer with Action Buttons */}
              <div className="px-6 py-4 border-t border-border flex-shrink-0 space-y-3">
                {/* Success Message */}
                {saveSuccess && (
                  <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
                    <svg className="w-4 h-4 text-green-600 dark:text-green-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-xs font-medium text-green-800 dark:text-green-200">Saved successfully</span>
                  </div>
                )}

                {/* Status and Recommendation Grid */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Status Dropdown */}
                  <div>
                    <label className="block text-xs font-semibold text-foreground mb-2 uppercase tracking-wide">
                      Project Status
                    </label>
                    <select
                      value={projectStatus}
                      onChange={(e) =>
                        setProjectStatus(
                          e.target.value as "pending" | "under_review" | "redo" | "completed"
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer font-medium text-center"
                    >
                      <option value="pending">Waiting Review</option>
                      <option value="under_review">Under Review</option>
                      <option value="redo">Redo</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>

                  {/* Employer Recommendation Dropdown */}
                  <div>
                    <label className="block text-xs font-semibold text-foreground mb-2 uppercase tracking-wide">
                      Recommend to Employers
                    </label>
                    <select
                      value={employerRecommendation}
                      onChange={(e) => setEmployerRecommendation(e.target.value as "beginner" | "intermediate" | "advanced" | "")}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer font-medium text-center"
                    >
                      <option value="">-- No Recommendation --</option>
                      <option value="beginner">Beginner Role</option>
                      <option value="intermediate">Intermediate Role</option>
                      <option value="advanced">Advanced Role</option>
                    </select>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowReviewModal(false);
                      setSelectedProjectForReview(null);
                      setMentorComments("");
                      setShowResultContent(false);
                      setEmployerRecommendation("");
                      setProjectStatus("");
                    }}
                    className="flex-1 px-4 py-2 border border-border rounded-lg transition-all hover:bg-muted hover:shadow-sm font-medium text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveComments}
                    className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg transition-all hover:bg-primary/90 hover:shadow-md font-medium text-sm"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
