
export interface IUser {
    id: number,
    username: string,
    email: string,
    password: string,
    avatar: string
}

export interface IError {
    status: 'error'
    message: string
}

export interface ISuccess<T> {
    status: 'success'
    data: T
}

export type Response<T> = IError | ISuccess<T>

export type Message = {
    id?: number;
    sender: "me" | "other";
    type: "text" | "file";
    text?: string;
    filename?: string;
    filepath?: string;
    created_at: string;
    sender_id: number;
};

export interface ModalProps {
    isOpen: boolean;
    text: string;
    setText: (val: string) => void;
    onClose: () => void;
    onDelete: () => void;
    onSave: (newText: string) => void;
    selectedMsg?: { type: string };
    newFile?: File | null;
    setNewFile?: (file: File | null) => void;
    previewFileName?: string;
    setPreviewFileName?: (name: string) => void;
}