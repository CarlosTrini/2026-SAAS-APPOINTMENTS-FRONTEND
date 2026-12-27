"use client";

import { AlertTriangle } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    message?: string;
}

const DEFAULT_MESSAGE = "¿Estás seguro de que deseas eliminar este registro? Esta acción no se puede deshacer.";

const ConfirmDeleteModal = ({
    isOpen,
    onClose,
    onConfirm,
    message = DEFAULT_MESSAGE,
}: Props) => {
    const handleConfirm = () => {
        onConfirm();
        onClose();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            className="max-w-md p-6"
            showCloseButton={true}
        >
            <div className="flex flex-col items-center text-center space-y-4">
                <div className="flex size-12 items-center justify-center rounded-full bg-error/10 text-error">
                    <AlertTriangle className="size-6" />
                </div>
                <div className="space-y-1.5 ">
                    <h4 className="text-base font-bold text-gray-dark dark:text-light-accent">
                        Confirmar eliminación
                    </h4>
                    <p className="text-xs sm:text-sm system-text-theme-light-gray">
                        {message}
                    </p>
                </div>


                <div className="flex items-center justify-center gap-2.5 w-full pt-2">
                    <Button
                        type="button"
                        variant="outline"
                        typeButton="secondary"
                        size="sm"
                        onClick={onClose}
                        className="flex-1"
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="button"
                        variant="solid"
                        typeButton="error"
                        size="sm"
                        onClick={handleConfirm}
                        className="flex-1"
                    >
                        Eliminar
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default ConfirmDeleteModal;
