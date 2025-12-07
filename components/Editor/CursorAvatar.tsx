import React from "react";
import { UserAwareness } from "@/lib/yjs/provider";
import { cn } from "@/lib/utils/classnames";

type CursorAvatarProps = {
    user: UserAwareness;
    className?: string;
};

const CursorAvatar = ({ user, className }: CursorAvatarProps) => {
    return (
        <div
            className={cn(
                "relative flex items-center justify-center w-8 h-8 rounded-full border-2 border-white shadow-sm",
                className
            )}
            style={{ backgroundColor: user.color }}
            title={user.name}
        >
            <span className="text-xs font-semibold text-white">
                {user.name.charAt(0).toUpperCase()}
            </span>
        </div>
    );
};

export default CursorAvatar;
