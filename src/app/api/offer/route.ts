import prisma from "@/lib/prisma"
import { verifyToken } from "@/lib/tokenConfig"
import { createOffer } from "@/lib/zod"
import { NextRequest, NextResponse } from "next/server"



export const GET = async (req: NextRequest) => {
    try {
        const user = verifyToken(req)
        if (!user) {
            return NextResponse.json({ message: "invaled token" })
        }
        const offer = await prisma.offer.findMany({
            orderBy: { createdAt: "desc" }, include: {
                products:
                {
                    include:
                    {
                        product:
                        {
                            select:
                            {
                                images:
                                    true,
                            }
                        }
                    }
                }
            }
        })
        return NextResponse.json({ offer, message: "all offer item" }, { status: 200 })
    } catch (error) {
        console.error(error)
        return NextResponse.json({
            message: 'server error'
        })
    }
}


export const POST = async (req: NextRequest) => {
    try {
        const user = verifyToken(req);
        if (!user || user.role !== "ADMIN") {
            return NextResponse.json({ message: "Not authorized" }, { status: 403 });
        }


        const { title, description, discountType, discountValue, startDate, endDate, productIds } = await req.json()
        if (!title || !description || !discountType || !discountValue || !startDate || !endDate || !productIds) {
            return NextResponse.json({ message: "invaled Data " }, { status: 422 })
        }


        const zod = createOffer.safeParse({ title, description, discountType, discountValue, startDate, endDate, productIds })
        if (!zod.success) {
            return NextResponse.json({ message: 'vaildate error', errors: zod.error.flatten().fieldErrors })
        }


        const newOffer = await prisma.offer.create({
            data: {
                title,
                description,
                discountType,
                discountValue,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                products: {
                    create: productIds.map((id: number) => ({
                        productId: id,
                    })),
                },
            },
            include: {
                products: true,
            },
        })
        if (!newOffer) {
            return NextResponse.json({ message: "notfound" }, { status: 404 })
        }
        return NextResponse.json({ newOffer, message: 'offer add sec' }, { status: 201 });

    } catch (error) {
        console.error(error)
        return NextResponse.json({
            message: 'server error'
        })
    }
}