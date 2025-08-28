import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";

import "./AutorizationPage.style.css"
import { useUserContext } from "../../context/userContext";

interface ILoginForm {
    username: string;
    password: string;
}

export function AutorizationPage() {
    const { register, handleSubmit, formState: { errors } } = useForm<ILoginForm>({
        mode: "onSubmit"
    });
    const { login, user } = useUserContext();
    const navigate = useNavigate();

    const onSubmit = (data: ILoginForm) => {
        login(data.username, data.password);
        if (user) {
            navigate("/");
        }
    };

    return (
        <div className="auth-container">
            <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
                <h1 className="auth-title">Login</h1>

                <input
                    type="text"
                    placeholder="Username"
                    {...register("username", { required: "Username is required" })}
                    className="auth-input"
                />
                {errors.username && <p className="error">{errors.username.message}</p>}

                <input
                    type="password"
                    placeholder="Password"
                    {...register("password", { required: "Password is required" })}
                    className="auth-input"
                />
                {errors.password && <p className="error">{errors.password.message}</p>}

                <Link to="/registration" className="auth-link">
                    Don't have an account? Sign Up
                </Link>

                <button type="submit" className="auth-button">
                    Sign In
                </button>
            </form>
        </div>
    );
}
