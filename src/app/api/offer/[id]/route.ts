import prisma from "@/lib/prisma";
import { verifyToken } from "@/lib/tokenConfig";
import { OfferUpdate } from "@/lib/zod";
import { NextRequest, NextResponse } from "next/server";
import { includes, safeParse } from "zod";

interface Props {
    params: Promise<{ id: string }>
}

export const GET = async (req: NextRequest, { params }: Props) => {
    try {
        const user = verifyToken(req)
        if (!user) {
            return NextResponse.json({ message: "invaled token" })
        }
        const { id } = await params
        if (!id) {
            return NextResponse.json({ message: "not found" }, { status: 404 })
        }
        const offer = await prisma.offer.findUnique({
            where: { id: +id },
            include: {
                products: {
                    include: {
                        product: {
                            select: {
                                images: true
                            }
                        }
                    }
                }
            }
        });
        return NextResponse.json({
            offer,
            message: "item show sec"
        })
    } catch (error) {
        console.error(error)
        return NextResponse.json({
            message: "server error"
        })
    }
}


export const PUT = async (req: NextRequest, { params }: Props) => {
    try {
        const user = verifyToken(req)
        if (!user || user.role !== "ADMIN") {
            return NextResponse.json({ message: "token invaled" }, { status: 422 })
        }
        const { id } = await params
        const offer = await prisma.offer.findUnique({ where: { id: parseInt(id) } })
        if (!offer) {
            return NextResponse.json({
                message: "notfound"
            }, { status: 404 })
        }
        const { title, description, discountType, discountValue, startDate, endDate, productIds } = await req.json()
        if (!title || !description || !discountType || !discountValue || !startDate || !endDate || !productIds) {
            return NextResponse.json({ message: "Invaled data" }, { status: 422 })
        }
        const zod = OfferUpdate.safeParse({ title, description, discountType, discountValue, startDate, endDate, productIds })
        if (!zod.success) {
            return NextResponse.json({
                message: "valiedation error",
                errors: zod.error.flatten().fieldErrors
            })
        }

        const update = await prisma.offer.update({
            where: { id: parseInt(id) },
            data: {
                title: title ?? offer.title,
                description: description ?? offer.description,
                discountType: discountType ?? offer.discountType,
                discountValue: discountValue ?? offer.discountValue,
                startDate: startDate ? new Date(startDate) : offer.startDate, // ✅ تحويل
                endDate: endDate ? new Date(endDate) : offer.endDate,
                products: {
                    deleteMany: {}, // يمسح العلاقات القديمة
                    create: productIds.map((pid: number) => ({
                        productId: pid, // ✅ الحقل الصحيح
                    })),
                },
            },
            include: { products: true },
        });


        if (!update) {
            return NextResponse.json({
                message: "error update"
            }, {
                status: 405
            })
        }
        return NextResponse.json({ update, message: 'item update sec' }, { status: 202 })

    } catch (error) {
        console.error(error)
        return NextResponse.json({
            message: 'server error'
        })
    }
}

export const DELETE = async (req: NextRequest, { params }: Props) => {
    try {
        const user = verifyToken(req)
        if (!user || user.role !== "ADMIN") {
            return NextResponse.json({ message: "token invaled" })
        }
        const { id } = await params
        const offer = await prisma.offer.findUnique({ where: { id: parseInt(id) } })
        if (!offer) {
            return NextResponse.json({
                message: "not found"
            }, { status: 404 })
        }
        const del = await prisma.offer.delete({ where: { id: parseInt(id) } })
        return NextResponse.json({ del, message: 'item delelte sec' }, { status: 202 })
    } catch (error) {
        console.error(error)
        return NextResponse.json({
            message: 'server error'
        })
    }
}