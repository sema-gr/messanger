import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { UserList } from "../../shared/UserList/UserList";
import "./MainPage.style.css";

export function MainPage() {
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
        }
    }, []);

    return (
        <div className="main-page">
            <h1 className="main-title">All Users</h1>
            <UserList />
        </div>
    );
}
