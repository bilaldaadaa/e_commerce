import prisma from "@/lib/prisma"
import { verifyToken } from "@/lib/tokenConfig"
import { createProduect } from "@/lib/zod"
import { NextRequest, NextResponse } from "next/server"

export const GET = async (req: NextRequest) => {
    try {
        const user = verifyToken(req)
        if (!user) {
            return NextResponse.json({ message: "invaled token" })
        }
        const produects = await prisma.product.findMany({ orderBy: { createdAt: "desc" }, include: { images: true } })
        return NextResponse.json({ produects, message: 'all items' }, {
            status: 200
        })
    } catch (error) {
        console.error(error)
        return NextResponse.json({
            message: "server error"
        })
    }
}



export const POST = async (req: NextRequest) => {
    try {
        const user = verifyToken(req);
        if (!user || user.role !== "ADMIN") {
            return NextResponse.json({ message: "Not authorized" }, { status: 403 });
        }
        const { name, description, price, stock } = await req.json()
        const zod = createProduect.safeParse({ name, description, price, stock })
        if (!zod.success) {
            return NextResponse.json(
                {
                    message: "Validation error",
                    errors: zod.error.flatten().fieldErrors
                },
                { status: 422 }
            );
        }

        if (!name || !description || !price || !stock) {
            return NextResponse.json({
                message: 'Invaled data'
            }, {
                status: 422
            })
        }

        const product = await prisma.product.create({
            data: { name, description, price, stock }
        })

        return NextResponse.json({ product, message: "product add successfully" }, {
            status: 201
        })
    } catch (error) {
        console.error(error)
        return NextResponse.json({
            mmessage: "server error"
        })
    }
}