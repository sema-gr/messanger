import { Link } from "react-router-dom";
import { useUsers } from "../../hooks/useUsers";
import "./UserList.style.css";
import { useUserContext } from "../../context/userContext";

export function UserList() {
    const { users, isLoading } = useUsers();
    const { user } = useUserContext();
    const correctUser = users.filter(u => u.id !== user?.id)
    return (
        <div className="user-list">
            {isLoading ? (
                <p>Loading...</p>
            ) : (
                correctUser.map(user => (
                    <Link to={`/users/${user.id}`} key={user.id} state={{ receiverId: user.id, receiverName: user.username }}>
                        <div className="user-card">
                            <img
                                src={`/static/image/user.png`}
                                alt={user.username}
                                className="w-12 h-12 rounded-full object-cover border-2 border-blue-500 shadow-md"
                            />
                            <div className="user-info">
                                <h2 className="user-name">{user.username}</h2>
                                <p className="user-email">{user.email}</p>
                            </div>
                        </div>
                    </Link>
                )))}
        </div>
    );
}
