import { useUser } from "@clerk/nextjs";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

export const UserAvatar = () => {
    const { user } = useUser();
    return (
        <Avatar className="h-8 w-8 shrink-0 border">
            <AvatarImage src={user?.imageUrl} alt="You" />
            <AvatarFallback className="bg-muted text-xs font-semibold">
                {user?.firstName?.charAt(0)}
                {user?.lastName?.charAt(0)}
            </AvatarFallback>
        </Avatar>
    );
};
