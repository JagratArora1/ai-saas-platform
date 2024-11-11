import Image from "next/image";

/* eslint-disable react/react-in-jsx-scope */
export const Loader = () => {
    return (
        <div className="h-full flex flex-col gap-y-4 items-center justify-center">
            <div className="w-10 h-10 relative animate-spin">
                <Image 
                    alt="logo"
                    fill
                    src="/logo1.png"
                />
            </div>
            <p className="text-sm text-muted-foreground">
                Infini is thinking...
            </p>
        </div>
    );
};