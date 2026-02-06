import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "@/components/Logo";
import { LogOut, Plus, Users, BarChart3, Settings, Shield, Bell, Mail, BookOpen, Trash2, CheckCircle2, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const API_BASE_URL = "/api/external";

interface Mentor {
  id: string;
  name: string;
  email: string;
  phone: string;
  course: string;
  price: number;
  students: number;
}

interface Course {
  id?: string;
  courseId?: string;
  adultCourseId?: number | string;
  name: string;
  [key: string]: any;
}

interface Mentee {
  id: string;
  name: string;
  mentorName: string;
  status: string;
}

const sampleMentors: Mentor[] = [
  {
    id: "1",
    name: "Dr. Sarah Johnson",
    email: "sarah.johnson@skillgo.com",
    phone: "+1 (555) 123-4567",
    course: "AI & Machine Learning",
    price: 299,
    students: 12,
  },
  {
    id: "2",
    name: "James Chen",
    email: "james.chen@skillgo.com",
    phone: "+1 (555) 234-5678",
    course: "Web Development",
    price: 199,
    students: 8,
  },
  {
    id: "3",
    name: "Maria Garcia",
    email: "maria.garcia@skillgo.com",
    phone: "+1 (555) 345-6789",
    course: "Data Science",
    price: 349,
    students: 15,
  },
  {
    id: "4",
    name: "Ahmed Hassan",
    email: "ahmed.hassan@skillgo.com",
    phone: "+1 (555) 456-7890",
    course: "Cloud Architecture",
    price: 279,
    students: 10,
  },
  {
    id: "5",
    name: "Elena Rodriguez",
    email: "elena.r@skillgo.com",
    phone: "+1 (555) 567-8901",
    course: "UX/UI Design",
    price: 189,
    students: 24,
  },
  {
    id: "6",
    name: "Dr. Robert Wilson",
    email: "r.wilson@skillgo.com",
    phone: "+1 (555) 678-9012",
    course: "Cybersecurity",
    price: 450,
    students: 6,
  },
  {
    id: "7",
    name: "Sophia Kim",
    email: "s.kim@skillgo.com",
    phone: "+1 (555) 789-0123",
    course: "Mobile App Dev",
    price: 225,
    students: 18,
  },
  {
    id: "8",
    name: "Marcus Thorne",
    email: "m.thorne@skillgo.com",
    phone: "+1 (555) 890-1234",
    course: "Digital Marketing",
    price: 150,
    students: 42,
  },
  {
    id: "9",
    name: "Olivia Parker",
    email: "o.parker@skillgo.com",
    phone: "+1 (555) 901-2345",
    course: "Business Strategy",
    price: 310,
    students: 9,
  },
  {
    id: "10",
    name: "David Smith",
    email: "d.smith@skillgo.com",
    phone: "+1 (555) 012-3456",
    course: "Project Management",
    price: 260,
    students: 14,
  },
  {
    id: "11",
    name: "Isabella Martinez",
    email: "i.martinez@skillgo.com",
    phone: "+1 (555) 111-2222",
    course: "Fullstack Development",
    price: 285,
    students: 21,
  },
  {
    id: "12",
    name: "Thomas Wright",
    email: "t.wright@skillgo.com",
    phone: "+1 (555) 333-4444",
    course: "Blockchain Tech",
    price: 500,
    students: 5,
  },
];

const sampleCourses: Course[] = [];

const sampleMentees: Mentee[] = Array.from({ length: 3 }, (_, i) => ({
  id: (i + 1).toString(),
  name: `Student ${i + 1}`,
  mentorName: "Dr. Sarah Johnson",
  status: "Active on projects • Progressing well",
}));

type Tab = "mentors" | "mentees" | "courses" | "analytics" | "settings" | "system";

export default function AdminDashboard() {
  const navigate = useNavigate();

  // Redirect to mentor dashboard if not an admin
  useEffect(() => {
    const role = localStorage.getItem("userRole");
    const email = localStorage.getItem("userEmail");
    const isAdmin = role === "admin" || (email && email.toLowerCase().includes("admin"));

    if (!isAdmin) {
      navigate("/mentor/dashboard");
    }
  }, [navigate]);

  const [activeTab, setActiveTab] = useState<Tab>("mentors");
  const { toast } = useToast();
  const [mentors, setMentors] = useState<Mentor[]>(sampleMentors);
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newMentor, setNewMentor] = useState({
    name: "",
    email: "",
    phone: "",
    course: "",
    price: 0,
  });
  const [mentorSearch, setMentorSearch] = useState("");
  const [courses, setCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [isAddingCourse, setIsAddingCourse] = useState(false);
  const [newCourse, setNewCourse] = useState({
    name: "",
  });
  const [courseSearch, setCourseSearch] = useState("");
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [loadingCourseDetails, setLoadingCourseDetails] = useState(false);
  const [showEditCourseModal, setShowEditCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [isUpdatingCourse, setIsUpdatingCourse] = useState(false);
  const [mentees, setMentees] = useState<Mentee[]>(sampleMentees);
  const [menteeSearch, setMenteeSearch] = useState("");

  // State for "Show All" toggle
  const [showAllMentors, setShowAllMentors] = useState(false);
  const [showAllCourses, setShowAllCourses] = useState(false);
  const [showAllMentees, setShowAllMentees] = useState(false);

  // Fetch courses from API
  const fetchCourses = async () => {
    setLoadingCourses(true);
    try {
      const response = await fetch(`${API_BASE_URL}/courses/get-courses`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("authToken")}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        console.log("Courses received from API:", data);
        setCourses(Array.isArray(data) ? data : data.courses || []);
      } else {
        const errorData = await response.json().catch(() => ({}));
        toast({
          title: "API Error",
          description: errorData.error || `Failed to fetch courses (Status: ${response.status})`,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Failed to fetch courses:", error);
      const isCorsError = error instanceof TypeError && error.message === "Failed to fetch";
      toast({
        title: "Network Error",
        description: isCorsError
          ? "Connection failed. This might be a CORS issue or the server is unreachable. Check console for details."
          : "Could not reach the server. Please check your connection.",
        variant: "destructive",
      });
    } finally {
      setLoadingCourses(false);
    }
  };

  useEffect(() => {
    if (activeTab === "courses") {
      fetchCourses();
    }
  }, [activeTab]);

  const fetchCourseById = async (courseId: string) => {
    setLoadingCourseDetails(true);
    try {
      const response = await fetch(`${API_BASE_URL}/courses/${courseId}`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("authToken")}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setSelectedCourse(data);
      } else {
        const errorData = await response.json().catch(() => ({}));
        toast({
          title: "Error",
          description: errorData.error || `Failed to fetch course details (Status: ${response.status})`,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Failed to fetch course:", error);
      toast({
        title: "Network Error",
        description: "Could not reach the server to fetch course details.",
        variant: "destructive",
      });
    } finally {
      setLoadingCourseDetails(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("userRole");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("authToken");
    navigate("/login");
  };

  const handleAddMentor = () => {
    if (newMentor.name && newMentor.email && newMentor.phone && newMentor.course && newMentor.price) {
      const mentor: Mentor = {
        id: (mentors.length + 1).toString(),
        ...newMentor,
        students: 0,
      };
      setMentors([...mentors, mentor]);
      setNewMentor({ name: "", email: "", phone: "", course: "", price: 0 });
      setShowAddModal(false);
    }
  };

  const handleAddCourse = async () => {
    if (!newCourse.name) return;

    setIsAddingCourse(true);
    try {
      const response = await fetch(`${API_BASE_URL}/courses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({
          name: newCourse.name,
        }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Course added successfully!",
        });
        setNewCourse({ name: "" });
        setShowAddCourseModal(false);
        fetchCourses(); // Refresh list after adding
      } else {
        const errorText = await response.text();
        console.error("Failed to add course. Status:", response.status, "Error:", errorText);
        toast({
          title: "Error",
          description: `Failed to add course: ${errorText || response.statusText}`,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Failed to add course:", error);
      toast({
        title: "Error",
        description: error instanceof TypeError && error.message === "Failed to fetch"
          ? "Failed to connect to the server. Please verify the API endpoint and CORS settings."
          : "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsAddingCourse(false);
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm("Are you sure you want to delete this course?")) return;

    try {
      const response = await fetch(`${API_BASE_URL}/courses/${courseId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("authToken")}`,
        },
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Course deleted successfully!",
        });
        fetchCourses();
      } else {
        const errorText = await response.text();
        toast({
          title: "Error",
          description: `Failed to delete course: ${errorText || response.statusText}`,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Failed to delete course:", error);
      toast({
        title: "Error",
        description: "An unexpected error occurred while deleting the course.",
        variant: "destructive",
      });
    }
  };

  const handleUpdateCourse = async () => {
    if (!editingCourse || !editingCourse.name) return;
    const courseId = editingCourse.id || editingCourse.courseId || editingCourse.adultCourseId;
    if (!courseId) return;

    setIsUpdatingCourse(true);
    try {
      const response = await fetch(`${API_BASE_URL}/courses/${courseId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({
          name: editingCourse.name,
        }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Course updated successfully!",
        });
        setShowEditCourseModal(false);
        setEditingCourse(null);
        fetchCourses();
      } else {
        const errorText = await response.text();
        toast({
          title: "Error",
          description: `Failed to update course: ${errorText || response.statusText}`,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Failed to update course:", error);
      toast({
        title: "Error",
        description: "An unexpected error occurred while updating the course.",
        variant: "destructive",
      });
    } finally {
      setIsUpdatingCourse(false);
    }
  };

  const handleOpenGmail = () => {
    window.open('https://mail.google.com/mail/u/0/#inbox?compose=new', '_blank');
  };

  const totalStudents = mentors.reduce((sum, m) => sum + m.students, 0);
  const avgStudentsPerMentor = Math.round(totalStudents / mentors.length);

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="sticky top-0 z-40 skillgo-header">
        <div className="container flex h-20 items-center justify-between">
          <Logo size="lg" />
        </div>
      </header>

      <div className="container py-8">
        {/* Tabs */}
        <div className="flex mb-8 border-b border-border items-center">
          <div className="flex gap-0 flex-1">
          <button
            onClick={() => {
              setActiveTab("mentors");
              setSelectedMentor(null);
              setSelectedCourse(null);
              setShowEditCourseModal(false);
              setEditingCourse(null);
            }}
            className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors flex items-center justify-center gap-1 ${
              activeTab === "mentors"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Mentors</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("mentees");
              setSelectedMentor(null);
              setSelectedCourse(null);
              setShowEditCourseModal(false);
              setEditingCourse(null);
            }}
            className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors flex items-center justify-center gap-1 ${
              activeTab === "mentees"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Mentees</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("courses");
              setSelectedCourse(null);
              setShowEditCourseModal(false);
              setEditingCourse(null);
            }}
            className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors flex items-center justify-center gap-1 ${
              activeTab === "courses"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Courses</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("analytics");
              setSelectedMentor(null);
              setSelectedCourse(null);
              setShowEditCourseModal(false);
              setEditingCourse(null);
            }}
            className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors flex items-center justify-center gap-1 ${
              activeTab === "analytics"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            <span>Analytics</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("settings");
              setSelectedMentor(null);
              setSelectedCourse(null);
              setShowEditCourseModal(false);
              setEditingCourse(null);
            }}
            className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors flex items-center justify-center gap-1 ${
              activeTab === "settings"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Settings className="h-4 w-4" />
            <span>Settings</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("system");
              setSelectedMentor(null);
              setSelectedCourse(null);
              setShowEditCourseModal(false);
              setEditingCourse(null);
            }}
            className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors flex items-center justify-center gap-1 ${
              activeTab === "system"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Shield className="h-4 w-4" />
            <span>System</span>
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
        {activeTab === "mentors" && (
          <>
            {selectedMentor ? (
              // Mentor Details View
              <div className="bg-background rounded-lg border-2 border-primary/15 p-8 shadow-sm" style={{ background: "linear-gradient(135deg, hsl(0 0% 100%) 0%, hsla(215, 30%, 96%) 100%)" }}>
                <button
                  onClick={() => setSelectedMentor(null)}
                  className="mb-6 text-sm text-primary hover:text-primary/80 transition-colors"
                >
                  ← Back to Mentors
                </button>

                <div className="mb-8">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="p-4 rounded-xl bg-primary/10 text-primary">
                      <Users className="h-10 w-10" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-foreground mb-1">
                        {selectedMentor.name}
                      </h2>
                      <p className="text-muted-foreground flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                        Professional Mentor
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="p-4 rounded-lg bg-muted/50 border border-border">
                      <p className="text-xs text-muted-foreground uppercase font-semibold mb-1">Specialization</p>
                      <p className="text-sm font-medium text-foreground">{selectedMentor.course}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted/50 border border-border">
                      <p className="text-xs text-muted-foreground uppercase font-semibold mb-1">Session Price</p>
                      <p className="text-sm font-medium text-foreground">${selectedMentor.price}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted/50 border border-border">
                      <p className="text-xs text-muted-foreground uppercase font-semibold mb-1">Contact Email</p>
                      <p className="text-sm font-medium text-foreground">{selectedMentor.email}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted/50 border border-border">
                      <p className="text-xs text-muted-foreground uppercase font-semibold mb-1">Active Students</p>
                      <p className="text-sm font-bold text-primary">{selectedMentor.students}</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-bold text-foreground mb-3">Mentor Biography</h3>
                      <p className="text-muted-foreground leading-relaxed italic">
                        {selectedMentor.name} is a highly experienced mentor specializing in {selectedMentor.course}. With a track record of helping {selectedMentor.students} students achieve their goals, they bring a wealth of practical knowledge and industry insights to every session.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              // Mentors List View
              <>
                <div className="mb-8">
                  <div className="flex gap-4 items-center">
                    <input
                      type="text"
                      placeholder="Search mentors by name, email, or course..."
                      value={mentorSearch}
                      onChange={(e) => setMentorSearch(e.target.value)}
                      className="flex-1 px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    />
                    <button
                      onClick={() => {
                        setMentorSearch("");
                        setShowAllMentors(!showAllMentors);
                      }}
                      className={`px-6 py-3 font-medium rounded-lg transition-colors text-sm ${
                        showAllMentors && !mentorSearch ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-muted/80"
                      }`}
                    >
                      {showAllMentors && !mentorSearch ? "Show Less" : "All"}
                    </button>
                    <button
                      onClick={() => setShowAddModal(true)}
                      className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors"
                    >
                      <Plus className="h-5 w-5" />
                      Add Mentor
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {mentors
                    .filter((mentor) =>
                      mentor.name.toLowerCase().includes(mentorSearch.toLowerCase()) ||
                      mentor.email.toLowerCase().includes(mentorSearch.toLowerCase()) ||
                      mentor.course.toLowerCase().includes(mentorSearch.toLowerCase())
                    )
                    .slice(0, (showAllMentors || mentorSearch) ? undefined : 3)
                    .map((mentor, index) => (
                    <div
                      key={mentor.id || `mentor-${index}`}
                      onClick={() => setSelectedMentor(mentor)}
                      className="skillgo-card p-4 cursor-pointer flex flex-col items-center justify-center text-center group hover:scale-[1.02] transition-all"
                    >
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                        <Users className="h-6 w-6 text-primary" />
                      </div>
                      <h3 className="text-sm font-bold text-primary mb-4 line-clamp-1 w-full px-1">
                        {mentor.name}
                      </h3>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedMentor(mentor);
                        }}
                        className="w-full py-1.5 text-xs font-semibold bg-primary text-white rounded hover:bg-primary/90 transition-colors"
                      >
                        View Details
                      </button>
                    </div>
                  ))}
                </div>
                {mentors.filter((mentor) =>
                  mentor.name.toLowerCase().includes(mentorSearch.toLowerCase()) ||
                  mentor.email.toLowerCase().includes(mentorSearch.toLowerCase()) ||
                  mentor.course.toLowerCase().includes(mentorSearch.toLowerCase())
                ).length === 0 && (
                  <p className="text-muted-foreground text-sm">No mentors found matching your search.</p>
                )}
              </>
            )}
          </>
        )}

        {activeTab === "mentees" && (
          <>
            <div className="mb-8">
              <div className="flex gap-4 items-center">
                <input
                  type="text"
                  placeholder="Search mentees by name..."
                  value={menteeSearch}
                  onChange={(e) => setMenteeSearch(e.target.value)}
                  className="flex-1 px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
                <button
                  onClick={() => {
                    setMenteeSearch("");
                    setShowAllMentees(!showAllMentees);
                  }}
                  className={`px-6 py-3 font-medium rounded-lg transition-colors text-sm ${
                    showAllMentees && !menteeSearch ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-muted/80"
                  }`}
                >
                  {showAllMentees && !menteeSearch ? "Show Less" : "All"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mentees
                .filter((mentee) =>
                  mentee.name.toLowerCase().includes(menteeSearch.toLowerCase())
                )
                .slice(0, (showAllMentees || menteeSearch) ? undefined : 3)
                .map((mentee, index) => (
                <div
                  key={mentee.id || `mentee-${index}`}
                  className="skillgo-card p-6 cursor-pointer flex flex-col"
                >
                  <h3 className="text-lg font-bold text-primary mb-1">
                    {mentee.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {mentee.mentorName}'s Mentee
                  </p>
                  <p className="text-sm text-foreground">
                    {mentee.status}
                  </p>
                </div>
              ))}
            </div>
            {mentees.filter((mentee) =>
              mentee.name.toLowerCase().includes(menteeSearch.toLowerCase())
            ).length === 0 && (
              <p className="text-muted-foreground text-sm">No mentees found matching your search.</p>
            )}
          </>
        )}

        {activeTab === "courses" && (
          <>
            {selectedCourse ? (
              <div className="bg-background rounded-lg border-2 border-primary/15 p-8 shadow-sm" style={{ background: "linear-gradient(135deg, hsl(0 0% 100%) 0%, hsla(215, 30%, 96%) 100%)" }}>
                <button
                  onClick={() => setSelectedCourse(null)}
                  className="mb-6 text-sm text-primary hover:text-primary/80 transition-colors"
                >
                  ← Back to Courses
                </button>

                <div className="mb-8">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="p-4 rounded-xl bg-primary/10 text-primary">
                      <BookOpen className="h-10 w-10" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-foreground mb-1">
                        {selectedCourse.name}
                      </h2>
                      <p className="text-muted-foreground flex items-center gap-2 text-sm">
                        Course Information
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {/* Primary fields from DB */}
                    <div className="p-4 rounded-lg bg-muted/50 border border-border">
                      <p className="text-xs text-muted-foreground uppercase font-semibold mb-1">Course Name</p>
                      <p className="text-sm font-medium text-foreground">{selectedCourse.name}</p>
                    </div>

                    <div className="p-4 rounded-lg bg-muted/50 border border-border">
                      <p className="text-xs text-muted-foreground uppercase font-semibold mb-1">Course ID</p>
                      <p className="font-mono text-sm text-foreground">{selectedCourse.id || selectedCourse.courseId || selectedCourse.adultCourseId || "N/A"}</p>
                    </div>

                    {/* Dynamic fields from DB that are not name or ID */}
                    {Object.entries(selectedCourse)
                      .filter(([key]) => !['name', 'id', 'courseId', 'adultCourseId', 'description'].includes(key) && selectedCourse[key] !== null && selectedCourse[key] !== undefined)
                      .map(([key, value]) => (
                        <div key={key} className="p-4 rounded-lg bg-muted/50 border border-border">
                          <p className="text-xs text-muted-foreground uppercase font-semibold mb-1">
                            {key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase())}
                          </p>
                          <p className="text-sm text-foreground">
                            {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                          </p>
                        </div>
                      ))}
                  </div>

                  {selectedCourse.description && (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-lg font-bold text-foreground mb-3">Course Description</h3>
                        <p className="text-muted-foreground leading-relaxed text-lg">
                          {selectedCourse.description}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                {loadingCourses || loadingCourseDetails ? (
                  <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  <>
                    <div className="bg-background rounded-lg border border-border p-6 shadow-sm mb-8">
                      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                        <div className="flex flex-1 gap-2 w-full md:max-w-md">
                          <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <input
                              type="text"
                              placeholder="Filter courses..."
                              value={courseSearch}
                              onChange={(e) => setCourseSearch(e.target.value)}
                              className="w-full pl-10 pr-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary bg-background text-sm"
                            />
                          </div>
                          <button
                            onClick={() => {
                              setCourseSearch("");
                              setShowAllCourses(!showAllCourses);
                            }}
                            className={`px-6 py-2.5 font-medium rounded-lg transition-colors text-sm ${
                              showAllCourses && !courseSearch ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-muted/80"
                            }`}
                          >
                            {showAllCourses && !courseSearch ? "Show Less" : "All"}
                          </button>
                        </div>
                        <button
                          onClick={() => setShowAddCourseModal(true)}
                          className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-all shadow-md active:scale-95"
                        >
                          <Plus className="h-5 w-5" />
                          Add Course
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 mb-8">
                      {[...courses]
                        .sort((a, b) => {
                          const idA = Number(a.id || a.courseId || a.adultCourseId) || 0;
                          const idB = Number(b.id || b.courseId || b.adultCourseId) || 0;
                          return idA - idB;
                        })
                        .filter((course) =>
                          course && course.name?.toLowerCase()?.includes(courseSearch.toLowerCase())
                        )
                        .slice(0, (showAllCourses || courseSearch) ? undefined : 3)
                        .map((course, index) => (
                        <div
                          key={course.id || `course-${index}`}
                          onClick={() => {
                            const id = course.id || course.courseId || course.adultCourseId;
                            if (id) fetchCourseById(String(id));
                          }}
                          className="cursor-pointer flex flex-col items-center justify-center text-center group transition-all relative"
                        >
                          <div className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 z-10">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingCourse(course);
                                setShowEditCourseModal(true);
                              }}
                              className="p-1 bg-background border border-border text-primary hover:bg-primary hover:text-white rounded-md transition-all shadow-sm"
                              title="Edit Course"
                            >
                              <Settings className="h-3 w-3" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                const id = course.id || course.courseId || course.adultCourseId;
                                if (id) handleDeleteCourse(String(id));
                              }}
                              className="p-1 bg-background border border-border text-red-500 hover:bg-red-500 hover:text-white rounded-md transition-all shadow-sm"
                              title="Delete Course"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                          <div className="w-20 h-20 rounded-2xl bg-primary/5 flex items-center justify-center mb-3 group-hover:bg-primary/10 group-hover:scale-110 transition-all shadow-sm border border-primary/10">
                            <BookOpen className="h-10 w-10 text-primary" />
                          </div>
                          <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 px-2">
                            {course.name}
                          </h3>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {!loadingCourses && !loadingCourseDetails && courses.filter((course) =>
                  course && course.name?.toLowerCase()?.includes(courseSearch.toLowerCase())
                ).length === 0 && (
                  <div className="text-center py-20 bg-muted/20 rounded-2xl border-2 border-dashed border-border">
                    <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                    <h3 className="text-lg font-semibold text-foreground">No courses found</h3>
                    <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                      {courseSearch ? `No results for "${courseSearch}"` : "Get started by adding your first course to the platform."}
                    </p>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {activeTab === "analytics" && (
          <div className="bg-background rounded-lg border-2 border-primary/15 p-8 shadow-sm" style={{ background: "linear-gradient(135deg, hsl(0 0% 100%) 0%, hsla(215, 30%, 96%) 100%)" }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 rounded-lg bg-primary/10 border-2 border-primary/30 text-center">
                <p className="text-sm font-semibold text-muted-foreground mb-3">
                  Total Mentors
                </p>
                <p className="text-5xl font-bold text-primary">{mentors.length}</p>
              </div>
              <div className="p-6 rounded-lg bg-accent/10 border-2 border-accent/30 text-center">
                <p className="text-sm font-semibold text-muted-foreground mb-3">
                  Total Students
                </p>
                <p className="text-5xl font-bold text-accent">{totalStudents}</p>
              </div>
              <div className="p-6 rounded-lg bg-primary/10 border-2 border-primary/30 text-center">
                <p className="text-sm font-semibold text-muted-foreground mb-3">
                  Avg Students per Mentor
                </p>
                <p className="text-5xl font-bold text-primary">
                  {avgStudentsPerMentor}
                </p>
              </div>
              <div className="p-6 rounded-lg bg-primary/5 border-2 border-primary/30 text-center">
                <p className="text-sm font-semibold text-muted-foreground mb-3">
                  System Status
                </p>
                <p className="text-5xl font-bold text-primary">Active</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="bg-background rounded-lg border-2 border-primary/15 p-8 shadow-sm" style={{ background: "linear-gradient(135deg, hsl(0 0% 100%) 0%, hsla(215, 30%, 96%) 100%)" }}>
            <h2 className="text-2xl font-bold text-foreground mb-8">Settings</h2>
            <div className="space-y-6 max-w-2xl">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  System Name
                </label>
                <input
                  type="text"
                  defaultValue="SkillGo Admin"
                  className="w-full px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary text-xs"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Notification Email
                </label>
                <input
                  type="email"
                  defaultValue="admin@skillgo.com"
                  className="w-full px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary text-xs"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Max Mentors
                </label>
                <input
                  type="number"
                  defaultValue="100"
                  className="w-full px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary text-xs"
                />
              </div>
              <button className="skillgo-button-primary px-6 py-3 font-medium rounded-lg">
                Save Settings
              </button>
            </div>
          </div>
        )}

        {activeTab === "system" && (
          <div className="bg-background rounded-lg border border-border p-8">
            <h2 className="text-2xl font-bold text-foreground mb-8">
              System Health
            </h2>
            <div className="space-y-4">
              <div className="p-4 rounded-lg border border-border">
                <p className="text-sm text-muted-foreground">System Version</p>
                <p className="font-medium text-foreground">v1.0.0</p>
              </div>
              <div className="p-4 rounded-lg border border-border">
                <p className="text-sm text-muted-foreground">Last Backup</p>
                <p className="font-medium text-foreground">
                  Today at 2:30 PM
                </p>
              </div>
              <div className="p-4 rounded-lg border border-border">
                <p className="text-sm text-muted-foreground">Database Status</p>
                <p className="font-medium text-green-600">Connected</p>
              </div>
              <div className="p-4 rounded-lg border border-border">
                <p className="text-sm text-muted-foreground">API Status</p>
                <p className="font-medium text-green-600">Operational</p>
              </div>
            </div>
          </div>
        )}

        {/* Add Course Modal */}
        {showAddCourseModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-background rounded-lg border border-border p-8 max-w-md w-full">
              <h2 className="text-xl font-bold text-foreground mb-6">
                Add New Course
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Course Name
                  </label>
                  <input
                    type="text"
                    value={newCourse.name}
                    onChange={(e) =>
                      setNewCourse({ ...newCourse, name: e.target.value })
                    }
                    placeholder="e.g. Advanced Python"
                    className="w-full px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setShowAddCourseModal(false)}
                    disabled={isAddingCourse}
                    className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddCourse}
                    disabled={isAddingCourse || !newCourse.name}
                    className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm active:scale-95"
                  >
                    {isAddingCourse ? (
                      <>
                        <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Adding...
                      </>
                    ) : (
                      "Add Course"
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Edit Course Modal */}
        {showEditCourseModal && editingCourse && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-background rounded-lg border border-border p-8 max-w-md w-full">
              <h2 className="text-xl font-bold text-foreground mb-6">
                Edit Course
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Course Name
                  </label>
                  <input
                    type="text"
                    value={editingCourse.name}
                    onChange={(e) =>
                      setEditingCourse({ ...editingCourse, name: e.target.value })
                    }
                    placeholder="e.g. Advanced Python"
                    className="w-full px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => {
                      setShowEditCourseModal(false);
                      setEditingCourse(null);
                    }}
                    disabled={isUpdatingCourse}
                    className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUpdateCourse}
                    disabled={isUpdatingCourse || !editingCourse.name}
                    className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm active:scale-95"
                  >
                    {isUpdatingCourse ? (
                      <>
                        <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Updating...
                      </>
                    ) : (
                      "Update Course"
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add Mentor Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-background rounded-lg border border-border p-8 max-w-md w-full">
              <h2 className="text-xl font-bold text-foreground mb-6">
                Add New Mentor
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={newMentor.name}
                    onChange={(e) =>
                      setNewMentor({ ...newMentor, name: e.target.value })
                    }
                    placeholder="Dr. John Doe"
                    className="w-full px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={newMentor.email}
                    onChange={(e) =>
                      setNewMentor({ ...newMentor, email: e.target.value })
                    }
                    placeholder="john@example.com"
                    className="w-full px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={newMentor.phone}
                    onChange={(e) =>
                      setNewMentor({ ...newMentor, phone: e.target.value })
                    }
                    placeholder="+1 (555) 123-4567"
                    className="w-full px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Course
                  </label>
                  <input
                    type="text"
                    value={newMentor.course}
                    onChange={(e) =>
                      setNewMentor({
                        ...newMentor,
                        course: e.target.value,
                      })
                    }
                    placeholder="e.g. AI & Machine Learning"
                    className="w-full px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Price
                  </label>
                  <input
                    type="number"
                    value={newMentor.price}
                    onChange={(e) =>
                      setNewMentor({
                        ...newMentor,
                        price: parseFloat(e.target.value) || 0,
                      })
                    }
                    placeholder="e.g. 299"
                    className="w-full px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddMentor}
                    className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    Add Mentor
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
