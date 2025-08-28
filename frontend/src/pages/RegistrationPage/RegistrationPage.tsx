import { useForm } from "react-hook-form";

import "./RegistrationPage.style.css"
import { useUserContext } from "../../context/userContext";
import { useNavigate } from "react-router-dom";

interface IRegForm {
    username: string;
    email: string;
    password: string;
}

export function RegistrationPage() {
    const { register, handleSubmit, formState: { errors } } = useForm<IRegForm>({
        mode: 'onSubmit'
    });
    const { register: registerUser, user } = useUserContext();
    const navigate = useNavigate();

    function onSubmit(data: IRegForm) {
        registerUser(data.username, data.email, data.password);
        if (user) {
            navigate("/");
        }
    }

    return (
        <div className="auth-container">
            <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
                <h1 className="auth-title">Register</h1>

                <input
                    type="text"
                    placeholder="Username"
                    {...register("username", { required: "Username is required" })}
                    className="auth-input"
                />
                {errors.username && <p className="error">{errors.username.message}</p>}

                <input
                    type="email"
                    placeholder="Email"
                    {...register("email", { required: "Email is required" })}
                    className="auth-input"
                />
                {errors.email && <p className="error">{errors.email.message}</p>}

                <input
                    type="password"
                    placeholder="Password"
                    {...register("password", { required: "Password is required" })}
                    className="auth-input"
                />
                {errors.password && <p className="error">{errors.password.message}</p>}

                <button type="submit" className="auth-button">
                    Sign Up
                </button>
            </form>
        </div>
    );
}
