"use client";

import { ProModal } from "./pro-modal";
import { useIsClient } from "@/hooks/use-is-client";

export const ModalProvider = () => {
    const isClient = useIsClient();
    if(!isClient){
        return null;
    }
    return <ProModal />;
}
