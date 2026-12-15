
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../feature/authSlice";
import { useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
    const user = useSelector((state) => state.auth.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);

    async function handleLogout() {
        try {
            setLoading(true);

            const token = localStorage.getItem("token");

            if (!token) {
                throw new Error("Login token not found.");
            }

            const response = await fetch(
                "http://localhost:5000/api/auth/logout",
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Logout failed");
            }

            localStorage.removeItem("token");
            localStorage.removeItem("user");

            dispatch(logout());

            alert(
                `${data.message}\n\n${data.warning}\n\nWorking Hours: ${
                    (data.attendance.working_duration_seconds / 3600).toFixed(2)
                } hours`
            );

            navigate("/login");

        } catch (error) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <header className="navbar">
            <div className="navbar-logo">
                EmployeeMS
            </div>

            <div className="navbar-right">
                {user && (
                    <>
                        <span>Welcome, {user.name}</span>

                        <button
                            onClick={handleLogout}
                            disabled={loading}
                        >
                            {loading ? "Logging out..." : "Logout"}
                        </button>
                    </>
                )}
            </div>
        </header>
    );
}

export default Navbar;
