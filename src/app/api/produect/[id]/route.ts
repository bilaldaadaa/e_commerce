import prisma from "@/lib/prisma";
import { verifyToken } from "@/lib/tokenConfig";
import { productUpdate } from "@/lib/zod";
import { NextRequest, NextResponse } from "next/server";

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
        const productId = Number(id);
        if (isNaN(productId)) {
            return NextResponse.json(
                { message: "Invalid product ID" },
                { status: 400 }
            );
        }

        const product = await prisma.product.findUnique({
            where: { id: productId },
            include: { images: true }
        });

        if (!product) {
            return NextResponse.json(
                { message: "Product not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            product,
            message: `Item number: ${id}`,
        });

    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { message: "Server error" },
            { status: 500 }
        );
    }
};
export const PUT = async (req: NextRequest, { params }: Props) => {
    try {

        const user = verifyToken(req);
        if (!user || user.role !== "ADMIN") {
            return NextResponse.json({ message: "Not authorized" }, { status: 403 });
        }

        const { id } = await params
        const product = await prisma.product.findUnique({ where: { id: parseInt(id) } })
        if (!product) {
            return NextResponse.json({ message: "not found" }, { status: 404 })
        }
        const { name, description, price, stock } = await req.json();
        if (!name || !description || !price || !stock) {
            return NextResponse.json({
                message: 'Invaled Data'
            })
        }
        const zod = productUpdate.safeParse({ name, description, price, stock })
        if (!zod.success) {
            return NextResponse.json({
                message: 'vaildations error',
                errors: zod.error.flatten().fieldErrors
            })
        }
        const updatedProduct = await prisma.product.update({
            where: { id: parseInt(id) },
            data: {
                name: name ?? product.name,
                description: description ?? product.description,
                price: price ?? product.price,
                stock: stock ?? product.stock,
            },
        });
        return NextResponse.json({ message: "item update successfully", updatedProduct })

    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { message: "Server error" },
            { status: 500 }
        );
    }
}
export const DELETE = async (req: NextRequest, { params }: Props) => {
    try {
        const user = verifyToken(req)
        if (!user || user.role !== "ADMIN") {
            return NextResponse.json({ messgae: "Not authorized" })
        }
        const { id } = await params

        const product = await prisma.product.findUnique({ where: { id: parseInt(id) } })
        if (!product) {
            return NextResponse.json({ message: "notfound" }, { status: 404 })
        }
        const del = await prisma.product.delete({ where: { id: parseInt(id) } })
        return NextResponse.json(
            { del, message: "Product deleted successfully" },
            { status: 200 }
        );

    } catch (error) {
        console.error(error)
        return NextResponse.json({ message: "server error" })
    }
}