import { JwtPayload } from "jsonwebtoken";
import Jwt from "jsonwebtoken";
import { NextRequest } from "next/server";
export const generateToken = (JwtPayload: JwtPayload) => {
    const privateKey = process.env.TOKEN_SECRET as string
    const token = Jwt.sign(JwtPayload, privateKey, {
        expiresIn: "12h"
    })

    return token
}

export function verifyToken(req: NextRequest) {
    const cookie = req.cookies.get("token")?.value;
    console.log(cookie)
    if (!cookie) return null;

    try {
        const decoded = Jwt.verify(cookie, process.env.TOKEN_SECRET!) as { email: string; role: string };
        return decoded;
    } catch {
        return null;
    }
}
