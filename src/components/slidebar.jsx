import "./Sidebar.css";
import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";

function Sidebar() {
    const user = useSelector((state) => state.auth.user);

    return (
        <aside className="sidebar">
            <h2>Menu</h2>

            <nav className="sidebar-links">
                <NavLink to="/" end>
                    Dashboard
                </NavLink>

                <NavLink to="/employees">
                    Employees
                </NavLink>

                <NavLink to="/add-employee">
                    Add Employee
                </NavLink>

                {user?.role === "admin" && (
                    <NavLink to="/admin">
                        Admin Panel
                    </NavLink>
                )}
            </nav>
        </aside>
    );
}

export default Sidebar;
