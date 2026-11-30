import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"

export const BotAvatar = () => {
    return(
        <Avatar className="h-8 w-8 shrink-0 border bg-card">
            <AvatarImage className="p-1" src="/logo1.png" alt="Infini" />
            <AvatarFallback className="text-xs font-semibold">AI</AvatarFallback>
        </Avatar>
    );
};
