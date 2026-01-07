import prisma from "@/lib/prisma"
import { DiscountType, UserRole } from "../gen/generated/prisma/enums"
import bcrypt from "bcrypt"

async function main() {
    /* ===== Passwords ===== */
    const adminPassword = await bcrypt.hash('admin123', 10)
    const userPassword = await bcrypt.hash('user123', 10)

    /* ===== Users ===== */
    const admin = await prisma.user.create({
        data: {
            name: 'Admin',
            email: 'admin@store.com',
            password: adminPassword,
            role: UserRole.ADMIN,
        },
    })

    const user = await prisma.user.create({
        data: {
            name: 'User',
            email: 'user@store.com',
            password: userPassword,
            role: UserRole.USER,
        },
    })

    /* ===== Products ===== */
    const products = await prisma.product.createMany({
        data: [
            {
                name: 'Wireless Mouse',
                description: 'High quality wireless mouse',
                price: 25,
                stock: 50,
            },
            {
                name: 'Mechanical Keyboard',
                description: 'RGB mechanical keyboard',
                price: 80,
                stock: 30,
            },
            {
                name: 'USB-C Charger',
                description: 'Fast charging USB-C charger',
                price: 20,
                stock: 100,
            },
        ],
    })

    const allProducts = await prisma.product.findMany()

    /* ===== Product Images ===== */
    for (const product of allProducts) {
        await prisma.productImage.create({
            data: {
                url: `https://picsum.photos/seed/${product.id}/400/400`,
                productId: product.id,
            },
        })
    }

    /* ===== Cart ===== */
    const cart = await prisma.cart.create({
        data: {
            userId: user.id,
        },
    })

    await prisma.cartItem.create({
        data: {
            cartId: cart.id,
            productId: allProducts[0].id,
            quantity: 2,
        },
    })

    /* ===== Favorite ===== */
    await prisma.favorite.create({
        data: {
            userId: user.id,
            productId: allProducts[1].id,
        },
    })

    /* ===== Offer ===== */
    const offer = await prisma.offer.create({
        data: {
            title: 'Summer Sale',
            description: '20% off selected products',
            discountType: DiscountType.PERCENT,
            discountValue: 20,
            startDate: new Date(),
            endDate: new Date(new Date().setDate(new Date().getDate() + 30)),
        },
    })

    await prisma.offerProduct.createMany({
        data: [
            { offerId: offer.id, productId: allProducts[0].id },
            { offerId: offer.id, productId: allProducts[1].id },
        ],
    })

    console.log('✅ Database seeded successfully')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
