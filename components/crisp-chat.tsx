"use client";

import { useEffect } from "react";
import { Crisp } from "crisp-sdk-web";

export const CrispChat = () => {
    useEffect(() => {
        Crisp.configure("d3ff315c-3523-4381-b580-984ff5767105");
    }, []);
    return null;
}