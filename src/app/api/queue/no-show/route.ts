import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { prisma, QueueStatus } from "@/lib/prisma";

const SESSION_DURATION_MINUTES = 5;
const noShowSchema = z.object({
    id: z.string().trim().min(1, "Queue ID is required."),
});

export async function PATCH(req: NextRequest) {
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

        const body: unknown = await req.json().catch(() => ({}));
        const validation = noShowSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    error: {
                        code: "VALIDATION_ERROR",
                        message: "A valid queue ID is required.",
                        details: validation.error.flatten(),
                    },
                },
                { status: 400 }
            );
        }

        const { id } = validation.data;
        const queue = await prisma.queue.findUnique({
            where: { id },
            select: {
                id: true,
                idBooth: true,
                date: true,
                queueStatus: true,
            },
        });

        if (!queue) {
            return NextResponse.json(
                {
                    error: {
                        code: "NOT_FOUND",
                        message: "Queue not found.",
                    },
                },
                { status: 404 }
            );
        }

        if (queue.queueStatus !== QueueStatus.IN_TURN) {
            return invalidQueueState();
        }

        const result = await prisma.$transaction(async (tx) => {
            const markedNoShow = await tx.queue.updateMany({
                where: {
                    id: queue.id,
                    queueStatus: QueueStatus.IN_TURN,
                },
                data: {
                    queueStatus: QueueStatus.NO_SHOW,
                },
            });

            if (markedNoShow.count !== 1) {
                return { updated: false as const, nextQueue: null };
            }

            const waitingQueue = await tx.queue.findFirst({
                where: {
                    idBooth: queue.idBooth,
                    date: queue.date,
                    queueStatus: QueueStatus.WAITING,
                },
                orderBy: { queueNumber: "asc" },
                select: {
                    id: true,
                    queueNumber: true,
                },
            });

            if (!waitingQueue) {
                return { updated: true as const, nextQueue: null };
            }

            const estimatedEndAt = new Date(
                Date.now() + SESSION_DURATION_MINUTES * 60 * 1000
            );
            const promotedQueue = await tx.queue.updateMany({
                where: {
                    id: waitingQueue.id,
                    queueStatus: QueueStatus.WAITING,
                },
                data: {
                    queueStatus: QueueStatus.IN_TURN,
                    estimatedEndAt,
                },
            });

            if (promotedQueue.count !== 1) {
                throw new Error("The next waiting queue could not be promoted.");
            }

            return {
                updated: true as const,
                nextQueue: {
                    ...waitingQueue,
                    estimatedEndAt,
                },
            };
        });

        if (!result.updated) {
            return invalidQueueState();
        }

        return NextResponse.json(
            {
                message: "Queue was marked as no-show.",
                data: {
                    id: queue.id,
                    queueStatus: QueueStatus.NO_SHOW,
                    nextQueue: result.nextQueue,
                },
            },
            { status: 200 }
        );
    } catch (err) {
        console.error("Unexpected error on marking queue as no-show:", err);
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

function invalidQueueState() {
    return NextResponse.json(
        {
            error: {
                code: "INVALID_QUEUE_STATE",
                message: "Only a queue with IN_TURN status can be marked as no-show.",
            },
        },
        { status: 409 }
    );
}
