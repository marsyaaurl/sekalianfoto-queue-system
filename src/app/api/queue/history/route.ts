import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { prisma, QueueStatus } from "@/lib/prisma";

const QUEUE_STATUS_FILTERS = [
    "waiting",
    "in_turn",
    "done",
    "extended",
    "canceled",
    "no_show",
] as const;

const historyQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().min(1).optional(),
    id_booth: z.string().trim().min(1).optional(),
    date: z.string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD format")
        .refine(isValidDate, "Date must be a valid calendar date")
        .optional(),
    queue_status: z.enum(QUEUE_STATUS_FILTERS).optional(),
});

const QUEUE_STATUS_BY_FILTER = {
    waiting: QueueStatus.WAITING,
    in_turn: QueueStatus.IN_TURN,
    done: QueueStatus.DONE,
    extended: QueueStatus.EXTENDED,
    canceled: QueueStatus.CANCELED,
    no_show: QueueStatus.NO_SHOW,
} as const;

function isValidDate(value: string): boolean {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export async function GET(req: NextRequest) {
    try {
        const session = await getAdminSession();

        if (!session) {
            return NextResponse.json(
                {
                    error: {
                        code: "UNAUTHORIZED",
                        message: "Admin access required.",
                    },
                },
                { status: 401 }
            );
        }

        const query = Object.fromEntries(req.nextUrl.searchParams.entries());
        const validation = historyQuerySchema.safeParse(query);

        if (!validation.success) {
            return NextResponse.json(
                {
                    error: {
                        code: "VALIDATION_ERROR",
                        message: "Invalid request.",
                        details: validation.error.flatten(),
                    },
                },
                { status: 400 }
            );
        }

        const { page, limit, search, id_booth, date, queue_status } = validation.data;
        const where = {
            ...(date ? { date: new Date(`${date}T00:00:00.000Z`) } : {}),
            ...(id_booth ? { idBooth: id_booth } : {}),
            ...(queue_status
                ? { queueStatus: QUEUE_STATUS_BY_FILTER[queue_status] }
                : {}),
            ...(search
                ? {
                    custName: {
                        contains: search,
                        mode: "insensitive" as const,
                    },
                }
                : {}),
        };

        const [queues, totalItems] = await Promise.all([
            prisma.queue.findMany({
                where,
                select: {
                    id: true,
                    queueNumber: true,
                    custName: true,
                    phoneNumber: true,
                    date: true,
                    queueStatus: true,
                    createdAt: true,
                    booth: {
                        select: {
                            id: true,
                            name: true,
                            branch: true,
                        },
                    },
                },
                orderBy: { createdAt: "desc" },
                skip: (page - 1) * limit,
                take: limit,
            }),
            prisma.queue.count({ where }),
        ]);

        return NextResponse.json(
            {
                message: "Queue history successfully retrieved.",
                data: queues.map((queue) => ({
                    id: queue.id,
                    queue_number: queue.queueNumber,
                    name: queue.custName,
                    phone_number: queue.phoneNumber,
                    date: queue.date.toISOString().slice(0, 10),
                    queue_status: queue.queueStatus.toLowerCase(),
                    created_at: queue.createdAt,
                    booth: queue.booth,
                })),
                pagination: {
                    page,
                    limit,
                    total_items: totalItems,
                    total_pages: Math.ceil(totalItems / limit),
                },
            },
            { status: 200 }
        );
    } catch (err) {
        console.error("Unexpected error on getting queue history:", err);
        return NextResponse.json(
            {
                error: {
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Internal server error.",
                },
            },
            { status: 500 }
        );
    }
}
