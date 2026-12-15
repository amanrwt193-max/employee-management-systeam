import "./AdminDashboard.css";
import { useEffect, useState } from "react";

function getTodayDate() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function AdminDashboard() {
    const [employees, setEmployees] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("employees");

    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [employeeFilter, setEmployeeFilter] = useState("");
    const [clock, setClock] = useState(Date.now());

    // REPORT STATES
    const [reportType, setReportType] = useState("daily");
    const [reportDate, setReportDate] = useState(getTodayDate());
    const [reportEmployeeId, setReportEmployeeId] = useState("");
    const [reportData, setReportData] = useState([]);
    const [reportLoading, setReportLoading] = useState(false);
    const [reportRange, setReportRange] = useState("");

    const token = localStorage.getItem("token");

    // FETCH EMPLOYEES
    const fetchEmployees = async () => {
        try {
            const response = await fetch(
                "http://localhost:5000/api/admin/employees",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to fetch employees");
            }

            setEmployees(data);

        } catch (error) {
            alert(error.message);
        }
    };

    // FETCH ATTENDANCE
    const fetchAttendance = async (
        from = "",
        to = "",
        employeeId = ""
    ) => {
        try {
            const params = new URLSearchParams();

            if (from) params.append("from", from);
            if (to) params.append("to", to);
            if (employeeId) params.append("employee_id", employeeId);

            const response = await fetch(
                `http://localhost:5000/api/admin/attendance?${params.toString()}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to fetch attendance");
            }

            setAttendance(data);

        } catch (error) {
            alert(error.message);
        }
    };

    // INITIAL DATA
    useEffect(() => {
        const loadData = async () => {
            setLoading(true);

            await Promise.all([
                fetchEmployees(),
                fetchAttendance()
            ]);

            setLoading(false);
        };

        loadData();
    }, []);

    // LIVE CLOCK
    useEffect(() => {
        const timer = setInterval(() => {
            setClock(Date.now());
        }, 30000);

        return () => clearInterval(timer);
    }, []);

    // UNLOCK EMPLOYEE
    const unlockEmployee = async (id) => {
        const confirmUnlock = window.confirm(
            "Are you sure you want to unlock this employee?"
        );

        if (!confirmUnlock) return;

        try {
            const response = await fetch(
                `http://localhost:5000/api/admin/unlock/${id}`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unlock failed");
            }

            alert(data.message);
            await fetchEmployees();

        } catch (error) {
            alert(error.message);
        }
    };

    // REFRESH DATA
    const refreshData = async () => {
        setLoading(true);

        await Promise.all([
            fetchEmployees(),
            fetchAttendance(fromDate, toDate, employeeFilter)
        ]);

        setLoading(false);
    };

    // EMPLOYEE STATISTICS
    const totalEmployees = employees.filter(
        (employee) => employee.role === "employee"
    ).length;

    const activeEmployees = employees.filter(
        (employee) =>
            employee.role === "employee" &&
            employee.account_status === "active"
    ).length;

    const restrictedEmployees = employees.filter(
        (employee) =>
            employee.role === "employee" &&
            employee.account_status === "restricted"
    ).length;

    const totalWarnings = employees.reduce(
        (total, employee) =>
            total + Number(employee.warning_count),
        0
    );

    const currentlyWorking = attendance.filter(
        (record) => !record.logout_time
    ).length;

    // FORMAT DATE
    const formatDate = (date) => {
        if (!date) return "N/A";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "N/A";

        return parsedDate.toLocaleString("en-IN");
    };

    // FORMAT DURATION
    const formatDuration = (seconds) => {
        if (seconds == null || !Number.isFinite(Number(seconds))) {
            return "Pending";
        }

        const totalMinutes = Math.floor(Number(seconds) / 60);
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;

        return `${hours}h ${minutes}m`;
    };

    // ATTENDANCE WORKING DURATION
    const getWorkingDuration = (record) => {
        if (record.logout_time) {
            const duration =
                record.duration_seconds ??
                record.net_duration_seconds;

            return formatDuration(duration);
        }

        const loginTimestamp = new Date(record.login_time).getTime();

        if (Number.isNaN(loginTimestamp)) {
            return "Calculating...";
        }

        const elapsedSeconds = Math.max(
            0,
            Math.floor((clock - loginTimestamp) / 1000)
        );

        return formatDuration(elapsedSeconds);
    };

    // GET DAILY / WEEKLY / MONTHLY DATE RANGE
    const getReportDateRange = () => {
        const selectedDate = new Date(`${reportDate}T00:00:00`);

        let startDate = new Date(selectedDate);
        let endDate = new Date(selectedDate);

        if (reportType === "weekly") {
            const day = selectedDate.getDay();
            const difference = day === 0 ? 6 : day - 1;

            startDate.setDate(selectedDate.getDate() - difference);
            endDate = new Date(startDate);
            endDate.setDate(startDate.getDate() + 6);
        }

        if (reportType === "monthly") {
            startDate = new Date(
                selectedDate.getFullYear(),
                selectedDate.getMonth(),
                1
            );

            endDate = new Date(
                selectedDate.getFullYear(),
                selectedDate.getMonth() + 1,
                0
            );
        }

        const formatInputDate = (date) => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, "0");
            const day = String(date.getDate()).padStart(2, "0");

            return `${year}-${month}-${day}`;
        };

        return {
            from: formatInputDate(startDate),
            to: formatInputDate(endDate)
        };
    };

    // GENERATE ATTENDANCE REPORT
    const generateReport = async () => {
        if (!reportDate) {
            alert("Please select a date");
            return;
        }

        try {
            setReportLoading(true);

            const { from, to } = getReportDateRange();

            const params = new URLSearchParams({
                from,
                to
            });

            if (reportEmployeeId.trim()) {
                params.append("employee_id", reportEmployeeId.trim());
            }

            const response = await fetch(
                `http://localhost:5000/api/admin/attendance/report?${params.toString()}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Report generation failed");
            }

            setReportData(data);
            setReportRange(`${from} to ${to}`);

        } catch (error) {
            alert(error.message);
        } finally {
            setReportLoading(false);
        }
    };

    // REPORT TOTALS
    const reportTotalHours = reportData.reduce(
        (total, record) =>
            total + Number(record.total_working_seconds || 0),
        0
    );

    const reportTotalSessions = reportData.reduce(
        (total, record) =>
            total + Number(record.total_sessions || 0),
        0
    );

    if (loading) {
        return <h2>Loading Admin Dashboard...</h2>;
    }

    return (
        <div className="admin-dashboard">

            {/* HEADER */}
            <div className="admin-header">
                <div>
                    <h1>Admin Dashboard</h1>
                    <p>Employee Management System</p>
                </div>

                <button onClick={refreshData}>
                    Refresh Data
                </button>
            </div>

            {/* STATISTICS */}
            <div className="admin-stats">

                <div className="admin-card">
                    <h3>Total Employees</h3>
                    <h1>{totalEmployees}</h1>
                </div>

                <div className="admin-card">
                    <h3>Active Employees</h3>
                    <h1>{activeEmployees}</h1>
                </div>

                <div className="admin-card">
                    <h3>Restricted Employees</h3>
                    <h1>{restrictedEmployees}</h1>
                </div>

                <div className="admin-card">
                    <h3>Total Warnings</h3>
                    <h1>{totalWarnings}</h1>
                </div>

                <div className="admin-card">
                    <h3>Currently Working</h3>
                    <h1>{currentlyWorking}</h1>
                </div>

            </div>

            {/* TABS */}
            <div className="admin-tabs">

                <button
                    className={activeTab === "employees" ? "selected" : ""}
                    onClick={() => setActiveTab("employees")}
                >
                    Employees
                </button>

                <button
                    className={activeTab === "attendance" ? "selected" : ""}
                    onClick={() => setActiveTab("attendance")}
                >
                    Attendance
                </button>

                <button
                    className={activeTab === "reports" ? "selected" : ""}
                    onClick={() => setActiveTab("reports")}
                >
                    Reports
                </button>

            </div>

            {/* EMPLOYEES TAB */}
            {activeTab === "employees" && (
                <div className="admin-table-container">

                    <h2>Employee Management</h2>

                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Employee ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Department</th>
                                <th>Warnings</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {employees
                                .filter((employee) => employee.role === "employee")
                                .map((employee) => (
                                    <tr key={employee.id}>
                                        <td>{employee.employee_id}</td>
                                        <td>{employee.name}</td>
                                        <td>{employee.email}</td>
                                        <td>{employee.department || "N/A"}</td>
                                        <td>{employee.warning_count}</td>

                                        <td>
                                            <span className={
                                                employee.account_status === "active"
                                                    ? "status-active"
                                                    : "status-restricted"
                                            }>
                                                {employee.account_status}
                                            </span>
                                        </td>

                                        <td>
                                            {employee.account_status === "restricted" ? (
                                                <button
                                                    className="unlock-btn"
                                                    onClick={() => unlockEmployee(employee.id)}
                                                >
                                                    Unlock
                                                </button>
                                            ) : (
                                                <span>Active</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}

                            {totalEmployees === 0 && (
                                <tr>
                                    <td colSpan="7">No employees found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                </div>
            )}

            {/* ATTENDANCE TAB */}
            {activeTab === "attendance" && (
                <div className="admin-table-container">

                    <h2>Employee Attendance History</h2>

                    <div style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "12px",
                        margin: "20px 0",
                        alignItems: "end"
                    }}>

                        <div>
                            <label>From Date</label>
                            <br />
                            <input
                                type="date"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                            />
                        </div>

                        <div>
                            <label>To Date</label>
                            <br />
                            <input
                                type="date"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                            />
                        </div>

                        <div>
                            <label>Employee ID</label>
                            <br />
                            <input
                                type="text"
                                placeholder="Enter Employee ID"
                                value={employeeFilter}
                                onChange={(e) => setEmployeeFilter(e.target.value)}
                            />
                        </div>

                        <button
                            onClick={() => {
                                fetchAttendance(
                                    fromDate,
                                    toDate,
                                    employeeFilter.trim()
                                );
                            }}
                        >
                            Search
                        </button>

                        <button
                            onClick={() => {
                                setFromDate("");
                                setToDate("");
                                setEmployeeFilter("");
                                fetchAttendance("", "", "");
                            }}
                        >
                            Clear Filters
                        </button>

                    </div>

                    <p>
                        <strong>Currently Working:</strong> {currentlyWorking}
                    </p>

                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Employee ID</th>
                                <th>Name</th>
                                <th>Department</th>
                                <th>Login Time</th>
                                <th>Logout Time</th>
                                <th>Working Duration</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {attendance.map((record) => (
                                <tr key={record.id}>
                                    <td>{record.employee_id}</td>
                                    <td>{record.name}</td>
                                    <td>{record.department || "N/A"}</td>

                                    <td>
                                        {formatDate(record.login_time)}
                                    </td>

                                    <td>
                                        {record.logout_time
                                            ? formatDate(record.logout_time)
                                            : "Currently Logged In"}
                                    </td>

                                    <td>
                                        {getWorkingDuration(record)}
                                    </td>

                                    <td>
                                        {record.logout_time ? (
                                            <span className="status-active">
                                                Logged Out
                                            </span>
                                        ) : (
                                            <span className="status-active">
                                                Working
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}

                            {attendance.length === 0 && (
                                <tr>
                                    <td colSpan="7">
                                        No attendance records found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                </div>
            )}

            {/* REPORTS TAB */}
            {activeTab === "reports" && (
                <div className="admin-table-container">

                    <h2>Attendance Reports</h2>
                    <p>Daily, Weekly and Monthly Employee Working Hours</p>

                    {/* REPORT FILTERS */}
                    <div style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "15px",
                        alignItems: "end",
                        margin: "25px 0"
                    }}>

                        <div>
                            <label>Report Type</label>
                            <br />
                            <select
                                value={reportType}
                                onChange={(e) => setReportType(e.target.value)}
                            >
                                <option value="daily">Daily Report</option>
                                <option value="weekly">Weekly Report</option>
                                <option value="monthly">Monthly Report</option>
                            </select>
                        </div>

                        <div>
                            <label>Select Date</label>
                            <br />
                            <input
                                type="date"
                                value={reportDate}
                                onChange={(e) => setReportDate(e.target.value)}
                            />
                        </div>

                        <div>
                            <label>Employee ID (Optional)</label>
                            <br />
                            <input
                                type="text"
                                placeholder="Enter Employee ID"
                                value={reportEmployeeId}
                                onChange={(e) => setReportEmployeeId(e.target.value)}
                            />
                        </div>

                        <button
                            onClick={generateReport}
                            disabled={reportLoading}
                        >
                            {reportLoading ? "Generating..." : "Generate Report"}
                        </button>

                    </div>

                    {/* REPORT RESULTS */}
                    {reportRange && (
                        <>
                            <h3>Report Period: {reportRange}</h3>

                            <div className="admin-stats">

                                <div className="admin-card">
                                    <h3>Total Employees</h3>
                                    <h1>{reportData.length}</h1>
                                </div>

                                <div className="admin-card">
                                    <h3>Total Sessions</h3>
                                    <h1>{reportTotalSessions}</h1>
                                </div>

                                <div className="admin-card">
                                    <h3>Total Working Time</h3>
                                    <h1>{formatDuration(reportTotalHours)}</h1>
                                </div>

                            </div>

                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Employee ID</th>
                                        <th>Name</th>
                                        <th>Department</th>
                                        <th>Total Sessions</th>
                                        <th>Total Working Hours</th>
                                        <th>Last Login</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {reportData.map((record) => (
                                        <tr key={record.employee_id}>
                                            <td>{record.employee_id}</td>
                                            <td>{record.name}</td>
                                            <td>{record.department || "N/A"}</td>
                                            <td>{record.total_sessions}</td>
                                            <td>
                                                {formatDuration(
                                                    Number(record.total_working_seconds)
                                                )}
                                            </td>
                                            <td>
                                                {record.last_login
                                                    ? formatDate(record.last_login)
                                                    : "No Login"}
                                            </td>
                                        </tr>
                                    ))}

                                    {reportData.length === 0 && (
                                        <tr>
                                            <td colSpan="6">
                                                No employees found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </>
                    )}

                </div>
            )}

        </div>
    );
}

export default AdminDashboard;
