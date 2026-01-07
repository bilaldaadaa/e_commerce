import prisma from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt"
import { generateToken } from "@/lib/tokenConfig";
import { serialize } from "cookie";
import { login } from "@/lib/zod";
export const POST = async (req: NextRequest) => {
    try {
        const { email, password, id } = await req.json()
        const zod = login.safeParse({ email, password })
        if (!zod.success) {
            return NextResponse.json({
                message: "validations error",
                error: zod.error.flatten().fieldErrors
            })
        }
        if (!email || !password) {
            return NextResponse.json({
                nessage: "Invaled Data"
            }, {
                status: 422
            })
        }
        const exists = await prisma.user.findUnique({ where: { email } })
        if (!exists) {
            return NextResponse.json({ message: "email is not exisit" }, { status: 404 })
        }
        const ispassword = await bcrypt.compare(password, exists.password)
        if (!ispassword) {
            return NextResponse.json({ messgae: "password is incorrect" }, { status: 403 })
        }
        const token = generateToken({
            email, role: exists.role, id: exists.id
        })

        const cookie = serialize("token", token, {
            secure: process.env.NODE_ENV == "production",
            path: '/',
            maxAge: 60 * 60 * 12,
            httpOnly: true,
            sameSite: "strict"
        })
        const user = {
            name: exists.name,
            email: exists.email,
            isAdmin: exists.role,
        }
        return NextResponse.json({
            user,
            message: "login sec",
            token
        }, { status: 200, headers: { "set-cookie": cookie } })
    } catch (error) {
        console.error(error)
        return NextResponse.json({ message: "server error" })
    }
}