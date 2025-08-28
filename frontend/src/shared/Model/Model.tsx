import { ModalProps } from "../../hooks/types";

export const Modal: React.FC<ModalProps> = ({
    isOpen,
    text,
    setText,
    onClose,
    onDelete,
    onSave,
    selectedMsg,
    newFile,
    setNewFile,
    previewFileName,
    setPreviewFileName
}) => {
    if (!isOpen || !selectedMsg) return null;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];
            setNewFile && setNewFile(file);
            setPreviewFileName && setPreviewFileName(file.name);
        }
    };

    const handleSave = () => {
        if (selectedMsg.type === "text") {
            onSave(text);
        } else if (selectedMsg.type === "file") {
            onSave(text);
        }
    };

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
            <div className="bg-white p-5 rounded-xl w-full max-w-md shadow-lg">
                <h2 className="text-lg font-semibold mb-4">Edit {selectedMsg.type === "text" ? "message" : "file"}</h2>

                {selectedMsg.type === "text" ? (
                    <textarea
                        value={text}
                        onChange={e => setText(e.target.value)}
                        className="w-full border border-gray-300 rounded p-2 mb-4 outline-none focus:ring-2 focus:ring-blue-400"
                        rows={4}
                    />
                ) : (
                    <div className="flex flex-col gap-2">
                        <input
                            type="text"
                            value={text}
                            onChange={e => setText(e.target.value)}
                            placeholder="Назва файлу"
                            className="w-full border border-gray-300 rounded p-2 outline-none focus:ring-2 focus:ring-blue-400"
                        />
                        <label className="bg-blue-500 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-600 transition w-fit">
                            Choose your file
                            <input type="file" className="hidden" onChange={handleFileChange} />
                        </label>
                        {previewFileName && <span className="text-gray-700 truncate">{previewFileName}</span>}
                    </div>
                )}

                <div className="mt-4 flex justify-end gap-2">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 transition"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-4 py-2 rounded bg-blue-500 text-white hover:bg-blue-600 transition"
                    >
                        Save
                    </button>
                    <button
                        onClick={onDelete}
                        className="px-4 py-2 rounded bg-red-500 text-white hover:bg-red-600 transition"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
};
