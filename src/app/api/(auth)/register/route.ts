import prisma from "@/lib/prisma"
import { NextRequest, NextResponse } from "next/server"
import bcrypt from "bcrypt"
import { generateToken } from "@/lib/tokenConfig"
import { serialize } from "cookie"
import { register } from "@/lib/zod"
export const POST = async (req: NextRequest) => {
    try {
        const { name, password, email } = await req.json()
        const zod = register.safeParse({ name, password, email })
        const token = generateToken({
            email,
        })
        if (!name || !password || !email || !token) {
            return NextResponse.json({
                message: "invaledData"
            }, {
                status: 422
            })
        }
        if (!zod.success) {
            return NextResponse.json({
                message: "validations error",
                error: zod.error.flatten().fieldErrors
            })
        }
        const exists = await prisma.user.findFirst({ where: { email } })
        if (exists) {
            return NextResponse.json({
                message: "email is already exit pls login :)"
            }, { status: 403 })
        }
        const hashPassword = await bcrypt.hash(password, 10)

        const newUser = await prisma.user.create({
            data: { name, email, password: hashPassword }
        })

        const cookie = serialize("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV == "production",
            maxAge: 60 * 60 * 12,
            path: "/",
            sameSite: "strict"
        })
        if (!newUser) {
            return NextResponse.json({
                message: " user not found "
            }, { status: 404 })
        }
        const user = {
            name: newUser.name,
            id: newUser.id,
            email: newUser.email,
            role: newUser.role,
        }
        return NextResponse.json({
            message: "register do sec", user, token
        }, { status: 200, headers: { "set-cookie": cookie } })

    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: "server error" })
    }
}