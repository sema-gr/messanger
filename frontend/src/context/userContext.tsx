import { createContext, useContext, ReactNode, useState, use } from "react"
import { useEffect } from "react"
import { IUser, Response } from "../hooks/types"

interface IUserContext {
    user: IUser | null
    login: (email: string, password: string) => void
    register: (email: string, username: string, password: string) => void
    isAuthenticated: () => boolean
    updateUser: (updatedUser: IUser) => void 
}

const initialValue: IUserContext = {
    user: null,
    login: (email: string, password: string) => {},
    register: (email: string, username: string, password: string) => {},
    isAuthenticated: () => false,
    updateUser: (updatedUser: IUser) => {} 
}

const userContext = createContext<IUserContext>(initialValue)

export function useUserContext() {
    return useContext(userContext)
}

interface IUserContextProviderProps {
    children?: ReactNode
}

export function UserContextProvider(props: IUserContextProviderProps) {
    const [user, setUser] = useState<IUser | null>(null)

    const updateUser = (updatedUser: IUser) => {
        setUser(updatedUser)
    }

    async function getData(token: string) {
        try {
            const response = await fetch('http://localhost:8000/users/me', {
                headers: {'Authorization': `Bearer ${token}`}
            })
            const result: Response<IUser> = await response.json()
            if (result.status === 'error') {
                console.log(result.message) 
                return
            }
            setUser(result.data)
        } catch(error) {
            console.error("Error fetching user data:", error)
        }
    }

    async function login(username: string, password: string) {
        try {
            const response = await fetch('http://localhost:8000/auth/login', { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json'},
                body: JSON.stringify({'username': username, 'password': password})
            })
            const result: Response<string> = await response.json()
            if (result.status === 'error') {
                console.log(result.message)
                return
            }
            getData(result.data)
            localStorage.setItem('token', result.data)
        } catch(error) {
            console.error("Login error:", error)
        }
    }
    
    async function register(username: string, email: string, password: string) {
        try {
            const response = await fetch('http://localhost:8000/auth/register', { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json'},
                body: JSON.stringify({'username': username, 'email': email, 'password': password})
            })

            const result: Response<string> = await response.json();
            console.log(result);
            if (result.status === 'error') {
                console.log(result.message);
                return;
            }
            getData(result.data)
            localStorage.setItem('token', result.data)
        } catch(error) {
            console.error("Registration error:", error)
        }
    }

    useEffect(() => {
        const token = localStorage.getItem('token')
        console.log(token);
        if (!token) return
        getData(token)
    }, [])
    
    function isAuthenticated() {
        return user !== null
    }

    return (
        <userContext.Provider
            value={{
                user: user,
                login: login,
                register: register,
                isAuthenticated: isAuthenticated,
                updateUser: updateUser 
            }}
        >
            {props.children}
        </userContext.Provider> 
    )
}