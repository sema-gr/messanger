import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AutorizationPage } from "../../pages/AutorizationPage/AutorizationPage";
import { MainPage } from "../../pages/MainPage/MainPage";
import { RegistrationPage } from "../../pages/RegistrationPage/RegistrationPage";
import { UserContextProvider } from "../../context/userContext";
import { ChatPage } from "../../pages/ChatPage/ChatPage";

export function MessangerApp() {

    return (
        <UserContextProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<MainPage />} />
                    <Route path="/login" element={<AutorizationPage />} />
                    <Route path="/registration" element={<RegistrationPage />} />
                    <Route path="/users/:id" element={<ChatPage />} />
                </Routes>
            </BrowserRouter>
        </UserContextProvider>
    );
}
