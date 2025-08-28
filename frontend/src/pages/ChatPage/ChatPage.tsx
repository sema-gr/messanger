import { useEffect, useState, useRef } from "react";
import { useUserContext } from "../../context/userContext";
import { useLocation } from "react-router-dom";
import { Message } from "../../hooks/types";
import { Modal } from "../../shared/Model/Model";

const BACKEND_URL = "http://localhost:8000";

export function ChatPage() {
    const { user } = useUserContext();
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const [fileToSend, setFileToSend] = useState<File | null>(null);
    const token = localStorage.getItem("token") || "";

    const [modalOpen, setModalOpen] = useState(false);
    const [selectedMsg, setSelectedMsg] = useState<Message | null>(null);
    const [editText, setEditText] = useState("");
    const [newFile, setNewFile] = useState<File | null>(null);
    const [previewFileName, setPreviewFileName] = useState("");

    const location = useLocation();
    const { receiverId, receiverName } = location.state as { receiverId: string; receiverName: string };

    const messagesEndRef = useRef<HTMLDivElement | null>(null);
    const wsRef = useRef<WebSocket | null>(null);

    useEffect(() => {
        if (!user) return;

        fetch(`${BACKEND_URL}/messages/${user.id}/${receiverId}`)
            .then(res => res.json())
            .then(data => {
                const formatted = data.map((m: Message) => {
                    if (m.type === "file" && m.filepath) {
                        m.filepath = `${BACKEND_URL}${m.filepath}`;
                    }
                    return m;
                });

                const uniqueMessages = formatted.reduce((acc: Message[], current: Message) => {
                    if (!acc.find(msg => msg.id === current.id)) {
                        acc.push(current);
                    }
                    return acc;
                }, []);

                setMessages(Array.isArray(uniqueMessages) ? uniqueMessages : []);
            })
            .catch(err => console.error("Помилка при завантаженні повідомлень:", err));
    }, [receiverId, user]);

    useEffect(() => {
        if (!user) return;

        wsRef.current?.close();
        const socket = new WebSocket(`ws://localhost:8000/ws/${user.id}/${receiverId}`);
        wsRef.current = socket;

        socket.onopen = () => console.log("WebSocket підключено");
        socket.onmessage = (event) => {
            const msg: Message = JSON.parse(event.data);
            if (msg.type === "file" && msg.filepath) {
                msg.filepath = `${BACKEND_URL}${msg.filepath}`;
            }

            if (msg.id) {
                setMessages(prev => {
                    const exists = prev.find(m => m.id === msg.id);
                    if (exists) {
                        return prev.map(m => m.id === msg.id ? msg : m);
                    } else {
                        return [...prev, msg];
                    }
                });
            }
        };
        socket.onerror = (e) => console.error("WebSocket помилка:", e);
        socket.onclose = () => console.log("WebSocket закрито");

        return () => socket.close();
    }, [receiverId, user]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    useEffect(() => {
        const duplicateIds = messages.map(m => m.id).filter((id, index, arr) =>
            arr.indexOf(id) !== index
        );
        if (duplicateIds.length > 0) {
            console.warn("Знайдено дублікати ID:", duplicateIds);
        }
    }, [messages]);

    async function handleSend() {
        const socket = wsRef.current;
        if (!socket || socket.readyState !== WebSocket.OPEN || !user) return;

        if (fileToSend) {
            const reader = new FileReader();
            reader.onload = () => {
                const base64Data = (reader.result as string).split(",")[1];
                const payload = {
                    type: "file",
                    filename: fileToSend.name,
                    content_type: fileToSend.type,
                    data: base64Data
                };
                socket.send(JSON.stringify(payload));
                setFileToSend(null);
            };
            reader.readAsDataURL(fileToSend);
        } else if (newMessage.trim()) {
            const payload = { type: "text", text: newMessage };
            socket.send(JSON.stringify(payload));
            setNewMessage("");
        }
    }

    function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    }

    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        if (e.target.files && e.target.files.length > 0) {
            setFileToSend(e.target.files[0]);
        }
    }

    function cancelFile() {
        setFileToSend(null);
    }

    function openModal(msg: Message) {
        setSelectedMsg(msg);
        setEditText(msg.type === "text" ? msg.text || "" : msg.filename || "");
        setPreviewFileName(msg.type === "file" ? msg.filename || "" : "");
        setNewFile(null);
        setModalOpen(true);
    }

    async function handleDelete() {
        if (!selectedMsg?.id) return;
        const endpoint = selectedMsg.type === "file" ? "files" : "messages";
        const res = await fetch(`${BACKEND_URL}/${endpoint}/${selectedMsg.id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });
        if (res.ok) {
            setMessages(prev => prev.filter(m => m.id !== selectedMsg.id));
            setModalOpen(false);
        }
    }

    async function handleUpdateMessage() {
        if (!selectedMsg?.id) return;

        try {
            const url = new URL(`${BACKEND_URL}/messages/${selectedMsg.id}`);
            url.searchParams.append("new_text", editText);

            const res = await fetch(url.toString(), {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (!res.ok) {
                const errorText = await res.text();
                console.error("Помилка оновлення повідомлення:", res.status, errorText);
                alert(`Помилка оновлення: ${errorText}`);
                return;
            }

            const updatedMsg = await res.json();
            console.log("Оновлене повідомлення:", updatedMsg);

            setMessages(prev => prev.map(m =>
                m.id === selectedMsg.id
                    ? { ...m, text: updatedMsg.text }
                    : m
            ));

            setModalOpen(false);
        } catch (err) {
            console.error("Мережева помилка при оновленні повідомлення:", err);
            alert("Помилка мережі при оновленні повідомлення");
        }
    }


    async function handleUpdate() {
        if (!selectedMsg?.id) return;

        const newFileName = newFile ? newFile.name : editText;

        console.log("Відправляємо на бек:", {
            newName: newFileName,
            newFile: newFile?.name
        });

        const formData = new FormData();
        formData.append("new_name", newFileName);

        if (newFile) {
            formData.append("new_file", newFile);
        }

        console.log("editText значення:", editText);
        console.log("newFile назва:", newFile?.name);

        try {
            const res = await fetch(`${BACKEND_URL}/files/${selectedMsg.id}`, {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                body: formData
            });

            console.log("Статус відповіді:", res.status);

            if (res.ok) {
                const updatedFile = await res.json();
                console.log("Оновлений файл:", updatedFile);

                setMessages(prev => prev.map(m =>
                    m.id === selectedMsg.id
                        ? {
                            ...m,
                            filename: updatedFile.filename,
                            filepath: `${BACKEND_URL}${updatedFile.filepath}`
                        }
                        : m
                ));

                setModalOpen(false);
                setNewFile(null);
            } else {
                const errorText = await res.text();
                console.error("Помилка оновлення:", res.status, errorText);
                alert(`Помилка оновлення: ${errorText}`);
            }
        } catch (err) {
            console.error("Мережева помилка:", err);
            alert("Мережева помилка при оновленні");
        }
    }

    return (
        <div className="flex flex-col h-screen max-w-3xl w-full mx-auto border border-gray-300 rounded-2xl overflow-hidden">
            <div className="bg-blue-500 text-white p-4 font-semibold text-center text-lg sm:text-xl">
                Chat with {receiverName}
            </div>

            <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
                <div className="flex flex-col space-y-3">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex items-end ${msg.sender === "me" ? "justify-end" : "justify-start"}`}
                            onContextMenu={e => {
                                e.preventDefault();
                                if (msg.sender === "me" && msg.id) openModal(msg);
                            }}
                        >
                            {msg.sender !== "me" && (
                                <img
                                    src="/static/image/user.png"
                                    alt="user"
                                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover mr-2"
                                />
                            )}
                            <div className={`px-4 py-2 rounded-2xl max-w-[70%] sm:max-w-[85%] break-words ${msg.sender === "me"
                                ? "bg-blue-500 text-white ml-2 rounded-br-none"
                                : "bg-gray-200 text-gray-800 mr-2 rounded-bl-none"
                                }`}>
                                {msg.type === "file" ? (
                                    <a
                                        href={msg.filepath}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-700 underline"
                                    >
                                        {msg.filename}
                                    </a>
                                ) : msg.text}
                            </div>
                        </div>
                    ))}
                </div>
                <div ref={messagesEndRef} />
            </div>

            <div className="flex flex-col p-3 border-t border-gray-200 bg-white">
                {fileToSend && (
                    <div className="mb-2 flex items-center justify-between bg-gray-100 px-4 py-2 rounded">
                        <span className="text-gray-800 truncate max-w-[70%]">{fileToSend.name}</span>
                        <button
                            onClick={cancelFile}
                            className="text-red-500 font-semibold"
                        >
                            Delete
                        </button>
                    </div>
                )}

                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={e => setNewMessage(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Напишіть повідомлення..."
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-full outline-none focus:ring-2 focus:ring-blue-400 sm:text-sm sm:px-3 sm:py-2"
                        disabled={!!fileToSend}
                    />
                    <label className="ml-2 bg-blue-500 text-white px-4 py-2 rounded-full cursor-pointer hover:bg-blue-600 transition sm:px-3 sm:py-2">
                        File
                        <input
                            type="file"
                            onChange={handleFileChange}
                            className="hidden"
                        />
                    </label>
                    <button
                        onClick={handleSend}
                        className="ml-2 bg-blue-500 text-white px-4 py-2 rounded-full hover:bg-blue-600 transition sm:px-3 sm:py-2"
                    >
                        Send
                    </button>
                </div>
            </div>

            <Modal
                isOpen={modalOpen}
                text={editText}
                setText={setEditText}
                onClose={() => setModalOpen(false)}
                onDelete={handleDelete}
                onSave={selectedMsg?.type === "file" ? handleUpdate : handleUpdateMessage}
                selectedMsg={selectedMsg || undefined}
                newFile={newFile}
                setNewFile={setNewFile}
                previewFileName={previewFileName}
                setPreviewFileName={setPreviewFileName}
            />
        </div>
    );
}