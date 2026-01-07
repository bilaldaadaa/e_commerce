import prisma from "@/lib/prisma"
import { verifyToken } from "@/lib/tokenConfig"
import { NextRequest, NextResponse } from "next/server"
import { addToCart, AddToCartInput, updateCartItem, UpdateCartItemInput, removeFromCart, RemoveFromCartInput } from "@/lib/zod"


export const POST = async (req: NextRequest) => {
    try {
        const user = verifyToken(req)
        if (!user) {
            return NextResponse.json({ message: "Invalid token" }, { status: 401 })
        }

        const body = await req.json();

        // Validate using Zod schema
        const validation = addToCart.safeParse(body);
        if (!validation.success) {
            return NextResponse.json({
                message: "Validation error",
                errors: validation.error.flatten().fieldErrors
            }, { status: 422 });
        }

        const { productId, quantity }: AddToCartInput = validation.data;

        // Find user by email to get their ID
        const dbUser = await prisma.user.findUnique({
            where: { email: user.email },
            select: { id: true }
        });

        if (!dbUser) {
            return NextResponse.json({ message: "User not found" }, { status: 404 });
        }

        const userId = dbUser.id

        // Check if product exists and has sufficient stock
        const product = await prisma.product.findUnique({
            where: { id: productId },
            select: { id: true, name: true, stock: true }
        });

        if (!product) {
            return NextResponse.json({ message: "Product not found" }, { status: 404 });
        }

        if (product.stock < quantity) {
            return NextResponse.json({
                message: `Insufficient stock. Available: ${product.stock}, Requested: ${quantity}`
            }, { status: 400 });
        }

        // Find or create user's cart
        let cart = await prisma.cart.findUnique({
            where: { userId: userId }
        });

        if (!cart) {
            cart = await prisma.cart.create({
                data: { userId: userId }
            });
        }

        // Check if item already exists in cart to validate total quantity
        const existingCartItem = await prisma.cartItem.findUnique({
            where: {
                cartId_productId: {
                    cartId: cart.id,
                    productId: productId,
                },
            },
            select: { quantity: true }
        });

        const currentQuantity = existingCartItem?.quantity || 0
        const totalQuantity = currentQuantity + quantity

        if (totalQuantity > product.stock) {
            return NextResponse.json({
                message: `Cannot add ${quantity} items. Total would exceed stock. Available: ${product.stock}, Current in cart: ${currentQuantity}, Requested: ${quantity}`
            }, { status: 400 });
        }

        // Add or update item in cart
        const cartItem = await prisma.cartItem.upsert({
            where: {
                cartId_productId: {
                    cartId: cart.id,
                    productId: productId,
                },
            },
            update: {
                quantity: { increment: quantity },
            },
            create: {
                cartId: cart.id,
                productId: productId,
                quantity: quantity,
            },
            include: {
                product: {
                    select: {
                        id: true,
                        name: true,
                        description: true,
                        price: true,
                        stock: true,
                        images: {
                            select: { id: true, url: true }
                        }
                    },
                },
            },
        });

        return NextResponse.json(
            {
                cartItem,
                message: "Item added to cart successfully"
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Error adding item to cart:", error);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}

export const GET = async (req: NextRequest) => {
    try {
        const user = verifyToken(req)
        if (!user) {
            return NextResponse.json({ message: "Invalid token" }, { status: 401 })
        }

        // Find user by email to get their ID
        const dbUser = await prisma.user.findUnique({
            where: { email: user.email },
            select: { id: true }
        });

        if (!dbUser) {
            return NextResponse.json({ message: "User not found" }, { status: 404 });
        }

        // Get user's cart with items and product details
        const cart = await prisma.cart.findUnique({
            where: { userId: dbUser.id },
            include: {
                items: {
                    include: {
                        product: {
                            select: {
                                id: true,
                                name: true,
                                description: true,
                                price: true,
                                stock: true,
                                images: {
                                    select: { id: true, url: true }
                                }
                            }
                        }
                    }
                }
            }
        });

        if (!cart) {
            return NextResponse.json({
                cart: { items: [] },
                message: "Cart is empty"
            }, { status: 200 });
        }

        return NextResponse.json({
            cart,
            message: "Cart retrieved successfully"
        }, { status: 200 });

    } catch (error) {
        console.error("Error retrieving cart:", error);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}

export const PUT = async (req: NextRequest) => {
    try {
        const user = verifyToken(req)
        if (!user) {
            return NextResponse.json({ message: "Invalid token" }, { status: 401 })
        }

        const body = await req.json();

        // Validate using Zod schema
        const validation = updateCartItem.safeParse(body);
        if (!validation.success) {
            return NextResponse.json({
                message: "Validation error",
                errors: validation.error.issues
            }, { status: 422 });
        }

        const { productId, quantity }: UpdateCartItemInput = validation.data;

        // Find user by email to get their ID
        const dbUser = await prisma.user.findUnique({
            where: { email: user.email },
            select: { id: true }
        });

        if (!dbUser) {
            return NextResponse.json({ message: "User not found" }, { status: 404 });
        }

        // Check if product exists and has sufficient stock
        const product = await prisma.product.findUnique({
            where: { id: productId },
            select: { id: true, name: true, stock: true }
        });

        if (!product) {
            return NextResponse.json({ message: "Product not found" }, { status: 404 });
        }

        if (product.stock < quantity) {
            return NextResponse.json({
                message: `Insufficient stock. Available: ${product.stock}, Requested: ${quantity}`
            }, { status: 400 });
        }

        // Find user's cart
        const cart = await prisma.cart.findUnique({
            where: { userId: dbUser.id }
        });

        if (!cart) {
            return NextResponse.json({ message: "Cart not found" }, { status: 404 });
        }

        // Update or create cart item
        const cartItem = await prisma.cartItem.upsert({
            where: {
                cartId_productId: {
                    cartId: cart.id,
                    productId: productId,
                },
            },
            update: {
                quantity: quantity,
            },
            create: {
                cartId: cart.id,
                productId: productId,
                quantity: quantity,
            },
            include: {
                product: {
                    select: {
                        id: true,
                        name: true,
                        description: true,
                        price: true,
                        stock: true,
                        images: {
                            select: { id: true, url: true }
                        }
                    },
                },
            },
        });

        return NextResponse.json(
            {
                cartItem,
                message: "Cart item updated successfully"
            },
            { status: 200 }
        );

    } catch (error) {
        console.error("Error updating cart item:", error);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}

export const DELETE = async (req: NextRequest) => {
    try {
        const user = verifyToken(req)
        if (!user) {
            return NextResponse.json({ message: "Invalid token" }, { status: 401 })
        }

        const body = await req.json();

        // Validate using Zod schema
        const validation = removeFromCart.safeParse(body);
        if (!validation.success) {
            return NextResponse.json({
                message: "Validation error",
                errors: validation.error.issues
            }, { status: 422 });
        }

        const { productId }: RemoveFromCartInput = validation.data;

        // Find user by email to get their ID
        const dbUser = await prisma.user.findUnique({
            where: { email: user.email },
            select: { id: true }
        });

        if (!dbUser) {
            return NextResponse.json({ message: "User not found" }, { status: 404 });
        }

        // Find user's cart
        const cart = await prisma.cart.findUnique({
            where: { userId: dbUser.id }
        });

        if (!cart) {
            return NextResponse.json({ message: "Cart not found" }, { status: 404 });
        }

        // Check if the cart item exists before deleting
        const existingCartItem = await prisma.cartItem.findUnique({
            where: {
                cartId_productId: {
                    cartId: cart.id,
                    productId: productId,
                },
            }
        });

        if (!existingCartItem) {
            return NextResponse.json({ message: "Cart item not found" }, { status: 404 });
        }

        // Delete the cart item
        const deletedItem = await prisma.cartItem.delete({
            where: {
                cartId_productId: {
                    cartId: cart.id,
                    productId: productId,
                },
            },
            include: {
                product: {
                    select: {
                        id: true,
                        name: true,
                        description: true,
                        price: true,
                        stock: true,
                        images: {
                            select: { id: true, url: true }
                        }
                    },
                },
            },
        });

        return NextResponse.json(
            {
                deletedItem,
                message: "Item removed from cart successfully"
            },
            { status: 200 }
        );

    } catch (error) {
        console.error("Error removing item from cart:", error);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}